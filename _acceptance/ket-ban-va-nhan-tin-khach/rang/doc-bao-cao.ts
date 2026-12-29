// E16 of row ZL-8a: reads the report of the measure this row ran again and counts it anew, as E10 of row ZL-6 does with its own.
// Calls nothing. The samples and their checked labels are those of ZL-6; the report and the calls are of this record.
//   node --conditions=react-server --import tsx …/doc-bao-cao.ts [--pha sai-gia|bot-tin|doi-cau-lenh]
// With --pha it ends with 0 only when the broken report is refused in the words written here.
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
import {
  CALLS_NOW,
  EVIDENCE,
  EVIDENCE_NOW,
  ledgerOf,
  ownerOf,
  samplesOf,
} from "../../../evals/tra-loi-thanh-ket-qua-goi/run";
import { Purse } from "../../../evals/tra-loi-thanh-ket-qua-goi/tran";

const BREAKS: Record<string, { says: string; to: (report: Report) => void }> = {
  "sai-gia": {
    says: "wrong price suggested",
    to: (report) => void (report.results.find((r) => r.price !== null)!.price! += 1),
  },
  "bot-tin": { says: "message missing from the run", to: (report) => void report.results.pop() },
  "doi-cau-lenh": {
    says: "measured another version",
    to: (report) => void (report.words = "0"),
  },
};

const read = <T>(path: string): T => JSON.parse(readFileSync(path, "utf8")) as T;
const file = join(EVIDENCE_NOW, "do-may.json");
if (!existsSync(file)) {
  console.log("not measured yet: no evidence/do-may.json");
  process.exit(1);
}
const report = read<Report>(file);
const checked = read<LabelsChecked>(join(EVIDENCE, "nhan-soi.json"));
const { samples, hash } = samplesOf();
const missesNow = () =>
  missesOf(
    samples,
    report,
    { model: modelName(), messages: hash, ...readingHash(), mark: MEASURED },
    checked,
    {
      owner: ownerOf(),
      ledger: ledgerOf(),
      spent: new Purse(CALLS_NOW, { usd: 0, calls: 0 }).spent(),
    },
  );

const at = process.argv.indexOf("--pha");
if (at !== -1) {
  const pha = BREAKS[process.argv[at + 1] ?? ""];
  if (!pha) throw new Error(`unknown break ${process.argv[at + 1]}`);
  pha.to(report);
  const told = missesNow().some((m) => m.includes(pha.says));
  console.log(told ? `red as written: ${pha.says}` : `STAYED GREEN: ${pha.says}`);
  process.exit(told ? 0 : 1);
}
const misses = missesNow();
console.log(`${report.model}, ${report.at}, ${report.calls} calls, ${report.usd} USD`);
console.log(tableOf(samples, report.results));
console.log(misses.length ? misses.join("\n") : "PASS");
process.exit(misses.length ? 1 : 0);
