// db/scripts/migrate.sh must read its ledger of applied files without a pipe into `grep -q`. With that pipe, grep
// leaves at the first match, the writing side fails on the closed pipe, and under `set -o pipefail` a file that IS in
// the ledger reads as not applied — so it was applied a second time (seen on 2026-12-07 in the isolation suite, case
// ap-hai-lan, only while the machine was loaded). A ledger longer than the pipe buffer makes the old code fail every
// time, which is what this test uses: the real script, a fake psql.
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";
import { tempDir } from "./support/temp-dir";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LEDGER_LINES = 4000;

/** A scratch copy of the script with one migration file and a psql that answers from files. */
function world(ledger: string[]): { dir: string; applyLog: string } {
  const dir = tempDir("migrate-so-");
  mkdirSync(join(dir, "db/scripts"), { recursive: true });
  mkdirSync(join(dir, "db/migrations"), { recursive: true });
  for (const name of ["migrate.sh", "psql.sh"]) {
    copyFileSync(join(ROOT, "db/scripts", name), join(dir, "db/scripts", name));
  }
  writeFileSync(join(dir, "db/migrations/001_first.sql"), "select 1;\n");
  writeFileSync(join(dir, "ledger.txt"), `${ledger.join("\n")}\n`);
  const applyLog = join(dir, "applied.log");
  const fake = join(dir, "bin/psql");
  mkdirSync(dirname(fake), { recursive: true });
  writeFileSync(
    fake,
    [
      "#!/usr/bin/env bash",
      'case "$*" in',
      `  *"select name from public.schema_migrations"*) cat "${join(dir, "ledger.txt")}" ;;`,
      `  *"-f -"*) cat >/dev/null; echo applied >>"${applyLog}" ;;`,
      "esac",
      "",
    ].join("\n"),
  );
  chmodSync(fake, 0o755);
  return { dir, applyLog };
}

function migrate(dir: string): { status: number | null; out: string } {
  const run = spawnSync("bash", [join(dir, "db/scripts/migrate.sh"), "any_db"], {
    encoding: "utf8",
    env: { ...process.env, PSQL: join(dir, "bin/psql") },
  });
  return { status: run.status, out: `${run.stdout}${run.stderr}` };
}

describe("migrate.sh reads its ledger of applied files", () => {
  it("applies nothing when the file is in a ledger longer than a pipe buffer", () => {
    const filler = Array.from(
      { length: LEDGER_LINES },
      (_, i) => `9${String(i).padStart(5, "0")}_filler_name.sql`,
    );
    const { dir, applyLog } = world(["001_first.sql", ...filler]);

    const run = migrate(dir);

    expect(run.out).toContain("xong — 0 migration mới");
    expect(run.status).toBe(0);
    expect(existsSync(applyLog)).toBe(false);
  });

  it("still applies a file the ledger does not name", () => {
    const { dir, applyLog } = world(["000_other.sql"]);

    const run = migrate(dir);

    expect(run.out).toContain("đã áp 001_first.sql");
    expect(run.status).toBe(0);
    expect(readFileSync(applyLog, "utf8").trim()).toBe("applied");
  });
});
