// E6 (AC-6): read vitest's JSON of the three unit files: every case passed; each listed case printed with its time
// beside its limit (60 000 ms for the cases of rang/gio-rieng.json, 20 000 ms for case (a)). Times are information.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const j = JSON.parse(readFileSync(process.argv[2], "utf8"));
const list = JSON.parse(readFileSync(join(here, "gio-rieng.json"), "utf8"));
const own = new Set([...Object.values(list.b), ...Object.values(list.c)].flat());
const A = "closing the picker while a turn is on its way stops after that turn and says what it did";
const all = j.testResults.flatMap((t) => t.assertionResults);
const failed = all.filter((a) => a.status === "failed");
for (const a of all) {
  if (own.has(a.title) || a.title === A)
    console.log(`bao-e6: ${String(Math.round(a.duration)).padStart(6)} ms / ${own.has(a.title) ? "60000" : "20000"}  ${a.title}`);
}
console.log(`bao-e6: ${all.length} ca, ${all.filter((a) => a.status === "passed").length} xanh, ${failed.length} đỏ`);
if (failed.length || all.length === 0) {
  for (const a of failed) console.error(`bao-e6: đỏ: ${a.title}`);
  process.exit(1);
}
