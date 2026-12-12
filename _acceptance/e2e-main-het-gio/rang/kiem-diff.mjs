// E3 (AC-3): what the walk asserts is not changed, and nothing retries or stretches it.
// Usage: node kiem-diff.mjs [--base <rev>] [--spec <path>] [--helper <path>]
// The diff is of the two files against the merge-base with origin/main; --spec / --helper read a copy in place of the
// working file (the red runs). Exit 0 in bounds, 1 with a pinned line per line out of bounds, 2 on an empty diff.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const git = (...a) => execFileSync("git", a, { encoding: "utf8" });
const base = opt("--base", git("merge-base", "HEAD", "origin/main").trim());
const files = [
  ["tests/e2e/may-giu-nut.spec.ts", opt("--spec", "tests/e2e/may-giu-nut.spec.ts")],
  ["tests/e2e/nut-cho-do.ts", opt("--helper", "tests/e2e/nut-cho-do.ts")],
];

// Removed lines allowed: the two readings of NUT_BI_CHE, the old dongLop (comment, signature, body) and its old call.
const REMOVED_OK = [
  /^\s*if \(NUT_BI_CHE\.has\(`\$\{luot\.man\}\|\$\{luot\.vai\}\|\$\{kho\}`\)\) test\.setTimeout\(60_000\);$/,
  /^\s*const stray = \[\.\.\.NUT_BI_CHE\]\.filter\(\(key\) => \{$/,
  /^\/\*\* Close whatever layer is open: Esc, then «Đóng» if a layer is still there\. \*\/$/,
  /^async function dongLop\(page: Page\): Promise<void> \{$/,
  /^\s*if \(\(await layer\.count\(\)\) > 0\) \{$/,
  /^\s*\.first\(\)$/,
  /^\s*await dongLop\(page\);$/,
];
const ADDED_BAD = [/retries/, /test\.slow/, /describe\.configure/, /setTimeout\((?!\s*60_000\s*\))/];

const tmp = mkdtempSync(join(tmpdir(), "kiem-diff-"));
let added = 0;
let removed = 0;
const errors = [];
try {
  for (const [path, from] of files) {
    const old = join(tmp, "a");
    const now = join(tmp, "b");
    writeFileSync(old, git("show", `${base}:${path}`));
    writeFileSync(now, readFileSync(from, "utf8"));
    let diff = "";
    try {
      diff = execFileSync("git", ["diff", "--no-index", "-U0", "--", old, now], { encoding: "utf8" });
    } catch (err) {
      diff = String(err.stdout ?? "");
    }
    for (const line of diff.split("\n")) {
      if (line.startsWith("+++") || line.startsWith("---")) continue;
      if (line.startsWith("-")) {
        removed++;
        const text = line.slice(1);
        if (/expect\(/.test(text) || !REMOVED_OK.some((re) => re.test(text)))
          errors.push(`dòng bỏ ngoài phép: ${text.trim()}`);
      } else if (line.startsWith("+")) {
        added++;
        const text = line.slice(1);
        if (ADDED_BAD.some((re) => re.test(text))) errors.push(`dòng thêm ngoài phép: ${text.trim()}`);
      }
    }
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
if (added + removed === 0) {
  console.error("kiem-diff: không có thay đổi nào để soi");
  process.exit(2);
}
if (errors.length > 0) {
  for (const e of errors) console.error(`kiem-diff: ${e}`);
  process.exit(1);
}
console.log(`kiem-diff: ${added} dòng thêm, ${removed} dòng bỏ, đều trong phép`);
