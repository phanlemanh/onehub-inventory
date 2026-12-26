// What a unit remembered from an earlier import still says of a price column whose numbers speak against it (row
// cot-gia-hieu-phay-nghin). It only puts a cell in doubt and never becomes the unit the column is read in: a price typed
// with dots, with commas or with neither is then one answer, written or asked. It speaks under a plain header alone, one
// that says no unit of its own; every other column reads as if nothing had been remembered of it here.
import {
  doubtedTo,
  hasTwoReadings,
  isPastThousands,
  medianOf,
  readNumber,
  wholeInFull,
  type PriceDoubt,
} from "./cell-readers";
import type { FilePriceUnit } from "./column-facts";
import type { ImportContext, PriceUnit } from "./file-context";
import type { ColumnMatch } from "./mark";
import { priceDoubtOf, readPriceHeader } from "./price-header";

/** From here on a number is written in full: no home has a price this small in billions or millions of đồng. */
export const FULL_PRICE = 1_000_000;

/** A header that asks about every bare number whatever the unit: a tax or a fee named as the price. */
const asksAllByHeader = (header: string): boolean =>
  priceDoubtOf(header, {
    hasFullPrice: false,
    readsOtherUnit: false,
    isUnsettled: false,
    person: undefined,
  })?.bare === "all";

/** A header that names a price and says nothing of its unit; every other one says itself how its prices are read. */
const isPlainHeader = (header: string): boolean => {
  const { sure, unit } = readPriceHeader(header);
  return sure && unit === null;
};

/** A header under which a remembered unit speaks: it names a price, says no unit, and does not ask about every number. */
export const isRememberedUnder = (header: string): boolean =>
  isPlainHeader(header) && !asksAllByHeader(header);

/** The unit an earlier import left on this column; none where a person, or the header itself, says how to read it. */
export function rememberedOn(
  header: string,
  file: FilePriceUnit | undefined,
  said: FilePriceUnit | undefined,
): PriceUnit | undefined {
  if (!isRememberedUnder(header)) return undefined;
  return said?.guessed === "from-past" ? said.unit : file?.before;
}

/**
 * What the unit remembered on a column puts in doubt, over what its header does. A header that doubts more than small
 * numbers never gets here with a unit: rememberedOn gives it none.
 */
export function pastDoubt({
  before,
  byHeader,
  isBesideFull,
  inBillions,
  file,
}: {
  before: PriceUnit | undefined;
  byHeader: PriceDoubt | null;
  /** A closing price beside asking prices written in full. */
  isBesideFull: boolean;
  /** Most cells of this column are numbers of billions. */
  inBillions: boolean;
  file: FilePriceUnit | undefined;
}): PriceDoubt | null {
  if (before === undefined) return byHeader;
  const doubt: PriceDoubt | null =
    before === "MillionPerSqm"
      ? { bare: "to-500m", ...(asksInBillions(file) ? { inBillions: true as const } : {}) }
      : byHeader;
  // A remembered «đồng» asks about nothing: a number in full is what it says.
  const own = before === "Dong" ? doubt : { ...doubt, past: true as const };
  if (!isBesideFull || before === "Billion") return own;
  // A small number has two units to be in, the one the numbers of its column show and the one remembered.
  const units = [
    ...(inBillions ? (["Billion"] as const) : []),
    ...(before === "Million" && !file?.isTakenBack ? (["Million"] as const) : []),
  ];
  return { ...own, beside: { middle: file?.middle ?? null, units } };
}

/**
 * The remembered unit of a context where it puts prices in doubt. «Đồng» doubts none: a number in full is what it says,
 * and it is kept only so that its file does not pass for a first import (`rememberedUnit`, row gia-chua-ro-don-vi).
 */
export const doubtingUnit = (price: ImportContext | undefined): PriceUnit | undefined =>
  price?.priceBefore === "Dong" ? undefined : price?.priceBefore;

/** The unit an earlier import left, also where this file says another one or a header hides it (row gia-chua-ro-don-vi). */
export const rememberedUnit = (price: ImportContext | undefined): PriceUnit | undefined =>
  price?.priceBefore ?? (price?.source === "work-area" ? price.priceUnit : undefined);

/** Whether the person took the unit of the file back: the remembered one is left beside no unit they named. */
export const isTakenBack = (price: ImportContext): boolean =>
  price.source === "person" && doubtingUnit(price) !== undefined;

/** Whether the numbers of the asking column count in billions. */
export const asksInBillions = (file: FilePriceUnit | undefined): boolean =>
  file?.guessed === "from-column" && file.unit === "Billion";

/**
 * The remembered unit when it is what makes this cell ask, for the preview to say so; null for every other cell. Only a
 * plain header remembers a unit, and it asks of itself about no number in full, so the reason and the size settle it.
 */
export function askedByPast(
  facts: { pricePast?: PriceUnit } | undefined,
  raw: string,
  cell: { mark: string; why: string },
): PriceUnit | null {
  const isAsked =
    cell.mark === "ask" && (cell.why === "price-unread" || cell.why === "price-per-sqm");
  const past = facts?.pricePast;
  if (!isAsked || !past) return null;
  // One with two readings is asked for how it is typed: «đồng» for the whole file would write it a thousand times too high.
  if (hasTwoReadings(raw, doubtedTo(past === "MillionPerSqm"))) return null;
  return (wholeInFull(raw) ?? 0) >= FULL_PRICE ? past : null;
}

const askingOf = (columns: readonly ColumnMatch[]): ColumnMatch | undefined =>
  columns.find(
    (c) => c.target && "standard" in c.target && c.target.standard === "Listing.listPrice",
  );
const cellsOf = (
  { index }: ColumnMatch,
  rows: readonly (readonly string[])[],
  isError: (raw: string) => boolean,
): string[] =>
  rows.map((r) => (r[index] ?? "").trim()).filter((raw) => raw !== "" && !isError(raw));
/** Whether prices known to be in full are seen to be only by their commas, as they are since this row. */
const isInFullByCommas = (cells: readonly string[]): boolean =>
  cells.filter((raw) => (readNumber(raw) ?? 0) >= FULL_PRICE).length * 2 <= cells.length;

/**
 * The unit this file leaves for the next one. One guessed from its numbers reads this file and never takes the place of
 * the remembered unit: only the person or the header does.
 */
export const unitToRemember = (price: ImportContext | undefined): PriceUnit | undefined =>
  (price?.source === "column" ? undefined : doubtingUnit(price)) ?? price?.priceUnit;

/**
 * The price unit of the file as each of its columns takes it, with the middle asking price where the asking prices are
 * written in full. That they are is seen by their commas only since this row: a column whose own header settles how it is
 * read keeps the unit it had before.
 */
export function fileUnitFor(
  columns: readonly ColumnMatch[],
  rows: readonly (readonly string[])[],
  file: FilePriceUnit | undefined,
  isError: (raw: string) => boolean,
): (column: ColumnMatch) => FilePriceUnit | undefined {
  const before = file?.before;
  const asking = askingOf(columns);
  if (!file || before === undefined || !asking) return () => file;
  // Its own header says how the asking price is read, so the remembered unit doubts nothing: priceBeside holds instead.
  if (!isPlainHeader(asking.header)) {
    const { before: _past, ...own } = file;
    return () => own;
  }

  const cells = cellsOf(asking, rows, isError);
  const inFull = cells
    .filter((raw) => !hasTwoReadings(raw, doubtedTo(false)))
    .map((raw) => wholeInFull(raw) ?? 0)
    .filter(isPastThousands);
  const withMiddle: FilePriceUnit = {
    ...file,
    ...(inFull.length > 0 ? { middle: medianOf(inFull) } : {}),
  };
  const isByCommas = file.unit === "Dong" && isInFullByCommas(cells);
  return ({ header, index }) => {
    const isSettledByHeader =
      asksAllByHeader(header) ||
      (index !== asking.index && readPriceHeader(header).unit === before);
    if (!isByCommas || !isSettledByHeader) return withMiddle;
    return file.isTakenBack ? undefined : { unit: before, guessed: "from-past" };
  };
}
