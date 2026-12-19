// What a whole column says about its own cells (row NT-C): the unit its bare prices are counted in, its middle price, the
// day it is read on, the spelling one value of a free text takes (row NT-C2). Worked out once, when the whole file is marked, and pinned on the column: a batch of an open import
// is a slice of the file and reads its cells by these facts, never by its own rows. A fact is pinned only when a cell
// needs it, so a file without such a cell is marked exactly as before.
import { groupKey } from "@/modules/company-config";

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
  /**
   * On the unit code column: the rows (0-based, of the table the facts are read with) left out because another row of the
   * file was taken for the same unit.
   */
  leftRows?: number[];
  /**
   * Row NT-C2, on a free text column of a standard field: the group key of each spelling written more than one way, and
   * the spelling on most cells of the group, which every cell of it takes.
   */
  spellingOf?: Record<string, string>;
}

/** The standard fields of free text whose spellings of one value are written one way (Hỏi-2). */
const ONE_SPELLING_FIELDS = new Set(["Listing.legalStatus", "Listing.financing"]);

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

/** How many times the middle price a price may be, or how small a part of it, before a person is asked. */
const FAR = 5;
/** A column with fewer prices than this has no middle price to speak of. */
const ENOUGH_PRICES = 5;
/**
 * Words of a price header that say the numbers are not in billions, or not the price of the unit: millions in full,
 * shortened or run together with đồng («trđ»), a square metre, a rent, a dollar.
 */
const OTHER_UNIT =
  / (?:(?:trieu|tr)(?:d|dong|vnd|m2)?|\d*m2|sqm|met vuong|thue|rent|thang|th|month|monthly|usd|do ?la|dollars?|million|mil) /;
/** «Giá (đô)»: only with its marks, for «do» without them is another word. */
const DOLLAR = /\$|(?<![\p{L}\p{M}])đô(?![\p{L}\p{M}])(?!\s+thị)/iu;

export const isFarPrice = (value: number, median: number): boolean =>
  value > FAR * median || value * FAR < median;

/** The middle value; between the two middle ones when there is an even number of them. */
function medianOf(values: readonly number[]): number {
  const sorted = values.toSorted((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

function priceFacts(header: string, cells: readonly string[]): ColumnFacts {
  const otherUnit = DOLLAR.test(header.normalize("NFC")) || OTHER_UNIT.test(wordsIn(header));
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
  ctx: { layer: LayerView; today: string; values: Choices["values"] },
  isError: (raw: string) => boolean,
): ColumnMatch[] {
  return columns.map((c) => {
    if (!c.target || c.mark === "block") return c;
    const cells = rows
      .map((r) => r[c.index] ?? "")
      .filter((raw) => raw.trim() !== "" && !isError(raw));
    const kind = holds(c.target, ctx.layer);
    let facts: ColumnFacts = {};
    if (kind === "price") facts = priceFacts(c.header, cells);
    else if ("standard" in c.target && ONE_SPELLING_FIELDS.has(c.target.standard)) {
      const spellingOf = spellingsOf(cells);
      if (Object.keys(spellingOf).length > 0) facts = { spellingOf };
    } else if (kind === "day" || kind === "past-day") {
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

/** The columns a batch reads its rows by: the rows left out, counted from the first row of the batch. */
export const factsAt = (
  columns: readonly ColumnMatch[],
  rowOffset: number,
  count: number,
): ColumnMatch[] =>
  columns.map((c) =>
    c.facts?.leftRows
      ? {
          ...c,
          facts: {
            ...c.facts,
            leftRows: c.facts.leftRows.map((r) => r - rowOffset).filter((r) => r >= 0 && r < count),
          },
        }
      : c,
  );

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
