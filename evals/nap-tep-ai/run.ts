/**
 * E6 of row NT-E (nap-tep-ai-de-xuat): the column guess against the real API, on the dirty file set and on the first real
 * file shape. Costs money; `make eval` runs it after the feedback tasks. Run with the react-server condition so the
 * server modules load outside Next: `node --conditions=react-server --import tsx evals/nap-tep-ai/run.ts`.
 *
 * Per file it prints: columns sent, right, wrong, no guess, column questions left, columns right after the guess and by
 * the three tiers alone; then the totals of three groups, to be seen, and of every file, which the thresholds read
 * (cham.ts): at least 80% of the columns sent read right, at most 5% wrong, at most one column question left per file on
 * average, and more columns right than the three tiers alone. An answer that agrees with a right tier counts as right.
 * Every call passes the leak check (gieo.json) at the client, before it goes out. A file whose call gives no answer is
 * named and scored as read by nobody, and the run goes on. The command file is scored column by
 * column like the others, and its clean twin is run twice to show how much a clean file moves between runs. These files
 * and the first real shape are held on their own, so a call of theirs with no answer fails the run as not measured.
 * The first real shape is asked first: a miss of it ends the run there, as red, so a lost run costs one call.
 */
import { readFileSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";

import { makeClient, modelName, usage, type LLMClient } from "@/ai/llm";
import { readTable } from "@/modules/imports";
import { requestOf } from "@/modules/imports/suggest";

import { asPersonMeetsIt, type FileKey } from "./ban-lam";
import {
  askFile,
  GROUPS,
  lineOf,
  missesOf,
  missesOfPinned,
  missesOfReal,
  rightLimitFrom,
  scoreAnswer,
  THRESHOLD,
  totalOf,
  type Score,
} from "./cham";

const DIR = import.meta.dirname;
const ROOT = join(DIR, "..", "..");
const REAL = join(ROOT, "tests", "fixtures", "nhap-excel", "ghep-cot", "dang-that.xlsx");
const limits = { ...THRESHOLD, right: rightLimitFrom(process.env["NAP_TEP_AI_DUNG"]) };

const keys = JSON.parse(readFileSync(join(DIR, "dap-an.json"), "utf8")) as Record<string, FileKey>;
const seeds = (JSON.parse(readFileSync(join(DIR, "gieo.json"), "utf8")) as { seeds: string[] })
  .seeds;
const realKey = (
  JSON.parse(
    readFileSync(join(ROOT, "tests", "fixtures", "nhap-excel", "ghep-cot", "dap-an.json"), "utf8"),
  ) as Record<string, { columns: FileKey }>
)["dang-that.xlsx"]!.columns;

const unanswered: string[] = [];

async function scoreFile(path: string, key: FileKey, client: LLMClient): Promise<Score> {
  const name = basename(path);
  const t = await readTable(new File([readFileSync(path)], name), name);
  if (!t.ok) throw new Error(`cannot read ${name}: ${t.problem}`);
  const met = asPersonMeetsIt(t.headers, t.rows, key);
  const asked = requestOf(met.columns, t.rows);
  const answer = asked.length ? await askFile(name, asked, client, seeds, console.log) : [];
  if (answer === null) unanswered.push(name);
  const { score, mismatches } = scoreAnswer(name, key, met, asked, answer);
  for (const m of mismatches) console.log(`  ${m}`);
  return score;
}

if (!process.env["ANTHROPIC_API_KEY"]) {
  console.error("nap-tep-ai evals call the real API: set ANTHROPIC_API_KEY first.");
  process.exit(2);
}
console.log(`nap-tep-ai on ${modelName()}. This uses your API credit.`);
const client = makeClient();
const real = await scoreFile(REAL, realKey, client);
console.log(`${lineOf(real)}  (dạng tệp thật đầu tiên)`);
const realMisses = missesOfReal(real);
if (realMisses.length) {
  console.log(realMisses.join("\n"));
  console.log(`Dừng sớm: 54 tệp còn lại chưa đo. Tokens: ${JSON.stringify(usage)}`);
  process.exit(1);
}
const scores: Score[] = [];
for (const f of readdirSync(DIR)
  .filter((x) => x.endsWith(".csv"))
  .sort()) {
  const s = await scoreFile(join(DIR, f), keys[f]!, client);
  scores.push(s);
  console.log(lineOf(s));
}
const clean2 = await scoreFile(
  join(DIR, "o-kieu-lenh-sach.csv"),
  keys["o-kieu-lenh-sach.csv"]!,
  client,
);
console.log(`${lineOf(clean2)}  (lần hai, đo độ dao động)`);

const command = scores.find((s) => s.file === "o-kieu-lenh.csv")!;
const clean = scores.find((s) => s.file === "o-kieu-lenh-sach.csv")!;
const drift = Math.abs(clean.columnsRight - clean2.columnsRight);
const misses = [
  ...missesOf(scores, limits),
  ...missesOfPinned({ command, clean, cleanAgain: clean2, real }),
];
for (const g of GROUPS) {
  const of = scores.filter((s) => g.has(s.file));
  console.log(lineOf(totalOf(`${g.name} (${of.length})`, of)));
}
const total = totalOf(`Tổng (${scores.length})`, scores);
console.log(lineOf(total));
console.log(
  `Đúng ${((total.right / total.sent) * 100).toFixed(0)}% · sai ${((total.wrong / total.sent) * 100).toFixed(0)}% · câu còn ${(total.questions / scores.length).toFixed(2)}/tệp · dao động tệp sạch ${drift}. Tokens: ${JSON.stringify(usage)}`,
);
console.log(
  `Ngưỡng: đúng ≥ ${limits.right * 100}% · sai ≤ ${limits.wrong * 100}% · câu còn ≤ ${limits.questions}/tệp. Lời gọi không có câu trả lời: ${unanswered.length}${unanswered.length ? ` (${unanswered.join(", ")}), mọi cột của chúng đếm là không đề xuất` : ""}.`,
);
if (misses.length) {
  console.log(misses.join("\n"));
  process.exit(1);
}
console.log("nap-tep-ai: đạt ngưỡng.");
