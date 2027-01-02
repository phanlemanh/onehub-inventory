// The marks of an import (row 11, nhap-excel; rule no-cell-lost of ImportRun): every cell gets exactly one of four
// marks — keep · fixed (with a reason) · ask · block — and one target. Pure and safe in the browser: the screen and the
// server call the same functions, so the numbers on the screen are the numbers the server writes. Unit codes are looked
// up on the server (lookupInCompany) and passed in as `units`.
import {
  NAME_LIMIT,
  PENDING_CODE_LIMIT,
  checkFieldDraft,
  fold,
  label,
  templateSignature,
  type FieldContext,
  type FieldKind,
  type FieldProblem,
} from "@/modules/company-config";
import type { ListingWithdrawnReason } from "@/generated/ontology";

import type { CellMark } from "./cell-value";
import type { ColumnFacts } from "./column-facts";
import { isFormulaError } from "./cell-readers";
import { composeUnitCode, stackLike, type ComposeAt, type Joiner } from "./compose";
import { guessColumn, hintOf, saysRowNumber, sureMeasure, type Guess } from "./guess";
import {
  codeAgainstMemory,
  isHeld,
  isStray,
  losesDigits,
  personSign,
  sayPerson,
  type HeldSign,
} from "./held-columns";
import type { ContextProject } from "./file-context";

import {
  HEADER_DICTIONARY,
  isOwnerHeader,
  isUnitCode,
  STANDARD_HEADER_CONCEPTS,
  STANDARD_TARGETS,
  TARGET_CONCEPT,
  TEMPLATE_FIELD,
  type StandardTarget,
  type Target,
} from "./targets";

export { isOwnerHeader } from "./targets";

export { FORMULA_ERRORS, isFormulaError, readDate, readFloor, readNumber } from "./cell-readers";
export {
  importableStatus,
  markValue,
  markWhole,
  readsAsValue,
  splitOf,
  type CellMark,
  type ValueContext,
} from "./cell-value";

export type Mark = "keep" | "fixed" | "ask" | "block";

/** What the marks need of the company layer (row 7e): labels, live custom fields, spellings, templates. */
export interface LayerView {
  labels: readonly { concept: string; label: string }[];
  fields: readonly { code: string; name: string; kind: FieldKind; options: readonly string[] }[];
  aliases: readonly { field: string; raw: string; value: string }[];
  templates: readonly {
    id: string;
    signature: readonly string[];
    columns: readonly RememberedTarget[];
  }[];
}
/** Where a template sends a column; `auto`: the machine left it out, no person (company-config/layer-types.ts). */
type RememberedTarget = { standard: string } | { custom: string } | { skip: true; auto?: true };

export type ColumnWhy =
  | "template"
  | "company-label"
  | "standard-label"
  | "header-dictionary"
  | "unknown"
  | "same-target"
  | "no-unit-column"
  | "owner-column"
  | "target-retired"
  | "field-refused"
  | "chosen"
  // Row NT-B: what the values of a column said when its header said nothing (guess.ts).
  | "value-guess"
  | "value-tie"
  | "header-hint"
  | "code-part"
  | "new-field"
  | "sequence"
  | "empty-column"
  | "composed"
  // Row nap-tep-cot-la-cho-bam-giu: the person took it out of a standard field and has not said keep or drop yet.
  | "returned";

export interface ColumnMatch {
  index: number;
  header: string;
  target: Target | null;
  mark: Mark;
  why: ColumnWhy;
  /** The header becomes the company's label of a labelable concept on success: null when nothing to ask. */
  learnLabel: boolean | null;
  implies?: { feeInclusion: "Excluded" | "Included" };
  /** Row NT-B: the standard fields a tie of the value guess leaves for a person, the first one advised. */
  candidates?: StandardTarget[];
  /** Row NT-B, GH5: on the stack column, the columns and joiner its unit code is composed from (compose.ts). */
  composed?: ComposeAt & { joiner: Joiner };
  /** On a column kept out of the custom fields: every rule of the company layer it breaks (checkFieldDraft). */
  problems?: FieldProblem[];
  /** The name this column takes when it is kept as a new custom field, set only when its own header is taken. */
  freeName?: string;
  /** Row NT-C: what the whole file says about this column's cells, set only when one of them needs it. */
  facts?: ColumnFacts;
  /**
   * Row nap-tep-cot-la-cho-bam-giu: set on a column that waits for «Giữ» or «Bỏ cột»: the field it goes into once kept,
   * told apart from its header. Such a column is blocked and has no target, so nothing of it is written.
   */
  proposed?: HeldTarget;
  /** Why a waiting column is asked by itself; absent, it is answered together with the others. */
  sign?: HeldSign;
  /** A person pressed «Giữ» for the new field of this column. An import opened before that rule has none (store.ts). */
  pressed?: true;
  /** On a column the company's template leaves out: there is nothing in it to ask about, and the screen says which. */
  nothingToAsk?: "empty-column" | "sequence";
}

/** Where a kept column goes: a new custom field, or one the company has. */
export type HeldTarget = Exclude<Target, { standard: StandardTarget } | { skip: true }>;

/** A text cut to a length, never through the middle of a character: the database takes no half of one. */
export const cutTo = (text: string, length: number): string =>
  text.slice(0, length).replace(/[\uD800-\uDBFF]$/, "");
/** The name a column gives its new custom field: its header, cut to what a field name may hold. */
export const ownFieldName = (c: { header: string; index: number }): string =>
  cutTo(c.header.trim() || `Cột ${c.index + 1}`, NAME_LIMIT);

/** A column blocked because of the custom field it was sent to: refused as a new one, or sharing one with another column. */
export const stuckInField = (c: ColumnMatch): boolean =>
  c.mark === "block" &&
  (c.why === "field-refused" ||
    (c.why === "same-target" && c.target !== null && !("standard" in c.target)));

export interface ColumnChoice {
  target: Target;
  learnLabel?: boolean;
}

export type UnitFound =
  | {
      kind: "catalog";
      via: "company" | "catalog" | "reader";
      unitKeys: string[];
      /** Row NT-D: the project of the one unit found. */
      project?: ContextProject;
    }
  /** With a project: the one the waiting unit already stands in. */
  | { kind: "pending"; pendingUnitId: string; project?: ContextProject }
  | { kind: "none" };

export type UnitChoice =
  { unitKey: string; remember: boolean } | { pending: true } | { skipRow: true };
export interface ValueChoice {
  /** The standard value or option the person chose; null keeps the cell as written in this import. */
  value: string | null;
  remember: boolean;
  /**
   * The spelling as the file wrote it (row NT-C2): the last batch holds only its own rows, so a spelling met in an
   * earlier batch is remembered from this, and never from its folded key.
   */
  raw?: string;
}

/**
 * The spelling of a file whose folded form is `folded`, from the candidates in order; null when none matches. The
 * dictionary keeps a spelling as written or not at all: a folded key has lost its case and marks, and a name in it
 * escapes the personal-data rule (row NT-C2, S4-r1 t4).
 */
/**
 * The spelling an answer carries (row NT-C2): the cell as the file wrote it, left out when it is longer than a name may
 * be, since the door refuses it and the dictionary would not keep it.
 */
export function answerSpelling(raw: string): { raw?: string } {
  return raw.length <= NAME_LIMIT ? { raw } : {};
}

/**
 * Every candidate whose folded form is `folded`, in order (row NT-C2, S4-r1 t4): the dictionary keeps a spelling as
 * written or not at all, and all of them must pass the personal-data rule for the spelling to pass it.
 */
export function spellingsFor(folded: string, candidates: Iterable<string | undefined>): string[] {
  const out: string[] = [];
  for (const c of candidates) if (c !== undefined && fold(c) === folded) out.push(c);
  return out;
}

export interface Choices {
  columns: Record<number, ColumnChoice>;
  /** Keyed by valueKey(columnIndex, raw). */
  values: Record<string, ValueChoice>;
  /** Keyed by fold(raw code). */
  units: Record<string, UnitChoice>;
  /** Rows (0-based, data rows) the person leaves out on purpose — a repeated unit, a line that is not a unit. */
  skipRows?: readonly number[];
  /**
   * Row NT-C3: the person's answer to the sale proposal, one for every row that says sold (Hỏi-3). Absent or false, no
   * status changes. Never a value answer: the company's dictionary does not learn from it (AC-4).
   */
  proposals?: { sold: boolean };
  /**
   * Row NT-C3 (Q11): answers to a question one row asks of one of its cells — its status cell contested by its own sale
   * word, or a withdrawal its row gives no reason for. Keyed by cellKey(row, column), rows counted in the whole file as
   * `skipRows` are. A value and nothing else: it answers a row, never a spelling, so the dictionary never learns from it.
   */
  cells?: Record<string, CellChoice>;
  /**
   * Row nap-tep-cot-la-cho-bam-giu: the columns the person took out of a standard field («Không phải», another column
   * for the field) or asks about again. They wait like any unknown column: taking one out is no word to keep it.
   */
  returned?: readonly number[];
  /**
   * Row nap-tep-gia-kbp-giu-nghia-phi: the table is a block pasted into the grid, its headers the grid's own. They say
   * nothing of the fee (AC-5), and a file with every box unticked looks the same without this.
   */
  pasted?: true;
}

/** Why a listing is withdrawn. */
export type WithdrawnReason = ListingWithdrawnReason;

/** Row NT-C3 (Q11): the answer to a question one row asks; null keeps the cell as the file wrote it. */
export interface CellChoice {
  value: string | null;
  /** Row NT-S: why the row is withdrawn, with that status only; any other status leaves it unread. */
  reason?: WithdrawnReason;
}

export const NO_CHOICES: Choices = { columns: {}, values: {}, units: {} };

const isListPrice = (target: Target | null) =>
  !!target && "standard" in target && target.standard === "Listing.listPrice";

export const valueKey = (column: number, raw: string) => `${column}|${fold(raw)}`;

/** The key of one cell, «row:column», rows counted from the first data row of the file (the store's cell key). */
export const cellKey = (row: number, column: number) => `${row}:${column}`;

/**
 * The row answers of one batch at its own place: a batch of `length` rows starting at `offset` reads the answers of its
 * rows only, re-counted from its first row (as the store re-counts `skipRows`, S4-r1 t8).
 */
export function cellsAt(
  cells: Choices["cells"],
  offset: number,
  length: number,
): Record<string, CellChoice> {
  return Object.fromEntries(
    Object.entries(cells ?? {}).flatMap(([key, choice]) => {
      const [row, column] = key.split(":").map(Number);
      return row! >= offset && row! < offset + length
        ? [[cellKey(row! - offset, column!), choice]]
        : [];
    }),
  );
}

/** The mark of a cell holding a formula's error: empty, no question, kept as written. */
export const FORMULA_ERROR_MARK: CellMark = { mark: "keep", value: null, why: "formula-error" };

const LABELABLE = new Set([
  "Unit",
  "Building",
  "Subdivision",
  "StandardStatus",
  "ListPrice",
  "LivingArea",
  "BedroomsTotal",
  "LastConfirmedAt",
]);

const sameTarget = (a: Target | null, b: Target | null): boolean => {
  if (!a || !b) return false;
  if ("standard" in a && "standard" in b) return a.standard === b.standard;
  if ("custom" in a && "custom" in b) return a.custom === b.custom;
  if ("newField" in a && "newField" in b) return fold(a.newField.name) === fold(b.newField.name);
  return false;
};

function fromTemplate(t: RememberedTarget, layer: LayerView): Target | null {
  if ("skip" in t) return { skip: true };
  if ("custom" in t)
    return layer.fields.some((f) => f.code === t.custom) ? { custom: t.custom } : null;
  const standard = STANDARD_TARGETS.find((s) => TEMPLATE_FIELD[s] === t.standard);
  return standard ? { standard } : null;
}

/**
 * The company's template for a header row (row NT-B, GH6): the one sharing the most folded headers with the file, if it
 * shares at least half of them, or if it has the very same header row, however many of its columns have no name.
 * `at[i]` is the template's column for the file's column i, or -1 for a new column and for one with no name: its place
 * says nothing of what the next file has there. A header that two columns of the file share is matched for the first one
 * only.
 */
export function templateFor(
  signature: readonly string[],
  templates: LayerView["templates"],
): { template: LayerView["templates"][number]; at: number[] } | undefined {
  let best: { template: LayerView["templates"][number]; at: number[]; hits: number } | undefined;
  for (const t of templates) {
    const isSameFile =
      t.signature.length === signature.length && t.signature.every((x, i) => x === signature[i]);
    const used = new Set<number>();
    const at = signature.map((s) => {
      if (s === "") return -1;
      const i = t.signature.findIndex((x, k) => x === s && !used.has(k));
      if (i >= 0) used.add(i);
      return i;
    });
    const hits = at.filter((i) => i >= 0).length;
    // The template of the very same headers goes before one of another file that shares as many of them.
    const isNearer = !best || hits > best.hits || (hits === best.hits && isSameFile);
    if ((isSameFile || hits * 2 >= signature.length) && hits > 0 && isNearer)
      best = { template: t, at, hits };
  }
  return best && { template: best.template, at: best.at };
}

/** What the guess and the waiting columns read of the file and of the company. */
interface Reading {
  rows: readonly (readonly string[])[];
  layer: LayerView;
  /** The new fields of this file, kept or waiting: no two of them get one name. */
  drafts: { code: string; name: string }[];
}

/** A column's cells. A formula's error says nothing about what a column holds: it is read as empty (row NT-H). */
const readCells = (c: ColumnMatch, rows: Reading["rows"]): string[] =>
  rows.map((r) => {
    const raw = r[c.index] ?? "";
    return isFormulaError(raw) ? "" : raw;
  });

const fieldNames = ({ layer, drafts }: Pick<Reading, "layer" | "drafts">): FieldContext => ({
  liveFields: [...layer.fields, ...drafts],
  labels: layer.labels.map((l) => l.label),
  standardHeaders: STANDARD_HEADER_CONCEPTS.map((x) => label(x)),
});

/** The first name the company layer takes: the column's own, else «X (tệp)», «X (tệp 2)»…, never longer than a name. */
function freeNameOf(own: string, isFree: (name: string) => boolean): string {
  let name = own;
  for (let n = 1; !isFree(name); n += 1) {
    const tail = n === 1 ? " (tệp)" : ` (tệp ${n})`;
    name = cutTo(own, NAME_LIMIT - tail.length).trimEnd() + tail;
  }
  return name;
}

/** The kind of field a guess gives a column no standard field takes. */
function fieldOf(g: Guess): { kind: FieldKind; options: string[] } {
  if (g.kind === "field") return { kind: g.fieldKind, options: g.options };
  if (g.kind === "code-part" && g.options.length)
    return { kind: "single_select", options: g.options };
  return { kind: g.kind === "sequence" ? "number" : "text", options: [] };
}

/**
 * Row nap-tep-cot-la-cho-bam-giu: the column waits for a person. It is blocked, so the import cannot be applied and no
 * cell of it is kept, and it carries the field it would go into: a new one of a free name, or one the company has.
 */
function hold(
  c: ColumnMatch,
  as: { why: ColumnWhy; field: { kind: FieldKind; options: string[] } | { custom: string } },
  read: Reading,
): void {
  const cells = readCells(c, read.rows);
  let proposed: HeldTarget;
  let sign: HeldSign | undefined;
  if ("custom" in as.field) {
    const { custom } = as.field;
    const own = read.layer.fields.find((f) => f.code === custom);
    proposed = { custom };
    sign = own && isStray(own, c.header, cells) ? "stray" : undefined;
  } else {
    const names = fieldNames(read);
    const name = freeNameOf(
      ownFieldName(c),
      (n) => !checkFieldDraft({ name: n, kind: "text", options: [] }, names).includes("name-taken"),
    );
    read.drafts.push({ code: `new:${c.index}`, name });
    sign = personSign(c.header, cells);
    proposed = { newField: asWritten({ name, ...as.field }, cells, sign === "cells") };
  }
  delete c.candidates;
  Object.assign(c, {
    target: null,
    mark: "block",
    why: as.why,
    learnLabel: null,
    proposed,
    ...(sign ? { sign } : {}),
  });
}

/**
 * Row NT-B, GH2 and GH4: every column no header layer answered is read by its values (guess.ts). A standard field the
 * values name is taken unless a column already holds it; a tie is one question; anything else waits for a person, with
 * the field of the kind the values say (row nap-tep-cot-la-cho-bam-giu).
 */
function guessUnknown(out: ColumnMatch[], read: Reading): void {
  const { rows, layer } = read;
  const taken = new Set<StandardTarget>();
  for (const c of out) if (c.target && "standard" in c.target) taken.add(c.target.standard);
  const unitAt = out.find(
    (c) => c.target && "standard" in c.target && c.target.standard === "unitCode",
  );
  const cellsOf = (c: ColumnMatch) => readCells(c, rows);
  const unitCodes = unitAt ? cellsOf(unitAt) : undefined;
  const contextOf = (c: ColumnMatch) => ({
    header: c.header,
    taken,
    ...(unitCodes ? { unitCodes } : {}),
    hasErrors: rows.some((r) => isFormulaError(r[c.index] ?? "")),
  });
  // The first column whose whole name says price, and the first that says area, go before the rest: a question about
  // «Giá cọc» must not hold the field of «Giá bán (tỷ)» to its right. Only the first one, so a second area column
  // never takes the field from the first while the first is still a question.
  const led = new Set<StandardTarget>();
  for (const c of out) {
    const measure = c.why === "unknown" ? sureMeasure(c.header) : null;
    if (!measure || led.has(measure)) continue;
    led.add(measure);
    const g = guessColumn(cellsOf(c), contextOf(c));
    if (g.kind !== "standard" || g.target !== measure) continue;
    taken.add(measure);
    Object.assign(c, { target: { standard: measure }, mark: "fixed", why: "value-guess" });
  }
  for (const c of out) {
    if (c.why === "returned" || c.why === "target-retired") {
      // The person said it is no standard field, or the field it went into is no longer in use: a field the company has
      // under its name, else the kind of its values.
      const own = layer.fields.find((f) => fold(f.name) === fold(c.header));
      const g = guessColumn(cellsOf(c), { ...contextOf(c), taken: new Set(STANDARD_TARGETS) });
      if (c.why === "target-retired" && (g.kind === "empty" || g.kind === "sequence"))
        Object.assign(c, { target: { skip: true }, mark: "keep", why: DROPPED_WHY[g.kind] });
      else hold(c, { why: c.why, field: own ? { custom: own.code } : fieldOf(g) }, read);
      continue;
    }
    if (c.target && "custom" in c.target && c.why !== "chosen") {
      const { custom } = c.target;
      const own = layer.fields.find((f) => f.code === custom);
      if (own && isStray(own, c.header, cellsOf(c)))
        hold(c, { why: c.why, field: { custom } }, read);
      continue;
    }
    if (c.pressed) {
      // A part of the unit code stays one once kept: its cells never split (column-facts.ts).
      if (guessColumn(cellsOf(c), contextOf(c)).kind === "code-part") c.why = "code-part";
      continue;
    }
    if (c.why === "template" && c.target && "skip" in c.target) {
      // A template remembers every column left out alike: a running number is told from one the person dropped.
      const g = guessColumn(cellsOf(c), contextOf(c));
      if (g.kind === "empty" || g.kind === "sequence") c.nothingToAsk = DROPPED_WHY[g.kind];
      continue;
    }
    if (c.why !== "unknown") continue;
    const cells = cellsOf(c);
    // «Số thứ tự» says the number of the row, not «Làm sổ»: its cells decide, and a hint does not go before them.
    const hint = saysRowNumber(c.header) ? null : hintOf(c.header, cells, taken);
    const g = guessColumn(cells, contextOf(c));
    // When the values name the very field the header hints at (AC-2: «Phí CN» with N, BP), the machine decides it.
    if (hint && !(g.kind === "standard" && g.target === hint)) {
      // A hint is one question: the person says yes, or the column waits like the others.
      taken.add(hint);
      Object.assign(c, { mark: "ask", why: "header-hint", candidates: [hint] });
      continue;
    }
    if (g.kind === "empty" || g.kind === "sequence") {
      Object.assign(c, { target: { skip: true }, mark: "keep", why: DROPPED_WHY[g.kind] });
      continue;
    }
    if (g.kind === "standard") {
      taken.add(g.target);
      Object.assign(c, { target: { standard: g.target }, mark: "fixed", why: "value-guess" });
      continue;
    }
    if (g.kind === "tie") {
      Object.assign(c, { mark: "ask", why: "value-tie", candidates: g.targets });
      continue;
    }
    const why = g.kind === "code-part" ? "code-part" : "new-field";
    hold(c, { why, field: fieldOf(g) }, read);
  }
}

const DROPPED_WHY = { empty: "empty-column", sequence: "sequence" } as const;
/**
 * Whether nobody answered for the column: the machine left it out, for there was nothing in it to ask about, or its
 * question was still open when the file was applied. The next file is read afresh there.
 */
export const isUnanswered = (c: ColumnMatch): boolean =>
  !c.target || ("skip" in c.target && c.why === "empty-column");

/**
 * Row NT-B, GH5 (AC-5): a tower column, a floor column and a stack column (one whose header folds to «can», whose cells are stacks, not
 * codes) compose the unit code when exactly one catalog form reads every tried row back. Otherwise the stack column
 * waits for a person and the file has no unit code column: the «Mã căn» row asks the person.
 */
function composeCode(out: ColumnMatch[], read: Reading): void {
  const { rows } = read;
  const of = (t: StandardTarget) =>
    out.find((c) => c.target && "standard" in c.target && c.target.standard === t);
  const tower = of("Unit.buildingName");
  const floor = of("Unit.floor");
  const unit = of("unitCode");
  if (!tower || !floor || unit?.why === "chosen") return;
  const cellsOf = (c: ColumnMatch) => rows.map((r) => r[c.index] ?? "");
  const stack =
    unit && stackLike(cellsOf(unit))
      ? unit
      : unit
        ? undefined
        : out.find((c) => STACK_HEADERS.has(fold(c.header)) && c.why !== "owner-column");
  // Kept or dropped by a person: it is no part of a code any more, until they ask for the question again.
  if (!stack || stack.why === "chosen" || stack.pressed) return;
  const at = { tower: tower.index, floor: floor.index, stack: stack.index };
  const found = composeUnitCode(rows, at);
  if (found) {
    Object.assign(stack, {
      target: { standard: "unitCode" },
      mark: "fixed",
      why: "composed",
      learnLabel: null,
      composed: { ...at, joiner: found.joiner },
    });
    // It is the unit code now, so there is nothing left to ask about it.
    delete stack.proposed;
    delete stack.sign;
    return;
  }
  // A stack column that waits already, or that a person or the company's memory has answered, stays as it is.
  if (stack !== unit && (stack.proposed || (stack.target && !("standard" in stack.target)))) return;
  hold(stack, { why: "new-field", field: { kind: "text", options: [] } }, read);
}

/** Headers of a stack column when no unit code column is found by name. */
const STACK_HEADERS = new Set(["can", "so can", "truc", "truc can"]);

/** Whether a new field asked for has the name of the company's own field a column is remembered for. */
function asksForField(asked: Target, remembered: Target, layer: LayerView): boolean {
  if (!("newField" in asked) || !("custom" in remembered)) return false;
  const own = layer.fields.find((f) => f.code === remembered.custom);
  return own !== undefined && fold(own.name) === fold(asked.newField.name);
}

/** The label a header would need to be read as a standard target: the company's own one, else the preferred one. */
function labelFor(target: StandardTarget, layer: LayerView): string {
  const concept = TARGET_CONCEPT[target];
  return layer.labels.find((l) => l.concept === concept)?.label ?? label(concept);
}

/**
 * A new field as it may be made of these cells. A column asked about for its cells (sayPerson) becomes a text field,
 * whatever kind its other cells say and even on a wrong doubt: the choices of a field are read by the whole company, and
 * a phone among days is no day. So does a column of numbers whose cells a number cannot give back as written: «012»
 * would come out as 12. Any other column keeps the kind its values say.
 * A column of yes and no stays one: it has no choices to read, and a cell of a person in it is asked about and written on
 * no listing (row nap-tep-co-khong-doc-dung-nghia), where a text field would write it. So is «Cô Mẫu», «Cô Thử», read
 * as «có»: none of it is written, and a person sees every cell.
 */
function asWritten(
  draft: { name: string; kind: FieldKind; options: string[] },
  cells: readonly string[],
  isDoubted: boolean,
): typeof draft {
  if (draft.kind === "text" || draft.kind === "boolean") return draft;
  const isText = isDoubted || (draft.kind === "number" && losesDigits(cells));
  return isText ? { ...draft, kind: "text", options: [] } : draft;
}

/**
 * Each column's target and mark, in the order template → company label → standard label → header dictionary.
 *
 * A template is the company's memory for the columns a request leaves open. A pinned request leaves none open: it
 * names a target for every column and asks to learn none of their headers, so no template answers it. That is a block
 * pasted into the grid's add row, each column pinned by the grid column it sits under (AC-6 of them-can-tren-luoi): a
 * file once imported with the same header row must not write what the paste's preview says it drops. The file wizard
 * never sends such a request for a file a template answers (a template's column offers no learning to turn off), so a
 * file import is answered as before.
 */
export function matchColumns(
  headers: readonly string[],
  layer: LayerView,
  choices: Choices,
  rows?: readonly (readonly string[])[],
): ColumnMatch[] {
  const signature = templateSignature([...headers]);
  const pinned =
    headers.length > 0 && headers.every((_, index) => choices.columns[index]?.learnLabel === false);
  const found = pinned ? undefined : templateFor(signature, layer.templates);
  const template = found?.template;
  const templateColumn = (index: number) => {
    const at = found?.at[index] ?? -1;
    const to = at >= 0 ? template!.columns[at] : undefined;
    // What nobody answered for is read afresh: this file may have something there, and nobody dropped it.
    return to && "skip" in to && to.auto ? undefined : to;
  };
  const drafts: { code: string; name: string }[] = [];
  const out: ColumnMatch[] = headers.map((header, index) => {
    const f = fold(header);
    const chosen = choices.columns[index];
    const learnable = (target: Target) =>
      "standard" in target &&
      LABELABLE.has(TARGET_CONCEPT[target.standard]) &&
      fold(label(TARGET_CONCEPT[target.standard])) !== f &&
      fold(labelFor(target.standard, layer)) !== f
        ? (chosen?.learnLabel ?? !(isListPrice(target) && HEADER_DICTIONARY[f]?.implies))
        : null;
    // An owner's name or phone never goes in (Hỏi-12): the column stays blocked until the person drops it, whatever
    // else the request or a template says; this check is the server's, the screen only offers the same choice.
    if (isOwnerHeader(header)) {
      if (chosen && "skip" in chosen.target)
        return {
          index,
          header,
          target: chosen.target,
          mark: "fixed",
          why: "chosen",
          learnLabel: null,
        };
      // Row NT-B: no question — the column is dropped by itself and bundled on the screen; any other target the request
      // or a template names for it is still blocked here.
      const remembered = templateColumn(index);
      if (!chosen && (!remembered || "skip" in remembered))
        return {
          index,
          header,
          target: { skip: true },
          mark: "keep",
          why: "owner-column",
          learnLabel: null,
        };
      return { index, header, target: null, mark: "block", why: "owner-column", learnLabel: null };
    }
    // Without rows there is nothing to read its kind from, and nobody to ask: the column stays unknown.
    if (!chosen && rows && choices.returned?.includes(index))
      return { index, header, target: null, mark: "ask", why: "returned", learnLabel: null };
    const fromT = templateColumn(index);
    if (fromT) {
      const t = fromTemplate(fromT, layer);
      // A press stands over the company's memory: of a column remembered for no standard field always, of one remembered
      // for a standard field once the person took it out of there. A choice sent without that leaves the memory standing.
      const isTakenOut = choices.returned?.includes(index) ?? false;
      // Choosing the remembered unit code column by hand says what the memory says, taken out or not: its cells still have
      // to make a whole code (composeCode), or «01» of floor 14 would go into the unit «01» made from floor 12.
      const isSameCode = !!t && !!chosen && isUnitCode(t) && isUnitCode(chosen.target);
      if (t && (!chosen || isSameCode || ("standard" in t && !isTakenOut)))
        return { index, header, target: t, mark: "keep", why: "template", learnLabel: null };
      // «Giữ» sent before another import made that very field goes into it, not to a second one. It is still a press.
      if (t && chosen && asksForField(chosen.target, t, layer))
        return { index, header, target: t, mark: "fixed", why: "chosen", learnLabel: null };
      if (!chosen)
        return {
          index,
          header,
          target: null,
          mark: "ask",
          why: "target-retired",
          learnLabel: null,
        };
    }
    // A new field goes through the company layer's rule here, so the import never promises a column it cannot keep
    // (S4-r1 t11); new fields of the same file count against each other.
    if (chosen && "newField" in chosen.target) {
      // The server decides the kind again: a list sent for a column of phones, or one with a phone in it, is no list.
      const { newField } = chosen.target;
      const cells = rows?.map((r) => r[index] ?? "") ?? [];
      const draft = asWritten(newField, cells, sayPerson([...cells, ...(newField.options ?? [])]));
      const problems = checkFieldDraft(draft, fieldNames({ layer, drafts }));
      if (problems.length)
        return {
          index,
          header,
          target: chosen.target,
          mark: "block",
          why: "field-refused",
          learnLabel: null,
          problems,
        };
      drafts.push({ code: `new:${index}`, name: draft.name });
      return {
        index,
        header,
        target: { newField: draft },
        mark: "fixed",
        why: "chosen",
        learnLabel: null,
        pressed: true,
      };
    }
    if (chosen)
      return {
        index,
        header,
        target: chosen.target,
        mark: "fixed",
        why: "chosen",
        learnLabel: learnable(chosen.target),
      };
    for (const s of STANDARD_TARGETS) {
      const own = layer.labels.find((l) => l.concept === TARGET_CONCEPT[s]);
      if (own && fold(own.label) === f)
        return {
          index,
          header,
          target: { standard: s },
          mark: "keep",
          why: "company-label",
          learnLabel: null,
        };
    }
    for (const s of STANDARD_TARGETS)
      if (fold(label(TARGET_CONCEPT[s])) === f)
        return {
          index,
          header,
          target: { standard: s },
          mark: "keep",
          why: "standard-label",
          learnLabel: null,
        };
    const own = layer.fields.find((x) => fold(x.name) === f);
    if (own)
      return {
        index,
        header,
        target: { custom: own.code },
        mark: "keep",
        why: "company-label",
        learnLabel: null,
      };
    const dict = HEADER_DICTIONARY[f];
    if (dict) {
      const target: Target = { standard: dict.target };
      return {
        index,
        header,
        target,
        mark: "fixed",
        why: "header-dictionary",
        learnLabel: learnable(target),
      };
    }
    return { index, header, target: null, mark: "ask", why: "unknown", learnLabel: null };
  });
  // Two columns of one name: the field the last import made of the first has the name of both. The other one, left empty
  // or unanswered then, does not follow its name into it: the memory says whose the field is.
  const told = new Set(
    headers.flatMap((_, index) => {
      const to = templateColumn(index);
      const target = to && !("skip" in to) ? fromTemplate(to, layer) : undefined;
      return target ? [JSON.stringify(target)] : [];
    }),
  );
  for (const c of out) {
    const isOpen = (found?.at[c.index] ?? -1) >= 0 && templateColumn(c.index) === undefined;
    if (!isOpen || !c.target || c.why === "chosen" || !told.has(JSON.stringify(c.target))) continue;
    Object.assign(c, { target: null, mark: "ask", why: "unknown", learnLabel: null });
  }
  if (rows) {
    const read: Reading = { rows, layer, drafts };
    guessUnknown(out, read);
    composeCode(out, read);
    // A column with an answer never waits. The company's memory stood over the answer, and then did not fit this file:
    // the table is read again with that column taken out of the memory, and the answer stands. The unit code is the one
    // answer that may not (isSameCode above): that column waits on, and the screen goes on asking (column-mapping.tsx).
    const unheard = out.filter((c) => isHeld(c) && choices.columns[c.index]).map((c) => c.index);
    if (unheard.some((index) => !choices.returned?.includes(index)))
      return matchColumns(
        headers,
        layer,
        { ...choices, returned: [...(choices.returned ?? []), ...unheard] },
        rows,
      );
    const isRemembered = (index: number) => templateColumn(index) !== undefined;
    const isAnswered = (index: number) =>
      !!choices.columns[index] || !!choices.returned?.includes(index);
    if (headers.some((_, index) => isRemembered(index) && isAnswered(index))) {
      const kept: Choices = {
        ...choices,
        columns: Object.fromEntries(
          Object.entries(choices.columns).filter(([index]) => !isRemembered(Number(index))),
        ),
        returned: (choices.returned ?? []).filter((index) => !isRemembered(index)),
      };
      const code = codeAgainstMemory(out, matchColumns(headers, layer, kept, rows));
      if (code) hold(code, { why: "new-field", field: { kind: "text", options: [] } }, read);
    }
  }
  // Two columns into one target: both blocked until the person changes one (Quỹ hàng let the second slip by). A column
  // refused as a new field is blocked by its own reason: it takes no target, so it does not block the column that has it.
  const refused = (c: ColumnMatch) => c.why === "field-refused";
  for (const a of out)
    if (
      a.target &&
      !("skip" in a.target) &&
      !refused(a) &&
      out.some((b) => b !== a && !refused(b) && sameTarget(a.target, b.target))
    )
      Object.assign(a, { mark: "block", why: "same-target" as const });
  if (!out.some((c) => c.target && "standard" in c.target && c.target.standard === "unitCode"))
    for (const c of out)
      if ((c.mark !== "block" || c.proposed) && c.why !== "owner-column")
        Object.assign(c, { mark: "block", why: "no-unit-column" as const });
  // What the header says of the fee goes with the column into the asking price, by whatever way it got there.
  if (!choices.pasted)
    for (const c of out) {
      const implies = HEADER_DICTIONARY[fold(c.header)]?.implies;
      if (implies && isListPrice(c.target)) c.implies = implies;
    }
  nameFreely(out, layer);
  return out;
}

/**
 * A column the person keeps as a custom field must get a name the company layer takes, or «Giữ làm trường riêng» and
 * moving a standard field to another column would only lead to a refusal. Each column whose own header is taken — by a
 * live field, a label, a standard field or another column of the file — carries the next free one: «X (tệp)», «X (tệp
 * 2)»…, the words guessUnknown already uses. Names are handed out in file order, so two columns never get the same one.
 */
function nameFreely(out: ColumnMatch[], layer: LayerView): void {
  const names: FieldContext = {
    liveFields: layer.fields,
    labels: layer.labels.map((l) => l.label),
    standardHeaders: STANDARD_HEADER_CONCEPTS.map((x) => label(x)),
  };
  const kept = out.flatMap((c) =>
    c.target && "newField" in c.target && c.why !== "field-refused" ? [c.target.newField.name] : [],
  );
  const given = [
    ...kept,
    ...out.flatMap((c) =>
      c.proposed && "newField" in c.proposed ? [c.proposed.newField.name] : [],
    ),
  ];
  const problemsOf = (name: string) =>
    checkFieldDraft(
      { name, kind: "text", options: [] },
      {
        ...names,
        liveFields: [...layer.fields, ...kept.map((k, i) => ({ code: `new:${i}`, name: k }))],
        labels: [...names.labels, ...given],
      },
    );
  const free = (name: string) => !problemsOf(name).includes("name-taken");
  for (const c of out) {
    // A waiting column has the name of its field already.
    if (c.why === "owner-column" || c.proposed) continue;
    if (c.target && "newField" in c.target && c.why !== "field-refused") continue;
    const own = ownFieldName(c);
    const name = freeNameOf(own, free);
    given.push(name);
    if (name !== own) c.freeName = name;
    // Two columns in one field of a company at its limit: neither can move to a new field, so the screen must not offer it.
    if (stuckInField(c) && !c.problems && problemsOf(name).includes("field-limit"))
      c.problems = ["field-limit"];
  }
}

/** The mark of one unit code, from what the server found for it and the person's choice. */
export function markUnit(
  raw: string,
  found: UnitFound | undefined,
  choice: UnitChoice | undefined,
): CellMark {
  if (raw.trim() === "") return { mark: "block", value: null, why: "no-unit-code" };
  // A code the company layer cannot keep as a pending unit is blocked here, not dropped when the batch is written.
  if ((!found || found.kind === "none") && raw.trim().length > PENDING_CODE_LIMIT)
    return { mark: "block", value: null, why: "code-too-long" };
  if (choice && "skipRow" in choice) return { mark: "keep", value: null, why: "row-skipped" };
  if (!found || found.kind === "none") {
    if (choice && "pending" in choice)
      return { mark: "fixed", value: raw.trim(), why: "pending-new" };
    return { mark: "ask", value: null, why: "not-in-catalog" };
  }
  if (found.kind === "pending") return { mark: "keep", value: found.pendingUnitId, why: "pending" };
  if (found.unitKeys.length > 1) {
    if (choice && "unitKey" in choice && found.unitKeys.includes(choice.unitKey))
      return { mark: "fixed", value: choice.unitKey, why: "chosen" };
    return { mark: "ask", value: null, why: "many-units" };
  }
  return {
    mark: found.via === "catalog" ? "keep" : "fixed",
    value: found.unitKeys[0]!,
    why: found.via,
  };
}
