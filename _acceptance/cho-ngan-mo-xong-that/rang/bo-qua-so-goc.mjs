// Holds the skips of a run to the skips of the base, test by test. Usage:
//   node bo-qua-so-goc.mjs <list-reporter log of the base> <Playwright JSON report of this run> <testDir> [caller files…]
// A test is its size, file and title path; the line number is left out. With caller files, only those are compared.
// Exits 1 when a test is skipped here and not at the base, or a test the base passed is missing or not passed here.
import { readFileSync } from "node:fs";
import { posix } from "node:path";

const [, , logPath, reportPath, testDir, ...callers] = process.argv;
const COLOURS = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, "g");
// The list reporter prints a test's tags after its title, the JSON report keeps them apart: both sides drop them.
const untagged = (title) => title.replace(/(?: @[\w-]+)+$/u, "");
const wanted = (file) => callers.length === 0 || callers.includes(file);

function baseTests(text) {
  const line = /([✓-])\s+\d+ \[([^\]]+)\] › (\S+?):\d+:\d+ › (.*?)(?: \([\d.]+(?:ms|s|m|h)\))?\s*$/u;
  return text
    .replace(COLOURS, "")
    .split("\n")
    .map((row) => line.exec(row))
    .filter((m) => m && wanted(m[3]))
    .map((m) => ({ key: `[${m[2]}] ${m[3]} › ${untagged(m[4])}`, skipped: m[1] === "-" }));
}

function runTests(report) {
  const walk = (suite, file, path) => {
    const at = suite.file ? posix.normalize(posix.join(testDir, suite.file)) : file;
    const own = (suite.specs ?? []).flatMap((spec) =>
      spec.tests.map((t) => ({
        file: posix.normalize(posix.join(testDir, spec.file ?? suite.file)),
        key: `[${t.projectName}] ${posix.normalize(posix.join(testDir, spec.file ?? suite.file))} › ${untagged([...path, spec.title].join(" › "))}`,
        status: t.results.at(-1)?.status ?? "khong chay",
      })),
    );
    return [...own, ...(suite.suites ?? []).flatMap((child) => walk(child, at, [...path, child.title]))];
  };
  return report.suites.flatMap((suite) => walk(suite, "", [])).filter((t) => wanted(t.file));
}

const base = baseTests(readFileSync(logPath, "utf8"));
const run = runTests(JSON.parse(readFileSync(reportPath, "utf8")));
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
