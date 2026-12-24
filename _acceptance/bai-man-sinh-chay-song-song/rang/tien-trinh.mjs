// E2 (AC-2): usage node tien-trinh.mjs <json report>. Reads worker and clock of every case of the generated suite at 1440:
// each group on one worker, its cases one after the other, and three groups or more at work at the same time.
import { readFileSync } from "node:fs";

const GAP_MS = 50;
const BLOCK = /^(?:cham › )?(?:man \S+|vung hieu-chuan|giao man can dang nhap)(?= › )/;
const report = JSON.parse(readFileSync(process.argv[2], "utf8"));
const bad = [];
const ran = [];
const walk = (s, path) => {
  for (const spec of s.specs ?? [])
    for (const t of spec.tests)
      for (const r of t.results) {
        const title = [...path, spec.title].join(" › ");
        if (r.retry > 0) bad.push(`có thử lại: ${title}`);
        if (r.status === "skipped") continue;
        if (r.status !== "passed") bad.push(`bài đỏ: ${title}`);
        ran.push({ title, group: BLOCK.exec(title)?.[0] ?? "?", worker: r.workerIndex, from: Date.parse(r.startTime), to: Date.parse(r.startTime) + r.duration });
      }
  for (const c of s.suites ?? []) walk(c, [...path, c.title]);
};
for (const file of report.suites) walk({ ...file, title: "" }, []);
if (ran.length <= 200) bad.push(`chỉ ${ran.length} bài chạy`);
const groups = Map.groupBy(ran, (c) => c.group);
let torn = 0;
let overlaps = 0;
for (const [g, cs] of groups) {
  if (g === "?") bad.push(`bài ngoài mọi khối: ${cs[0].title}`);
  if (new Set(cs.map((c) => c.worker)).size > 1) torn++, bad.push(`nhóm ở nhiều tiến trình: ${g}`);
  cs.sort((a, b) => a.from - b.from);
  for (let i = 1; i < cs.length; i++) if (cs[i].from < cs[i - 1].to - GAP_MS) overlaps++, bad.push(`chồng giờ trong nhóm ${g}: ${cs[i].title}`);
}
const most = Math.max(0, ...ran.map((c) => new Set(ran.filter((o) => o.from <= c.from && c.from < o.to).map((o) => o.group)).size));
if (new Set(ran.map((c) => c.worker)).size === 1) bad.push("cả bộ nằm trên 1 tiến trình");
else if (most < 3) bad.push(`cao nhất ${most} nhóm cùng lúc, cần từ 3`);
console.log(`chay: ${ran.length} bài chạy, ${groups.size} nhóm, ${torn} nhóm ở hai tiến trình, ${overlaps} cặp chồng giờ trong nhóm, cao nhất ${most} nhóm cùng lúc`);
for (const b of bad.slice(0, 20)) console.error(`KHÔNG đạt: ${b}`);
process.exit(bad.length ? 1 : 0);
