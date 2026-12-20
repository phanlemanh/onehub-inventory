// E1 (AC-1): case (a) of layer-screen opens with exactly the lines #377 gives it, so the two branches merge clean.
// Usage: node kiem-a.mjs <layer-screen.test.tsx or a copy>
// rang/a-377.txt holds the four lines from the case's `it(` line in #377's diff (copied 20/12). Exit 0 when the file
// has them in a row, once; 1 with «ca (a) khác dòng của #377: <file>:<line>» otherwise; 2 when the case is not there.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const file = process.argv[2];
const want = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "a-377.txt"), "utf8").trimEnd().split("\n");
const lines = readFileSync(file, "utf8").split("\n");
const at = lines.flatMap((l, i) => (l === want[0] ? [i] : []));
if (at.length !== 1) {
  console.error(`kiem-a: ${file}: ca (a) có ${at.length} lần, cần đúng 1`);
  process.exit(2);
}
const got = lines.slice(at[0], at[0] + want.length);
const bad = want.findIndex((l, k) => got[k] !== l);
if (bad >= 0) {
  console.error(`kiem-a: ca (a) khác dòng của #377: ${file}:${at[0] + bad + 1} — có «${(got[bad] ?? "").trim()}», cần «${want[bad].trim()}»`);
  process.exit(1);
}
console.log(`kiem-a: ${file}:${at[0] + 1}: ${want.length} dòng của ca (a) đúng như #377 (tickMany(ASSIGN_AT_ONCE + 50))`);
