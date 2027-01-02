import "server-only";

// The column guess on the server (row NT-E): the one file of the imports module that reaches src/ai (AC-8). It picks
// the columns the three tiers leave open, builds the masked request, calls Claude once, keeps only the suggestions
// inside the closed list and the custom field rules, and writes one log line without any content of the file.
import { readFileSync } from "node:fs";

import { askColumnMeaning, MeaningInvalidError, type RawMeaning } from "@/ai/column-meaning";
import { LLMRefusedError, makeClient, type LLMClient } from "@/ai/llm";
import {
  FIELD_KINDS,
  FIELD_LIMIT,
  checkFieldDraft,
  fold,
  label,
  type FieldKind,
} from "@/modules/company-config";

import { isFormulaError, type ColumnMatch, type ColumnWhy, type LayerView } from "./mark";
import { FIELD_MEANINGS } from "./field-meanings";
import { choicesOf, isList, wordsIn } from "./guess";
import { isPersonHeader, REDACT_MARKS, redactCell } from "./redact";
import { headerToSend, isHeaderRowSure, TEXT_MARK, valuesToSend } from "./send-rule";
import { ASK_WHYS, targetOf, type SuggestedMeaning, type Suggestion } from "./suggestion";
import { TargetSchema } from "./target-schema";
import { STANDARD_HEADER_CONCEPTS, STANDARD_TARGETS, type StandardTarget } from "./targets";

export interface AskColumn {
  index: number;
  header: string;
  why: ColumnWhy;
  candidates?: StandardTarget[];
  /** The kind of data the tiers read from every cell of a column that would become a new field. */
  kind?: FieldKind;
  values: string[];
}

export interface AskRequest {
  columns: AskColumn[];
}

/** The columns the three tiers leave open, each with the examples the send rule lets out; a column about a person sends none. */
export function columnsToAsk(
  columns: readonly ColumnMatch[],
  rows: readonly (readonly string[])[],
): AskColumn[] {
  return columns
    .filter((c) => ASK_WHYS.has(c.why))
    .map((c) => ({
      index: c.index,
      header: headerToSend(c.header),
      why: c.why,
      ...(c.candidates?.length ? { candidates: [...c.candidates] } : {}),
      ...(newFieldAt(c) ? { kind: newFieldAt(c)!.kind } : {}),
      values: isPersonHeader(c.header) ? [] : valuesToSend(c.index, rows),
    }));
}

/** The standard fields a guess may name: every target but the unit code, which only the person or a template sets. */
export const SUGGESTABLE_TARGETS: readonly StandardTarget[] = STANDARD_TARGETS.filter(
  (t) => t !== "unitCode",
);

export interface GuardContext {
  asked: readonly AskColumn[];
  columns: readonly ColumnMatch[];
  layer: LayerView;
}

const isKind = (k: string): k is FieldKind => (FIELD_KINDS as readonly string[]).includes(k);
const isSuggestable = (t: string): t is StandardTarget =>
  (SUGGESTABLE_TARGETS as readonly string[]).includes(t);

/** The new field of a column: the one a person kept, or the one it would go into once kept. */
function newFieldAt(c: ColumnMatch): { name: string; kind: FieldKind } | undefined {
  const to = c.target ?? c.proposed;
  return to && "newField" in to ? to.newField : undefined;
}

/**
 * The columns the import may make new fields of, as the three tiers leave them: the kept ones, then the waiting ones in
 * the file's order while the company has room. One past the limit takes no place from a guess (AC-6 of
 * nap-tep-ai-gioi-han-goi).
 */
function newFieldColumns(
  columns: readonly ColumnMatch[],
  layer: LayerView,
): { index: number; name: string }[] {
  const made = columns.flatMap((c) => {
    const field = c.why === "field-refused" ? undefined : newFieldAt(c);
    return field ? [{ index: c.index, name: field.name, isKept: c.target !== null }] : [];
  });
  return [...made.filter((c) => c.isKept), ...made.filter((c) => !c.isKept)].slice(
    0,
    Math.max(0, FIELD_LIMIT - layer.fields.length),
  );
}

function sameAsOutcome(meaning: SuggestedMeaning, column: ColumnMatch): boolean {
  const t = column.target ?? column.proposed;
  if (!t) return false;
  if ("standard" in meaning) return "standard" in t && t.standard === meaning.standard;
  return (
    "newField" in t &&
    fold(t.newField.name) === fold(meaning.custom.name) &&
    t.newField.kind === meaning.custom.kind
  );
}

/** Words that name the building itself, folded: a header that holds one may be the building, whatever else it says. */
const BUILDING_WORDS = ["toa", "block", "tower", "building"] as const;

/**
 * Whether a header names a row of houses («dãy») and no building. The catalog keeps such a row at the building level, so
 * Claude, told so, offers it; but the owner keeps that column of a file a field of the company's own (Hỏi-2 of
 * _acceptance/nap-tep-ghep-cot-theo-chuan, ledger line d-20261211T124623Z-21) until a row of the roadmap moves it.
 */
function isHouseRowHeader(header: string): boolean {
  const words = wordsIn(header);
  return words.includes(" day ") && !BUILDING_WORDS.some((w) => words.includes(` ${w} `));
}

function standardOf(
  raw: string,
  column: ColumnMatch,
  columns: readonly ColumnMatch[],
  keptStandards: readonly string[],
): SuggestedMeaning | null {
  if (!isSuggestable(raw) || keptStandards.includes(raw)) return null;
  if (raw === "Unit.buildingName" && isHouseRowHeader(column.header)) return null;
  const held = columns.some(
    (c) =>
      c.index !== column.index && c.target && "standard" in c.target && c.target.standard === raw,
  );
  return held ? null : { standard: raw };
}

/** The longest reason the screen draws: a reason is one sentence, and the model may echo file text in it. */
export const REASON_LENGTH = 160;

function customOf(
  draft: { name: string; kind: string; options?: string[] },
  index: number,
  ctx: GuardContext,
  kept: readonly Suggestion[],
): SuggestedMeaning | null {
  if (!isKind(draft.kind)) return null;
  const options = draft.options ?? [];
  // Each column counts once against the limit of the company's fields: by the name of its guess once it holds one for a
  // field of the company's own, else by the new field the tiers give it. A column with a guess for a standard field keeps
  // its place, and every old name stays taken, for the person may take one guess and turn the other down.
  const own = kept.flatMap((s) =>
    "custom" in s.meaning ? [{ index: s.index, name: s.meaning.custom.name }] : [],
  );
  const besides = newFieldColumns(ctx.columns, ctx.layer).filter((c) => c.index !== index);
  const isRenamed = (c: { index: number }) => own.some((o) => o.index === c.index);
  const others = [...besides.filter((c) => !isRenamed(c)), ...own].map((c) => c.name);
  const oldNames = besides.filter(isRenamed).map((c) => c.name);
  const problems = checkFieldDraft(
    { name: draft.name, kind: draft.kind, options },
    {
      liveFields: [...ctx.layer.fields, ...others.map((name, i) => ({ code: `new:${i}`, name }))],
      labels: [...ctx.layer.labels.map((l) => l.label), ...oldNames],
      standardHeaders: STANDARD_HEADER_CONCEPTS.map((c) => label(c)),
    },
  );
  return problems.length
    ? null
    : { custom: { name: draft.name.trim(), kind: draft.kind, options: [...options] } };
}

/**
 * Only the suggestions inside the closed list and the custom field rules survive (AC-4): an index that was asked, a
 * standard field no other column holds and no earlier guess took (never the building for a row of houses), a custom
 * field the company layer would accept, a reason that says something (masked by the redaction rule and cut to
 * REASON_LENGTH, since the screen draws it), and never a guess that only repeats what the three tiers reached.
 */
export function guardSuggestions(raw: readonly RawMeaning[], ctx: GuardContext): Suggestion[] {
  const askedAt = new Set(ctx.asked.map((a) => a.index));
  const out: Suggestion[] = [];
  const keptStandards: string[] = [];
  for (const r of raw) {
    const column = ctx.columns.find((c) => c.index === r.index);
    const reason = redactCell(r.reason.trim()).slice(0, REASON_LENGTH);
    if (!askedAt.has(r.index) || !column || !reason || out.some((s) => s.index === r.index))
      continue;
    const meaning =
      "standard" in r.meaning
        ? standardOf(r.meaning.standard, column, ctx.columns, keptStandards)
        : "custom" in r.meaning
          ? customOf(r.meaning.custom, r.index, ctx, out)
          : null;
    if (!meaning || sameAsOutcome(meaning, column)) continue;
    if ("standard" in meaning) keptStandards.push(meaning.standard);
    out.push({ index: r.index, meaning, reason });
  }
  return out;
}

const HIDDEN_MARKS = [...Object.values(REDACT_MARKS), TEXT_MARK].map(fold);
/** Whether a text holds a mark that stands for something hidden from Claude: such a text is never a word of the file. */
const hasHiddenMark = (text: string) => HIDDEN_MARKS.some((m) => fold(text).includes(m));

/** A control character or half of a character: no name of a field holds one, and the database refuses some of them. */
const UNWRITABLE = /[\p{Cc}\p{Cs}]/u;

/**
 * What a press of «Đúng» would write into the company's layer, read from the file and never from the answer: Claude saw
 * at most eight masked examples, so its list of choices may be short or hold a mark. A single choice gets every value
 * of the whole column. The guess is dropped, and the column stays as the three tiers left it, when
 * - the column has no value, or more than a field may hold;
 * - its values do not repeat as the three tiers ask of a list (isList): free text, which may name people in a way the
 *   redaction rule does not see, would become a list every member of the company reads;
 * - its header is about a person, or the redaction rule masks one of its values;
 * - the name of the field holds a mark, or a character no name holds;
 * - the import's own door would refuse the press (an option longer than it takes).
 * The guard has run before, unchanged: a guess it dropped (a single choice without a list) is not brought back here.
 */
function fromFile(
  kept: readonly Suggestion[],
  columns: readonly ColumnMatch[],
  rows: readonly (readonly string[])[],
): Suggestion[] {
  return kept.flatMap((s): Suggestion[] => {
    if ("standard" in s.meaning) return [s];
    const { custom } = s.meaning;
    if (hasHiddenMark(custom.name) || UNWRITABLE.test(custom.name)) return [];
    const taken = (x: Suggestion) => TargetSchema.safeParse(targetOf(x.meaning)).success;
    if (custom.kind !== "single_select") return taken(s) ? [s] : [];
    const header = columns.find((c) => c.index === s.index)?.header ?? "";
    const cells = rows
      .map((r) => r[s.index] ?? "")
      .filter((c) => c.trim() !== "" && !isFormulaError(c));
    const options = choicesOf(cells);
    const read: Suggestion = { ...s, meaning: { custom: { ...custom, options } } };
    if (isPersonHeader(header) || options.length < 1 || !isList(options, cells) || !taken(read))
      return [];
    // Last, for it reads every spelling of the column: the door has already kept each of them short.
    return [...new Set(cells)].some((c) => hasHiddenMark(redactCell(c))) ? [] : [read];
  });
}

/** The columns of one call: none when the file may have no header row, for its first row of data would go as names. */
export function requestOf(
  columns: readonly ColumnMatch[],
  rows: readonly (readonly string[])[],
): AskColumn[] {
  const headers = columns.map((c) => c.header);
  return isHeaderRowSure(headers, rows) ? columnsToAsk(columns, rows) : [];
}

/** One log line per call to Claude (design 2.6): counts and timing only, never a header, a value or a reason. */
export interface AskLog {
  outcome: "ok" | "refused" | "timeout" | "error" | "invalid" | "cut";
  sent: number;
  kept: number;
  inputTokens: number;
  outputTokens: number;
  ms: number;
}

export interface AskDeps {
  /** The client to call, or null when the server has no key: the screen then runs on the three tiers. */
  client(): LLMClient | null;
  log(line: AskLog): void;
  timeoutMs: number;
  /** How many calls a company may make in one day; 0 turns the guess off. Absent: DEFAULT_CALLS_PER_DAY. */
  callsPerDay?: number;
  /** How many open columns one call may ask about, the first of the file. Absent: DEFAULT_MAX_COLUMNS. */
  maxColumns?: number;
  /** The clock that says which day a call belongs to. Absent: the real one. */
  now?(): Date;
}

// Row NT-K (decision 0084): what the guess may cost. Forty columns take about 16 of the 20 seconds below.
export const DEFAULT_CALLS_PER_DAY = 50;
export const DEFAULT_MAX_COLUMNS = 40;
/** The largest number the counter of the day can hold (a Postgres integer). */
const LARGEST_LIMIT = 2_147_483_647;

/** A limit set on the server: a whole number from `min`, and for anything else the default, so no slip means no limit. */
export function limitOf(raw: string | undefined, min: number, fallback: number): number {
  const text = raw?.trim() ?? "";
  const value = /^[0-9]+$/.test(text) ? Number(text) : NaN;
  return value >= min && value <= LARGEST_LIMIT ? value : fallback;
}

/** A call that takes longer than this is dropped and the screen runs on the three tiers (design 2.5). */
export const ASK_TIMEOUT_MS = 20_000;

function outcomeOf(err: unknown, signal: AbortSignal): AskLog["outcome"] {
  if (err instanceof LLMRefusedError) return "refused";
  if (signal.aborted) return "timeout";
  if (err instanceof MeaningInvalidError) return err.outcome;
  return "error";
}

/**
 * The guess for the columns the three tiers left open: one call, then the guard. Every failure gives an empty list, so
 * the screen behaves as it did before the guess (AC-7). No open column, no sure header row, no client, or a limit of no
 * call a day, means no call and no log line.
 *
 * `beforeCall` runs only when a request is about to be sent: the door takes one call of the company's day there. What it
 * throws reaches the caller, and nothing is sent.
 */
export async function suggestFrom(
  read: { columns: readonly ColumnMatch[]; layer: LayerView },
  rows: readonly (readonly string[])[],
  deps: AskDeps,
  beforeCall?: () => Promise<void>,
): Promise<Suggestion[]> {
  if ((deps.callsPerDay ?? DEFAULT_CALLS_PER_DAY) < 1) return [];
  const asked = requestOf(read.columns, rows).slice(0, deps.maxColumns ?? DEFAULT_MAX_COLUMNS);
  if (!asked.length) return [];
  const client = deps.client();
  if (!client) return [];
  await beforeCall?.();
  const started = Date.now();
  const signal = AbortSignal.timeout(deps.timeoutMs);
  const line = { sent: asked.length, kept: 0, inputTokens: 0, outputTokens: 0 };
  let got: Awaited<ReturnType<typeof askColumnMeaning>>;
  try {
    got = await askColumnMeaning({ columns: asked }, FIELD_MEANINGS, client, signal);
  } catch (err) {
    // A refusal and an answer that cannot be read were paid for all the same.
    const cost =
      err instanceof MeaningInvalidError || err instanceof LLMRefusedError
        ? { inputTokens: err.inputTokens, outputTokens: err.outputTokens }
        : {};
    deps.log({ outcome: outcomeOf(err, signal), ...line, ...cost, ms: Date.now() - started });
    return [];
  }
  // Outside the try: a fault of the guard is a fault of this code, not of the call, and must not pass as an outage.
  const kept = fromFile(guardSuggestions(got.answer, { asked, ...read }), read.columns, rows);
  deps.log({
    outcome: "ok",
    ...line,
    kept: kept.length,
    inputTokens: got.inputTokens,
    outputTokens: got.outputTokens,
    ms: Date.now() - started,
  });
  return kept;
}

/**
 * A client that answers from a JSON file of suggestions, for the screen check on a running server (E7). Read only
 * outside production, so a file on a production server never stands in for Claude.
 */
function fileClient(path: string): LLMClient {
  const parse = async () => ({
    stop_reason: "end_turn",
    usage: { input_tokens: 0, output_tokens: 0 },
    parsed_output: { columns: JSON.parse(readFileSync(path, "utf8")) as RawMeaning[] },
  });
  return { messages: { parse } } as unknown as LLMClient;
}

/** The real dependencies: Claude when the server has a key, a log line on the server console, the limits of the server. */
export function defaultAskDeps(env: NodeJS.ProcessEnv = process.env): AskDeps {
  const fake = env["NODE_ENV"] !== "production" ? env["NAP_TEP_AI_GIA"] : undefined;
  return {
    client: () => (fake ? fileClient(fake) : env["ANTHROPIC_API_KEY"] ? makeClient() : null),
    log: (line) => console.info("[nap-tep-ai]", JSON.stringify(line)),
    timeoutMs: ASK_TIMEOUT_MS,
    callsPerDay: limitOf(env["IMPORT_AI_CALLS_PER_DAY"], 0, DEFAULT_CALLS_PER_DAY),
    maxColumns: limitOf(env["IMPORT_AI_MAX_COLUMNS"], 1, DEFAULT_MAX_COLUMNS),
  };
}
