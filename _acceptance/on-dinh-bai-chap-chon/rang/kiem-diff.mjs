// E7 (AC-7): nothing a test asserts is loosened, and nothing retries or stretches a test beyond the listed cases.
// Usage: node kiem-diff.mjs [--base <rev>] [--tep <repo path>=<copy>]...
// Compares every file this branch changes outside _acceptance/ and wiki/ with the merge-base, line by line (diff -U0).
// Files: only the three unit files and the spec files of the sweep. Removed lines: only the old line of case (a) and
// a case's closing `});` that became `}, 60_000);`; none holds `expect(`. Added lines: only `toHaveCount(1)` waits,
// the two lines of case (a) from #377, and `}, 60_000);`.
// Exit 0 in bounds; 1 with «ngoài phép: <file>: <line>» per line or file out of bounds; 2 when the diff is empty.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const copies = Object.fromEntries(args.flatMap((a, i) => (a === "--tep" ? [args[i + 1].split("=")] : [])));
const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8", maxBuffer: 64 << 20 });
// The base is where this branch last met main (the merge-base with origin/main), so main moving on, or main merged into
// the branch, never shows up as this branch's change. Once the branch is in main there is nothing of its own to read.
const head = git("rev-parse", "HEAD").trim();
const base = opt("--base", git("merge-base", "HEAD", "origin/main").trim());
if (base === head && !opt("--base")) {
  console.error("kiem-diff: nhánh đã nằm trong origin/main — không còn thay đổi riêng để soi (đo trước khi gộp)");
  process.exit(2);
}

const LIMIT = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "gio-rieng.json"), "utf8")).gio_cho_ms;
const UNIT = [
  "src/modules/company-config/ui/layer-screen.test.tsx",
];
// The sign-in guard pins a hash of tests/e2e/account.spec.ts and asks the row that changes it to update the table with
// its reason (G, K-2012-45): only those two lines may change there.
const GUARD = "tests/dang-nhap-giu-loi.test.ts";
const GUARD_REMOVED = [/^\s*"tests\/e2e\/account\.spec\.ts": "1e0eebd64160d2f4b13c51b5054cbcd29fb7e2714095343fe12b3a82ab040782",$/];
const GUARD_ADDED = [
  /^\s*"tests\/e2e\/account\.spec\.ts": "2e4f0c750c8fb64022f853272724337bedd00b4f23a273b7f1e0f8e425b750f5",$/,
  /^ \* Updated by on-dinh-bai-chap-chon \(2026-12-20\): account\.spec\.ts:24 waits for one h1; signing in is unchanged\.$/,
];
const FILE_OK = (f) => UNIT.includes(f) || f === GUARD || /^tests\/e2e\/[\w-]+\.spec\.ts$/.test(f);
const REMOVED_OK = [/^\s*const dialog = await tickMany\(ASSIGN_AT_ONCE \* 3\);$/, /^\s*\}\);$/];
const ADDED_OK = [
  /^\s*await expect\([^;]*\)\.toHaveCount\(1\);$/,
  /^\s*\/\/ One turn and a part: enough for a turn to be left unsent\. Drawing 600 rows twice ran past 20 s on CI\.$/,
  /^\s*const dialog = await tickMany\(ASSIGN_AT_ONCE \+ 50\);$/,
  new RegExp(`^\\s*\\}, ${String(LIMIT).replace(/\B(?=(\d{3})+$)/g, "_")}\\);$`),
];
const ADDED_BAD = /retries|test\.slow|describe\.configure|testTimeout|setConfig|\.skip\(|\.fixme\(|\.only\(/;

const changed = git("diff", "--name-only", base, "--")
  .split("\n")
  .filter((f) => f && !f.startsWith("_acceptance/") && !f.startsWith("wiki/"));
const files = [...new Set([...changed, ...Object.keys(copies)])];
if (files.length === 0) {
  console.error("kiem-diff: không có thay đổi nào để soi");
  process.exit(2);
}
const errors = [];
let added = 0;
let removed = 0;
for (const f of files) {
  if (!FILE_OK(f)) {
    errors.push(`ngoài phép: ${f}: tệp ngoài danh sách`);
    continue;
  }
  const out = join(root, ".acceptance-runs/on-dinh-bai-chap-chon");
  const a = join(out, "kiem-diff.a");
  writeFileSync(a, git("show", `${base}:${f}`));
  const b = copies[f] ?? join(root, f);
  let diff;
  try {
    diff = execFileSync("diff", ["-U0", a, b], { encoding: "utf8" });
  } catch (e) {
    diff = e.stdout;
  }
  for (const line of diff.split("\n")) {
    if (line.startsWith("---") || line.startsWith("+++") || line.startsWith("@@")) continue;
    if (line.startsWith("-")) {
      removed += 1;
      const t = line.slice(1);
      const okRemoved = f === GUARD ? GUARD_REMOVED : REMOVED_OK;
      if (/expect\(/.test(t) || !okRemoved.some((r) => r.test(t))) errors.push(`ngoài phép: ${f}: bỏ «${t.trim()}»`);
    } else if (line.startsWith("+")) {
      added += 1;
      const t = line.slice(1);
      const okAdded = f === GUARD ? GUARD_ADDED : ADDED_OK;
      if (ADDED_BAD.test(t) || !okAdded.some((r) => r.test(t))) errors.push(`ngoài phép: ${f}: thêm «${t.trim()}»`);
    }
  }
}
if (errors.length) {
  for (const e of errors) console.error(`kiem-diff: ${e}`);
  process.exit(1);
}
if (added + removed === 0) {
  console.error("kiem-diff: không có thay đổi nào để soi");
  process.exit(2);
}
console.log(`kiem-diff: ${files.length} tệp, ${added} dòng thêm, ${removed} dòng bỏ, đều trong phép; không dòng expect nào bị bỏ`);
