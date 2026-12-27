// The value of one cell (row 11; rows NT-C, NT-C2, NT-C3): how a column with a target reads a cell, split or whole, the one
// door the preview, every batch and the cells of the new custom fields read a cell through. Moved out of mark.ts as it
// was, so mark.ts stays one file a reader can hold; mark.ts re-exports it. Pure and safe in the browser.
import { attributeFits, canMove, hasMixedMarks } from "@/modules/listings";
import { checkCustomValue, fold, groupKey, label, valueSetOf } from "@/modules/company-config";
import type { ListingStandardStatus } from "@/generated/ontology";

import {
  isBareNumber,
  isExcelDate,
  readDate,
  readFloor,
  readNumberText,
  readPriceUnder,
  smallNumber,
} from "./cell-readers";
import {
  holds,
  isAskedReason,
  isFarPrice,
  ownFieldOf,
  yesNoReaderOf,
  type ColumnFacts,
} from "./column-facts";
import { readYesNoWhole } from "./guess";
import type { LayerView, Mark, ValueChoice } from "./mark";
import {
  depositOf,
  hasDeposit,
  holdsPersonalPart,
  oncePerText,
  planSplit,
  type SaleSignal,
  type SplitKind,
  type SplitOutcome,
  splitCell,
} from "./split-cell";
import { holdsKeptOutWord, SHARED_WORDS } from "./shared-words";
import {
  FILE_VALUE_OF,
  VALUE_CONCEPTS,
  VALUE_DICTIONARY,
  type StandardTarget,
  type Target,
} from "./targets";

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
  /** Why a price asked, once a person's answer stands in it: the question it belongs to, whatever was answered. */
  asked?: string;
  /**
   * Row 3h: the catalog's value of a unit attribute when the row's catalog unit says otherwise than the file (set by the
   * server's preview); the file's value is still the one written.
   */
  catalog?: string | number;
  /**
   * Row NT-C3: a cell of several parts split (split-cell.ts). `read` is the text the column read its value from; the note
   * parts go to the row's note, the signal to the row's proposal.
   */
  split?: { read: string; note: string[]; signal: SaleSignal | null; sale?: string[] };
  /**
   * Row NT-S (AC-2): the status an import cannot set that a word of the company's dictionary names, kept once the person
   * answered; the word itself does not say it (status-questions.ts).
   */
  names?: string;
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
  /**
   * Row NT-J: false reads without the shared words, for an import made before them: a cell that asked then stays unread
   * (reread.ts).
   */
  sharedWords?: false;
}

const ask = (why: string): CellMark => ({ mark: "ask", value: null, why });

/** A pair of a closed set or a dictionary: the value, and the word or spelling that reads as it. */
type Entry = readonly [value: string, word: string];

/** The first entry of each group key, in the source's order. */
type GroupIndex = ReadonlyMap<string, Entry>;

// Built once per set, dictionary or list of company spellings, never once per cell: the group key of every entry was
// computed again for each cell of a file, and the import of a large file paid for it (S4-r5, CI quick suite).
const indexOfSource = new WeakMap<object, GroupIndex>();

/** The group index of a source, built on first use from its entries in order; a later entry of a group never wins. */
function groupIndex(source: object, entries: () => Iterable<Entry>): GroupIndex {
  const known = indexOfSource.get(source);
  if (known) return known;
  const index = new Map<string, Entry>();
  for (const entry of entries()) {
    const g = groupKey(entry[1]);
    if (!index.has(g)) index.set(g, entry);
  }
  indexOfSource.set(source, index);
  return index;
}

/** The source of the directions' index: their set is the catalog's and never changes while the server runs. */
const DIRECTIONS: object = {};

/** Where a closed set's entries come from: one object per set, so its index is built once. */
interface ClosedSet {
  source: object;
  entries: () => Iterable<Entry>;
}

type Aliases = ValueContext["layer"]["aliases"];

const aliasIndexOf = new WeakMap<Aliases, ReadonlyMap<string, GroupIndex>>();

/** The company's spelling of a field whose group is the cell's, the first in the list (one index per list). */
function aliasByGroup(aliases: Aliases, field: string, g: string): string | undefined {
  let byField = aliasIndexOf.get(aliases);
  if (!byField) {
    const built = new Map<string, Map<string, Entry>>();
    for (const a of aliases) {
      const index = built.get(a.field) ?? new Map<string, Entry>();
      const key = groupKey(a.raw);
      if (!index.has(key)) index.set(key, [a.value, a.raw]);
      built.set(a.field, index);
    }
    byField = built;
    aliasIndexOf.set(aliases, byField);
  }
  return byField.get(field)?.get(g)?.[0];
}

/** The entry a word of the file has in a list, never what every object answers to («constructor»). */
const entryOf = <T>(list: Readonly<Record<string, T>> | undefined, word: string): T | undefined =>
  list && Object.hasOwn(list, word) ? list[word] : undefined;

/** One value of a closed set: standard word, short spelling, the company's spelling, a shared word, or the choice. */
function closedValue(
  field: string,
  set: ClosedSet,
  dictionary: Record<string, string> | undefined,
  raw: string,
  ctx: ValueContext,
): CellMark {
  const g = groupKey(raw);
  // The first entry whose word has the cell's group key: kept when the cell writes the word itself. A word written as
  // the cell is has the cell's key, so no earlier entry can be passed over for a later one.
  const standard = groupIndex(set.source, set.entries).get(g);
  if (standard) {
    const [value, word] = standard;
    return raw.trim() === word
      ? { mark: "keep", value, why: "standard" }
      : { mark: "fixed", value, why: "standard-folded" };
  }
  const short =
    entryOf(dictionary, fold(raw)) ??
    (dictionary
      ? groupIndex(dictionary, () => Object.entries(dictionary).map(([k, v]): Entry => [v, k])).get(
          g,
        )?.[0]
      : undefined);
  if (short) return { mark: "fixed", value: short, why: "short-spelling" };
  const own = aliasByGroup(ctx.layer.aliases, field, g);
  if (own !== undefined) return { mark: "fixed", value: own, why: "company-alias" };
  const shared =
    ctx.sharedWords === false ? undefined : entryOf(SHARED_WORDS[field as StandardTarget], g);
  // The group key drops a sign it has no letters for: «Đ Ⓝ» has the key of «Đ».
  if (shared !== undefined && !holdsKeptOutWord(field, raw))
    return { mark: "fixed", value: shared, why: "short-spelling" };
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
  const kind = ctx.facts?.splitAs;
  // A yes-or-no cell may hold it with no separator, «có đã cọc»: its split has made it a note part of its own.
  const inNote = kind === "yes-no" && outcome?.split === true && outcome.note.some(depositOf);
  const deposit =
    ctx.facts && kind && (splitReadOf(ctx.facts, kind).deposit(raw) || inNote)
      ? { deposit: true as const }
      : {};
  if (!outcome?.split) return { ...markWhole(target, raw, ctx), ...deposit };
  const { read, note, signal, sale } = outcome;
  const value = markWhole(target, read, tableFor(target, raw, ctx));
  // The column read the part as it reads a cell; a cell that reads as written is still changed by its split.
  const mark = value.mark === "keep" ? { mark: "fixed" as const, why: "split" } : {};
  return {
    ...value,
    ...mark,
    split: { read, note, signal, ...(sale ? { sale } : {}) },
    ...deposit,
  };
}

/**
 * How a cell splits (row NT-C3), or null when its column never splits: the one rule the marks, the choice lookup of
 * markTable and the facts of the file read. A cell holding personal data, a twin of a masked cell and a cell a doubt of
 * row NT-C asks about stay whole (Global Constraints).
 */
export function splitOf(target: Target, raw: string, ctx: ValueContext): SplitOutcome | null {
  const facts = ctx.facts;
  const kind = facts?.splitAs;
  if (!facts || !kind || raw.trim() === "") return null;
  const read = splitReadOf(facts, kind);
  if (read.twins.size > 0 && (ctx.row === undefined || read.twins.has(ctx.row))) return null;
  // Past the row's own check, the outcome is the column's and the text's: worked out once per distinct text.
  const known = outcomesOf(read, target, ctx);
  if (known.has(raw)) return known.get(raw)!;
  const out = splitOfText(target, raw, ctx, read);
  known.set(raw, out);
  return out;
}

/**
 * What a cell with parts is read by: without the table of shared words when it holds a word kept out of it. «Đ/N» may be
 * Đông Nam, so the shared word beside that word is not the one part that reads: the cell splits as it did before the
 * table, and is asked (row NT-J, AC-4). Once the company has taught that word, its part reads by itself; the shared word
 * then stays read too, so the cell holds two words and is asked, as «Đông/N» is.
 */
function tableFor(target: Target, raw: string, ctx: ValueContext): ValueContext {
  const field = "standard" in target ? target.standard : "";
  if (!holdsKeptOutWord(field, raw)) return ctx;
  const noTable: ValueContext = { ...ctx, sharedWords: false };
  const isTaught = (part: string) =>
    holdsKeptOutWord(field, part) && readsAsValue(target, part, noTable);
  return splitCell(raw).some((part) => isTaught(part.text)) ? ctx : noTable;
}

function splitOfText(
  target: Target,
  raw: string,
  ctx: ValueContext,
  { kind, personalPart, partKeys }: SplitRead,
): SplitOutcome | null {
  if (personalPart(raw)) return null;
  const field = "standard" in target ? target.standard : "";
  const noChoice: ValueContext = { ...tableFor(target, raw, ctx), choice: undefined };
  const reads = (part: string): boolean => {
    if (kind === "closed") return readsAsValue(target, part, noChoice);
    const key = groupKey(part);
    return partKeys.has(key) || aliasByGroup(ctx.layer.aliases, field, key) !== undefined;
  };
  const yesNo = yesNoReaderOf(ownFieldOf(target, ctx.layer)?.name ?? "");
  const plan = planSplit(raw, kind, reads, yesNo);
  if (!plan.split) return plan;
  const doubt = (text: string) => isAskedReason(markWhole(target, text, noChoice).why);
  return doubt(raw) || doubt(plan.read) ? null : plan;
}

/** What splitOf reads from a column's facts, built once per facts object and never once per cell. */
interface SplitRead {
  kind: SplitKind;
  twins: ReadonlySet<number>;
  /** holdsPersonalPart, once per distinct text of the column: the redaction rule is the costly part of a split. */
  personalPart: (raw: string) => boolean;
  /** hasDeposit, once per distinct text of the column. */
  deposit: (raw: string) => boolean;
  partKeys: ReadonlySet<string>;
  /**
   * The outcome of each text already split, by what else it depends on: the column's target, the company's layer and
   * the day it is read on (the doubts of row NT-C read the day).
   */
  outcomes: WeakMap<Target, WeakMap<LayerView, Map<string, Map<string, SplitOutcome | null>>>>;
}

// Keyed by the facts pinned on a column: they live as long as the column of one file does, so a text kept here is one
// of that file's and is never kept past it (the pattern of indexOfSource above).
const splitReadOfFacts = new WeakMap<ColumnFacts, SplitRead>();

function splitReadOf(facts: ColumnFacts, kind: SplitKind): SplitRead {
  const known = splitReadOfFacts.get(facts);
  if (known) return known;
  const read: SplitRead = {
    kind,
    twins: new Set(facts.wholeRows ?? []),
    personalPart: oncePerText(holdsPersonalPart),
    deposit: oncePerText(hasDeposit),
    partKeys: new Set(facts.partKeys ?? []),
    outcomes: new WeakMap(),
  };
  splitReadOfFacts.set(facts, read);
  return read;
}

/** The outcomes already worked out for this target, layer and day, by text. */
function outcomesOf(
  read: SplitRead,
  target: Target,
  ctx: Pick<ValueContext, "layer" | "today">,
): Map<string, SplitOutcome | null> {
  const byLayer = read.outcomes.get(target) ?? new WeakMap();
  read.outcomes.set(target, byLayer);
  const byDay = byLayer.get(ctx.layer) ?? new Map<string, Map<string, SplitOutcome | null>>();
  byLayer.set(ctx.layer, byDay);
  const byText = byDay.get(ctx.today) ?? new Map<string, SplitOutcome | null>();
  byDay.set(ctx.today, byText);
  return byText;
}

/** Whether a column reads a part of a cell as one of its values, with no answer of a person (row NT-C3). */
export const readsAsValue = (
  target: Target,
  part: string,
  ctx: Pick<ValueContext, "layer" | "today" | "sharedWords">,
): boolean => {
  const { layer, today, sharedWords } = ctx;
  return (
    markWhole(target, part, { layer, today, ...(sharedWords === false ? { sharedWords } : {}) })
      .mark !== "ask"
  );
};

/**
 * Whether the answer of a price was given once for all the small numbers of its column (price-question.ts) and not typed
 * for this one: a typed one carries the spelling.
 */
export const isColumnAnswer = (raw: string, answer: ValueChoice | undefined): boolean =>
  answer !== undefined && answer.raw === undefined && smallNumber(raw) !== null;

/** The mark of a cell read whole, as before row NT-C3: also the mark of a split cell whose note has no home. */
export function markWhole(target: Target, raw: string, ctx: ValueContext): CellMark {
  const read = { ...ctx, today: ctx.facts?.readOn ?? ctx.today };
  const written = readWritten(target, raw, read);
  // An answer typed for the column's own question says what the cell should have held.
  const answer = read.choice?.value;
  if (written.mark !== "ask" || !answer) return written;
  const isPrice = holds(target, ctx.layer) === "price";
  if (isPrice && hasMixedMarks(answer)) return written;
  // The answer for the whole column said what its numbers count, and says nothing to a price that asks something else.
  if (isPrice && isColumnAnswer(raw, read.choice) && written.why !== "price-unread") return written;
  const answered = readFitting(target, answer, { ...read, facts: factsForAnswer(read, answer) });
  return answered.mark === "ask" || answered.value === null
    ? written
    : {
        mark: "fixed",
        value: answered.value,
        why: "chosen",
        ...(isPrice ? { asked: written.why } : {}),
        ...(written.names ? { names: written.names } : {}),
      };
}

/**
 * The facts a person's answer is read by. One with its own unit is the price they mean, whatever the column doubts. A
 * bare one is asked again where the column doubts it, and never counted in thousands: they may mean either. A doubt the
 * other cells alone raise is not about it.
 */
function factsForAnswer({ facts }: ValueContext, answer: string): ColumnFacts | undefined {
  if (!facts?.priceDoubt) return facts;
  const { priceDoubt, ...others } = facts;
  if (!isBareNumber(answer)) return others;
  const { thousand: _never, ...doubt } = priceDoubt;
  if (!doubt.byCells) return { ...others, priceDoubt: doubt };
  const { bare: _ofCells, byCells: _said, ...own } = doubt;
  return { ...others, priceDoubt: own };
}

/** What the file wrote in a cell: a day among numbers and a price far from the rest of its column are asked. */
function readWritten(target: Target, raw: string, ctx: ValueContext): CellMark {
  const kind = holds(target, ctx.layer);
  if ((kind === "price" || kind === "number") && isExcelDate(raw)) return ask("excel-date");
  const out = readFitting(target, raw, ctx);
  const median = ctx.facts?.priceMedian;
  if (kind !== "price" || out.mark === "ask" || out.value === null) return out;
  if (median !== undefined && isFarPrice(Number(out.value), median)) return ask("price-far");
  // Read only to be compared: two people read two prices in it, whatever the unit (row gia-chua-ro-don-vi).
  return hasMixedMarks(raw) ? ask("price-unread") : out;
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
      const words: ClosedSet = {
        source: concepts,
        entries: () => Object.entries(concepts).map(([v, c]): Entry => [v, label(c)]),
      };
      const found = closedValue(s, words, VALUE_DICTIONARY[s], raw, ctx);
      if (s === "Listing.standardStatus" && typeof found.value === "string") {
        if (!importableStatus(found.value)) {
          const taught = found.why === "company-alias" ? { names: found.value } : {};
          return { ...ask("status-not-reachable"), ...taught };
        }
      }
      return found;
    }
    if (s === "Unit.directionFaces") {
      const words: ClosedSet = {
        source: DIRECTIONS,
        entries: () => (valueSetOf(s, []) ?? []).map((v): Entry => [v, v]),
      };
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
      const p = readPriceUnder(raw, {
        inBillions: ctx.facts?.priceUnit === "billion",
        said: ctx.facts?.priceAs,
        guessed: ctx.facts?.priceGuessed,
        doubt: ctx.facts?.priceDoubt,
      });
      if (p.value === null) return ask(p.why);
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
    const lead = entryOf(ctx.facts?.spellingOf, groupKey(raw));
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
    // A yes or no with other words is not read by its first word: those words would be lost (nap-tep-co-khong-giu-chu).
    value = readYesNoWhole(raw, field.name);
  } else if (field.kind === "single_select") {
    const options = field.options;
    const words: ClosedSet = { source: options, entries: () => options.map((o): Entry => [o, o]) };
    return closedValue(field.code, words, undefined, raw, ctx);
  }
  if (value === null) return ask("wrong-kind");
  const checked = checkCustomValue({ kind: field.kind, options: [...field.options] }, value);
  if (!checked.ok) return ask(checked.reason);
  return { mark: String(value) === raw.trim() ? "keep" : "fixed", value, why: "custom" };
}
