// The row may add only the wait before axe: no line of a spec is removed or changed, and every added line is the wait,
// its import, or a comment (row axe-cho-dung-yen, AC-3 — no disableRules, no exclude, no other filter or expect).
// Usage: git diff -U0 <base> -- <spec>... | node kiem-diff.mjs
// exit 0 = only allowed lines added · 1 = a line removed or a line added outside the allowed set · 2 = empty diff
import { readFileSync } from "node:fs";

const ALLOWED = [
  /^\s*await\s+dungYen\(page\);\s*$/,
  /^import \{ dungYen \} from "\.\.\/e2e\/dung-yen";$/,
  /^\s*\/\/.*$/,
];

/** The faults of one unified diff text, one sentence each. */
export function faultsOf(diff) {
  const faults = [];
  let changed = 0;
  for (const line of diff.split("\n")) {
    if (line.startsWith("---") || line.startsWith("+++")) continue;
    if (line.startsWith("-")) {
      changed += 1;
      faults.push(`dòng bị bỏ hay bị sửa: ${line.slice(1).trim()}`);
    } else if (line.startsWith("+")) {
      changed += 1;
      const added = line.slice(1);
      if (!ALLOWED.some((re) => re.test(added))) faults.push(`dòng thêm ngoài phép: ${added.trim()}`);
    }
  }
  return { changed, faults };
}

const { changed, faults } = faultsOf(readFileSync(0, "utf8"));
if (changed === 0) {
  console.error("kiem-diff: không có thay đổi nào để soi");
  process.exit(2);
}
for (const f of faults) console.log(f);
if (faults.length === 0) console.log(`kiem-diff: ${changed} dòng thêm, đều là chờ đứng yên, import của nó hay chú thích`);
process.exit(faults.length ? 1 : 0);
