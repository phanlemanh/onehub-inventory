// Row ZL-7: the grading command itself (_acceptance/the-can-va-anh-chu-gui/rang/chay.sh). bash stops asking for the end of each
// command inside a function that is called behind `&&`, `||` or `if`, so a red test in the middle of it can end with 0; that
// happened to the commands of two other rows. Here every command it starts is a stand-in that only writes itself down, and
// each one is red once, in every case: the whole has to be red too, and to stop there.
import { spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

const SCRIPT = "_acceptance/the-can-va-anh-chu-gui/rang/chay.sh";
const CASES = ["E1", "E2", "E3", "E4", "E5", "E6", "E7", "E8", "E9", "E10", "anh"];
/** Red today with nothing broken, and what it says: a part that waits for another row is never a green nobody ran. */
const WAITING: Record<string, string> = {
  E8: "tests/e2e-db/the-can-anh-hop-xoa.spec.ts",
};

let dir: string;
beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "the-can-anh-lenh-cham-"));
  // A stand-in: one line for each call; the call whose number is in RED ends with 1.
  const body = `#!/bin/sh
echo "$(basename "$0")|\${DATABASE_URL-unset}|$*" >> "$CALLS"
[ "$(wc -l < "$CALLS" | tr -d ' ')" = "$RED" ] && exit 1
exit 0
`;
  for (const name of ["npx", "node", "make", "python3", "bash"]) {
    writeFileSync(join(dir, name), body);
    chmodSync(join(dir, name), 0o755);
  }
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

type Call = { program: string; database: string; args: string };
function run(args: string[], red = 0, script = SCRIPT) {
  const log = join(dir, "calls");
  writeFileSync(log, "");
  const { status, stdout, stderr } = spawnSync("/bin/bash", [script, ...args], {
    encoding: "utf8",
    env: {
      ...process.env,
      PATH: `${dir}${delimiter}${process.env["PATH"]}`,
      DATABASE_URL: "postgres://somebody/else",
      CALLS: log,
      RED: String(red),
    },
  });
  const calls = readFileSync(log, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((text): Call => {
      const [program, database, ...rest] = text.split("|");
      return { program: program!, database: database!, args: rest.join("|") };
    });
  return { status, said: stdout + stderr, calls };
}
const usesDatabase = ({ args }: Call) =>
  /vitest\.db\.config|rang\/playwright\.config|pha\.mjs|cach-ly\.sh/.test(args);

describe.each(CASES)("chay.sh %s", (id) => {
  it("is green when everything it starts is, except for a part that waits, which it names", () => {
    const { status, said, calls } = run([id]);
    expect(calls.length).toBeGreaterThan(0);
    const waits = WAITING[id];
    if (waits) {
      expect(status, said).not.toBe(0);
      expect(said).toContain(waits);
    } else expect(status, said).toBe(0);
  });

  it("is red when any one of them is, and starts nothing after it", () => {
    const whole = run([id]).calls;
    for (const n of whole.keys()) {
      const { status, calls } = run([id], n + 1);
      expect(status, `green although this was red: ${whole[n]!.args}`).not.toBe(0);
      expect(calls, whole[n]!.args).toEqual(whole.slice(0, n + 1));
    }
  });

  it("gives no address of a database to what needs none", () => {
    for (const call of run([id]).calls)
      expect(call.database, call.args).toBe(usesDatabase(call) ? "postgres://somebody/else" : "");
  });
});

it("asks first whether every break still fits, and runs those of the case", () => {
  for (const id of CASES.filter((of) => of !== "anh")) {
    const said = run([id]).calls.map(({ args }) => args);
    expect(said[0], id).toMatch(/pha\.mjs vua$/);
    if (/^E[1-8]$/.test(id)) {
      expect(
        said.filter((args) => args.endsWith(`pha.mjs ${id}`)),
        id,
      ).toHaveLength(1);
      expect(
        said.filter((args) => args.endsWith(`pha.mjs trinh-duyet ${id}`)),
        id,
      ).toHaveLength(1);
    }
  }
});

it("a case nobody wrote is no green", () => {
  for (const args of [[], ["E11"], ["e1"]]) expect(run(args).status).not.toBe(0);
});

it("the measure can fail: the same functions behind `&&` let a red one through", () => {
  const broken = join(dir, "broken.sh");
  writeFileSync(
    broken,
    `set -euo pipefail
two() { node "$1"; node "$2"; }
two first second && echo done
`,
  );
  expect(run([], 1, broken)).toMatchObject({ status: 0, said: "done\n" });
});

it("the table of what has to be red is the one the breaks give", () => {
  const { status, stdout } = spawnSync(
    process.execPath,
    [SCRIPT.replace("chay.sh", "pha.mjs"), "bang"],
    { encoding: "utf8" },
  );
  expect(status).toBe(0);
  const written = readFileSync("_acceptance/the-can-va-anh-chu-gui/chieu-do.md", "utf8");
  expect(written, "write it again: rang/pha.mjs bang").toContain(stdout.trim());
});
