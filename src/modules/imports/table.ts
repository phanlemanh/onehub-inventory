// A whole file marked (row 11, nhap-excel): the column matches, a mark for every cell, the rows that become listings,
// the cells kept as written, the counts, and the questions grouped by spelling — one question for every cell of one
// column written the same way, one for each code that names several units, one for the codes the catalog lacks.
import { readUnitCode } from "@/modules/catalog";
import { FIELD_LIMIT, fold, groupKey, label, valueSetOf } from "@/modules/company-config";

import { isExcelDate } from "./cell-readers";
import {
  ASKED_REASONS,
  repeatedUnits,
  withFacts,
  type AskedReason,
  type RepeatedUnit,
} from "./column-facts";
import { composedRows } from "./compose";
import { saysDealt } from "./deal-words";
import {
  contextAt,
  otherProject,
  type AboutLine,
  type ImportContext,
  type RowContext,
} from "./file-context";
import type { TableAbout, TextRowsRead } from "./group-rows";
import { isHeld, willCreate } from "./held-columns";
import {
  FORMULA_ERROR_MARK,
  importableStatus,
  isFormulaError,
  markUnit,
  markValue,
  markWhole,
  matchColumns,
  readsAsValue,
  splitOf,
  valueKey,
  cellKey,
  type CellChoice,
  type CellMark,
  type Choices,
  type ColumnMatch,
  type LayerView,
  type Mark,
  type UnitFound,
  type WithdrawnReason,
} from "./mark";
import { holdsPersonalData, type SaleSignal } from "./split-cell";
import {
  NOTE_PARTS,
  noteColumnOf,
  noteHomeOf,
  noteRule,
  readTextOf,
  type NoteHome,
} from "./split-write";
import {
  fillsOf,
  finishColumnOf,
  kindColumnOf,
  rowCellsOf,
  supplementRow,
  kindAsked,
  type Fill,
  type Supplied,
  type SupplementAnswers,
} from "./supplement";
import { DESTINATION, VALUE_CONCEPTS } from "./targets";

export {
  ASKED_REASONS,
  factsAt,
  isAskedReason,
  type AskedReason,
  type ColumnFacts,
} from "./column-facts";

/** One spelling of a value in a file: what the cells wrote, the key its answer goes under, and how many cells. */
export interface ValueSpelling {
  raw: string;
  key: string;
  cells: number;
}

/** A value a button may give, and the word the person reads on it. */
export interface ValueOption {
  value: string;
  label: string;
}

/**
 * The spellings of one value of a column the machine asks about (row NT-C2): `raw` and `key` are the leading spelling's,
 * `cells` counts the whole group.
 */
export interface ValueQuestion {
  kind: "value";
  key: string;
  column: number;
  raw: string;
  cells: number;
  why: string;
  /**
   * Every spelling of the group, the one on most cells first (a tie keeps the first met). Only on a question of a closed
   * column: a free column or a doubt asks one spelling with a typed answer, shaped as before row NT-C2.
   */
  spellings?: ValueSpelling[];
  /** The values a button may give, in the column's order; only with `spellings`. */
  options?: ValueOption[];
  /**
   * Row NT-C3 (Q11): the row (0-based) of a question one row asks of one of its cells. Its key is cellKey(row, column)
   * and its answer goes in `choices.cells`, for that row alone and never remembered.
   */
  row?: number;
}

/**
 * Row NT-C3 (Q11): the reasons a cell asks because of its own row, not its spelling — its status contested by the row's
 * sale word once the proposal is taken, a withdrawal the row gives no reason for. Each such cell is its own question.
 */
const ROW_BOUND_WHY = new Set(["proposal-against", "status-needs"]);

/**
 * The reasons a cell asks while its own word stands: a status contested by its row's sale word (Q11), and a kind of unit
 * that differs from what the file is about (row NT-D, AC-8).
 */
const STANDS_WHY = new Set(["proposal-against", "context-differs"]);

/** The value a cell writes on Apply: none for a cell that asks, except one whose own word stands until it is answered. */
export const writtenValueOf = (cell: CellMark): CellMark["value"] =>
  cell.mark === "ask" && !STANDS_WHY.has(cell.why) ? null : cell.value;

/**
 * A person's answer for one row's cell (Q11): a value the column may take, given as the value or typed as its label.
 * Anything else is no answer, and the cell keeps asking.
 */
function rowAnswerOf(
  choices: Choices,
  r: number,
  column: ColumnMatch,
  layer: LayerView,
): CellChoice | undefined {
  const answer = choices.cells?.[cellKey(r, column.index)];
  if (!answer) return undefined;
  if (answer.value === null) return { value: null };
  const said = answer.value;
  const option = optionsOf(column.target, layer).find(
    (o) => o.value === said || groupKey(o.label) === groupKey(said),
  );
  if (!option) return undefined;
  // Row NT-S: a reason counts with the status it explains, and with no other.
  return option.value === "Withdrawn" && answer.reason
    ? { value: option.value, reason: answer.reason }
    : { value: option.value };
}

/** The reasons a closed column asks with: the group is answered by a button for every spelling at once. */
const GROUPED_WHY = new Set(["unknown-value", "kept-as-written"]);

/** The values a closed column takes, for its buttons: a standard set, the directions, or an own single choice. */
function optionsOf(target: ColumnMatch["target"], layer: LayerView): ValueOption[] {
  if (!target) return [];
  if ("standard" in target) {
    const concepts = VALUE_CONCEPTS[target.standard];
    // A status button the import cannot set would change no cell (S4-r2 t4).
    if (concepts)
      return Object.entries(concepts)
        .filter(
          ([value]) => target.standard !== "Listing.standardStatus" || importableStatus(value),
        )
        .map(([value, concept]) => ({ value, label: label(concept) }));
    if (target.standard === "Unit.directionFaces")
      return (valueSetOf(target.standard, []) ?? []).map((v) => ({ value: v, label: v }));
    return [];
  }
  if ("custom" in target) {
    const field = layer.fields.find((f) => f.code === target.custom);
    return field?.kind === "single_select"
      ? field.options.map((o) => ({ value: o, label: o }))
      : [];
  }
  return [];
}

export type Question =
  | { kind: "column"; column: number; header: string; why: string }
  | ValueQuestion
  /** Row NT-C: one unit on several rows (0-based), and the row taken for it. */
  | ({ kind: "unit-repeated" } & RepeatedUnit)
  | { kind: "unit-many"; code: string; unitKeys: string[]; cells: number }
  | { kind: "unit-missing"; codes: string[]; cells: number }
  | ProposalQuestion;

/**
 * Row NT-C3 (AC-3, AC-4): one question for every row the import creates whose cells say the unit is sold. `rows` are the
 * rows (0-based), `cells` the cells that say it, `against` the rows whose status column says otherwise.
 */
export interface ProposalQuestion {
  kind: "status-proposal";
  signal: SaleSignal;
  rows: number[];
  cells: number;
  against: number[];
}

/** What a yes to the sale proposal sets on a row: Withdrawn, sold elsewhere (Hỏi-2). */
export const SOLD_ELSEWHERE = {
  standardStatus: "Withdrawn",
  withdrawnReason: "sold_elsewhere",
} as const;

export interface RowOutcome {
  /** create: becomes a listing · listed: the unit already has an open listing (Hỏi-6) · skipped · blocked */
  fate: "create" | "listed" | "skipped" | "blocked";
  unit: { unitKey: string } | { pendingUnitId: string } | { newPending: string } | null;
  /** Row nap-tep-cot-la-cho-bam-giu: blocked by nothing but the columns that wait for a person (willCreate). */
  waits?: true;
  /** Row NT-C3: the parts of the row's split cells no column read, in column order, joined by «, ». */
  note?: string;
  /** Row NT-C3: a split cell of the row says the unit is sold; a person still decides (Task 4). */
  proposal?: SaleSignal;
  /**
   * Row NT-C3: the person said yes to the row's proposal and its status column does not say otherwise. Row NT-S: or the
   * person gave the reason of a withdrawal the file gives none for.
   */
  statusTaken?: { standardStatus: "Withdrawn"; withdrawnReason: WithdrawnReason };
  /** Row NT-D: what holds for a row the import creates, and what the row takes of it besides its own cells. */
  context?: RowContext;
  settled?: Supplied;
}

/** The file's status column, where a contested row's own word is read (row NT-C3); -1 when the file has none. */
export function statusColumnOf(marked: Pick<MarkedTable, "columns">): number {
  return marked.columns.findIndex(
    (c) => !!c.target && "standard" in c.target && c.target.standard === "Listing.standardStatus",
  );
}

export interface MarkedTable {
  columns: ColumnMatch[];
  cells: CellMark[][];
  rows: RowOutcome[];
  counts: Record<Mark, number>;
  createCount: number;
  /** Cells kept as written on the import's record: exactly keptCellsOf, the rule the write stores. */
  keptCount: number;
  /** Rows that make no listing because their unit code names several units and nobody chose one. */
  notCreatedCount: number;
  canApply: boolean;
  questions: Question[];
  /**
   * Row nap-tep-cot-la-cho-bam-giu: how many more custom fields the company can hold after the ones kept here, and the
   * names of its own fields the file's columns go into, or would once kept, by code.
   */
  customFields: { room: number; names: Record<string, string> };
  /** Row NT-D: what the file is about, the rows of words, and what the machine supplies; absent when nothing was sent. */
  about?: {
    contexts: readonly ImportContext[];
    lines: AboutLine[];
    groupRows: TextRowsRead;
    noteRows: TextRowsRead;
    fills: Fill[];
  };
}

export interface TableInput {
  headers: readonly string[];
  rows: readonly (readonly string[])[];
}

export interface TableContext {
  layer: LayerView;
  today: string;
  /** What the server found for each unit code, keyed by fold(code). */
  units: ReadonlyMap<string, UnitFound>;
  /** Units (catalog unit keys or pending unit ids) that already have an open listing in the company. */
  listed: ReadonlySet<string>;
  /**
   * Row NT-B (S4-r1 t1/t3): the columns as the whole file was marked when the import opened. A batch of an open import
   * is a slice of the file, so it reuses them instead of guessing the columns again from its own rows.
   */
  columns?: readonly ColumnMatch[];
  /** Row NT-D: what the file is about. Absent, every row is marked as before. */
  about?: TableAbout;
}

const unitColumn = (columns: readonly ColumnMatch[]) =>
  columns.find((c) => c.target && "standard" in c.target && c.target.standard === "unitCode")
    ?.index ?? -1;

/** The unit a row names: the mark of its code, the unit it stands for and one id for every way of writing it. */
interface UnitRead {
  mark: CellMark;
  unit: RowOutcome["unit"];
  id: string | null;
}

/**
 * Row NT-C: a code nobody knows and no form of the catalog reads is examined before it makes a pending unit: a day Excel
 * made of it names no unit.
 */
function notACode(code: string): string | null {
  if ("form" in readUnitCode(code)) return null;
  return isExcelDate(code) ? "excel-date" : null;
}

function readUnit(code: string, ctx: TableContext, choices: Choices): UnitRead {
  const found = ctx.units.get(fold(code));
  const unknown = !found || found.kind === "none";
  const choice = choices.units[fold(code)];
  const skipped = choice !== undefined && "skipRow" in choice;
  const why = unknown && !skipped && code.trim() !== "" ? notACode(code) : null;
  if (why) return { mark: { mark: "ask", value: null, why }, unit: null, id: null };
  const mark = markUnit(code, found, choice);
  if (mark.why === "not-in-catalog" || mark.why === "pending-new")
    return { mark, unit: { newPending: code.trim() }, id: `new:${fold(code)}` };
  if (typeof mark.value !== "string") return { mark, unit: null, id: null };
  if (mark.why === "pending") return { mark, unit: { pendingUnitId: mark.value }, id: mark.value };
  return found?.kind === "catalog"
    ? { mark, unit: { unitKey: mark.value }, id: mark.value }
    : { mark, unit: null, id: null };
}

/** Whether the unit a code finds stands in another project than its row says; a unit a person chose is not questioned. */
function standsElsewhere(
  code: string,
  ctx: TableContext,
  choices: Choices,
  context: RowContext,
): boolean {
  const found = ctx.units.get(fold(code));
  if (!found || found.kind === "none" || choices.units[fold(code)] !== undefined) return false;
  return !!found.project && !!context.project && otherProject(found.project, context.project);
}

const asksAs = (why: string, value: CellMark["value"] = null): CellMark => ({
  mark: "ask",
  value,
  why,
});

/** The note of a row: the note parts of its split cells, in column order (Task 3). */
const noteOf = (row: readonly CellMark[]): string =>
  row.flatMap((c) => c.split?.note ?? []).join(NOTE_PARTS);

/**
 * A note the field cannot keep keeps every cell that adds to it whole (Tasks 3 and 5): the cell is read whole, exactly as
 * before row NT-C3, and answered by the whole cell, so no part of it is lost (S4 round 1). `noteRule` says why the note
 * was not kept: the field cannot hold it after what the file wrote in the note's own column, or there is no field for it.
 */
function keepNoteWhole(
  row: CellMark[],
  home: NoteHome,
  original: string,
  whole: (at: number) => CellMark,
): void {
  const rule = noteRule(
    row.flatMap((c) => c.split?.note ?? []),
    home,
    original,
  );
  if (!rule || "note" in rule) return;
  row.forEach((c, i) => {
    // «đã cọc» still counts on a cell read whole (AC-3): the preview counts the cells that say it, wherever the note goes.
    if (c.split && c.split.note.length > 0)
      row[i] = c.deposit ? { ...whole(i), deposit: true } : whole(i);
  });
}

/**
 * A cell a row rule replaces keeps the parts its split gave: its note parts, its sale word and its «đã cọc» still reach
 * the row's note, the proposal and the count (AC-2, AC-3). The row's note and signal are read after these rules, so a
 * replacement without the split loses that text (S4 round 3, t3). Row NT-S: it also keeps the status a taught word
 * names, or the question of that word would go away once the row is answered.
 */
const keepingParts = (before: CellMark, after: CellMark): CellMark => ({
  ...after,
  ...(before.split ? { split: before.split } : {}),
  ...(before.deposit ? { deposit: true } : {}),
  ...(before.names ? { names: before.names } : {}),
});

/**
 * A formula's error stays as it was read whatever a rule of its row says (row NT-H, AC-1): it is no word of the file, so
 * nothing is asked about it, and the import's record keeps it. A rule that writes over a cell already read asks this first,
 * unless only a cell with a value or a split can reach it.
 */
const isErrorCell = (cell: CellMark) => cell.why === FORMULA_ERROR_MARK.why;

/** A row's note and signal, as its outcome carries them. */
function splitOutcome(row: readonly CellMark[]): Pick<RowOutcome, "note" | "proposal"> {
  const note = noteOf(row);
  const sold = row.some((c) => c.split?.signal === "sold");
  return { ...(note ? { note } : {}), ...(sold ? { proposal: "sold" as const } : {}) };
}

/**
 * Row NT-S (AC-4): the company's spellings without those that would put a dealt unit on sale, whoever taught them. The
 * same layer when there is none: the index of the spellings is built once per list (cell-value.ts).
 */
export function withoutDealtOnSale(layer: LayerView): LayerView {
  const putsOnSale = (a: LayerView["aliases"][number]) =>
    a.field === "Listing.standardStatus" && a.value === "Active" && saysDealt(a.raw);
  return layer.aliases.some(putsOnSale)
    ? { ...layer, aliases: layer.aliases.filter((a) => !putsOnSale(a)) }
    : layer;
}

const NO_TEXT_ROWS: TextRowsRead = { count: 0, example: "" };

/** The context that says the price unit of the file, or the remembered one alone. */
const priceContext = (about: TableContext["about"]) =>
  about?.contexts.find((c) => c.scope === "file" && (c.priceUnit ?? c.priceBefore));

/** The columns of a whole file with their facts. A row of words alone says nothing of the columns it stands in. */
function matchedWhole(input: TableInput, ctx: TableContext, choices: Choices): ColumnMatch[] {
  const textRows = ctx.about?.textRows ?? [];
  const words = new Set(textRows);
  const price = priceContext(ctx.about);
  const rows =
    words.size > 0 ? input.rows.map((r, i) => (words.has(i) ? r.map(() => "") : r)) : input.rows;
  const columns = withFacts(
    matchColumns(input.headers, ctx.layer, choices, input.rows),
    rows,
    {
      layer: ctx.layer,
      today: ctx.today,
      values: choices.values,
      readsPart: (target, part) => readsAsValue(target, part, ctx),
      priceRemembered:
        price?.priceBefore ?? (price?.source === "work-area" ? price.priceUnit : undefined),
      priceAs: price?.priceUnit && {
        unit: price.priceUnit,
        guessed:
          price.source === "person"
            ? false
            : price.source === "work-area"
              ? "from-past"
              : "from-column",
      },
    },
    isFormulaError,
  );
  if (words.size === 0) return columns;
  const unitAt = unitColumn(columns);
  return columns.map((c) =>
    c.index === unitAt ? { ...c, facts: { ...c.facts, textRows: [...textRows] } } : c,
  );
}

/** What one row takes of its context, and its cell of kinds after the person's answer or before it (AC-8). */
function settledRow(
  context: RowContext,
  raw: readonly string[],
  row: readonly CellMark[],
  at: { kind: number; finish: number },
  answers: SupplementAnswers,
  isWaiting: boolean,
): { settled: Supplied; kind: CellMark | null } {
  const own = rowCellsOf(raw, row, at.kind, at.finish);
  const { kind, ...rest } = supplementRow(context, own, answers);
  if (kind?.source === "Typed")
    return {
      settled: { ...rest, kind },
      kind: { mark: "fixed", value: kind.value, why: "chosen" },
    };
  // The catalog has the kind of its own unit, so nothing is supplied over it.
  return {
    settled: { ...rest, ...(kind && isWaiting ? { kind } : {}) },
    kind: kindAsked(context, own, answers),
  };
}

/** Mark a whole table. Same input, same output, on the screen and on the server. */
export function markTable(input: TableInput, given: TableContext, choices: Choices): MarkedTable {
  const ctx = { ...given, layer: withoutDealtOnSale(given.layer) };
  const { about } = ctx;
  const matched = ctx.columns
    ? ctx.columns.map((c) => ({ ...c }))
    : matchedWhole(input, ctx, choices);
  // Row NT-B, GH5: a composed unit code stands in its stack column for every reader below.
  const table = { headers: input.headers, rows: composedRows(matched, input.rows) };
  const unitAt = unitColumn(matched);
  const skips = new Set(choices.skipRows);
  // Row NT-D: the rows of words make no unit. A batch reads them from the facts pinned when the import opened.
  const words = new Set(matched[unitAt]?.facts?.textRows);
  const contextOf = (r: number) => contextAt(about?.contexts ?? [], r, input.rows[r]!);
  const units = table.rows.map((raw, r): UnitRead | null => {
    const column = matched[unitAt];
    const code = raw[unitAt] ?? "";
    if (!column || column.mark === "block" || skips.has(r) || words.has(r)) return null;
    if (isFormulaError(code)) return { mark: { ...FORMULA_ERROR_MARK }, unit: null, id: null };
    const read = readUnit(code, ctx, choices);
    return about && standsElsewhere(code, ctx, choices, contextOf(r))
      ? { mark: asksAs("other-project"), unit: null, id: null }
      : read;
  });
  // Row NT-C: one unit named on several rows makes one listing. The whole file decides which row, once; a batch reads
  // the rows left out from the facts pinned when the import opened. A unit that has an open listing keeps its own reason.
  const named = units.flatMap((u, row) =>
    u?.id && !ctx.listed.has(u.id) ? [{ row, id: u.id, code: table.rows[row]![unitAt]! }] : [],
  );
  const repeated = repeatedUnits(named, choices.values, (code) => valueKey(unitAt, code));
  const leftRows = ctx.columns
    ? (matched[unitAt]?.facts?.leftRows ?? [])
    : repeated.flatMap((g) => g.rows.filter((r) => r !== g.picked)).toSorted((a, b) => a - b);
  const columns =
    ctx.columns || leftRows.length === 0
      ? matched
      : matched.map((c) => (c.index === unitAt ? { ...c, facts: { ...c.facts, leftRows } } : c));
  const left = new Set(leftRows);
  const at = (t: string) =>
    columns.findIndex((c) => c.target && "standard" in c.target && c.target.standard === t);
  const statusAt = at("Listing.standardStatus");
  const reasonAt = at("Listing.withdrawnReason");
  // Row NT-C3, Task 5: where the rows' notes go, and the column whose text they follow.
  const home = noteHomeOf(ctx.layer, columns);
  const noteAt = columns.find((c) => c.index === noteColumnOf(home, columns));
  const seen = new Set<string>();
  const cells: CellMark[][] = [];
  const rows: RowOutcome[] = [];
  const sold = { rows: [] as number[], cells: 0, against: [] as number[] };
  const suppliedAt = { kind: kindColumnOf(columns), finish: finishColumnOf(columns) };
  /** The rows as they were read, before an answer about a kind replaced a cell: what the block is counted on. */
  const asRead: CellMark[][] = [];
  /**
   * The status cell of a row against its own sale word once the proposal is taken (Q11). No answer: it asks, and keeps
   * the status the file wrote — a reading the column's answer to its spelling made is not the file's, as that question
   * never asked about this row. An answer of none keeps that reading and asks no more; «Withdrawn» takes the proposal
   * for this row; another value the column takes is this row's status.
   */
  const contestedStatus = (r: number, cell: CellMark): { cell: CellMark; taken: boolean } => {
    // A cell reads as chosen only where it asked before the answer, with no value of its own (cell-value.ts).
    const asWritten: CellMark =
      cell.why === "chosen" ? { mark: "ask", value: null, why: "unknown-value" } : cell;
    const answer = rowAnswerOf(choices, r, columns[statusAt]!, ctx.layer);
    if (!answer)
      return { cell: { ...asWritten, mark: "ask", why: "proposal-against" }, taken: false };
    if (answer.value === null) return { cell: asWritten, taken: false };
    return {
      cell: { mark: "fixed", value: answer.value, why: "chosen" },
      taken: answer.value === SOLD_ELSEWHERE.standardStatus,
    };
  };
  /** Row NT-S (AC-7): what a row that takes the proposal is written with: the person's reason for it, else the proposal's. */
  const withdrawnBy = (r: number): Required<Pick<RowOutcome, "statusTaken">> => {
    const person =
      statusAt >= 0 ? rowAnswerOf(choices, r, columns[statusAt]!, ctx.layer)?.reason : undefined;
    return {
      statusTaken: person ? { ...SOLD_ELSEWHERE, withdrawnReason: person } : SOLD_ELSEWHERE,
    };
  };
  table.rows.forEach((raw, r) => {
    if (skips.has(r)) {
      cells.push(columns.map(() => ({ mark: "keep", value: null, why: "row-skipped" })));
      asRead.push(cells.at(-1)!);
      rows.push({ fate: "skipped", unit: null });
      return;
    }
    if (words.has(r)) {
      cells.push(
        columns.map((c) => ({
          mark: "keep",
          value: null,
          why: (raw[c.index] ?? "").trim() === "" ? "empty" : "context-row",
        })),
      );
      asRead.push(cells.at(-1)!);
      rows.push({ fate: "skipped", unit: null });
      return;
    }
    const row: CellMark[] = columns.map((c) => {
      const text = raw[c.index] ?? "";
      if (c.mark === "block") return { mark: "block", value: null, why: c.why };
      if (c.index === unitAt) return units[r]!.mark;
      if (isFormulaError(text)) return { ...FORMULA_ERROR_MARK };
      if (!c.target) {
        if (text.trim() === "") return { mark: "keep", value: null, why: "empty" };
        return asksAs(c.why);
      }
      const read = { layer: ctx.layer, today: ctx.today, facts: c.facts, row: r };
      // A split cell is answered by the text its column read, never by the whole cell (Review Focus 1).
      const split = splitOf(c.target, text, read);
      const asked = split?.split ? split.read : text;
      return markValue(c.target, text, {
        ...read,
        choice: choices.values[valueKey(c.index, asked)],
      });
    });
    const original = noteAt
      ? readTextOf(noteAt, raw[noteAt.index] ?? "", r, { layer: ctx.layer, today: ctx.today })
      : "";
    keepNoteWhole(row, home, original, (at) => {
      const c = columns[at]!;
      const text = raw[c.index] ?? "";
      return markWhole(c.target!, text, {
        layer: ctx.layer,
        today: ctx.today,
        facts: c.facts,
        row: r,
        choice: choices.values[valueKey(c.index, text)],
      });
    });
    // What the file's status column says, before the rules below change the cell. A formula's error says nothing (row
    // NT-H, AC-1): it is never against the row's sale word, asks nothing and stays on the record as written.
    const statusSpeaks = statusAt >= 0 && !isErrorCell(row[statusAt]!);
    let written = statusSpeaks && (raw[statusAt] ?? "").trim() !== "" ? row[statusAt] : undefined;
    // Withdrawn needs a reason (row 4 statusNeeds): without a reason cell the status cell asks, for this row alone (Q11).
    const status = statusAt >= 0 ? row[statusAt] : undefined;
    // Row NT-S: the reason a person gave for this row, read only where the file gives none (AC-7).
    let personReason: WithdrawnReason | null = null;
    if (status && status.value === "Withdrawn" && (reasonAt < 0 || row[reasonAt]!.value === null)) {
      const answer = rowAnswerOf(choices, r, columns[statusAt]!, ctx.layer);
      personReason = answer?.reason ?? null;
      row[statusAt] = keepingParts(
        status,
        answer?.value && (answer.value !== "Withdrawn" || personReason)
          ? { mark: "fixed", value: answer.value, why: "chosen" }
          : asksAs("status-needs"),
      );
      // A person's answer for this row is what the row says now: a sale word against it is contested, not taken (AC-3).
      if (row[statusAt]!.why === "chosen") written = row[statusAt];
    }
    const { mark, unit, id } = units[r] ?? { mark: null, unit: null, id: null };
    let fate: RowOutcome["fate"] = mark?.why === "row-skipped" ? "skipped" : "create";
    if (fate === "create" && id) {
      // Inside a batch two codes may have become one unit since the file was opened: the later row is left out too.
      if (left.has(r) || seen.has(id)) {
        row[unitAt] = asksAs("duplicate-unit");
        fate = "blocked";
      } else if (ctx.listed.has(id)) {
        fate = "listed";
        for (let i = 0; i < row.length; i += 1)
          if (i !== unitAt && (raw[i] ?? "").trim() !== "" && !isErrorCell(row[i]!))
            row[i] = asksAs("already-listed");
        row[unitAt] = asksAs("already-listed", mark!.value);
      } else seen.add(id);
    }
    const stops = row.flatMap((c, i) => (c.mark === "block" ? [columns[i]!] : []));
    const waits = fate === "create" && !!unit && stops.length > 0 && stops.every(isHeld);
    if (stops.length > 0) fate = fate === "skipped" ? "skipped" : "blocked";
    if (fate === "create" && !unit) fate = "blocked";
    const outcome = { fate, unit, ...(waits ? { waits } : {}) };
    // Row NT-C3 (Q10): only a row the import creates carries a note and a proposal.
    const said = willCreate(outcome) ? splitOutcome(row) : {};
    let taken: Pick<RowOutcome, "statusTaken"> =
      willCreate(outcome) && personReason
        ? { statusTaken: { standardStatus: "Withdrawn", withdrawnReason: personReason } }
        : {};
    if (said.proposal === "sold") {
      // The row says otherwise when its status is not the proposal's, or when its reason column gives another reason: a
      // yes then shows both and takes neither (AC-3), so the file's reason is never overwritten (S4 round 2 review).
      const inFile = reasonAt >= 0 ? row[reasonAt]!.value : null;
      const reason = inFile ?? personReason;
      const against =
        (written !== undefined && written.value !== SOLD_ELSEWHERE.standardStatus) ||
        (reason !== null && reason !== SOLD_ELSEWHERE.withdrawnReason);
      sold.rows.push(r);
      sold.cells += row.filter((c) => c.split?.signal === "sold").length;
      if (against) sold.against.push(r);
      // A yes sets the proposal; where the status column says otherwise both are shown and neither is chosen (AC-3): the
      // row's own status cell asks, for that row alone (Q11). A formula's error there asks nothing: the proposal, not taken,
      // still names the row among those against it.
      const accepted = choices.proposals?.sold === true;
      if (accepted && against) {
        if (statusSpeaks) {
          const contested = contestedStatus(r, written ?? row[statusAt]!);
          // The cell the row's own answer replaces keeps its split too: its group and its «đã cọc» stay in the preview.
          row[statusAt] = keepingParts(row[statusAt]!, contested.cell);
          // Row NT-S (AC-7): the file's own reason stands, written by its cell; a yes for the row never takes its place.
          if (contested.taken) taken = inFile === null ? withdrawnBy(r) : {};
        }
        // Not against the file: its reason, where it gives one, is the proposal's own, and a person's never replaces it.
      } else if (accepted)
        taken = inFile === null ? withdrawnBy(r) : { statusTaken: SOLD_ELSEWHERE };
    }
    asRead.push([...row]);
    let supplied = {};
    if (about && willCreate(outcome)) {
      const context = contextOf(r);
      const own = settledRow(
        context,
        input.rows[r]!,
        row,
        suppliedAt,
        about.supplement ?? {},
        !!unit && !("unitKey" in unit),
      );
      if (own.kind) row[suppliedAt.kind] = keepingParts(row[suppliedAt.kind]!, own.kind);
      supplied = { context, settled: own.settled };
    }
    cells.push(row);
    rows.push({ ...outcome, ...said, ...taken, ...supplied });
  });
  const counts: Record<Mark, number> = { keep: 0, fixed: 0, ask: 0, block: 0 };
  for (const r of cells) for (const c of r) counts[c.mark] += 1;
  const keptCount = keptCellsOf({ columns, cells, rows }, table.rows).length;
  return {
    columns,
    cells,
    rows,
    counts,
    createCount: rows.filter((r) => r.fate === "create").length,
    keptCount,
    notCreatedCount: rows.filter(
      (r, i) => r.fate === "blocked" && cells[i]![unitAt]?.why === "many-units",
    ).length,
    canApply: counts.block === 0 && rows.some((r) => r.fate === "create"),
    customFields: customFieldsOf(columns, ctx.layer),
    questions: [
      ...questionsOf(table, columns, cells, unitAt, ctx, repeated),
      ...(sold.rows.length > 0
        ? [{ kind: "status-proposal" as const, signal: "sold" as const, ...sold }]
        : []),
    ],
    ...(about
      ? {
          about: {
            contexts: about.contexts,
            lines: about.lines ?? [],
            groupRows: about.groupRows ?? NO_TEXT_ROWS,
            noteRows: about.noteRows ?? NO_TEXT_ROWS,
            fills: fillsOf(
              { columns, cells: asRead, rows },
              input.rows,
              about.contexts,
              about.supplement ?? {},
            ),
          },
        }
      : {}),
  };
}

function customFieldsOf(
  columns: readonly ColumnMatch[],
  layer: LayerView,
): MarkedTable["customFields"] {
  const made = columns.filter(
    (c) => c.target && "newField" in c.target && c.why !== "field-refused",
  ).length;
  const names = columns.flatMap((c) => {
    const to = c.proposed ?? c.target;
    const own = to && "custom" in to && layer.fields.find((f) => f.code === to.custom);
    return own ? [[own.code, own.name] as const] : [];
  });
  return {
    room: Math.max(0, FIELD_LIMIT - layer.fields.length - made),
    names: Object.fromEntries(names),
  };
}

/** A row whose unit code cell holds a formula's error: it makes no listing (row NT-A, AC-7). */
const errorUnitRow = (cells: readonly CellMark[], unitAt: number) =>
  unitAt >= 0 && cells[unitAt]?.why === "formula-error";

/**
 * The formula's errors of a marked table (row NT-A, AC-7): the cells kept as written for one, counted by the rule the
 * write stores (keptCellsOf, so a dropped column never counts), and the rows left out because their unit code cell holds
 * one — counted apart from notCreatedCount, with their own reason.
 */
export function formulaErrorsOf(
  table: Pick<MarkedTable, "columns" | "cells" | "rows">,
  raw: readonly (readonly string[])[],
): { cells: number; unitRows: number } {
  const unitAt = unitColumn(table.columns);
  return {
    cells: keptCellsOf(table, raw).filter((k) => k.why === "formula-error").length,
    unitRows: table.rows.filter(
      (r, i) => r.fate === "blocked" && errorUnitRow(table.cells[i]!, unitAt),
    ).length,
  };
}

/**
 * A row the write leaves out because its unit is unresolved: a code naming several units, unanswered, a unit code cell
 * that holds a formula's error or a day, or a unit another row of the file was taken for.
 */
const notCreated = (row: RowOutcome, cells: readonly CellMark[]) =>
  row.fate === "blocked" && !cells.some((c) => c.mark === "block");

/** The tower text a pending unit holds; a longer one is also kept whole as written. */
const PENDING_BUILDING_LIMIT = 80;

/**
 * Every cell an import keeps as written on its record, by row and column, with its reason: the one rule the preview
 * counts («N ô giữ chữ gốc») and the write stores (store.ts writeBatch), so the two cannot drift (VP11 S4-r2 item 9,
 * ruling G-2811-84). A dropped column is never kept. A cell holding a formula's error is kept with that reason wherever
 * it stands (row NT-A). A row left out because its unit is unresolved keeps every other cell
 * with text, its unit code too. Any
 * other row keeps the cells that ask a person (its unit code aside: that is the row's unit), every cell whose target has
 * no place on the listing (DESTINATION «kept»), and its tower text unless that goes onto the new pending unit it makes.
 */
export function keptCellsOf(
  table: Pick<MarkedTable, "columns" | "cells" | "rows">,
  raw: readonly (readonly string[])[],
): { row: number; col: number; why: string }[] {
  const unitAt = unitColumn(table.columns);
  const out: { row: number; col: number; why: string }[] = [];
  table.rows.forEach((row, r) => {
    const cells = table.cells[r]!;
    const left = notCreated(row, cells);
    table.columns.forEach((col, j) => {
      const text = raw[r]?.[j] ?? "";
      if (text.trim() === "") return;
      // A column the person dropped is never kept, on any row: the owner's name and phone can only be dropped
      // (Hỏi-12), and the personal-data rule keeps them off the record (S4-r10 t5).
      if (col.target && "skip" in col.target) return;
      const cell = cells[j]!;
      const why = (w: string) => out.push({ row: r, col: j, why: w });
      // A formula's error is kept as written on any row, the unit code cell too (row NT-A, AC-7). The stack cell of a code
      // refused for an error in its tower or floor column holds no error itself: it is one more cell of a row left out.
      if (cell.why === "formula-error")
        return why(isFormulaError(text) ? "formula-error" : "row-not-created");
      // A row of words is kept whole (row NT-D): it says what the rows under it are about, and makes no unit.
      if (cell.why === "context-row") return why("context-row");
      if (left) return why(cell.mark === "ask" ? cell.why : "row-not-created");
      if (j === unitAt) return;
      const t = col.target;
      const place = t && "standard" in t ? DESTINATION[t.standard] : null;
      if (place && "kept" in place) return why(place.kept);
      if (place && "unit" in place && place.unit === "building") {
        if (cell.mark === "ask") return why(cell.why);
        const onPending =
          row.fate === "create" &&
          row.unit !== null &&
          "newPending" in row.unit &&
          text.trim().length <= PENDING_BUILDING_LIMIT;
        return onPending ? undefined : why("unit-attribute");
      }
      if (cell.mark === "ask") why(cell.why);
    });
  });
  return out;
}

/** The group's spellings by cells, most first (a stable sort keeps the first met on a tie); the question takes the lead. */
function leadingFirst(q: ValueQuestion): ValueQuestion {
  const { spellings: met = [], options = [], ...one } = q;
  if (options.length === 0) return one;
  const spellings = [...met].sort((a, b) => b.cells - a.cells);
  const lead = spellings[0]!;
  return { ...one, raw: lead.raw, key: lead.key, spellings, options };
}

/**
 * Questions grouped: per column, per (column, group of spellings) on a closed column or (column, folded spelling) elsewhere, per code naming several units, per unit on several rows,
 * one for missing codes. A row left out for its repeated code asks nothing more.
 */
export function questionsOf(
  table: TableInput,
  columns: readonly ColumnMatch[],
  cells: readonly (readonly CellMark[])[],
  unitAt: number,
  ctx: TableContext,
  repeated: readonly RepeatedUnit[],
): Question[] {
  const out: Question[] = [];
  for (const c of columns)
    if (c.mark === "ask" || c.mark === "block")
      out.push({ kind: "column", column: c.index, header: c.header, why: c.why });
  const values = new Map<string, ValueQuestion>();
  const many = new Map<string, Extract<Question, { kind: "unit-many" }>>();
  const missing = { codes: [] as string[], cells: 0 };
  // A cell that folds to a masked cell's spelling shares its answer key, so it is asked with it (S4-r3 t1, t4). Every
  // cell of the file counts, a row the import leaves out too: its masked spelling is the one its twins ask under (S4-r4 t1).
  // The redaction rule is run only on the cells of a key some question looks up, once per key, and never on the whole
  // file: the first cell of the key that holds personal data, in the file's order, is the masked spelling (S4-r5).
  // Each spelling once per key, in the order the file first writes it: a column of thousands of cells written one way
  // runs the rule once.
  const cellsOfKey = new Map<string, Set<string>>();
  table.rows.forEach((row, r) =>
    row.forEach((raw, j) => {
      if (!cells[r]?.[j]) return;
      const key = `${j}|${fold(raw ?? "")}`;
      const met = cellsOfKey.get(key);
      if (met) met.add(raw ?? "");
      else cellsOfKey.set(key, new Set([raw ?? ""]));
    }),
  );
  const maskedOfKey = new Map<string, string | undefined>();
  const maskedOf = (key: string): string | undefined => {
    if (!maskedOfKey.has(key))
      maskedOfKey.set(key, [...(cellsOfKey.get(key) ?? [])].find(holdsPersonalData)?.trim());
    return maskedOfKey.get(key);
  };
  cells.forEach((row, r) =>
    row.forEach((cell, j) => {
      const column = columns[j]!;
      if (row[unitAt]?.why === "duplicate-unit") return;
      if (cell.mark !== "ask" || (column.mark !== "keep" && column.mark !== "fixed")) return;
      const raw = table.rows[r]![j] ?? "";
      if (j === unitAt) {
        const found = ctx.units.get(fold(raw));
        if (cell.why === "many-units" && found?.kind === "catalog") {
          const q = many.get(fold(raw)) ?? {
            kind: "unit-many",
            code: raw.trim(),
            unitKeys: found.unitKeys,
            cells: 0,
          };
          q.cells += 1;
          many.set(fold(raw), q);
        } else if (cell.why === "not-in-catalog") {
          if (!missing.codes.includes(raw.trim())) missing.codes.push(raw.trim());
          missing.cells += 1;
        }
        return;
      }
      // Both are asked elsewhere: a unit already listed, and a kind the block of row NT-D asks about by its spelling.
      if (cell.why === "already-listed" || cell.why === "context-differs") return;
      // A cell that asks because of its own row is its own question, answered for that row alone (Q11).
      if (ROW_BOUND_WHY.has(cell.why)) {
        const key = cellKey(r, j);
        values.set(key, {
          kind: "value",
          key,
          column: j,
          raw: raw.trim(),
          cells: 1,
          why: cell.why,
          row: r,
        });
        return;
      }
      // A split cell asks by the text its column read: the group of «view sông - đã bán» is «view sông» (Review Focus 1).
      const asked = cell.split?.read ?? raw;
      const spellingKey = `${j}|${fold(asked)}`;
      // A cell that may hold a phone number or a name keeps its own question, out of every group (AC-1); so does every
      // cell whose answer key is a masked cell's.
      const options =
        GROUPED_WHY.has(cell.why) && maskedOf(spellingKey) === undefined
          ? optionsOf(column.target, ctx.layer)
          : [];
      // Two name spaces: a group's key may equal the folded spelling of a cell asked alone (S4-r2 t5).
      const key = options.length > 0 ? `${j}|group|${groupKey(asked)}` : spellingKey;
      const q = values.get(key) ?? {
        kind: "value",
        key: spellingKey,
        column: j,
        raw: asked.trim(),
        cells: 0,
        why: cell.why,
        spellings: [],
        options,
      };
      const met = q.spellings ?? [];
      const spelling = met.find((x) => x.key === spellingKey);
      if (spelling) spelling.cells += 1;
      else met.push({ raw: asked.trim(), key: spellingKey, cells: 1 });
      q.spellings = met;
      // A question whose answer key is a masked cell's asks under the masked spelling, met here or in a row left out, so
      // the spelling sent with the answer is never remembered (AC-3).
      const maskedRaw = maskedOf(spellingKey);
      if (options.length === 0 && maskedRaw !== undefined) q.raw = maskedRaw;
      q.cells += 1;
      values.set(key, q);
    }),
  );
  out.push(
    ...[...values.values()].map(leadingFirst),
    ...many.values(),
    ...repeated.map((g) => ({ kind: "unit-repeated" as const, ...g })),
  );
  if (missing.codes.length > 0) out.push({ kind: "unit-missing", ...missing });
  return out;
}

/** Row NT-C3: how many cells hold «đã cọc», in a note or in an own field's value (Cổng 1.5, d-20261220T084447Z-9). */
export const depositCount = (table: Pick<MarkedTable, "cells">): number =>
  table.cells.reduce((n, row) => n + row.filter((c) => c.deposit).length, 0);

/** How many row numbers the summary of one reason names. */
const ROWS_NAMED = 5;

/** How many cells ask for each of those reasons, and the first rows (0-based) that hold one; none, no line. */
export function askedReasonsOf(
  table: Pick<MarkedTable, "cells">,
): { why: AskedReason; cells: number; rows: number[] }[] {
  return ASKED_REASONS.flatMap((why) => {
    const perRow = table.cells.map((row) => row.filter((c) => c.why === why).length);
    const cells = perRow.reduce((sum, n) => sum + n, 0);
    const rows = perRow.flatMap((n, r) => (n > 0 ? [r] : [])).slice(0, ROWS_NAMED);
    return cells > 0 ? [{ why, cells, rows }] : [];
  });
}
