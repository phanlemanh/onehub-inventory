#!/usr/bin/env node
// The zero-case guard of chay.sh (row 18b, S4-r6 t8). Vitest exits 0 when its name filter matches no case, so a step
// could stay green after its cases were renamed. Reads the step's JSON results and asks every test file the step names
// for at least one passed case.
//
// A folder named in the arguments (E15 runs all of tests/db) asks every test file under it for at least one passed
// case, and the folder for at least one file (row 18d, S4-r1: a folder argument used to count as no file at all).
//
// Usage: node dem-ca.mjs <results.json> <the step's vitest arguments …>
import { readFileSync, statSync } from "node:fs";

const isFolder = (a) => {
  try {
    return !a.startsWith("-") && statSync(a).isDirectory();
  } catch {
    return false;
  }
};

const passedIn = (results) =>
  results.flatMap((r) => r.assertionResults).filter((c) => c.status === "passed").length;

/** The test files named in a step's arguments, with how many of their cases passed; a file with no result counts 0. */
export function passedByFile(results, args) {
  const named = args
    .filter((a) => /\.test\.tsx?$/.test(a))
    .map((file) => ({
      file,
      passed: passedIn(results.testResults.filter((r) => r.name.endsWith(`/${file}`))),
    }));
  const underFolders = args.filter(isFolder).flatMap((dir) => {
    const inside = results.testResults.filter((r) => r.name.includes(`/${dir.replace(/\/$/, "")}/`));
    if (inside.length === 0) return [{ file: `${dir} (không tệp nào)`, passed: 0 }];
    return inside.map((r) => ({ file: r.name.slice(r.name.indexOf(`/${dir.replace(/\/$/, "")}/`) + 1), passed: passedIn([r]) }));
  });
  return [...named, ...underFolders];
}

const [out, ...args] = process.argv.slice(2);
const files = passedByFile(JSON.parse(readFileSync(out, "utf8")), args);
const empty = files.filter((f) => f.passed === 0);
for (const f of files) console.log(`dem-ca: ${f.passed} ca đạt ở ${f.file}`);
if (files.length === 0 || empty.length > 0) {
  console.log(`DO dem-ca: không ca nào chạy ở ${empty.map((f) => f.file).join(", ") || "(không tệp nào)"}`);
  process.exitCode = 1;
}
