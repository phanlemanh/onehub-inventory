// E7: the three rows of the consistency review stand in the roadmap, in order. Usage: node roadmap.mjs <file>
import { readFileSync } from "node:fs";
const rows = JSON.parse(readFileSync(process.argv[2], "utf8")).hang;
const bad = [];
const one = (code) => {
  const found = rows.filter((r) => r.ma === code);
  if (found.length !== 1) bad.push(`${code}: ${found.length} rows`);
  return found[0] ?? {};
};
const [a, b, c] = ["NQ-A", "NQ-B", "NQ-C"].map(one);
if (a.slug !== "ngan-goi-hoi-truoc-khi-bo") bad.push(`NQ-A: slug ${a.slug}`);
if (!b.dung_tren?.includes("NQ-A")) bad.push("NQ-B does not stand on NQ-A");
if (!c.dung_tren?.includes("NQ-B")) bad.push("NQ-C does not stand on NQ-B");
if (!b.bat_khi?.includes("sửa nhanh giá")) bad.push("NQ-B does not name the quick price sheet");
console.log(bad.length ? bad.join("\n") : "roadmap: NQ-A, NQ-B, NQ-C in order");
process.exit(bad.length ? 1 : 0);
