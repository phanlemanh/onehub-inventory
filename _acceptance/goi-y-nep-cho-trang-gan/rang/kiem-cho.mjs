// kiem-cho: the beforeEach of «IA-3 on a computer» waits for the page to be hydrated (pageReady) after it has read the
// column open, and before any test of the group runs. Usage: node kiem-cho.mjs <spec file>
// Exit 0 green, 1 red (pinned message), 2 nothing to measure.
import { readFileSync } from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("kiem-cho: thiếu đường tệp");
  process.exit(2);
}
const lines = readFileSync(file, "utf8").split("\n");
const at = lines.findIndex((l) => l.includes('test.describe("IA-3 on a computer"'));
if (at < 0) {
  console.error(`kiem-cho: không thấy nhóm «IA-3 on a computer» trong ${file}`);
  process.exit(2);
}
const be = lines.findIndex((l, i) => i > at && /^\s{2}test\.beforeEach\(/.test(l));
const end = be < 0 ? -1 : lines.findIndex((l, i) => i > be && /^\s{2}\}\);/.test(l));
if (be < 0 || end < 0) {
  console.error(`kiem-cho: không thấy beforeEach của nhóm IA-3 trong ${file}`);
  process.exit(2);
}
const body = lines.slice(be + 1, end);
const open = body.findIndex((l) => /toHaveAttribute\("data-state", "open"\)/.test(l));
const ready = body.findIndex((l) => /^\s*await pageReady\(page\);\s*$/.test(l));
const imported = lines.some((l) => /^import \{[^}]*\bpageReady\b[^}]*\} from "\.\/sua-trang";$/.test(l));
if (open < 0) {
  console.error(`kiem-cho: beforeEach không đọc cột mở: ${file}:${be + 1}`);
  process.exit(2);
}
if (ready < 0 || ready < open || !imported) {
  console.error(`beforeEach không chờ trang gắn xong sau khi cột mở: ${file}:${be + 1 + open + 1}`);
  process.exit(1);
}
console.log(`kiem-cho: ${file}: beforeEach của IA-3 chờ pageReady ở dòng ${be + 1 + ready + 1}, sau dòng cột mở ${be + 1 + open + 1}`);
