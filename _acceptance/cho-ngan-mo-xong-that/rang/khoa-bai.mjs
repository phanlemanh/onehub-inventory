// One name for a test in both kinds of Playwright output: its size, file and title path, without line number or tags
// (the list reporter prints a test's tags after its title, the JSON report keeps them apart).
import { posix } from "node:path";

const COLOURS = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, "g");
const untagged = (title) => title.replace(/(?: @[\w-]+)+$/u, "");

/** The tests of a list-reporter log: `{ file, key, skipped }`. */
export function testsOfLog(text) {
  const line = /([✓-])\s+\d+ \[([^\]]+)\] › (\S+?):\d+:\d+ › (.*?)(?: \([\d.]+(?:ms|s|m|h)\))?\s*$/u;
  return text
    .replace(COLOURS, "")
    .split("\n")
    .map((row) => line.exec(row))
    .filter(Boolean)
    .map((m) => ({ file: m[3], key: `[${m[2]}] ${m[3]} › ${untagged(m[4])}`, skipped: m[1] === "-" }));
}

/** The tests of a JSON report made from `testDir`: `{ file, key, status }`, the status of the last try. */
export function testsOfReport(report, testDir) {
  const walk = (suite, path) => [
    ...(suite.specs ?? []).flatMap((spec) => {
      const file = posix.normalize(posix.join(testDir, spec.file ?? suite.file));
      return spec.tests.map((t) => ({
        file,
        key: `[${t.projectName}] ${file} › ${untagged([...path, spec.title].join(" › "))}`,
        status: t.results.at(-1)?.status ?? "khong chay",
      }));
    }),
    ...(suite.suites ?? []).flatMap((child) => walk(child, [...path, child.title])),
  ];
  return report.suites.flatMap((suite) => walk(suite, []));
}
