import "server-only";

// The column guess on the server (row NT-E): the one file of the imports module that reaches src/ai (AC-8). It picks
// the columns the three tiers leave open, builds the masked request, calls Claude once, keeps only the suggestions
// inside the closed list and the custom field rules, and writes one log line without any content of the file.
import type { RawMeaning } from "@/ai/column-meaning";
import {
  FIELD_KINDS,
  checkFieldDraft,
  fold,
  label,
  type FieldKind,
} from "@/modules/company-config";

import { isFormulaError, type ColumnMatch, type ColumnWhy, type LayerView } from "./mark";
import { isPersonHeader, redactCell } from "./redact";
import { ASK_WHYS, type SuggestedMeaning, type Suggestion } from "./suggestion";
import { STANDARD_HEADER_CONCEPTS, STANDARD_TARGETS, type StandardTarget } from "./targets";

/** At most this many distinct values of a column leave the machine (AC-2). */
export const EXAMPLE_LIMIT = 8;
/** Each value is cut to this many characters (AC-2). */
export const EXAMPLE_LENGTH = 60;

export interface AskColumn {
  index: number;
  header: string;
  why: ColumnWhy;
  candidates?: StandardTarget[];
  values: string[];
}

export interface AskRequest {
  columns: AskColumn[];
}

function examplesOf(index: number, rows: readonly (readonly string[])[]): string[] {
  const out = new Set<string>();
  for (const row of rows) {
    if (out.size >= EXAMPLE_LIMIT) break;
    const raw = (row[index] ?? "").trim();
    if (!raw || isFormulaError(raw)) continue;
    out.add(redactCell(raw).slice(0, EXAMPLE_LENGTH));
  }
  return [...out];
}

/** The columns the three tiers leave open, each with its masked examples; a column about a person sends no value. */
export function columnsToAsk(
  columns: readonly ColumnMatch[],
  rows: readonly (readonly string[])[],
): AskColumn[] {
  return columns
    .filter((c) => ASK_WHYS.has(c.why))
    .map((c) => ({
      index: c.index,
      header: c.header,
      why: c.why,
      ...(c.candidates?.length ? { candidates: [...c.candidates] } : {}),
      values: isPersonHeader(c.header) ? [] : examplesOf(c.index, rows),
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

/** The new fields the import will create for the columns other than `index`. */
function newFieldsBesides(columns: readonly ColumnMatch[], index: number): string[] {
  return columns.flatMap((c) =>
    c.index !== index && c.target && "newField" in c.target && c.why !== "field-refused"
      ? [c.target.newField.name]
      : [],
  );
}

function sameAsOutcome(meaning: SuggestedMeaning, column: ColumnMatch): boolean {
  const t = column.target;
  if (!t) return false;
  if ("standard" in meaning) return "standard" in t && t.standard === meaning.standard;
  return (
    "newField" in t &&
    fold(t.newField.name) === fold(meaning.custom.name) &&
    t.newField.kind === meaning.custom.kind
  );
}

function standardOf(
  raw: string,
  index: number,
  columns: readonly ColumnMatch[],
): SuggestedMeaning | null {
  if (!isSuggestable(raw)) return null;
  const held = columns.some(
    (c) => c.index !== index && c.target && "standard" in c.target && c.target.standard === raw,
  );
  return held ? null : { standard: raw };
}

function customOf(
  draft: { name: string; kind: string; options?: string[] },
  index: number,
  ctx: GuardContext,
  keptNames: readonly string[],
): SuggestedMeaning | null {
  if (!isKind(draft.kind)) return null;
  const options = draft.options ?? [];
  const others = [...newFieldsBesides(ctx.columns, index), ...keptNames];
  const problems = checkFieldDraft(
    { name: draft.name, kind: draft.kind, options },
    {
      liveFields: [...ctx.layer.fields, ...others.map((name, i) => ({ code: `new:${i}`, name }))],
      labels: ctx.layer.labels.map((l) => l.label),
      standardHeaders: STANDARD_HEADER_CONCEPTS.map((c) => label(c)),
    },
  );
  return problems.length
    ? null
    : { custom: { name: draft.name.trim(), kind: draft.kind, options: [...options] } };
}

/**
 * Only the suggestions inside the closed list and the custom field rules survive (AC-4): an index that was asked, a
 * standard field no other column holds, a custom field the company layer would accept, a reason that says something,
 * and never a guess that only repeats what the three tiers reached.
 */
export function guardSuggestions(raw: readonly RawMeaning[], ctx: GuardContext): Suggestion[] {
  const askedAt = new Set(ctx.asked.map((a) => a.index));
  const out: Suggestion[] = [];
  const keptNames: string[] = [];
  for (const r of raw) {
    const column = ctx.columns.find((c) => c.index === r.index);
    const reason = r.reason.trim();
    if (!askedAt.has(r.index) || !column || !reason || out.some((s) => s.index === r.index))
      continue;
    const meaning =
      "standard" in r.meaning
        ? standardOf(r.meaning.standard, r.index, ctx.columns)
        : "custom" in r.meaning
          ? customOf(r.meaning.custom, r.index, ctx, keptNames)
          : null;
    if (!meaning || sameAsOutcome(meaning, column)) continue;
    if ("custom" in meaning) keptNames.push(meaning.custom.name);
    out.push({ index: r.index, meaning, reason });
  }
  return out;
}
