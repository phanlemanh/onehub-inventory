// Every axe scan in the given spec files must stand after `await dungYen(page)` inside the same function, so axe reads
// a page at rest and not a panel still fading in (row axe-cho-dung-yen, AC-1 and AC-2).
// Usage: node kiem-cho.mjs <spec file>...   exit 0 = every scan waits · 1 = a scan does not wait · 2 = bad input
// A scan is a line with `new AxeBuilder(`. Its function is the nearest line above it that opens a function body
// (`async function …(` or `= async (…) => {`, with or without a return type). Between that line and the scan there must be a line
// `await dungYen(page);`. A file with no scan at all is an error: a check that counts nothing passes on nothing.
import { readFileSync } from "node:fs";

const OPENS_FUNCTION = /(\basync\s+function\b.*\(|=\s*async\s*\([^)]*\)\s*(:\s*[^=]+)?=>\s*\{\s*$)/;
const WAITS = /^\s*await\s+dungYen\(page\);\s*$/;
const SCAN = /new\s+AxeBuilder\(/;

/** The scans of one file's text that do not wait, as "<line>" numbers (1-based), and how many scans it has. */
export function scansThatDoNotWait(text) {
  const lines = text.split("\n");
  const bad = [];
  let scans = 0;
  lines.forEach((line, i) => {
    if (!SCAN.test(line)) return;
    scans += 1;
    let waited = false;
    for (let j = i - 1; j >= 0; j -= 1) {
      if (WAITS.test(lines[j])) waited = true;
      if (OPENS_FUNCTION.test(lines[j])) break;
    }
    if (!waited) bad.push(i + 1);
  });
  return { scans, bad };
}

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error("kiem-cho: give at least one spec file");
  process.exit(2);
}
let red = false;
for (const file of files) {
  const { scans, bad } = scansThatDoNotWait(readFileSync(file, "utf8"));
  if (scans === 0) {
    console.error(`kiem-cho: không có lần quét axe nào trong ${file}`);
    process.exit(2);
  }
  for (const line of bad) {
    console.log(`axe không chờ đứng yên: ${file}:${line}`);
    red = true;
  }
  if (bad.length === 0) console.log(`kiem-cho: ${file}: ${scans} lần quét axe, cả ${scans} chờ đứng yên`);
}
process.exit(red ? 1 : 0);
