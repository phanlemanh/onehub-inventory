#!/usr/bin/env node
// Area check of bai-cu-doc-ma-thoat-vitest (AC-7): changed paths on stdin, one per line; names every file outside the
// row's area. VUNG_CHA holds, for the second parent of each merge commit on the branch, 1 when it is in origin/main.
import { readFileSync } from "node:fs";

const ALLOWED = new Set([
  "_acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs",
  "_acceptance/dat-va-duong-thap-tang/run-log.jsonl",
  "_acceptance/dat-va-duong-thap-tang/evidence-report.md",
]);
const inArea = (f) => ALLOWED.has(f) || f.startsWith("_acceptance/bai-cu-doc-ma-thoat-vitest/");

export function faults(files) {
  const out = files.filter((f) => !inArea(f)).map((f) => `vung: ${f}`);
  if (files.some((f) => f.startsWith("src/") || f.startsWith("tests/"))) out.push("vung: src/ hay tests/ đổi");
  return out;
}
export const staleFault = (inMain) => (inMain.some((x) => !x) ? "vung: origin/main cũ hơn nhánh" : undefined);

const main = () => {
  const stale = staleFault((process.env.VUNG_CHA ?? "").split(",").filter(Boolean).map((x) => x === "1"));
  if (stale) {
    console.log(`DO ${stale}`);
    process.exitCode = 1;
    return;
  }
  const files = readFileSync(0, "utf8").split("\n").map((l) => l.trim()).filter(Boolean);
  const out = faults(files);
  console.log(`vung: ${files.length} tệp đổi`);
  for (const f of out) console.log(`DO ${f}`);
  if (files.length === 0) console.log("DO vung: không tệp nào đổi");
  if (out.length > 0 || files.length === 0) process.exitCode = 1;
};
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) main();
