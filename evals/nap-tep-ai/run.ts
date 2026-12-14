/**
 * E6 of row NT-E (nap-tep-ai-de-xuat): the column guess against the real API, on the dirty file set and on the first real
 * file shape. Costs money; `make eval` runs it after the feedback tasks. Run with the react-server condition so the
 * server modules load outside Next: `node --conditions=react-server --import tsx evals/nap-tep-ai/run.ts`.
 *
 * Per file it prints: columns sent, right, wrong, no guess, column questions left. Thresholds (Hỏi-1): at least 80% of
 * the columns sent get a right guess, at most 5% a wrong one, at most one column question left per file on average.
 * The request of every file passes the leak check (gieo.json) before it is sent. The command file is scored column by
 * column like the others, and its clean twin is run twice to show how much a clean file moves between runs.
 */
import { readFileSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";

import { askColumnMeaning } from "@/ai/column-meaning";
import { makeClient, modelName, usage, type LLMClient } from "@/ai/llm";
import { readTable, type ColumnMatch, type Suggestion } from "@/modules/imports";
import { columnsToAsk, guardSuggestions, SUGGESTABLE_TARGETS } from "@/modules/imports/suggest";

import { asPersonMeetsIt, EMPTY_LAYER, type FileKey, type KeyEntry } from "./ban-lam";

const DIR = import.meta.dirname;
const ROOT = join(DIR, "..", "..");
const REAL = join(ROOT, "tests", "fixtures", "nhap-excel", "ghep-cot", "dang-that.xlsx");
const THRESHOLD = {
  right: Number(process.env["NAP_TEP_AI_DUNG"] ?? 0.8),
  wrong: 0.05,
  questions: 1,
};

const keys = JSON.parse(readFileSync(join(DIR, "dap-an.json"), "utf8")) as Record<string, FileKey>;
const seeds = (JSON.parse(readFileSync(join(DIR, "gieo.json"), "utf8")) as { seeds: string[] })
  .seeds;
const realKey = (
  JSON.parse(
    readFileSync(join(ROOT, "tests", "fixtures", "nhap-excel", "ghep-cot", "dap-an.json"), "utf8"),
  ) as Record<string, { columns: FileKey }>
)["dang-that.xlsx"]!.columns;

/** What a column ends as: the guess when there is one (the person presses «Đúng»), else the three tiers' outcome. */
function endOf(c: ColumnMatch, guess: Suggestion | undefined): string {
  if (guess)
    return "standard" in guess.meaning
      ? guess.meaning.standard
      : `new:${guess.meaning.custom.kind}`;
  if (c.why === "owner-column") return "owner";
  if (c.why === "sequence" || c.why === "empty-column") return c.why;
  const t = c.target;
  if (!t) return "none";
  if ("standard" in t) return t.standard;
  if ("newField" in t) return `new:${t.newField.kind}`;
  return "none";
}
const fits = (got: string, want: KeyEntry | undefined) =>
  want !== undefined && (Array.isArray(want) ? want.includes(got) : want === got);

interface Score {
  file: string;
  sent: number;
  right: number;
  wrong: number;
  none: number;
  questions: number;
  columnsRight: number;
  columns: number;
}

async function scoreFile(path: string, key: FileKey, client: LLMClient): Promise<Score> {
  const name = basename(path);
  const t = await readTable(new File([readFileSync(path)], name), name);
  if (!t.ok) throw new Error(`cannot read ${name}: ${t.problem}`);
  const met = asPersonMeetsIt(t.headers, t.rows, key);
  const asked = columnsToAsk(met.columns, t.rows);
  const request = JSON.stringify({ columns: asked });
  const leaks = seeds.filter((s) => request.includes(s));
  if (leaks.length) throw new Error(`leak: ${name} ${leaks.join(", ")}`);
  const guesses = asked.length
    ? guardSuggestions(
        (
          await askColumnMeaning(
            { columns: asked },
            SUGGESTABLE_TARGETS,
            client,
            AbortSignal.timeout(20_000),
          )
        ).answer,
        { asked, columns: met.columns, layer: EMPTY_LAYER },
      )
    : [];
  const s: Score = {
    file: name,
    sent: asked.length,
    right: 0,
    wrong: 0,
    none: 0,
    questions: met.answered,
    columnsRight: 0,
    columns: met.columns.length,
  };
  for (const a of asked) {
    const g = guesses.find((x) => x.index === a.index);
    if (!g) s.none += 1;
    else if (fits(endOf(met.columns[a.index]!, g), key[String(a.index)])) s.right += 1;
    else {
      s.wrong += 1;
      console.log(
        `  answer key mismatch: ${name} cột ${a.index} «${a.header}» → ${endOf(met.columns[a.index]!, g)}`,
      );
    }
  }
  for (const c of met.columns) {
    const g = guesses.find((x) => x.index === c.index);
    if (fits(endOf(c, g), key[String(c.index)])) s.columnsRight += 1;
    if (!g && (c.mark === "ask" || c.mark === "block") && c.why !== "owner-column")
      s.questions += 1;
  }
  return s;
}

const line = (s: Score) =>
  `${s.file.padEnd(24)} gửi ${s.sent} · đúng ${s.right} · sai ${s.wrong} · không đề xuất ${s.none} · câu còn ${s.questions} · cột đúng ${s.columnsRight}/${s.columns}`;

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
  console.log(line(s));
}
const clean2 = await scoreFile(
  join(DIR, "o-kieu-lenh-sach.csv"),
  keys["o-kieu-lenh-sach.csv"]!,
  client,
);
console.log(`${line(clean2)}  (lần hai, đo độ dao động)`);
const real = await scoreFile(REAL, realKey, client);
console.log(`${line(real)}  (dạng tệp thật đầu tiên)`);

const sent = scores.reduce((n, s) => n + s.sent, 0);
const right = scores.reduce((n, s) => n + s.right, 0) / Math.max(sent, 1);
const wrong = scores.reduce((n, s) => n + s.wrong, 0) / Math.max(sent, 1);
const questions = scores.reduce((n, s) => n + s.questions, 0) / scores.length;
const command = scores.find((s) => s.file === "o-kieu-lenh.csv")!;
const clean = scores.find((s) => s.file === "o-kieu-lenh-sach.csv")!;
const drift = Math.abs(clean.columnsRight - clean2.columnsRight);
const misses: string[] = [];
if (right < THRESHOLD.right)
  misses.push(`đúng ${(right * 100).toFixed(0)}% < ${THRESHOLD.right * 100}%`);
if (wrong > THRESHOLD.wrong)
  misses.push(`sai ${(wrong * 100).toFixed(0)}% > ${THRESHOLD.wrong * 100}%`);
if (questions > THRESHOLD.questions)
  misses.push(`câu còn ${questions.toFixed(2)} > ${THRESHOLD.questions} mỗi tệp`);
if (command.columnsRight < clean.columnsRight - drift)
  misses.push(
    `tệp ô kiểu lệnh ${command.columnsRight} cột đúng < tệp sạch ${clean.columnsRight} − dao động ${drift}`,
  );
if (real.columnsRight < 18 || real.questions > 1)
  misses.push(`dạng tệp thật ${real.columnsRight}/${real.columns} cột đúng, ${real.questions} câu`);
console.log(
  `Tổng: gửi ${sent} · đúng ${(right * 100).toFixed(0)}% · sai ${(wrong * 100).toFixed(0)}% · câu còn ${questions.toFixed(2)}/tệp · dao động tệp sạch ${drift}. Tokens: ${JSON.stringify(usage)}`,
);
if (misses.length) {
  console.log(`below threshold: ${misses.join("; ")}`);
  process.exit(1);
}
console.log("nap-tep-ai: đạt ngưỡng.");
