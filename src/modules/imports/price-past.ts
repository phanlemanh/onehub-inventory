// What a unit remembered from an earlier import still says of a price column whose numbers speak against it (row
// cot-gia-hieu-phay-nghin). It only puts a cell in doubt and never becomes the unit the column is read in: a price typed
// with dots, with commas or with neither is then one answer, written or asked. It speaks under a plain header alone, one
// that says no unit of its own; every other column reads as if nothing had been remembered of it here.
import { bareInFull, isPastThousands, medianOf, readNumber, type PriceDoubt } from "./cell-readers";
import type { FilePriceUnit } from "./column-facts";
import type { PriceUnit } from "./file-context";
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

/** The unit an earlier import left on this column; none where a person, or the header itself, says how to read it. */
export function rememberedOn(
  header: string,
  file: FilePriceUnit | undefined,
  said: FilePriceUnit | undefined,
): PriceUnit | undefined {
  if (!isPlainHeader(header) || asksAllByHeader(header)) return undefined;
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
  const own: PriceDoubt | null =
    before === "MillionPerSqm"
      ? { bare: "to-500m", ...(asksInBillions(file) ? { inBillions: true as const } : {}) }
      : byHeader;
  if (!isBesideFull || before === "Billion") return own;
  // A small number has two units to be in, the one the numbers of its column show and the one remembered.
  const units = [
    ...(inBillions ? (["Billion"] as const) : []),
    ...(before === "Million" ? (["Million"] as const) : []),
  ];
  return { ...own, beside: { middle: file?.middle ?? null, units } };
}

/** Whether the numbers of the asking column count in billions. */
export const asksInBillions = (file: FilePriceUnit | undefined): boolean =>
  file?.guessed === "from-column" && file.unit === "Billion";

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
  const asking = columns.find(
    (c) => c.target && "standard" in c.target && c.target.standard === "Listing.listPrice",
  );
  if (!file || before === undefined || !asking) return () => file;
  // Its own header says how the asking price is read, so the remembered unit doubts nothing: priceBeside holds instead.
  if (!isPlainHeader(asking.header)) {
    const { before: _past, ...own } = file;
    return () => own;
  }

  const cells = rows
    .map((r) => (r[asking.index] ?? "").trim())
    .filter((raw) => raw !== "" && !isError(raw));
  const inFull = cells.map((raw) => bareInFull(raw) ?? 0).filter((price) => isPastThousands(price));
  const withMiddle: FilePriceUnit = {
    ...file,
    ...(inFull.length > 0 ? { middle: medianOf(inFull) } : {}),
  };
  const isByCommas =
    file.unit === "Dong" &&
    cells.filter((raw) => (readNumber(raw) ?? 0) >= FULL_PRICE).length * 2 <= cells.length;
  return ({ header, index }) => {
    const isSettledByHeader =
      asksAllByHeader(header) ||
      (index !== asking.index && readPriceHeader(header).unit === before);
    return isByCommas && isSettledByHeader ? { unit: before, guessed: "from-past" } : withMiddle;
  };
}
