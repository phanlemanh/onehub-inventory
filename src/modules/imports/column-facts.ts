// What a whole column says about its own cells (row NT-C): the unit its bare prices are counted in, its middle price, the
// day it is read on, the spelling one value of a free text takes (row NT-C2), how its cells split (row NT-C3). Worked out
// once, when the whole file is marked, and pinned on the column: a batch of an open import is a slice of the file and
// reads its cells by these facts, never by its own rows. A fact is pinned only when a cell needs it, so a file without
// such a cell is marked exactly as before.
import { groupKey } from "@/modules/company-config";

import {
  bareInFull,
  countsInBillions,
  doubtedTo,
  isBareNumber,
  isCommaGroup,
  isExcelDate,
  isFarBeside,
  isFarPrice,
  isPastThousands,
  isShortDate,
  medianOf,
  readDate,
  readPriceUnder,
  type PriceBeside,
  type PriceDoubt,
  type PriceReading,
} from "./cell-readers";
import type { PriceUnit } from "./file-context";
import { deniesNext, readYesNoPart } from "./guess";
import type { Choices, ColumnMatch, LayerView } from "./mark";
import { priceDoubtOf, readPriceHeader } from "./price-header";
import {
  asksInBillions,
  fileUnitFor,
  isRememberedUnder,
  pastDoubt,
  rememberedOn,
} from "./price-past";
import {
  hasDeposit,
  oncePerText,
  personalLook,
  planSplit,
  splitCell,
  twinsOf,
  type SplitKind,
  type YesNoReader,
} from "./split-cell";
import { VALUE_CONCEPTS, type Target } from "./targets";

export { readPriceHeader } from "./price-header";

/** The reasons of row NT-C a person is asked for, in the order the preview sums them up. */
export const ASKED_REASONS = [
  "price-far",
  "excel-date",
  "number-two-ways",
  "duplicate-unit",
  "other-project",
  "price-per-sqm",
] as const;
export type AskedReason = (typeof ASKED_REASONS)[number];
export const isAskedReason = (why: string): why is AskedReason =>
  (ASKED_REASONS as readonly string[]).includes(why);

export interface ColumnFacts {
  /** Most cells of this price column are numbers from 1 to 100: a bare one is in billions. */
  priceUnit?: "billion";
  /** Row NT-D (AC-6): the unit said for the file's prices; it stands over the one the column shows. */
  priceAs?: PriceUnit;
  /** With priceAs: the machine guessed the unit and no person said it, so only a likely price is read by it. */
  priceGuessed?: true;
  /** What the bare numbers of this price column may not be; set only when a cell or an answer reads otherwise for it. */
  priceDoubt?: PriceDoubt;
  /** The middle price of the column, in đồng: a price more than FAR times away from it is asked. */
  priceMedian?: number;
  /**
   * Beside asking prices in full: the middle of this column with its small numbers in, and the middle asking price. A
   * price far from both is asked, though the ones left in the column stand around it.
   */
  priceFarBoth?: readonly [number, number];
  /** On a closing price beside asking prices whose header says how to read them: a number in doubt far from them asks. */
  priceBeside?: PriceBeside;
  /** The unit remembered from an earlier import that makes cells of this column ask, for the preview to name. */
  pricePast?: PriceUnit;
  /** The day the import was opened (YYYY-MM-DD): a day written without its year takes the year of it. */
  readOn?: string;
  /**
   * On the unit code column: the rows (0-based, of the table the facts are read with) left out because another row of the
   * file was taken for the same unit.
   */
  leftRows?: number[];
  /** Row NT-D, on the unit code column: the rows (0-based) of words alone, which make no unit. */
  textRows?: number[];
  /**
   * Row NT-C2, on a free text column of a standard field: the group key of each spelling written more than one way, and
   * the spelling on most cells of the group, which every cell of it takes.
   */
  spellingOf?: Record<string, string>;
  /**
   * Row NT-C3: how the column splits a cell of several parts (splitKindOf); set only when a cell of it splits or counts a
   * deposit.
   */
  splitAs?: SplitKind;
  /**
   * Row NT-C3: the rows (0-based, of the table the facts are read with) whose cell never splits, because it or one of its
   * parts holds the words of a masked cell of the column, on any row of the file (d-20261220T084447Z-10, -094128Z-15).
   */
  wholeRows?: number[];
  /** Row NT-C3, on LegalStatus and Financing: the group keys of whole cells that a part of a split cell is spelled as. */
  partKeys?: string[];
}

/** The standard fields of free text whose spellings of one value are written one way (Hỏi-2). */
const ONE_SPELLING_FIELDS = new Set(["Listing.legalStatus", "Listing.financing"]);

/**
 * The kind of split a column takes: the allow-list of Task 3 «Luật đọc» (d-20261220T091320Z-14). A closed set (a value
 * set of the ontology or the directions), LegalStatus and Financing, and an own field other than a part of the unit code;
 * the unit code, the tower, a part of the code and every other column never split, so «Ocean Park 2 – The Empire» stays
 * one name.
 */
export function splitKindOf(column: ColumnMatch, layer: LayerView): SplitKind | null {
  const t = column.target;
  if (!t || column.mark === "block" || "skip" in t) return null;
  if ("standard" in t) {
    if (VALUE_CONCEPTS[t.standard] || t.standard === "Unit.directionFaces") return "closed";
    return ONE_SPELLING_FIELDS.has(t.standard) ? "free" : null;
  }
  if (column.why === "code-part") return null;
  return ownFieldOf(t, layer)?.kind === "boolean" ? "yes-no" : "field";
}

/** The company's own field a target writes: one it has, or the one the file makes (code ""); undefined when retired. */
export function ownFieldOf(
  target: Target,
  layer: LayerView,
): LayerView["fields"][number] | undefined {
  if ("custom" in target) return layer.fields.find((f) => f.code === target.custom);
  if ("newField" in target) return { code: "", ...target.newField };
  return undefined;
}

/** How a yes-or-no column reads the first part of a cell, by its field's name (readYesNoPart). */
export const yesNoReaderOf =
  (fieldName: string): YesNoReader =>
  (part) => {
    const read = readYesNoPart(part, fieldName);
    return read && { read: read.read, rest: read.rest, denies: deniesNext(read) };
  };

/** Whether a closed column reads a part as one of its values, the way it reads a cell (mark.ts). */
export type ReadsPart = (target: Target, part: string) => boolean;

/**
 * How a column splits (row NT-C3), from every row of the file: its kind, the rows that stay whole as twins of a masked
 * cell, and, on a free column, the whole cells a part reads as; nothing when no cell splits or counts a deposit. `reads`
 * is the text each row's column reads after the split, the cell itself when it stays whole; the groups of spellings of
 * row NT-C2 are counted on it, so a split cell never joins the group of its whole text (Review Focus 1).
 */
function splitFacts(
  column: ColumnMatch,
  cells: readonly string[],
  layer: LayerView,
  readsPart: ReadsPart,
): { facts: ColumnFacts; reads: string[] } {
  const kind = splitKindOf(column, layer);
  const yesNo = yesNoReaderOf(column.target ? (ownFieldOf(column.target, layer)?.name ?? "") : "");
  // Every rule below reads a cell by its text alone, so each distinct text is read once: a column repeats its texts on
  // every row, and the redaction rule run per cell cost most of a file's reading (CI quick suite, NT-C3).
  const distinct = [...new Set(cells)];
  const partsOf = oncePerText((raw) => splitCell(raw).length);
  // A yes-or-no cell of one part still splits when words follow its yes or no word (nap-tep-co-khong-giu-chu).
  const restOf = oncePerText((raw) => (yesNo(raw)?.rest ?? "") !== "");
  const many = new Set(
    cells.flatMap((raw, r) => (partsOf(raw) >= 2 || (kind === "yes-no" && restOf(raw)) ? [r] : [])),
  );
  const none = { facts: {}, reads: [...cells] };
  // Every cell with a «đã cọc» part is counted, one part or not (d-20261220T094128Z-16), so it needs the kind too.
  const deposits = kind !== null && distinct.some(hasDeposit);
  if (!kind || (many.size === 0 && !deposits)) return none;
  const look = personalLook();
  const twin = twinsOf(cells, look);
  const wholeRows = [...many].filter((r) => !look.part(cells[r]!) && twin(cells[r]!));
  const whole = new Set(wholeRows);
  const field = "standard" in column.target! ? column.target.standard : "";
  const wholeKeys = new Set(
    distinct.flatMap((raw) =>
      raw.trim() !== "" && partsOf(raw) === 1 && !look.data(raw) ? [groupKey(raw)] : [],
    ),
  );
  const aliasKeys = new Set(
    layer.aliases.filter((a) => a.field === field).map((a) => groupKey(a.raw)),
  );
  const partKeys = new Set<string>();
  const reads = oncePerText((part: string): boolean => {
    if (kind === "closed") return readsPart(column.target!, part);
    const key = groupKey(part);
    if (wholeKeys.has(key)) partKeys.add(key);
    return wholeKeys.has(key) || aliasKeys.has(key);
  });
  // A cell's plan, like whether it splits, holds personal data or is a twin, depends on its text alone.
  const planOf = oncePerText((raw) => planSplit(raw, kind, reads, yesNo));
  let needed = deposits;
  const read = cells.map((raw, r) => {
    if (!many.has(r) || look.part(raw) || whole.has(r)) return raw;
    const plan = planOf(raw);
    needed ||= plan.split;
    return plan.split ? plan.read : raw;
  });
  if (!needed) return none;
  return {
    facts: {
      splitAs: kind,
      ...(wholeRows.length > 0 ? { wholeRows } : {}),
      ...(partKeys.size > 0 ? { partKeys: [...partKeys].toSorted() } : {}),
    },
    reads: read,
  };
}

/** The groups written more than one way, each with the spelling on most cells (a tie keeps the first met). */
function spellingsOf(cells: readonly string[]): Record<string, string> {
  const groups = new Map<string, Map<string, { raw: string; cells: number }>>();
  for (const c of cells) {
    const spellings = groups.get(groupKey(c)) ?? new Map<string, { raw: string; cells: number }>();
    const one = spellings.get(c.trim()) ?? { raw: c.trim(), cells: 0 };
    one.cells += 1;
    spellings.set(c.trim(), one);
    groups.set(groupKey(c), spellings);
  }
  const out: Record<string, string> = {};
  for (const [key, spellings] of groups)
    if (spellings.size > 1)
      out[key] = [...spellings.values()].reduce((lead, s) => (s.cells > lead.cells ? s : lead)).raw;
  return out;
}

/** A column with fewer prices than this has no middle price to speak of. */
const ENOUGH_PRICES = 5;

/**
 * The price unit of the file. `guessed`: no person said it, so it reads only a likely price, and only where it holds:
 * from the asking price column, that column alone; from an earlier import, a column whose header is sure and names no
 * other unit.
 */
export interface FilePriceUnit {
  unit: PriceUnit;
  guessed: false | "from-column" | "from-past";
  /** The unit of the last import, when the numbers of the asking column speak against it. */
  before?: PriceUnit;
  /** With before: the person took the unit back, so no price is read in it. */
  isTakenBack?: true;
  /** With before: the middle of the asking prices written in full. */
  middle?: number;
}

function unitFor(column: ColumnMatch, file: FilePriceUnit | undefined): FilePriceUnit | undefined {
  if (!file?.guessed) return file;
  const asking =
    column.target !== null &&
    "standard" in column.target &&
    column.target.standard === "Listing.listPrice";
  if (file.guessed === "from-column") return asking ? file : undefined;
  const { sure, unit } = readPriceHeader(column.header);
  return sure && (unit === null || unit === file.unit) ? file : undefined;
}

const isCountedUnit = (unit: PriceUnit | undefined): boolean =>
  unit === "Billion" || unit === "Million";

const withDoubt = (doubt: PriceDoubt | null) => (doubt ? { doubt } : {});

/** Whether more than half of the cells are bare numbers that ask what their unit is. */
const mostAskForUnit = (cells: readonly string[], reading: PriceReading): boolean =>
  cells.filter((raw) => isBareNumber(raw) && readPriceUnder(raw, reading).why === "price-unread")
    .length *
    2 >
  cells.length;

function priceFacts(
  column: ColumnMatch,
  cells: readonly string[],
  answers: readonly string[],
  file: FilePriceUnit | undefined,
  isOnlyPrice: boolean,
  /** The unit an earlier import left, whatever this file says; none on a first import. */
  remembered: PriceUnit | undefined,
): ColumnFacts {
  const said = unitFor(column, file);
  const { sure, unit } = readPriceHeader(column.header);
  const before = rememberedOn(column.header, file, said);
  const person = said?.guessed === false ? said.unit : undefined;
  const isPlain = isRememberedUnder(column.header);
  // A remembered «đồng» says nothing of a number too small to be in full.
  const isUnitOpen =
    isPlain && person === undefined && (remembered === undefined || remembered === "Dong");
  // «đồng» in the header stands above prices in billions in many files, and no home costs 1 to 100 đồng.
  const inBillions =
    sure &&
    (unit === null || unit === "Billion" || unit === "Dong") &&
    countsInBillions(cells, isUnitOpen);
  // Read as billions by its commas alone, as it was before anybody asked: what it held to be far, or no price of a home,
  // it still does. Asking about the comma never writes another cell.
  const isByCommas = !inBillions && isUnitOpen && countsInBillions(cells, false);
  const byHeader = priceDoubtOf(column.header, {
    hasFullPrice: cells.some((c) => isPastThousands(bareInFull(c) ?? 0)),
    // The unit said for the file, a remembered one too, stands over the column's own numbers (readPriceUnder).
    readsOtherUnit:
      isByCommas || isCountedUnit(before) || (said ? isCountedUnit(said.unit) : inBillions),
    isUnsettled: file === undefined && isOnlyPrice,
    person,
  });
  const isBesideFull =
    before !== undefined &&
    said === undefined &&
    file?.guessed === "from-column" &&
    file.unit === "Dong";
  const past = pastDoubt({ before, byHeader, isBesideFull, inBillions, file });
  const isMillionByComma =
    isPlain && person === "Million" && [...cells, ...answers].some(isCommaGroup);
  const known: PriceDoubt | null = isMillionByComma ? { ...past, commaGroup: true } : past;
  const undoubted: PriceReading = {
    inBillions,
    said: said?.unit,
    guessed: said?.guessed !== false,
  };
  const compared: PriceReading = isByCommas ? { inBillions: true } : undoubted;
  // On a first import, a lone number in full among cells that ask for their unit asks with them: nobody said đồng either.
  const isFirst = isPlain && person === undefined && remembered === undefined;
  const doubt: PriceDoubt | null =
    isFirst &&
    known?.bare === undefined &&
    mostAskForUnit(cells, { ...undoubted, ...withDoubt(known) })
      ? { ...known, bare: "to-100m" }
      : known;
  const reading: PriceReading = { ...undoubted, ...withDoubt(doubt) };
  const readsOtherwise = (raw: string) => {
    const [now, before] = [readPriceUnder(raw, reading), readPriceUnder(raw, undoubted)];
    return now.value !== before.value || now.why !== before.why;
  };
  // An answer with its own unit is read with no doubt (cell-value.ts), so only a bare one needs the fact.
  const isNeeded =
    doubt !== null && [...cells, ...answers.filter(isBareNumber)].some(readsOtherwise);
  const isInBillions = cells.some((c) => readPriceUnder(c, reading).why === "price-billion");
  // A doubt that only asks leaves every other cell compared as before it, or asking about one cell would let a far one
  // pass. In a column that counts in thousands a bare number stands among the others as its thousandfold, asked or not.
  // A small number asked for a remembered unit was never one of the prices the column is compared by, so it leaves.
  const isWithoutSmall =
    doubt?.beside !== undefined || (before === "MillionPerSqm" && said?.unit === before);
  const around = cells.flatMap((c) => {
    const { value } = readPriceUnder(c, isWithoutSmall ? reading : compared);
    if (value === null) return [];
    if (!doubt?.thousand || !isBareNumber(c)) return value;
    const typed = bareInFull(c) ?? value;
    return isPastThousands(typed) ? value : Math.round(typed * 1000);
  });
  const whole = cells.flatMap((c) => readPriceUnder(c, compared).value ?? []);
  const isCompared = whole.length >= ENOUGH_PRICES;
  // With too few prices left, a column that had enough is held against the asking prices instead.
  const median =
    around.length >= ENOUGH_PRICES
      ? medianOf(around)
      : (isCompared && doubt?.beside?.middle) || undefined;
  return {
    ...(said
      ? { priceAs: said.unit, ...(said.guessed ? { priceGuessed: true as const } : {}) }
      : isInBillions
        ? { priceUnit: "billion" as const }
        : {}),
    ...(isNeeded ? { priceDoubt: doubt } : {}),
    ...(median !== undefined && around.some((value) => isFarPrice(value, median))
      ? { priceMedian: median }
      : {}),
    // With no asking price to read, the middle of the whole column stands alone.
    ...(isBesideFull && isCompared
      ? { priceFarBoth: [medianOf(whole), file.middle ?? medianOf(whole)] as const }
      : {}),
    ...(isNeeded && before !== undefined && !asksInBillions(file) ? { pricePast: before } : {}),
  };
}

/**
 * The price a bare number was read as, for the preview to say beside it; null for a cell that is asked, writes its own
 * unit or is no price. `isMultiplied`: the machine counted it in thousands.
 */
export function priceShown(
  target: Target | null,
  raw: string,
  cell: { mark: string; value: unknown; why: string },
): { value: number; isMultiplied: boolean } | null {
  const isPrice =
    target !== null &&
    "standard" in target &&
    (target.standard === "Listing.listPrice" || target.standard === "Listing.closePrice");
  if (!isPrice || cell.mark === "ask" || typeof cell.value !== "number") return null;
  if (!isBareNumber(raw)) return null;
  return { value: cell.value, isMultiplied: cell.why === "price-thousand" };
}

/**
 * What a target holds that has its own way of reading: «past-day» never lies after the day the column is read on. Null is
 * anything else.
 */
export function holds(
  target: Target | null,
  layer: LayerView,
): "price" | "number" | "past-day" | "day" | null {
  if (!target || "skip" in target) return null;
  if ("standard" in target)
    switch (target.standard) {
      case "Listing.listPrice":
      case "Listing.closePrice":
        return "price";
      case "Unit.livingArea":
      case "Unit.bedroomsTotal":
        return "number";
      case "Listing.closeDate":
      case "Listing.lastConfirmedAt":
        return "past-day";
      default:
        return null;
    }
  const kind =
    "newField" in target
      ? target.newField.kind
      : layer.fields.find((f) => f.code === target.custom)?.kind;
  return kind === "number" ? "number" : kind === "date" ? "day" : null;
}

/**
 * The columns with the facts their cells need. Every row of the file counts, the ones a person left out too, and no
 * answer does: leaving a row out or answering one cell never changes what another cell means.
 */
export function withFacts(
  columns: readonly ColumnMatch[],
  rows: readonly (readonly string[])[],
  ctx: {
    layer: LayerView;
    today: string;
    values: Choices["values"];
    readsPart: ReadsPart;
    /** Row NT-D: the price unit said for the file. */
    priceAs?: FilePriceUnit | undefined;
    /** The unit of the last import, also where this file says another or none. */
    pricePast?: PriceUnit | undefined;
    /** The same, «đồng» too: without it this is a first import. */
    priceRemembered?: PriceUnit | undefined;
  },
  isError: (raw: string) => boolean,
): ColumnMatch[] {
  const isPrice = (c: ColumnMatch) =>
    c.target && c.mark !== "block" && holds(c.target, ctx.layer) === "price";
  const isOnlyPrice = columns.filter(isPrice).length < 2;
  const unitOf = fileUnitFor(columns, rows, ctx.priceAs, isError);
  const withOwn = columns.map((c) => {
    if (!c.target || c.mark === "block") return c;
    const all = rows.map((r) => {
      const raw = r[c.index] ?? "";
      return isError(raw) ? "" : raw;
    });
    const cells = all.filter((raw) => raw.trim() !== "");
    const kind = holds(c.target, ctx.layer);
    const split = splitFacts(c, all, ctx.layer, ctx.readsPart);
    let facts: ColumnFacts = {};
    const answers = Object.entries(ctx.values)
      .filter(([key]) => key.startsWith(`${c.index}|`))
      .map(([, v]) => v.value ?? "");
    if (kind === "price")
      facts = priceFacts(c, cells, answers, unitOf(c), isOnlyPrice, ctx.priceRemembered);
    else if ("standard" in c.target && ONE_SPELLING_FIELDS.has(c.target.standard)) {
      const spellingOf = spellingsOf(split.reads.filter((raw) => raw.trim() !== ""));
      if (Object.keys(spellingOf).length > 0) facts = { spellingOf };
    } else if (kind === "day" || kind === "past-day") {
      const ahead = (raw: string) => kind === "past-day" && (readDate(raw) ?? "") > ctx.today;
      if ([...cells, ...answers].some((raw) => isShortDate(raw) || ahead(raw)))
        facts = { readOn: ctx.today };
    }
    facts = { ...facts, ...split.facts };
    return Object.keys(facts).length > 0 ? { ...c, facts } : c;
  });
  return heldByAsking(withOwn, rows, ctx.pricePast, isError);
}

/** How a price cell of a column with these facts is read. */
export const readingOf = (facts: ColumnFacts | undefined): PriceReading => ({
  inBillions: facts?.priceUnit === "billion",
  said: facts?.priceAs,
  guessed: facts?.priceGuessed,
  doubt: facts?.priceDoubt,
});

/** The prices a column gives without a question. */
function pricesOf({ facts }: ColumnMatch, cells: readonly string[]): number[] {
  return cells.flatMap((raw) => {
    const { value } = readPriceUnder(raw, readingOf(facts));
    const isAsked =
      !value ||
      isExcelDate(raw) ||
      (facts?.priceMedian !== undefined && isFarPrice(value, facts.priceMedian));
    return isAsked ? [] : value;
  });
}

/**
 * While a unit is remembered, a closing price under a plain header is held against the asking prices of its file when
 * their own header says how they are read: one a thousand times too low is asked, a rent beside rents is not.
 * Beside asking prices under a plain header the same numbers are asked already.
 */
function heldByAsking(
  columns: ColumnMatch[],
  rows: readonly (readonly string[])[],
  past: PriceUnit | undefined,
  isError: (raw: string) => boolean,
): ColumnMatch[] {
  const columnOf = (standard: string) =>
    columns.find(
      (c) =>
        c.mark !== "block" && c.target && "standard" in c.target && c.target.standard === standard,
    );
  const cellsOf = ({ index }: ColumnMatch) =>
    rows.map((r) => r[index] ?? "").filter((raw) => raw.trim() !== "" && !isError(raw));
  const [asking, closing] = [columnOf("Listing.listPrice"), columnOf("Listing.closePrice")];
  if (!past || !asking || !closing) return columns;
  if (
    rememberedOn(closing.header, { unit: past, guessed: "from-past", before: past }, undefined) ===
    undefined
  )
    return columns;
  const prices = pricesOf(asking, cellsOf(asking));
  if (prices.length < ENOUGH_PRICES) return columns;
  const priceBeside = { middle: medianOf(prices), upTo: doubtedTo(past === "MillionPerSqm") };
  if (!cellsOf(closing).some((raw) => isFarBeside(raw, priceBeside))) return columns;
  return columns.map((c) => (c === closing ? { ...c, facts: { ...c.facts, priceBeside } } : c));
}

/** The columns a batch reads its rows by: the rows left out, counted from the first row of the batch. */
export const factsAt = (
  columns: readonly ColumnMatch[],
  rowOffset: number,
  count: number,
): ColumnMatch[] => {
  const shift = (rows: readonly number[]) =>
    rows.map((r) => r - rowOffset).filter((r) => r >= 0 && r < count);
  return columns.map((c) =>
    c.facts?.leftRows || c.facts?.wholeRows || c.facts?.textRows
      ? {
          ...c,
          facts: {
            ...c.facts,
            ...(c.facts.leftRows ? { leftRows: shift(c.facts.leftRows) } : {}),
            ...(c.facts.textRows ? { textRows: shift(c.facts.textRows) } : {}),
            ...(c.facts.wholeRows ? { wholeRows: shift(c.facts.wholeRows) } : {}),
          },
        }
      : c,
  );
};

/** The rows of one unit the file names more than once, and the row taken for it. */
export interface RepeatedUnit {
  /** The key of the answer that picks another row (valueKey of the unit code column and the first row's code). */
  key: string;
  code: string;
  rows: number[];
  picked: number;
}

/**
 * The units named on several rows, each with the row taken: the first one, unless the person picked another row of the
 * same group. The answer is that row's number, counted from 1 right under the header.
 */
export function repeatedUnits(
  named: readonly { row: number; id: string; code: string }[],
  values: Choices["values"],
  keyOf: (code: string) => string,
): RepeatedUnit[] {
  const groups = new Map<string, RepeatedUnit>();
  for (const { row, id, code } of named) {
    const g = groups.get(id);
    if (g) g.rows.push(row);
    else groups.set(id, { key: keyOf(code), code: code.trim(), rows: [row], picked: row });
  }
  return [...groups.values()]
    .filter((g) => g.rows.length > 1)
    .map((g) => {
      const answer = Number(values[g.key]?.value ?? NaN) - 1;
      return g.rows.includes(answer) ? { ...g, picked: answer } : g;
    });
}
