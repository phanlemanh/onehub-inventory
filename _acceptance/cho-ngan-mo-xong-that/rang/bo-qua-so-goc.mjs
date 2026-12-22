// Holds the skips of a run to the skips of the base, test by test. Usage:
//   node bo-qua-so-goc.mjs <list-reporter log of the base> <Playwright JSON report of this run> <testDir> [caller files…]
// A test is its size, file and title path; the line number is left out. With caller files, only those are compared.
// Exits 1 when a test is skipped here and not at the base, or a test the base passed is missing or not passed here.
import { readFileSync } from "node:fs";

import { testsOfLog, testsOfReport } from "./khoa-bai.mjs";

const [, , logPath, reportPath, testDir, ...callers] = process.argv;
const wanted = (t) => callers.length === 0 || callers.includes(t.file);

const base = testsOfLog(readFileSync(logPath, "utf8")).filter(wanted);
const run = testsOfReport(JSON.parse(readFileSync(reportPath, "utf8")), testDir).filter(wanted);
const skippedAtBase = new Set(base.filter((t) => t.skipped).map((t) => t.key));
const passedHere = new Set(run.filter((t) => t.status === "passed").map((t) => t.key));
const skippedHere = run.filter((t) => t.status === "skipped").map((t) => t.key);
const newSkips = skippedHere.filter((key) => !skippedAtBase.has(key));
const lost = [...new Set(base.filter((t) => !t.skipped).map((t) => t.key))].filter((key) => !passedHere.has(key));
const goneSkips = [...skippedAtBase].filter((key) => !skippedHere.includes(key));
console.log(`goc: ${base.length} bai, bo qua ${base.filter((t) => t.skipped).length} · luot nay: ${run.length} bai, bo qua ${skippedHere.length}`);
console.log(`bo qua moi: ${newSkips.length} · goc qua ma luot nay khong qua: ${lost.length} · goc bo qua ma luot nay khong: ${goneSkips.length}`);
for (const key of newSkips) console.error(`bo qua moi: ${key}`);
for (const key of lost) console.error(`mat bai: ${key}`);
process.exit(base.length > 0 && newSkips.length === 0 && lost.length === 0 ? 0 : 1);
