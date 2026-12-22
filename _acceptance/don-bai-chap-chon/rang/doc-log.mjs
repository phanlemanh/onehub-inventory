// Turns the log of one CI job into the figures E4 and E5 read. Run by hand when a run is added; the logs are not kept.
// Usage: node doc-log.mjs <vitest|e2e> <log> <run or job id> <head sha> <out.json>
// Vitest prints a case on its own only from 300 ms up, so the file keeps every test file with its number of cases, and
// every printed case. The number of cases must add up to the runner's own summary, or nothing is written.
import { readFileSync, writeFileSync } from "node:fs";
import { stripVTControlCharacters } from "node:util";

const [kind, log, id, sha, out] = process.argv.slice(2);
const lines = stripVTControlCharacters(readFileSync(log, "utf8"))
  .split("\n")
  .map((l) => l.replace(/^\ufeff?\d{4}-\d\d-\d\dT[\d:.]+Z /, ""));
const die = (m) => {
  console.error(`doc-log: ${id}: ${m}`);
  process.exit(1);
};
let data;
if (kind === "vitest") {
  const tep = {};
  const ca = {};
  let f = null;
  for (const l of lines) {
    let m = /^ ?[✓❯×↓] (\S+\.(?:test|spec)\.[cm]?[jt]sx?) \((\d+) tests?[^)]*\)(?: (\d+)ms)?/u.exec(l);
    if (m) {
      f = m[1];
      tep[f] = [Number(m[2]), Number(m[3] ?? 0)];
      continue;
    }
    m = /^\s{3,}[✓×] (.*?)\s+(\d+)ms\s*$/u.exec(l);
    if (m && f) (ca[f] ??= {})[m[1]] = Math.max(ca[f][m[1]] ?? 0, Number(m[2]));
  }
  const tong = Number(/^\s+Tests\s.*\((\d+)\)/m.exec(lines.join("\n"))?.[1] ?? die("không có dòng tổng kết"));
  const dem = Object.values(tep).reduce((s, x) => s + x[0], 0);
  if (dem !== tong) die(`cộng theo tệp ${dem} ca, vitest tổng kết ${tong}`);
  data = { luot: id, sha, tong, tep, ca };
} else {
  const ca = {};
  let dem = 0;
  for (const l of lines) {
    const m = /^\s*[✓✘]\s+\d+ \[(\w+)\] › (\S+?):\d+:\d+ › (.*?)(?: \(retry #\d+\))? \((\d+(?:\.\d+)?)(ms|s|m)\)\s*$/u.exec(l);
    if (!m) continue;
    dem += 1;
    const s = Number(m[4]) * { ms: 0.001, s: 1, m: 60 }[m[5]];
    ((ca[m[2]] ??= {})[m[3]] ??= {})[m[1]] = Math.round(s * 10) / 10;
  }
  const text = lines.join("\n");
  const so = (w) => Number(new RegExp(`^\\s+(\\d+) ${w}\\b`, "m").exec(text)?.[1] ?? 0);
  const tong = so("passed") + so("failed") + so("flaky");
  if (dem !== tong) die(`đọc ${dem} ca, Playwright tổng kết ${tong}`);
  data = { luot: id, sha, tong, ca };
}
writeFileSync(out, `${JSON.stringify(data)}\n`);
console.log(`doc-log: ${id}: ${data.tong} ca`);
