// E4's report: from Playwright's JSON report, the walks of the no-session lane that passed at each width, and a table
// of every walk's time against its budget. The times are printed, never a pass condition.
// Usage: node bao-e4.mjs <report.json>   Exit 1 when no case ran or a walk is not green.
import { readFileSync } from "node:fs";

const LANE = "may giu nut: lan khong phien";
const report = JSON.parse(readFileSync(process.argv[2], "utf8"));
const rows = [];
const walk = (suite, path) => {
  const here = suite.title ? [...path, suite.title] : path;
  for (const spec of suite.specs ?? [])
    for (const t of spec.tests ?? [])
      if (here.includes(LANE) && / × /.test(spec.title)) {
        const r = t.results.at(-1) ?? {};
        rows.push({ title: spec.title, kho: t.projectName, ok: r.status === "passed", ms: r.duration ?? 0, han: t.timeout });
      }
  for (const s of suite.suites ?? []) walk(s, here);
};
for (const s of report.suites ?? []) walk(s, []);
if (rows.length === 0) {
  console.error("chay.sh: 0 ca chay");
  process.exit(1);
}
for (const kho of ["360", "414", "1024", "1440"]) {
  const at = rows.filter((r) => r.kho === kho);
  console.log(`chay.sh: ${at.filter((r) => r.ok).length} lượt đi xanh ở ${kho} (của ${at.length})`);
}
for (const r of rows.sort((a, b) => b.ms - a.ms)) {
  const [man, vai] = r.title.split(" × ");
  console.log(`${man}|${vai}|${r.kho}  ${(r.ms / 1000).toFixed(1)} s  / ${(r.han / 1000).toFixed(0)} s${r.ok ? "" : "  ĐỎ"}`);
}
process.exit(rows.every((r) => r.ok) ? 0 : 1);
