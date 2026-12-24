// E10 of row ZL-6: reads the report of the paid measure and counts it again. Calls nothing.
//   node --conditions=react-server --import tsx …/doc-bao-cao.ts [--pha sai-gia|bot-tin|doi-cau-lenh] [--bao-cao <file>]
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { modelName } from "@/ai/llm";
import { MEASURED } from "@/modules/messaging/reply/release-marks";

import { readingHash } from "../../../evals/tra-loi-thanh-ket-qua-goi/bam";
import {
  type LabelsChecked,
  missesOf,
  type Report,
  tableOf,
} from "../../../evals/tra-loi-thanh-ket-qua-goi/cham";
import { EVIDENCE, samplesOf } from "../../../evals/tra-loi-thanh-ket-qua-goi/run";

const arg = (name: string) => {
  const at = process.argv.indexOf(name);
  return at === -1 ? undefined : process.argv[at + 1];
};
const file = arg("--bao-cao") ?? join(EVIDENCE, "do-may.json");
if (!existsSync(file)) {
  console.log("not measured yet: no evidence/do-may.json");
  process.exit(1);
}
const report = JSON.parse(readFileSync(file, "utf8")) as Report;
const labels = join(EVIDENCE, "nhan-soi.json");
const checked = existsSync(labels)
  ? (JSON.parse(readFileSync(labels, "utf8")) as LabelsChecked)
  : null;
const { samples, hash } = samplesOf();

const pha = arg("--pha");
if (pha === "sai-gia") {
  const r = report.results.find((x) => x.price !== null)!;
  r.price! += 1;
} else if (pha === "bot-tin") report.results.pop();
else if (pha === "doi-cau-lenh") report.words = "0";
else if (pha !== undefined) throw new Error(`unknown break ${pha}`);

const misses = missesOf(
  samples,
  report,
  { model: modelName(), messages: hash, ...readingHash(), mark: MEASURED },
  checked,
);
if (pha === undefined) {
  console.log(`${report.model}, ${report.at}, ${report.calls} calls, ${report.usd} USD`);
  console.log(`labels checked by: ${checked?.by ?? "nobody"}`);
  console.log(tableOf(samples, report.results));
}
console.log(misses.length ? misses.join("\n") : "PASS");
process.exit(misses.length ? 1 : 0);
