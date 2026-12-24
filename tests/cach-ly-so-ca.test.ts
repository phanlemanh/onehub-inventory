// Row cach-ly-khong-do-oan, E1 and E2: the isolation runner looks up a case name in its own list without a pipe.
// `printf list | grep -q name` under pipefail reads a listed name as unlisted when grep stops at the match and printf
// dies of SIGPIPE. With 63 short names that happens once in thousands of lookups; a list longer than a pipe buffer
// (64 KiB) makes it happen every time, so the red direction does not depend on luck. No database: psql is replaced.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const NOW = readFileSync(join(ROOT, "db/scripts/cach-ly.sh"), "utf8");
/** The runner of commit d85d815, byte for byte: it still has the pipe. */
const OLD = readFileSync(join(ROOT, "tests/fixtures/cach-ly-d85d815.sh"), "utf8");
const PIPE_BUFFER = 64 * 1024;
const FIRST = "ca-dau";
const NAMES = [FIRST, ...Array.from({ length: 60 }, (_, i) => `ca-${i}-${"x".repeat(2_000)}`)];
const unlisted = (name: string) => `HỎNG ${name}: ca không có trong danh sách`;

/** Runs the runner's own chay_bo_kiem on `printed` cases, with CA_SQL = NAMES; returns its fault lines and exit code. */
function check(runner: string, printed: readonly string[]): { code: string; faults: string[] } {
  const body = /^chay_bo_kiem\(\) \{[\s\S]*?^\}$/m.exec(runner)?.[0];
  if (!body) throw new Error("bộ chạy không có chay_bo_kiem");
  const script = [
    "set -uo pipefail",
    body.replace('"$tests/cach-ly.sql"', "/dev/null"),
    `CA_SQL=(${NAMES.join(" ")})`,
    `IN_RA=(${printed.join(" ")})`,
    `pg_psql() { printf 'NOTICE:  ok %s\\n' "\${IN_RA[@]}"; }`,
    "chay_bo_kiem mot_co_so",
    'echo "ma $?"',
  ].join("\n");
  const out = execFileSync("bash", ["-s"], { input: script, encoding: "utf8", maxBuffer: 1 << 26 });
  const lines = out.trimEnd().split("\n");
  return { code: lines.at(-1)!, faults: lines.filter((l) => l.startsWith("HỎNG ")) };
}

describe("isolation runner: a listed case is never called unlisted (E1)", () => {
  it("the list is longer than a pipe buffer, so a pipe breaks every time", () => {
    expect(NAMES.join("\n").length).toBeGreaterThan(PIPE_BUFFER);
  });

  it("every listed case printed once: no fault, exit 0", () => {
    expect(check(NOW, NAMES)).toEqual({ code: "ma 0", faults: [] });
  });

  it("red direction: the runner of d85d815, with the pipe, calls the first listed case unlisted", () => {
    const old = check(OLD, NAMES);
    expect(old.code).toBe("ma 1");
    expect(old.faults).toContain(unlisted(FIRST));
  });
});

describe("isolation runner: an unlisted case is still named (E2)", () => {
  it("a new name and a name that is only part of a listed one; a match without the line ends would take the part", () => {
    const printed = [...NAMES, "ca-la", "ca"];
    expect(check(NOW, printed)).toEqual({
      code: "ma 1",
      faults: [unlisted("ca-la"), unlisted("ca")],
    });

    const whole = `*$'\\n'"$ca"$'\\n'*)`;
    expect(NOW.split(whole)).toHaveLength(2);
    expect(check(NOW.replace(whole, `*"$ca"*)`), printed).faults).toEqual([unlisted("ca-la")]);
  });
});
