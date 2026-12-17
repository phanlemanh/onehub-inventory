// kiem-diff: reads `git diff -U0` of the spec on stdin. The only lines a change may remove are the import of
// ./sua-trang; the only lines it may add are that import with pageReady added and the same names kept, the call
// `await pageReady(page);`, and comments. Exit 0 green, 1 red (pinned message), 2 empty diff.
import { readFileSync } from "node:fs";

const diff = readFileSync(0, "utf8").split("\n");
const IMPORT = /^import \{ ([^}]*) \} from "\.\/sua-trang";$/;
const added = [];
const removed = [];
for (const l of diff) {
  if (l.startsWith("+++") || l.startsWith("---")) continue;
  if (l.startsWith("+")) added.push(l.slice(1));
  else if (l.startsWith("-")) removed.push(l.slice(1));
}
if (added.length + removed.length === 0) {
  console.error("kiem-diff: không có thay đổi nào để soi");
  process.exit(2);
}
const names = (l) => (l.match(IMPORT)?.[1] ?? "").split(",").map((s) => s.trim()).filter(Boolean).sort();
const oldImport = removed.find((l) => IMPORT.test(l));
let bad = false;
for (const l of removed) {
  if (!IMPORT.test(l)) {
    console.error(`dòng bỏ ngoài phép: ${l}`);
    bad = true;
  }
}
for (const l of added) {
  const t = l.trim();
  if (t === "await pageReady(page);" || t.startsWith("//")) continue;
  if (IMPORT.test(l)) {
    const want = [...names(oldImport ?? ""), "pageReady"].sort().join(",");
    if (names(l).join(",") === want) continue;
  }
  console.error(`dòng thêm ngoài phép: ${l}`);
  bad = true;
}
if (bad) process.exit(1);
console.log(`kiem-diff: ${added.length} dòng thêm, ${removed.length} dòng bỏ, đều trong phép`);
