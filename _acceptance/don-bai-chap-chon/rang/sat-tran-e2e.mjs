// E5 (AC-4): on CI, no browser case of 20 s or more lives under the common 30 s limit, and the 13 places carry 90 s.
// Usage: node sat-tran-e2e.mjs [--goc <rev>] [--tep <repo path>=<copy>]... [--them <file>|<title>|<seconds>]
//   --goc reads the sources of that revision; --tep reads one source from a copy; --them adds one measured case.
// Exit 0 when nothing is missing; 1 with one «thiếu hạn riêng: …» or «hạn khác 90000: …» line per place; 2 on bad input.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";

import { caseFor, casesOf } from "./doc-ma.mjs";

const A = "_acceptance/don-bai-chap-chon";
const NGUONG = 20;
const LUOT = { 156459590771: 2457, 156744513557: 2469, 156925002509: 2513, 157073086350: 2513 };
const args = process.argv.slice(2);
const all = (n) => args.flatMap((a, i) => (a === n ? [args[i + 1]] : []));
const goc = all("--goc")[0];
const copies = Object.fromEntries(all("--tep").map((x) => x.split("=")));
const loi2 = (m) => {
  console.error(`sat-tran e2e: ${m}`);
  process.exit(2);
};
const read = (f) => {
  if (copies[f]) return readFileSync(copies[f], "utf8");
  if (goc) return execFileSync("git", ["show", `${goc}:${f}`], { encoding: "utf8", maxBuffer: 64 << 20 });
  return existsSync(f) ? readFileSync(f, "utf8") : null;
};

// file → title (last part) → the longest time any run and any size took
const max = new Map();
const put = (f, t, s) => {
  const key = `${f}\u0000${t}`;
  if (s > (max.get(key) ?? 0)) max.set(key, s);
};
for (const [luot, can] of Object.entries(LUOT)) {
  const p = `${A}/so-do/e2e-ci/${luot}.json`;
  if (!existsSync(p)) loi2(`thiếu số đo ${p}`);
  const d = JSON.parse(readFileSync(p, "utf8"));
  let dem = 0;
  for (const [f, ts] of Object.entries(d.ca))
    for (const [t, sizes] of Object.entries(ts))
      for (const s of Object.values(sizes)) {
        dem += 1;
        put(f, t, s);
      }
  if (dem !== can || d.tong !== can) loi2(`lượt ${luot} có ${dem} ca, Playwright tổng kết ${can}`);
}
if (readdirSync(`${A}/so-do/e2e-ci`).length !== 4) loi2("so-do/e2e-ci phải có đúng bốn lượt");
for (const x of all("--them")) {
  const [f, t, s] = x.split("|");
  put(f, t, Number(s));
}

// Places whose budget sits in a branch, read by hand on 22/12: every measured case of 20 s or more is in the branch
// (may-giu-nut: the three lists above the walk) or falls back on its describe's 90 s (suite.ts). A new one is a fault.
const NHANH = new Set(["tests/e2e/may-giu-nut.spec.ts 60000", "tools/e2e_templates/suite.ts 240000"]);
const cache = {};
const cases = (f) => (cache[f] ??= (() => { const t = read(f); return t === null ? [] : casesOf(t, f, "playwright"); })());
const last = (t) => t.split(" › ").pop().replace(/( @[\w-]+)+$/, "");
const errors = new Map();
const khongChac = new Map();
let cham = 0;
for (const [key, s] of max) {
  if (s < NGUONG) continue;
  cham += 1;
  const [f, t] = key.split("\u0000");
  const c = caseFor(cases(f), last(t));
  if (!c) errors.set(key, `không thấy trong mã: ${f} · ${last(t)} (${s} s)`);
  else if (!c.budget) errors.set(`${f}:${c.line}`, `thiếu hạn riêng: ${f}:${c.line} · ${s} s · ${last(t)}`);
  else if (!c.sure) khongChac.set(`${f}:${c.line} ${c.budget}`, Math.max(s, khongChac.get(`${f}:${c.line} ${c.budget}`) ?? 0));
}
for (const [cho, s] of khongChac) {
  console.log(`không chắc (hạn riêng nằm trong một nhánh): ${cho} · tới ${s} s`);
  if (!NHANH.has(cho.replace(/:\d+ /, " "))) errors.set(cho, `hạn riêng nằm trong một nhánh chưa soát: ${cho}`);
}
const muoiBa = JSON.parse(readFileSync(`${A}/rang/muoi-ba.json`, "utf8"));
const dung = [];
for (const [f, t] of muoiBa) {
  const c = caseFor(cases(f), t);
  if (c?.budget === "90000" && c.sure) dung.push(`${f}:${c.line} 90000`);
  else if (!errors.has(`${f}:${c?.line}`)) errors.set(`${f}·${t}`, `hạn khác 90000: ${f}:${c?.line ?? "?"} có ${c?.budget ?? "không"}`);
}
if (errors.size) {
  for (const e of errors.values()) console.error(`sat-tran e2e: ${e}`);
  console.error(`sat-tran e2e: ${errors.size} chỗ`);
  process.exit(1);
}
for (const d of dung) console.log(d);
console.log(`sat-tran e2e: 0 ca từ ${NGUONG} giây thiếu hạn riêng (${cham} ca từ ${NGUONG} giây, ${Object.keys(LUOT).length} lượt CI, ${dung.length} chỗ 90000)`);
