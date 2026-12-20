// E1 (AC-1): case (a) of layer-screen opens with exactly the lines #377 gives it, so the two branches merge clean.
// Usage: node kiem-a.mjs [--nguon <#377's layer-screen.test.tsx> --sha <sha>] <layer-screen.test.tsx or a copy>
// The lines to match come from #377's own file when --nguon is given (chay.sh fetches the PR's head at run time);
// rang/a-377.txt, copied from the PR's diff on 20/12, is then only checked against it and must not differ. Exit 0
// when the file has the four lines in a row, once; 1 with «ca (a) khác dòng của #377: <file>:<line>» or «a-377.txt
// cũ hơn #377 <sha>»; 2 when the case is not there.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args.splice(i, 2)[1] : undefined;
};
const nguon = opt("--nguon");
const sha = opt("--sha") ?? "?";
const file = args[0];
const copy = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "a-377.txt"), "utf8").trimEnd().split("\n");
/** The lines of case (a) in a file, as many as the copy has, from its `it(` line. */
function caseLines(path) {
  const lines = readFileSync(path, "utf8").split("\n");
  const at = lines.flatMap((l, i) => (l === copy[0] ? [i] : []));
  if (at.length !== 1) {
    console.error(`kiem-a: ${path}: ca (a) có ${at.length} lần, cần đúng 1`);
    process.exit(2);
  }
  return { at: at[0], got: lines.slice(at[0], at[0] + copy.length) };
}
let want = copy;
if (nguon) {
  want = caseLines(nguon).got;
  const k = copy.findIndex((l, i) => want[i] !== l);
  if (k >= 0) {
    console.error(`kiem-a: a-377.txt cũ hơn #377 ${sha}: dòng ${k + 1} — #377 có «${want[k].trim()}»`);
    process.exit(1);
  }
  console.log(`kiem-a: a-377.txt khớp #377 ở ${sha}`);
}
const { at: start, got } = caseLines(file);
const at = [start];
const bad = want.findIndex((l, k) => got[k] !== l);
if (bad >= 0) {
  console.error(`kiem-a: ca (a) khác dòng của #377: ${file}:${at[0] + bad + 1} — có «${(got[bad] ?? "").trim()}», cần «${want[bad].trim()}»`);
  process.exit(1);
}
console.log(`kiem-a: ${file}:${at[0] + 1}: ${want.length} dòng của ca (a) đúng như #377 (tickMany(ASSIGN_AT_ONCE + 50))`);
