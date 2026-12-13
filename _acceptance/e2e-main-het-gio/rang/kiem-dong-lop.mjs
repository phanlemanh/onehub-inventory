// E1 (AC-1): dongLop closes the layer the opener opened, not the first layer on the page.
// Usage: node kiem-dong-lop.mjs <path to nut-cho-do.ts> [label]
// Exit 0 when it holds, 1 with a pinned message when it does not, 2 when there is no dongLop to read.
import { readFileSync } from "node:fs";

const [file, label = file] = process.argv.slice(2);
if (!file) {
  console.error("kiem-dong-lop: thiếu đường dẫn tệp");
  process.exit(2);
}
const lines = readFileSync(file, "utf8").split("\n");
const def = lines.findIndex((l) => /async function dongLop\s*\(/.test(l));
if (def < 0) {
  console.error(`kiem-dong-lop: không thấy dongLop trong ${label}`);
  process.exit(2);
}

// The body: from the definition to the first line that closes it at column 0.
const end = lines.findIndex((l, i) => i > def && l.startsWith("}"));
const body = lines.slice(def, end + 1).join("\n");
const takesBefore = /async function dongLop\s*\(\s*page\s*:\s*Page\s*,\s*before\s*:\s*number\s*\)/.test(
  lines[def],
);
const comparesBefore = /\.count\(\)\)\s*>\s*before/.test(body);
const waitsOnBefore = /\.nth\(\s*before\s*\)/.test(body) && !/\.first\(\)/.test(body);
if (!takesBefore || !comparesBefore || !waitsOnBefore) {
  console.error(`kiem-dong-lop: dongLop chờ lớp đầu tiên: ${label}:${def + 1}`);
  process.exit(1);
}

// Each call passes a count taken in the same loop body, before that loop's click.
const calls = [];
for (let i = 0; i < lines.length; i++) {
  const m = /await dongLop\(\s*page\s*(?:,\s*([^)]*?))?\s*\)/.exec(lines[i]);
  if (m && i !== def) calls.push({ i, arg: (m[1] ?? "").trim() });
}
if (calls.length === 0) {
  console.error(`kiem-dong-lop: không thấy lời gọi dongLop nào trong ${label}`);
  process.exit(2);
}
const bad = calls.filter(({ i, arg }) => {
  if (!/^[A-Za-z_$][\w$]*$/.test(arg)) return true;
  let loop = i;
  while (loop >= 0 && !/^\s*for\s*\(/.test(lines[loop])) loop--;
  if (loop < 0) return true;
  const counted = new RegExp(`const ${arg} = await page\\.locator\\(LAYER\\).*\\.count\\(\\)`);
  const at = lines.findIndex((l, k) => k > loop && k < i && counted.test(l));
  if (at < 0) return true;
  const clicked = lines.slice(at + 1, i).some((l) => /\.click\(/.test(l));
  const clickedBefore = lines.slice(loop + 1, at).some((l) => /\.click\(/.test(l));
  return !clicked || clickedBefore;
});
if (bad.length > 0) {
  for (const { i } of bad)
    console.error(`kiem-dong-lop: dongLop nhận số lớp không đếm trước lần bấm: ${label}:${i + 1}`);
  process.exit(1);
}
console.log(
  `kiem-dong-lop: ${label}: dongLop chờ lớp thứ before, ${calls.length} lời gọi đều truyền before`,
);
