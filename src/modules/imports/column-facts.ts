// What a whole column says about its own cells (row NT-C): the unit its bare prices are counted in, its middle price, the
// day it is read on. Worked out once, when the whole file is marked, and pinned on the column: a batch of an open import
// is a slice of the file and reads its cells by these facts, never by its own rows. A fact is pinned only when a cell
// needs it, so a file without such a cell is marked exactly as before.
import { isShortDate, readDate, readPriceCell, saysBillions } from "./cell-readers";
import { wordsIn } from "./guess";
import type { Choices, ColumnMatch, LayerView } from "./mark";
import type { Target } from "./targets";

export interface ColumnFacts {
  /** Most cells of this price column are numbers from 1 to 100: a bare one is in billions. */
  priceUnit?: "billion";
  /** The middle price of the column, in đồng: a price more than FAR times away from it is asked. */
  priceMedian?: number;
  /** The day the import was opened (YYYY-MM-DD): a day written without its year takes the year of it. */
  readOn?: string;
}

/** How many times the middle price a price may be, or how small a part of it, before a person is asked. */
const FAR = 5;
/** A column with fewer prices than this has no middle price to speak of. */
const ENOUGH_PRICES = 5;
/** Words of a price header that say the numbers are not in billions, or not the price of the unit. */
const OTHER_UNIT_WORDS = [
  ...["trieu", "tr", "m2", "sqm", "thue", "rent", "thang", "th", "month", "monthly"],
  ...["usd", "do la", "dollar"],
];

export const isFarPrice = (value: number, median: number): boolean =>
  value > FAR * median || value * FAR < median;

/** The middle value; between the two middle ones when there is an even number of them. */
function medianOf(values: readonly number[]): number {
  const sorted = values.toSorted((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

function priceFacts(header: string, cells: readonly string[]): ColumnFacts {
  const words = wordsIn(header);
  const otherUnit = header.includes("$") || OTHER_UNIT_WORDS.some((w) => words.includes(` ${w} `));
  const inBillions = !otherUnit && cells.filter(saysBillions).length * 2 > cells.length;
  const prices = cells.flatMap((c) => readPriceCell(c, inBillions) ?? []);
  const median = prices.length >= ENOUGH_PRICES ? medianOf(prices.map((p) => p.value)) : undefined;
  return {
    ...(prices.some((p) => p.why === "price-billion") ? { priceUnit: "billion" as const } : {}),
    ...(median !== undefined && prices.some((p) => isFarPrice(p.value, median))
      ? { priceMedian: median }
      : {}),
  };
}

/** What a target holds that has its own way of reading: «past-day» never lies after the day the column is read on. */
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
  ctx: { layer: LayerView; today: string; values: Choices["values"] },
  /** A cell that holds no value of its column: a formula's error, or personal data. */
  holdsNoValue: (column: ColumnMatch, raw: string) => boolean,
): ColumnMatch[] {
  return columns.map((c) => {
    if (!c.target || c.mark === "block") return c;
    const cells = rows
      .map((r) => r[c.index] ?? "")
      .filter((raw) => raw.trim() !== "" && !holdsNoValue(c, raw));
    const kind = holds(c.target, ctx.layer);
    let facts: ColumnFacts = {};
    if (kind === "price") facts = priceFacts(c.header, cells);
    else if (kind === "day" || kind === "past-day") {
      const answers = Object.entries(ctx.values)
        .filter(([key]) => key.startsWith(`${c.index}|`))
        .map(([, v]) => v.value ?? "");
      const ahead = (raw: string) => kind === "past-day" && (readDate(raw) ?? "") > ctx.today;
      if ([...cells, ...answers].some((raw) => isShortDate(raw) || ahead(raw)))
        facts = { readOn: ctx.today };
    }
    return Object.keys(facts).length > 0 ? { ...c, facts } : c;
  });
}
