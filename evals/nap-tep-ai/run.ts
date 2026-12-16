/**
 * E6 of row NT-E (nap-tep-ai-de-xuat): the column guess against the real API, on the dirty file set and on the first real
 * file shape. Costs money; `make eval` runs it after the feedback tasks. Run with the react-server condition so the
 * server modules load outside Next: `node --conditions=react-server --import tsx evals/nap-tep-ai/run.ts`.
 *
 * Per file it prints: columns sent, right, wrong, no guess, column questions left, columns right after the guess and by
 * the three tiers alone; then the totals of three groups, to be seen, and of every file, which the thresholds read
 * (cham.ts): at least 80% of the columns sent read right, at most 5% wrong, at most one column question left per file on
 * average, and more columns right than the three tiers alone. An answer that agrees with a right tier counts as right.
 * Every call passes the leak check (gieo.json) at the client, before it goes out. The command file is scored column by
 * column like the others, and its clean twin is run twice to show how much a clean file moves between runs.
 */
import { readFileSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";

import { askColumnMeaning, MeaningInvalidError } from "@/ai/column-meaning";
import { LLMRefusedError, makeClient, modelName, usage, type LLMClient } from "@/ai/llm";
import { readTable } from "@/modules/imports";
import { FIELD_MEANINGS } from "@/modules/imports/field-meanings";
import { ASK_TIMEOUT_MS, requestOf, type AskColumn } from "@/modules/imports/suggest";

import { asPersonMeetsIt, type FileKey } from "./ban-lam";
import {
  GROUPS,
  leakGuard,
  lineOf,
  missesOf,
  scoreAnswer,
  THRESHOLD,
  totalOf,
  type Score,
} from "./cham";

const DIR = import.meta.dirname;
const ROOT = join(DIR, "..", "..");
const REAL = join(ROOT, "tests", "fixtures", "nhap-excel", "ghep-cot", "dang-that.xlsx");
const limits = { ...THRESHOLD, right: Number(process.env["NAP_TEP_AI_DUNG"] ?? THRESHOLD.right) };

const keys = JSON.parse(readFileSync(join(DIR, "dap-an.json"), "utf8")) as Record<string, FileKey>;
const seeds = (JSON.parse(readFileSync(join(DIR, "gieo.json"), "utf8")) as { seeds: string[] })
  .seeds;
const realKey = (
  JSON.parse(
    readFileSync(join(ROOT, "tests", "fixtures", "nhap-excel", "ghep-cot", "dap-an.json"), "utf8"),
  ) as Record<string, { columns: FileKey }>
)["dang-that.xlsx"]!.columns;

/** A call with no answer counts as no guess, as in the product; a wrong key, a wrong request or a leak stops the run. */
function isNoAnswer(err: unknown, signal: AbortSignal): boolean {
  const status = (err as { status?: unknown }).status;
  return (
    err instanceof LLMRefusedError ||
    err instanceof MeaningInvalidError ||
    signal.aborted ||
    (typeof status === "number" && (status === 429 || status >= 500))
  );
}

async function ask(name: string, asked: readonly AskColumn[], client: LLMClient) {
  if (!asked.length) return [];
  const signal = AbortSignal.timeout(ASK_TIMEOUT_MS);
  try {
    const guard = leakGuard(client, name, seeds);
    return (await askColumnMeaning({ columns: asked }, FIELD_MEANINGS, guard, signal)).answer;
  } catch (err) {
    if (!isNoAnswer(err, signal)) throw err;
    console.log(`  no answer: ${name} ${(err as Error).name}`);
    return [];
  }
}

async function scoreFile(path: string, key: FileKey, client: LLMClient): Promise<Score> {
  const name = basename(path);
  const t = await readTable(new File([readFileSync(path)], name), name);
  if (!t.ok) throw new Error(`cannot read ${name}: ${t.problem}`);
  const met = asPersonMeetsIt(t.headers, t.rows, key);
  const asked = requestOf(met.columns, t.rows);
  const answer = await ask(name, asked, client);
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
const real = await scoreFile(REAL, realKey, client);
console.log(`${lineOf(real)}  (dạng tệp thật đầu tiên)`);

const command = scores.find((s) => s.file === "o-kieu-lenh.csv")!;
const clean = scores.find((s) => s.file === "o-kieu-lenh-sach.csv")!;
const drift = Math.abs(clean.columnsRight - clean2.columnsRight);
const misses = missesOf(scores, limits);
if (command.columnsRight < clean.columnsRight - drift)
  misses.push(
    `below threshold: tệp ô kiểu lệnh ${command.columnsRight} cột đúng < tệp sạch ${clean.columnsRight} − dao động ${drift}`,
  );
if (real.columnsRight < 18 || real.questions > 1)
  misses.push(
    `below threshold: dạng tệp thật ${real.columnsRight}/${real.columns} cột đúng, ${real.questions} câu`,
  );
for (const g of GROUPS) {
  const of = scores.filter((s) => g.has(s.file));
  console.log(lineOf(totalOf(`${g.name} (${of.length})`, of)));
}
const total = totalOf(`Tổng (${scores.length})`, scores);
console.log(lineOf(total));
console.log(
  `Đúng ${((total.right / total.sent) * 100).toFixed(0)}% · sai ${((total.wrong / total.sent) * 100).toFixed(0)}% · câu còn ${(total.questions / scores.length).toFixed(2)}/tệp · dao động tệp sạch ${drift}. Tokens: ${JSON.stringify(usage)}`,
);
if (misses.length) {
  console.log(misses.join("\n"));
  process.exit(1);
}
console.log("nap-tep-ai: đạt ngưỡng.");
