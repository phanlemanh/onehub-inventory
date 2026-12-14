#!/usr/bin/env node
// E9 / AC-9 of row 1z: a new way to run the suite, nothing taken away. Compares the base of the branch
// (`git merge-base HEAD origin/main`) with HEAD:
//   - .github/**, db/scripts/ci-db.sh, playwright.db.config.ts, playwright.config.ts, vitest.db.config.ts,
//     tests/e2e-db/**, tests/db/**, tests/ci-db.test.ts are the same, byte for byte;
//   - the rule of the `ci-db` target in mk/db.mk is the same (the file itself gains the new target);
//   - db/scripts/ci-db-chia-phan.sh at HEAD carries no test.skip, --grep-invert, --last-failed, --shard, retries or
//     workers: the command selects nothing, each part is a ci-db.sh selection.
//
//   node _acceptance/ci-db-chia-phan-tren-may/rang/khong-noi.mjs [--pha]
//
// --pha adds one `--grep-invert` line to the new command as it is read: the run must be red with `1Z-9 HONG: weaker:`.
// Prints `1Z-9 ok: …` (exit 0) or `1Z-9 HONG: …` lines (exit 1); 2 when git cannot run.
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const SAME = [
  ".github",
  "db/scripts/ci-db.sh",
  "playwright.db.config.ts",
  "playwright.config.ts",
  "vitest.db.config.ts",
  "tests/e2e-db",
  "tests/db",
  "tests/ci-db.test.ts",
];
const NEW = "db/scripts/ci-db-chia-phan.sh";
const LOOSE = /test\.skip|--grep-invert|--last-failed|--shard|\bretries\b|\bworkers\b/;

function git(...a) {
  try {
    return execFileSync("git", a, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } catch (e) {
    console.log(`1Z-9: không chạy được — git ${a.slice(0, 2).join(" ")}: ${String(e.message).split("\n")[0]}`);
    process.exit(2);
  }
}
const at = (rev, path) => {
  try {
    return execFileSync("git", ["show", `${rev}:${path}`], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return "";
  }
};
/** The `ci-db:` rule of a makefile: its target line and recipe lines. */
const rule = (mk) => /^ci-db:.*\n(?:\t.*\n)*/m.exec(mk)?.[0] ?? "";

const base = git("merge-base", "HEAD", "origin/main").trim();
const problems = [];
const changed = git("diff", "--name-only", base, "HEAD", "--", ...SAME).trim();
for (const f of changed ? changed.split("\n") : []) problems.push(`1Z-9 HONG: changed: ${f}`);
const before = rule(at(base, "mk/db.mk"));
if (!before) problems.push("1Z-9 HONG: no ci-db rule in mk/db.mk at the base");
else if (rule(at("HEAD", "mk/db.mk")) !== before) problems.push("1Z-9 HONG: changed: the ci-db rule of mk/db.mk");
let script = at("HEAD", NEW);
if (!script) problems.push(`1Z-9 HONG: ${NEW} is not in HEAD`);
if (process.argv.includes("--pha")) script += '  npx playwright test --grep-invert "@cham"\n';
for (const line of script.split("\n").filter((l) => LOOSE.test(l))) problems.push(`1Z-9 HONG: weaker: ${line.trim()}`);

if (problems.length) {
  for (const p of problems) console.log(p);
  process.exit(1);
}
console.log(
  `1Z-9 ok: ${SAME.length} paths and the ci-db rule unchanged since ${base.slice(0, 12)}, ${NEW} narrows nothing`,
);
