#!/usr/bin/env node
// The zero-case guard of chay.sh (copied from row 18e xoa-du-lieu-khong-sot, for row 20a cwv-nguoi-dung-that). Vitest exits 0 when its name filter matches no case, so a step
// could stay green after its cases were renamed. Reads the step's JSON results and asks every test file the step names
// for at least one passed case.
//
// Usage: node dem-ca.mjs <results.json> <the step's vitest arguments …>
import { readFileSync } from "node:fs";

/** The test files named in a step's arguments, with how many of their cases passed; a file with no result counts 0. */
export function passedByFile(results, args) {
  return args
    .filter((a) => /\.test\.tsx?$/.test(a))
    .map((file) => ({
      file,
      passed: results.testResults
        .filter((r) => r.name.endsWith(`/${file}`))
        .flatMap((r) => r.assertionResults)
        .filter((c) => c.status === "passed").length,
    }));
}

const [out, ...args] = process.argv.slice(2);
const files = passedByFile(JSON.parse(readFileSync(out, "utf8")), args);
const empty = files.filter((f) => f.passed === 0);
for (const f of files) console.log(`dem-ca: ${f.passed} ca đạt ở ${f.file}`);
if (files.length === 0 || empty.length > 0) {
  console.log(`DO dem-ca: không ca nào chạy ở ${empty.map((f) => f.file).join(", ") || "(không tệp nào)"}`);
  process.exitCode = 1;
}
