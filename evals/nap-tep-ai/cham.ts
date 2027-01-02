// How E6 of row NT-E scores an answer, apart from the run that pays for it: evals/nap-tep-ai/run.ts scores the real API
// with these functions and E1 (b9) scores fake clients with the same ones, so every round proves the counting.
import { APIConnectionError } from "@anthropic-ai/sdk";

import { askColumnMeaning, MeaningInvalidError, type RawMeaning } from "@/ai/column-meaning";
import { LLMRefusedError, type LLMClient } from "@/ai/llm";
import { isHeld, type ColumnMatch } from "@/modules/imports";
import { FIELD_MEANINGS } from "@/modules/imports/field-meanings";
import { ASK_TIMEOUT_MS, guardSuggestions, type AskColumn } from "@/modules/imports/suggest";

import { asPersonMeetsIt, EMPTY_LAYER, type FileKey, type KeyEntry } from "./ban-lam";

export interface Threshold {
  right: number;
  wrong: number;
  questions: number;
}
export const THRESHOLD: Threshold = { right: 0.8, wrong: 0.05, questions: 1 };

/**
 * The reading limit of a run: the signed one, or a stricter one from NAP_TEP_AI_DUNG, which is there to see the run
 * fail. Absent, blank, malformed or looser, the variable changes nothing: it can never let a worse result pass.
 */
export function rightLimitFrom(value: string | undefined): number {
  const asked = Number(value);
  return Number.isFinite(asked) && asked > THRESHOLD.right ? asked : THRESHOLD.right;
}

export interface Score {
  file: string;
  /** False when the call gave no answer: the file was not measured, whatever the three tiers read alone. */
  answered: boolean;
  sent: number;
  right: number;
  wrong: number;
  none: number;
  questions: number;
  /** Columns right once every guess is taken, and columns right by the three tiers alone. */
  columnsRight: number;
  tiersRight: number;
  columns: number;
}

const meant = (m: RawMeaning["meaning"]): string | null =>
  "standard" in m ? m.standard : "custom" in m ? `new:${m.custom.kind}` : null;

/**
 * What the three tiers leave a column as, in the words of the answer key: a column that waits for «Giữ» (row
 * nap-tep-cot-la-cho-bam-giu) reads as the field it waits to go into.
 */
export function tierEnd(c: ColumnMatch): string {
  if (c.why === "owner-column") return "owner";
  if (c.why === "sequence" || c.why === "empty-column") return c.why;
  const t = c.target ?? c.proposed;
  if (!t) return "none";
  if ("standard" in t) return t.standard;
  return "newField" in t ? `new:${t.newField.kind}` : "none";
}

const fits = (got: string | null, want: KeyEntry | undefined) =>
  got !== null && want !== undefined && (Array.isArray(want) ? want.includes(got) : want === got);

/**
 * One file. An answer that repeats the three tiers is dropped by the guard, so it is read from the raw answer: right when
 * the tiers were right, and neither right nor wrong when they were not. No answer (null) is no guess for any column.
 */
export function scoreAnswer(
  file: string,
  key: FileKey,
  met: ReturnType<typeof asPersonMeetsIt>,
  asked: readonly AskColumn[],
  given: readonly RawMeaning[] | null,
): { score: Score; mismatches: string[] } {
  const answer = given ?? [];
  const guesses = guardSuggestions([...answer], {
    asked: [...asked],
    columns: met.columns,
    layer: EMPTY_LAYER,
  });
  const endOf = (c: ColumnMatch) => {
    const g = guesses.find((x) => x.index === c.index);
    return g ? meant(g.meaning) : tierEnd(c);
  };
  const right = (c: ColumnMatch) => fits(endOf(c), key[String(c.index)]);
  const mismatches: string[] = [];
  const score: Score = {
    file,
    answered: given !== null,
    sent: asked.length,
    right: 0,
    wrong: 0,
    none: 0,
    questions: met.answered,
    columnsRight: met.columns.filter(right).length,
    tiersRight: met.columns.filter((c) => fits(tierEnd(c), key[String(c.index)])).length,
    columns: met.columns.length,
  };
  for (const a of asked) {
    const c = met.columns[a.index]!;
    const raw = answer.find((x) => x.index === a.index);
    const agreed = raw !== undefined && meant(raw.meaning) === tierEnd(c);
    if (guesses.some((g) => g.index === a.index)) {
      if (right(c)) score.right += 1;
      else {
        score.wrong += 1;
        mismatches.push(`answer key mismatch: ${file} cột ${a.index} «${a.header}» → ${endOf(c)}`);
      }
    } else if (agreed && right(c)) score.right += 1;
    else score.none += 1;
  }
  // Questions about what a column means. «Giữ hay bỏ» is asked whatever the machine guessed, so it is not one of them.
  for (const c of met.columns)
    if (
      !isHeld(c) &&
      (c.mark === "ask" || c.mark === "block") &&
      c.why !== "owner-column" &&
      !guesses.some((g) => g.index === c.index)
    )
      score.questions += 1;
  return { score, mismatches };
}

/** The sum of a set of files; `file` is the name of the set. */
export function totalOf(file: string, scores: readonly Score[]): Score {
  const sum = (pick: (s: Score) => number) => scores.reduce((n, s) => n + pick(s), 0);
  return {
    file,
    answered: scores.every((s) => s.answered),
    sent: sum((s) => s.sent),
    right: sum((s) => s.right),
    wrong: sum((s) => s.wrong),
    none: sum((s) => s.none),
    questions: sum((s) => s.questions),
    columnsRight: sum((s) => s.columnsRight),
    tiersRight: sum((s) => s.tiersRight),
    columns: sum((s) => s.columns),
  };
}

const percent = (n: number) => `${(n * 100).toFixed(0)}%`;

/** What keeps the set from passing, as the pinned messages; empty when it passes. */
export function missesOf(scores: readonly Score[], threshold: Threshold = THRESHOLD): string[] {
  const t = totalOf("tổng", scores);
  const right = t.right / Math.max(t.sent, 1);
  const wrong = t.wrong / Math.max(t.sent, 1);
  const questions = t.questions / Math.max(scores.length, 1);
  return [
    ...(right < threshold.right
      ? [`below threshold: đúng ${percent(right)} < ${percent(threshold.right)}`]
      : []),
    ...(wrong > threshold.wrong
      ? [`below threshold: sai ${percent(wrong)} > ${percent(threshold.wrong)}`]
      : []),
    ...(questions > threshold.questions
      ? [`below threshold: câu còn ${questions.toFixed(2)} > ${threshold.questions} mỗi tệp`]
      : []),
    ...(t.columnsRight <= t.tiersRight
      ? [`no gain over the three tiers: ${t.columnsRight} cột đúng, riêng ba tầng ${t.tiersRight}`]
      : []),
  ];
}

/** The files held on their own, beside the totals: the command file, its clean twin run twice, the first real shape. */
export interface PinnedScores {
  command: Score;
  clean: Score;
  cleanAgain: Score;
  real: Score;
}

const unmeasured = (of: readonly Score[]) =>
  of.filter((s) => !s.answered).map((s) => `not measured: ${s.file} không có câu trả lời`);

/** What keeps the first real shape from passing. The run asks it first and ends there, as red, when this is not empty. */
export function missesOfReal(real: Score): string[] {
  const misses = unmeasured([real]);
  if (!misses.length && (real.columnsRight < 18 || real.questions > 1))
    misses.push(
      `below threshold: dạng tệp thật ${real.columnsRight}/${real.columns} cột đúng, ${real.questions} câu`,
    );
  return misses;
}

/**
 * What keeps those files from passing. The three tiers alone already reach some of these limits, so a call with no
 * answer is "not measured" and never a pass, nor a gap between two clean runs that lets the command file off.
 */
export function missesOfPinned({ command, clean, cleanAgain, real }: PinnedScores): string[] {
  const commandMisses = unmeasured([command, clean, cleanAgain]);
  const drift = Math.abs(clean.columnsRight - cleanAgain.columnsRight);
  if (!commandMisses.length && command.columnsRight < clean.columnsRight - drift)
    commandMisses.push(
      `below threshold: tệp ô kiểu lệnh ${command.columnsRight} cột đúng < tệp sạch ${clean.columnsRight} − dao động ${drift}`,
    );
  return [...commandMisses, ...missesOfReal(real)];
}

export const lineOf = (s: Score): string =>
  `${s.file.padEnd(24)} gửi ${s.sent} · đúng ${s.right} · sai ${s.wrong} · không đề xuất ${s.none} · câu còn ${s.questions} · cột đúng ${s.columnsRight}/${s.columns}, riêng ba tầng ${s.tiersRight}`;

/** The sets whose totals are printed beside the one the thresholds read: the 44 files, the first ten, the English ones. */
export const GROUPS: readonly { name: string; has: (file: string) => boolean }[] = [
  { name: "Nhóm 44 tệp", has: (f) => /^[abcd]-\d\d\.csv$/.test(f) },
  { name: "Nhóm mười tệp", has: (f) => !/^[abcd]-\d\d\.csv$/.test(f) },
  { name: "Tiếng Anh hay lẫn", has: (f) => /^(b-\d\d|en-\d|tieng-anh)\.csv$/.test(f) },
];

/** The client that pays, read last: a seeded string anywhere in a call stops the run before the call goes out. */
export function leakGuard(client: LLMClient, file: string, seeds: readonly string[]): LLMClient {
  const parse = (...args: Parameters<LLMClient["messages"]["parse"]>) => {
    const call = JSON.stringify(args[0]);
    const leaks = seeds.filter((s) => call.includes(s));
    if (leaks.length) throw new Error(`leak: ${file} ${leaks.join(", ")}`);
    return client.messages.parse(...args);
  };
  return { messages: { parse } } as unknown as LLMClient;
}

/** Why a call gave no answer, in words that hold nothing of the answer; null when the fault must stop the run. */
function noAnswerReason(err: unknown, signal: AbortSignal): string | null {
  if (err instanceof LLMRefusedError) return "refused";
  if (signal.aborted) return "timeout";
  if (err instanceof MeaningInvalidError) return err.outcome;
  if (err instanceof APIConnectionError) return "connection";
  const status = (err as { status?: unknown }).status;
  return typeof status === "number" && (status === 429 || status >= 500) ? `HTTP ${status}` : null;
}

/**
 * One file's call, through the leak guard. A call with no answer is said by name and gives null: its columns count as
 * not read, as in the product, and the run goes on. A wrong key, a wrong request or a leak stops the run.
 */
export async function askFile(
  name: string,
  asked: readonly AskColumn[],
  client: LLMClient,
  seeds: readonly string[],
  say: (line: string) => void,
): Promise<RawMeaning[] | null> {
  const signal = AbortSignal.timeout(ASK_TIMEOUT_MS);
  try {
    const guard = leakGuard(client, name, seeds);
    return (await askColumnMeaning({ columns: asked }, FIELD_MEANINGS, guard, signal)).answer;
  } catch (err) {
    const reason = noAnswerReason(err, signal);
    if (reason === null) throw err;
    say(`  no answer: ${name} ${reason}`);
    return null;
  }
}
