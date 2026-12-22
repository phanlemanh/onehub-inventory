// E8 (AC-8): reads the Playwright JSON reports and holds every caller of the shared waits to them. Usage:
//   node doi-chieu.mjs <report of tests/e2e> <report of tests/e2e-db> <caller files…>
// A caller must be in its report with at least one passed test, and none of its tests may end other than passed or
// skipped. A skip is allowed because the callers skip by screen size and tron-bo.sh has already proved them unchanged
// since the base; settle.spec.ts did change, so it may skip nothing.
import { readFileSync } from "node:fs";

const [, , e2e, e2eDb, ...callers] = process.argv;
const CHANGED = "tests/e2e/settle.spec.ts";

function testsOf(report, folder) {
  const out = [];
  const walk = (suite, file) => {
    const at = suite.file ?? file;
    for (const spec of suite.specs ?? [])
      for (const t of spec.tests ?? [])
        out.push({
          file: `${folder}/${at}`,
          name: `${folder}/${at} › ${spec.title} [${t.projectName}]`,
          status: t.results?.at(-1)?.status ?? "khong chay",
        });
    for (const child of suite.suites ?? []) walk(child, at);
  };
  for (const suite of JSON.parse(readFileSync(report, "utf8")).suites) walk(suite, "");
  return out;
}

const tests = [...testsOf(e2e, "tests/e2e"), ...testsOf(e2eDb, "tests/e2e-db")];
const problems = callers.flatMap((caller) => {
  const mine = tests.filter((t) => t.file === caller);
  if (!mine.some((t) => t.status === "passed")) return [`khong co bai nao qua trong bao cao: ${caller}`];
  return mine
    .filter((t) => t.status !== "passed" && (t.status !== "skipped" || caller === CHANGED))
    .map((t) => `do: ${t.name} (${t.status})`);
});
const mine = tests.filter((t) => callers.includes(t.file));
const count = (status) => mine.filter((t) => t.status === status).length;
console.log(
  `bai cua ${callers.length} noi goi: ${mine.length} · qua ${count("passed")} · bo qua theo kho man ${count("skipped")} · do ${problems.length}`,
);
for (const p of problems) console.error(p);
process.exit(problems.length === 0 ? 0 : 1);
