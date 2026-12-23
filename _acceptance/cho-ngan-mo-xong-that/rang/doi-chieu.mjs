// E8 (AC-8): reads the Playwright JSON reports and holds every caller of the shared waits to them. Usage:
//   node doi-chieu.mjs <report of tests/e2e> <report of tests/e2e-db> <caller files…>
// A caller must be in its report with at least one passed test, and every test of its own must have passed, except one
// that the base skips too, at the same size: bo-qua-goc.txt lists those by name, read from main's CI run 50841155403 at
// 51ea28c0a. settle.spec.ts skips nothing.
import { readFileSync } from "node:fs";

import { testsOfReport } from "./khoa-bai.mjs";

const [, , e2e, e2eDb, ...callers] = process.argv;
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const atBase = new Set(
  readFileSync(new URL("bo-qua-goc.txt", import.meta.url), "utf8").split("\n").filter(Boolean),
);
const tests = [
  ...testsOfReport(read(e2e), "tests/e2e"),
  ...testsOfReport(read(e2eDb), "tests/e2e-db"),
].filter((t) => callers.includes(t.file));

const problems = [
  ...callers
    .filter((caller) => !tests.some((t) => t.file === caller && t.status === "passed"))
    .map((caller) => `khong co bai nao qua trong bao cao: ${caller}`),
  ...tests
    .filter((t) => t.status === "skipped" && !atBase.has(t.key))
    .map((t) => `bo qua ma goc khong bo qua: ${t.key}`),
  ...tests
    .filter((t) => t.status !== "passed" && t.status !== "skipped")
    .map((t) => `do: ${t.key} (${t.status})`),
];
const count = (status) => tests.filter((t) => t.status === status).length;
console.log(
  `bai cua ${callers.length} noi goi: ${tests.length} · qua ${count("passed")} · bo qua nhu goc ${count("skipped")} · sai ${problems.length}`,
);
for (const p of problems) console.error(p);
process.exit(problems.length === 0 ? 0 : 1);
