// E5: tests/nhap-tep-qua-nhieu-dong.test.ts on the real fixture writer. Every case must pass and none be skipped, the two
// 1,600,000-row cases by name; their times are printed next to the child limit, to show the margin.
// node _acceptance/xlsx-sinh-lenh-con-treo/rang/e5.mjs
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const work = join(root, ".acceptance-runs/xlsx-sinh-lenh-con-treo", `e5-${process.pid}`);
mkdirSync(work, { recursive: true });
const report = join(work, "vitest.json");
const run = spawnSync(
  "npx",
  ["vitest", "run", "tests/nhap-tep-qua-nhieu-dong.test.ts", "--coverage.enabled=false", "--reporter=default", "--reporter=json", `--outputFile.json=${report}`],
  { cwd: root, encoding: "utf8" },
);
process.stdout.write(run.stdout);
process.stderr.write(run.stderr);
let cases = [];
try {
  cases = JSON.parse(readFileSync(report, "utf8")).testResults.flatMap((f) => f.assertionResults);
} catch (e) {
  console.error(`AC-5 HONG: no vitest report (${e instanceof Error ? e.message : e})`);
  process.exit(1);
} finally {
  rmSync(work, { recursive: true, force: true });
}
const fixture = readFileSync(join(root, "tests/fixtures/nhap-excel/xlsx-sinh.ts"), "utf8");
const limit = Number((/CHILD_LIMIT_MS = ([\d_]+)/.exec(fixture)?.[1] ?? "").replaceAll("_", ""));
const notPassed = cases.filter((c) => c.status !== "passed");
const big = ["(4) .xlsx of 1,600,000 rows", "(11b) the count of a .xlsx of 1,600,000 rows"].map((name) => [
  name,
  cases.find((c) => c.title.startsWith(name)),
]);
for (const [name, c] of big)
  console.log(`AC-5 ${name}: ${c?.status ?? "absent"} in ${Math.round(c?.duration ?? 0)} ms (child limit ${limit} ms)`);
if (run.status !== 0 || cases.length === 0 || notPassed.length > 0 || big.some(([, c]) => c?.status !== "passed")) {
  console.error(
    `AC-5 HONG: exit ${run.status}; ${cases.length} cases; not passed: ${notPassed.map((c) => `${c.title} (${c.status})`).join("; ") || "none"}`,
  );
  process.exit(1);
}
console.log(`AC-5 ok: ${cases.length}/${cases.length} cases passed, none skipped`);
