#!/usr/bin/env node
// Usage: node kiem-xen-ke.mjs [so-do/xen-ke.json or a copy]
// AC-6, the before/after measure: case (a) and every case of gio-rieng.json need three runs on main ("truoc") and
// three on the branch ("sau"), alternating in time, all on one machine, each with the machine's load. Exit 0 when
// they do; 1 with «thiếu số đo xen kẽ: <ca>» or «số đo không cùng một máy» otherwise; 2 when the file is unreadable.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const file = process.argv[2] ?? join(here, "..", "so-do", "xen-ke.json");
const A = "closing the picker while a turn is on its way stops after that turn and says what it did";
const RUNS = 3;

let data;
let list;
try {
  data = JSON.parse(readFileSync(file, "utf8"));
  list = JSON.parse(readFileSync(join(here, "gio-rieng.json"), "utf8"));
} catch (error) {
  console.error(`kiem-xen-ke: không đọc được ${file}: ${error.message}`);
  process.exit(2);
}
const runs = [...data.luot].sort((x, y) => x.luc.localeCompare(y.luc));
const machines = new Set(runs.map((r) => r.may));
if (machines.size !== 1 || runs.some((r) => !r.tai)) {
  console.error(`kiem-xen-ke: số đo không cùng một máy hay thiếu tải máy: ${[...machines].join(", ")}`);
  process.exit(1);
}
const cases = [A, ...Object.values(list.b).flat(), ...Object.values(list.c).flat()];
const want = Array.from({ length: RUNS }, () => ["truoc", "sau"]).flat().join(",");
for (const ca of cases) {
  const order = runs.filter((r) => ca in r.ca).map((r) => r.cay).join(",");
  if (order !== want) {
    console.error(`kiem-xen-ke: thiếu số đo xen kẽ: ${ca} (có ${order || "không lượt nào"}, cần ${want})`);
    process.exit(1);
  }
}
console.log(`kiem-xen-ke: ${cases.length} ca, mỗi ca ${RUNS} lượt trước và ${RUNS} lượt sau xen kẽ, trên ${[...machines][0]}`);
