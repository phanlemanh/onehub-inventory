// The marks of an import (row 11, nhap-excel; rule no-cell-lost of ImportRun): every cell gets exactly one of four
// marks — keep · fixed (with a reason) · ask · block — and one target. Pure and safe in the browser: the screen and the
// server call the same functions, so the numbers on the screen are the numbers the server writes. Unit codes are looked
// up on the server (lookupInCompany) and passed in as `units`.
import { attributeFits, canMove } from "@/modules/listings";
import {
  NAME_LIMIT,
  PENDING_CODE_LIMIT,
  checkCustomValue,
  checkFieldDraft,
  fold,
  groupKey,
  label,
  templateSignature,
  valueSetOf,
  type FieldContext,
  type FieldKind,
  type FieldProblem,
} from "@/modules/company-config";
import type { ListingStandardStatus } from "@/generated/ontology";

import { isExcelDate, readDate, readFloor, readNumberText, readPriceCell } from "./cell-readers";
import { holds, isAskedReason, isFarPrice, type ColumnFacts } from "./column-facts";
import { composeUnitCode, stackLike, type ComposeAt, type Joiner } from "./compose";
import { guessColumn, hintOf, readYesNo, sureMeasure } from "./guess";
import {
  hasDeposit,
  holdsPersonalPart,
  planSplit,
  type SaleSignal,
  type SplitOutcome,
} from "./split-cell";

import {
  FILE_VALUE_OF,
  HEADER_DICTIONARY,
  isOwnerFolded,
  STANDARD_HEADER_CONCEPTS,
  STANDARD_TARGETS,
  TARGET_CONCEPT,
  TEMPLATE_FIELD,
  VALUE_CONCEPTS,
  VALUE_DICTIONARY,
  type StandardTarget,
  type Target,
} from "./targets";

export { FORMULA_ERRORS, isFormulaError, readDate, readFloor, readNumber } from "./cell-readers";

export type Mark = "keep" | "fixed" | "ask" | "block";

/** What the marks need of the company layer (row 7e): labels, live custom fields, spellings, templates. */
export interface LayerView {
  labels: readonly { concept: string; label: string }[];
  fields: readonly { code: string; name: string; kind: FieldKind; options: readonly string[] }[];
  aliases: readonly { field: string; raw: string; value: string }[];
  templates: readonly {
    id: string;
    signature: readonly string[];
    columns: readonly ({ standard: string } | { custom: string } | { skip: true })[];
  }[];
}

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
  | "field-overflow"
  | "composed";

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
}

/** The name a column gives its new custom field: its header, cut to what a field name may hold. */
export const ownFieldName = (c: { header: string; index: number }): string =>
  (c.header.trim() || `Cột ${c.index + 1}`).slice(0, NAME_LIMIT);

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
  | { kind: "catalog"; via: "company" | "catalog" | "reader"; unitKeys: string[] }
  | { kind: "pending"; pendingUnitId: string }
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
}

export const NO_CHOICES: Choices = { columns: {}, values: {}, units: {} };

export const valueKey = (column: number, raw: string) => `${column}|${fold(raw)}`;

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

function fromTemplate(
  t: { standard: string } | { custom: string } | { skip: true },
  layer: LayerView,
): Target | null {
  if ("skip" in t) return { skip: true };
  if ("custom" in t)
    return layer.fields.some((f) => f.code === t.custom) ? { custom: t.custom } : null;
  const standard = STANDARD_TARGETS.find((s) => TEMPLATE_FIELD[s] === t.standard);
  return standard ? { standard } : null;
}

/**
 * The company's template for a header row (row NT-B, GH6): the one sharing the most folded headers with the file, if it
 * shares at least half of them. `at[i]` is the template's column for the file's column i, or -1 for a new column. A
 * header that two columns of the file share is matched for the first one only.
 */
export function templateFor(
  signature: readonly string[],
  templates: LayerView["templates"],
): { template: LayerView["templates"][number]; at: number[] } | undefined {
  let best: { template: LayerView["templates"][number]; at: number[]; hits: number } | undefined;
  for (const t of templates) {
    const used = new Set<number>();
    const at = signature.map((s) => {
      if (s === "") return -1;
      const i = t.signature.findIndex((x, k) => x === s && !used.has(k));
      if (i >= 0) used.add(i);
      return i;
    });
    const hits = at.filter((i) => i >= 0).length;
    if (hits * 2 >= signature.length && hits > 0 && (!best || hits > best.hits))
      best = { template: t, at, hits };
  }
  return best && { template: best.template, at: best.at };
}

/**
 * Row NT-B, GH2 and GH4: every column no header layer answered is read by its values (guess.ts). A standard field the
 * values name is taken unless a column already holds it; a tie is one question; anything else becomes a new custom field
 * of the kind the values say, within the company layer's limits — past the 20th field the column is kept as written.
 */
function guessUnknown(
  out: ColumnMatch[],
  rows: readonly (readonly string[])[],
  layer: LayerView,
  drafts: { code: string; name: string }[],
): void {
  const taken = new Set<StandardTarget>();
  for (const c of out) if (c.target && "standard" in c.target) taken.add(c.target.standard);
  const unitAt = out.find(
    (c) => c.target && "standard" in c.target && c.target.standard === "unitCode",
  );
  const unitCodes = unitAt ? rows.map((r) => r[unitAt.index] ?? "") : undefined;
  const cellsOf = (c: ColumnMatch) => rows.map((r) => r[c.index] ?? "");
  // The first column whose whole name says price, and the first that says area, go before the rest: a question about
  // «Giá cọc» must not hold the field of «Giá bán (tỷ)» to its right. Only the first one, so a second area column
  // never takes the field from the first while the first is still a question.
  const led = new Set<StandardTarget>();
  for (const c of out) {
    const measure = c.why === "unknown" ? sureMeasure(c.header) : null;
    if (!measure || led.has(measure)) continue;
    led.add(measure);
    const g = guessColumn(cellsOf(c), {
      header: c.header,
      taken,
      ...(unitCodes ? { unitCodes } : {}),
    });
    if (g.kind !== "standard" || g.target !== measure) continue;
    taken.add(measure);
    Object.assign(c, { target: { standard: measure }, mark: "fixed", why: "value-guess" });
  }
  for (const c of out) {
    if (c.why !== "unknown") continue;
    const cells = cellsOf(c);
    const hint = hintOf(c.header, cells, taken);
    const g = guessColumn(cells, { header: c.header, taken, ...(unitCodes ? { unitCodes } : {}) });
    // When the values name the very field the header hints at (AC-2: «Phí CN» with N, BP), the machine decides it.
    if (hint && !(g.kind === "standard" && g.target === hint)) {
      // A hint is one question: the person says yes or keeps the column as a custom field.
      taken.add(hint);
      Object.assign(c, { mark: "ask", why: "header-hint", candidates: [hint] });
      continue;
    }
    if (g.kind === "empty" || g.kind === "sequence") {
      Object.assign(c, {
        target: { skip: true },
        mark: "keep",
        why: g.kind === "empty" ? "empty-column" : "sequence",
      });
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
    const kind: FieldKind =
      g.kind === "code-part" ? (g.options.length ? "single_select" : "text") : g.fieldKind;
    const base = c.header.trim() || `Cột ${c.index + 1}`;
    const ctx = {
      liveFields: [...layer.fields, ...drafts],
      labels: layer.labels.map((l) => l.label),
      standardHeaders: STANDARD_HEADER_CONCEPTS.map((x) => label(x)),
    };
    const name = [base, `${base} (tệp)`].find((n) =>
      checkFieldDraft({ name: n, kind, options: g.options }, ctx).every((p) => p === "field-limit"),
    );
    if (!name) continue;
    if (checkFieldDraft({ name, kind, options: g.options }, ctx).includes("field-limit")) {
      Object.assign(c, { mark: "keep", why: "field-overflow" });
      continue;
    }
    drafts.push({ code: `new:${c.index}`, name });
    Object.assign(c, {
      target: { newField: { name, kind, options: g.options } },
      mark: "fixed",
      why: g.kind === "code-part" ? "code-part" : "new-field",
    });
  }
}

/**
 * Row NT-B, GH5 (AC-5): a tower column, a floor column and a stack column (one whose header folds to «can», whose cells are stacks, not
 * codes) compose the unit code when exactly one catalog form reads every tried row back. Otherwise the stack column is a
 * custom field and the file has no unit code column: the «Mã căn» row asks the person.
 */
function composeCode(out: ColumnMatch[], rows: readonly (readonly string[])[]): void {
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
  if (!stack) return;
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
    return;
  }
  Object.assign(stack, {
    target: {
      newField: {
        name: stack.header.trim() || `Cột ${stack.index + 1}`,
        kind: "text",
        options: [],
      },
    },
    mark: "fixed",
    why: "new-field",
    learnLabel: null,
  });
}

/** Headers of a stack column when no unit code column is found by name. */
const STACK_HEADERS = new Set(["can", "so can", "truc", "truc can"]);

/** The label a header would need to be read as a standard target: the company's own one, else the preferred one. */
function labelFor(target: StandardTarget, layer: LayerView): string {
  const concept = TARGET_CONCEPT[target];
  return layer.labels.find((l) => l.concept === concept)?.label ?? label(concept);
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
    return at >= 0 ? template!.columns[at] : undefined;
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
        ? (chosen?.learnLabel ?? true)
        : null;
    // An owner's name or phone never goes in (Hỏi-12): the column stays blocked until the person drops it, whatever
    // else the request or a template says; this check is the server's, the screen only offers the same choice.
    if (isOwnerFolded(f)) {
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
    const fromT = templateColumn(index);
    if (fromT) {
      const t = fromTemplate(fromT, layer);
      if (t) return { index, header, target: t, mark: "keep", why: "template", learnLabel: null };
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
      const draft = chosen.target.newField;
      const problems = checkFieldDraft(draft, {
        liveFields: [...layer.fields, ...drafts],
        labels: layer.labels.map((l) => l.label),
        standardHeaders: STANDARD_HEADER_CONCEPTS.map((c) => label(c)),
      });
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
        ...(dict.implies ? { implies: dict.implies } : {}),
      };
    }
    return { index, header, target: null, mark: "ask", why: "unknown", learnLabel: null };
  });
  if (rows) guessUnknown(out, rows, layer, drafts);
  if (rows) composeCode(out, rows);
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
      if (c.mark !== "block" && c.why !== "owner-column")
        Object.assign(c, { mark: "block", why: "no-unit-column" as const });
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
  const given = [...kept];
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
    if (c.why === "owner-column") continue;
    if (c.target && "newField" in c.target && c.why !== "field-refused") continue;
    const own = ownFieldName(c);
    let name = own;
    for (let n = 1; !free(name); n += 1) {
      const tail = n === 1 ? " (tệp)" : ` (tệp ${n})`;
      name = own.slice(0, NAME_LIMIT - tail.length).trimEnd() + tail;
    }
    given.push(name);
    if (name !== own) c.freeName = name;
    // Two columns in one field of a company at its limit: neither can move to a new field, so the screen must not offer it.
    if (stuckInField(c) && !c.problems && problemsOf(name).includes("field-limit"))
      c.problems = ["field-limit"];
  }
}

/**
 * Whether an import may set a listing to `status`: it starts the listing as Incomplete and moves it one step from there.
 * One rule for the reading of a cell, the buttons of a status question and the spellings remembered (S4-r2 t4).
 */
export function importableStatus(status: string): boolean {
  return status === "Incomplete" || canMove("Incomplete", status as ListingStandardStatus);
}

export interface CellMark {
  mark: Mark;
  value: string | number | boolean | null;
  why: string;
  /**
   * Row 3h: the catalog's value of a unit attribute when the row's catalog unit says otherwise than the file (set by the
   * server's preview); the file's value is still the one written.
   */
  catalog?: string | number;
  /**
   * Row NT-C3: a cell of several parts split (split-cell.ts). `read` is the text the column read its value from; the note
   * parts go to the row's note, the signal to the row's proposal.
   */
  split?: { read: string; note: string[]; signal: SaleSignal | null };
  /** Row NT-C3: a cell of a column that splits has a «đã cọc» part; the preview counts it (d-20261220T094128Z-16). */
  deposit?: true;
}

export interface ValueContext {
  layer: LayerView;
  /** Today on the Vietnam calendar, YYYY-MM-DD. */
  today: string;
  choice?: ValueChoice | undefined;
  /** Row NT-C: what the whole file says about the cell's column, as pinned on it. */
  facts?: ColumnFacts | undefined;
  /**
   * Row NT-C3: the cell's row in the table the facts are pinned for (0-based). A cell of a column with masked twins and no
   * row never splits: whether it is a twin cannot be told.
   */
  row?: number | undefined;
}

const ask = (why: string): CellMark => ({ mark: "ask", value: null, why });

/** A short spelling of the dictionary whose group is the cell's: «dn.» finds the entry «dn». */
function shortByGroup(
  dictionary: Record<string, string> | undefined,
  g: string,
): string | undefined {
  if (!dictionary) return undefined;
  for (const [key, value] of Object.entries(dictionary)) if (groupKey(key) === g) return value;
  return undefined;
}

/** One value of a closed set: standard word, short spelling, the company's spelling, or the person's choice. */
function closedValue(
  field: string,
  set: Record<string, string>,
  dictionary: Record<string, string> | undefined,
  raw: string,
  ctx: ValueContext,
): CellMark {
  const g = groupKey(raw);
  for (const [value, word] of Object.entries(set)) {
    if (raw.trim() === word) return { mark: "keep", value, why: "standard" };
    if (groupKey(word) === g) return { mark: "fixed", value, why: "standard-folded" };
  }
  const short = dictionary?.[fold(raw)] ?? shortByGroup(dictionary, g);
  if (short) return { mark: "fixed", value: short, why: "short-spelling" };
  const own = ctx.layer.aliases.find((a) => a.field === field && groupKey(a.raw) === g);
  if (own) return { mark: "fixed", value: own.value, why: "company-alias" };
  if (ctx.choice)
    return ctx.choice.value === null
      ? ask("kept-as-written")
      : { mark: "fixed", value: ctx.choice.value, why: "chosen" };
  return ask("unknown-value");
}

/**
 * The mark and value of one cell of a column with a target (unit codes excepted: see markUnit), by the facts of the whole
 * column: the one door the preview, every batch and the cells of the new custom fields read a cell through. An answer of
 * the person counts only for a cell that asks, and is read the way the column is; one that does not read leaves the
 * question as it was.
 */
export function markValue(target: Target, raw: string, ctx: ValueContext): CellMark {
  const outcome = splitOf(target, raw, ctx);
  // Every cell of a column that splits with a «đã cọc» part is counted, split or not (d-20261220T094128Z-16).
  const deposit = ctx.facts?.splitAs && hasDeposit(raw) ? { deposit: true as const } : {};
  if (!outcome?.split) return { ...markWhole(target, raw, ctx), ...deposit };
  const { read, note, signal } = outcome;
  const value = markWhole(target, read, ctx);
  // The column read the part as it reads a cell; a cell that reads as written is still changed by its split.
  const mark = value.mark === "keep" ? { mark: "fixed" as const, why: "split" } : {};
  return { ...value, ...mark, split: { read, note, signal }, ...deposit };
}

/**
 * How a cell splits (row NT-C3), or null when its column never splits: the one rule the marks, the choice lookup of
 * markTable and the facts of the file read. A cell holding personal data, a twin of a masked cell and a cell a doubt of
 * row NT-C asks about stay whole (Global Constraints).
 */
export function splitOf(target: Target, raw: string, ctx: ValueContext): SplitOutcome | null {
  const kind = ctx.facts?.splitAs;
  if (!kind || raw.trim() === "") return null;
  const twins = ctx.facts?.wholeRows ?? [];
  if (twins.length > 0 && (ctx.row === undefined || twins.includes(ctx.row))) return null;
  if (holdsPersonalPart(raw)) return null;
  const noChoice = { ...ctx, choice: undefined };
  const partKeys = new Set(ctx.facts?.partKeys ?? []);
  const field = "standard" in target ? target.standard : "";
  const reads = (part: string): boolean => {
    if (kind === "closed") return readsAsValue(target, part, ctx);
    const key = groupKey(part);
    return (
      partKeys.has(key) ||
      ctx.layer.aliases.some((a) => a.field === field && groupKey(a.raw) === key)
    );
  };
  const plan = planSplit(raw, kind, reads);
  if (!plan.split) return plan;
  const doubt = (text: string) => isAskedReason(markWhole(target, text, noChoice).why);
  return doubt(raw) || doubt(plan.read) ? null : plan;
}

/** Whether a column reads a part of a cell as one of its values, with no answer of a person (row NT-C3). */
export const readsAsValue = (
  target: Target,
  part: string,
  ctx: Pick<ValueContext, "layer" | "today">,
): boolean => markWhole(target, part, { layer: ctx.layer, today: ctx.today }).mark !== "ask";

/** The mark of a cell read whole, as before row NT-C3. */
function markWhole(target: Target, raw: string, ctx: ValueContext): CellMark {
  const read = { ...ctx, today: ctx.facts?.readOn ?? ctx.today };
  const written = readWritten(target, raw, read);
  // An answer typed for the column's own question says what the cell should have held.
  const answer = read.choice?.value;
  if (written.mark !== "ask" || !answer) return written;
  const answered = readFitting(target, answer, read);
  return answered.mark === "ask" || answered.value === null
    ? written
    : { mark: "fixed", value: answered.value, why: "chosen" };
}

/** What the file wrote in a cell: a day among numbers and a price far from the rest of its column are asked. */
function readWritten(target: Target, raw: string, ctx: ValueContext): CellMark {
  const kind = holds(target, ctx.layer);
  if ((kind === "price" || kind === "number") && isExcelDate(raw)) return ask("excel-date");
  const out = readFitting(target, raw, ctx);
  const median = ctx.facts?.priceMedian;
  return kind === "price" && median !== undefined && isFarPrice(Number(out.value ?? median), median)
    ? ask("price-far")
    : out;
}

/**
 * A unit attribute's value is one the write takes, by the same rule the write asks (attributeFits of the listings module,
 * row 3h): a value it would refuse — an area of 0, a bedroom count past what the column holds — is asked here, never
 * shown and then lost.
 */
function readFitting(target: Target, raw: string, ctx: ValueContext): CellMark {
  const out = readValue(target, raw, ctx);
  const field = "standard" in target ? FILE_VALUE_OF[target.standard] : undefined;
  if (field && out.mark !== "ask" && out.value !== null && !attributeFits(field, out.value))
    return ask("attribute-unfit");
  return out;
}

function readValue(target: Target, raw: string, ctx: ValueContext): CellMark {
  if (raw.trim() === "") return { mark: "keep", value: null, why: "empty" };
  if ("skip" in target) return { mark: "keep", value: null, why: "column-skipped" };
  if ("standard" in target) {
    const s = target.standard;
    const concepts = VALUE_CONCEPTS[s];
    if (concepts) {
      const words: Record<string, string> = {};
      for (const [v, c] of Object.entries(concepts)) words[v] = label(c);
      const found = closedValue(s, words, VALUE_DICTIONARY[s], raw, ctx);
      if (s === "Listing.standardStatus" && typeof found.value === "string") {
        if (!importableStatus(found.value)) return ask("status-not-reachable");
      }
      return found;
    }
    if (s === "Unit.directionFaces") {
      const set = valueSetOf(s, []) ?? [];
      const words: Record<string, string> = {};
      for (const v of set) words[v] = v;
      return closedValue(s, words, undefined, raw, ctx);
    }
    if (s === "Unit.floor") {
      // Read by the catalog floor-text rule (Unit.yaml): a word before the number and leading zeros go, «15a» → 15A.
      // What does not read is asked; like every unit attribute it is kept as written on the import, never on the unit.
      const f = readFloor(raw);
      if (!f) return ask("floor-unread");
      return { mark: f === raw.trim() ? "keep" : "fixed", value: f, why: "floor-read" };
    }
    if (s === "Listing.listPrice" || s === "Listing.closePrice") {
      const p = readPriceCell(raw, ctx.facts?.priceUnit === "billion");
      if (!p) return ask("price-unread");
      return {
        mark: String(p.value) === raw.trim() ? "keep" : "fixed",
        value: p.value,
        why: p.why,
      };
    }
    if (s === "Unit.livingArea" || s === "Unit.bedroomsTotal") {
      const read = readNumberText(raw);
      if (read?.kind === "two-ways") return ask("number-two-ways");
      const n = read?.value ?? null;
      if (n === null || n < 0 || (s === "Unit.bedroomsTotal" && !Number.isInteger(n)))
        return ask("number-unread");
      return { mark: String(n) === raw.trim() ? "keep" : "fixed", value: n, why: "number-read" };
    }
    if (s === "Listing.closeDate" || s === "Listing.lastConfirmedAt") {
      const d = readDate(raw, { readOn: ctx.today, notFuture: true });
      if (!d) return ask("date-unread");
      if (s === "Listing.lastConfirmedAt" && d > ctx.today) return ask("date-after-today");
      return { mark: d === raw.trim() ? "keep" : "fixed", value: d, why: "date-read" };
    }
    // Row NT-C2: a legal status or a financing written several ways takes the spelling on most cells of its group.
    const lead = ctx.facts?.spellingOf?.[groupKey(raw)];
    if (lead !== undefined && lead !== raw.trim())
      return { mark: "fixed", value: lead, why: "group-spelling" };
    return { mark: "keep", value: raw.trim(), why: "text" };
  }
  const field =
    "custom" in target
      ? ctx.layer.fields.find((f) => f.code === target.custom)
      : {
          code: "",
          name: target.newField.name,
          kind: target.newField.kind,
          options: target.newField.options,
        };
  if (!field) return ask("field-retired");
  let value: string | number | boolean | null = raw.trim();
  if (field.kind === "number") {
    const read = readNumberText(raw);
    if (read?.kind === "two-ways") return ask("number-two-ways");
    value = read?.value ?? null;
  } else if (field.kind === "date") value = readDate(raw, { readOn: ctx.today, notFuture: false });
  else if (field.kind === "boolean") {
    value = readYesNo(raw);
  } else if (field.kind === "single_select") {
    const words: Record<string, string> = {};
    for (const o of field.options) words[o] = o;
    return closedValue(field.code, words, undefined, raw, ctx);
  }
  if (value === null) return ask("wrong-kind");
  const checked = checkCustomValue({ kind: field.kind, options: [...field.options] }, value);
  if (!checked.ok) return ask(checked.reason);
  return { mark: String(value) === raw.trim() ? "keep" : "fixed", value, why: "custom" };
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

/** Whether a header names the owner's name or phone (Hỏi-12): such a column can only be dropped. */
export function isOwnerHeader(header: string): boolean {
  return isOwnerFolded(fold(header));
}
