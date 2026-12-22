// E4 (AC-3): on CI, no vitest case of 10 s or more lives under the common 20 s limit once #400 is in.
// Usage: node sat-tran-vitest.mjs [--truoc]   (--truoc reads the runs without #400: the red side)
// A run is before or after #400 by the ancestry of its commit, never by a label. Exit 0 when the list is empty; 1 with one
// line per case; 2 when the figures are not enough to say anything.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";

import { caseFor, casesOf } from "./doc-ma.mjs";

const DIR = "_acceptance/don-bai-chap-chon/so-do/vitest-ci";
const SUA = "c8d30fcf9aa0c87af61b71cf66351e4da3b54e4a"; // #400: read each source file once per run
const MOC = "tools/e2e_templates/e2e-templates.test.ts"; // the slowest file: 200 s or more marks a slow runner
const NGUONG = 10_000;
const truoc = process.argv.includes("--truoc");
const loi2 = (m) => {
  console.error(`sat-tran vitest: ${m}`);
  process.exit(2);
};
const git = (...a) => execFileSync("git", a, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const has = (sha) => {
  try {
    git("cat-file", "-e", `${sha}^{commit}`);
    return true;
  } catch {
    return false;
  }
};
const coSua = (sha) => {
  try {
    git("merge-base", "--is-ancestor", SUA, sha);
    return true;
  } catch (e) {
    if (e.status === 1) return false;
    throw e;
  }
};

if (!has(SUA)) loi2(`không có commit ${SUA} của #400 trong kho — chạy git fetch origin`);
const luot = [];
for (const f of readdirSync(DIR).sort()) {
  const d = JSON.parse(readFileSync(`${DIR}/${f}`, "utf8"));
  const dem = Object.values(d.tep).reduce((s, x) => s + x[0], 0);
  if (dem !== d.tong) loi2(`lượt ${d.luot}: cộng theo tệp ${dem} ca, vitest tổng kết ${d.tong}`);
  if (!has(d.sha)) loi2(`lượt ${d.luot}: không có commit ${d.sha} trong kho — chạy git fetch origin ${d.sha}`);
  if (coSua(d.sha) !== truoc) luot.push(d);
}
const giay = (d) => Math.round((d.tep[MOC]?.[1] ?? 0) / 1000);
for (const d of luot) console.log(`lượt ${d.luot} · ${d.sha.slice(0, 9)} · ${d.tong} ca · tệp mốc ${giay(d)} s`);
if (truoc ? luot.length !== 13 : luot.length < 3) loi2(`có ${luot.length} lượt ${truoc ? "trước" : "sau"} #400, cần ${truoc ? "đúng 13" : "ít nhất 3"}`);
if (!truoc && !luot.some((d) => giay(d) >= 200)) loi2("chưa lượt nào sau #400 rơi vào máy chậm (tệp mốc từ 200 giây)");

const max = new Map();
for (const d of luot)
  for (const [f, ts] of Object.entries(d.ca))
    for (const [t, ms] of Object.entries(ts)) if (ms >= NGUONG) max.set(`${f}\u0000${t}`, Math.max(ms, max.get(`${f}\u0000${t}`) ?? 0));
const cache = {};
const errors = [];
for (const [key, ms] of [...max].sort((a, b) => b[1] - a[1])) {
  const [f, t] = key.split("\u0000");
  cache[f] ??= existsSync(f) ? casesOf(readFileSync(f, "utf8"), f, "vitest") : [];
  const c = caseFor(cache[f], t);
  if (!c) errors.push(`không thấy trong mã: ${f} · ${t} · ${(ms / 1000).toFixed(1)} s`);
  else if (!c.budget) errors.push(`dưới trần chung: ${f}:${c.line} · ${(ms / 1000).toFixed(1)} s · ${t}`);
}
// Test files the newest run never ran are named, so a new file is never read as a fast one.
const moi = luot.at(-1).tep;
const vang = git("ls-files", "*.test.ts", "*.test.tsx", "*.spec.ts")
  .split("\n")
  .filter((f) => f && !/^(tests\/(e2e|e2e-db|db)|_acceptance)\//.test(f) && !moi[f]);
if (!truoc) console.log(`tệp có trong mã mà lượt mới nhất không đo: ${vang.length ? vang.join(", ") : "không có"}`);
if (errors.length) {
  for (const e of errors) console.error(`sat-tran vitest: ${e}`);
  console.error(`sat-tran vitest: ${errors.length} ca`);
  process.exit(1);
}
console.log(`sat-tran vitest: 0 ca từ 10 giây dưới trần chung, ${luot.length} lượt (${max.size} ca từ 10 giây, đều có hạn riêng)`);
