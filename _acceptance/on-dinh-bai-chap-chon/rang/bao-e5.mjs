// E5 (AC-5): read Playwright's JSON of the phone case run ten times over at 360: 20 runs (light and dark × 10), 0 failed.
// Usage: node bao-e5.mjs <e5.json>. Prints one line per colour scheme; exit 1 when a run failed, was flaky or missing.
import { readFileSync } from "node:fs";

const j = JSON.parse(readFileSync(process.argv[2], "utf8"));
const runs = [];
const walk = (s) => {
  for (const spec of s.specs ?? []) for (const t of spec.tests ?? []) for (const r of t.results ?? []) runs.push({ title: spec.title, status: r.status, ms: r.duration });
  for (const c of s.suites ?? []) walk(c);
};
for (const s of j.suites ?? []) walk(s);
let bad = 0;
for (const scheme of ["light", "dark"]) {
  const mine = runs.filter((r) => r.title.endsWith(`(${scheme})`));
  const ok = mine.filter((r) => r.status === "passed").length;
  const ms = mine.map((r) => r.ms).sort((a, b) => a - b);
  console.log(`bao-e5: ${scheme}: ${ok}/${mine.length} lượt xanh ở 360, lâu nhất ${ms.at(-1) ?? "—"} ms`);
  if (mine.length !== 10 || ok !== 10) bad += 1;
}
if (bad) {
  console.error("bao-e5: cần 10/10 lượt xanh cho mỗi chế độ màu, không thử lại");
  process.exit(1);
}
