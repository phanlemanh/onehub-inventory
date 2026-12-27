// Row gia-chua-ro-don-vi (AC-10): the one question of a price column whose small numbers ask for their unit — is «8,000»
// 8 million or 8 billion? — answered once for all of them. The answers go to `choices.values`, one for each text and in
// words a person would type, so the server reads them as any typed answer. Pure and safe in the browser.
import { readPrice } from "@/modules/listings";

import { smallNumber } from "./cell-readers";
import { isColumnAnswer } from "./cell-value";
import { isFarPrice, medianOf } from "./column-facts";
import { valueKey, type Choices, type ColumnMatch, type ValueChoice } from "./mark";
import { namesOtherMoney, namesPerSqm } from "./price-header";
import type { MarkedTable } from "./table";

/** What a small number of a price column may count. */
export type CountedUnit = "Million" | "Billion";
export const COUNTED_UNITS: readonly CountedUnit[] = ["Million", "Billion"];

/** One text of the question. `isOwn`: a person answered it by itself, so the answer for the column passes it by. */
interface PriceText {
  raw: string;
  key: string;
  cells: number;
  isOwn: boolean;
}

/** The one question of a price column, for every small number of it that asks. */
export interface PriceQuestion {
  column: number;
  header: string;
  /** The first cell of the file it is about, as written: the question names this one. */
  first: string;
  /** How many cells the answer goes to. */
  cells: number;
  /** The lowest and the highest of them, as written. */
  low: string;
  high: string;
  /** Each different text and its answer's key, in the order the file first writes it. */
  texts: readonly PriceText[];
  keys: readonly string[];
  /** The answer every text without one of its own holds; null while nobody gave one. */
  chosen: CountedUnit | null;
}

const COUNTED: Readonly<Record<CountedUnit, { word: string; times: number }>> = {
  Million: { word: "triệu", times: 1_000 },
  Billion: { word: "tỷ", times: 1_000_000 },
};

/** «8,000» in thousands of a unit, as a person says it: «8 triệu», «4,65 tỷ». */
export function countedAs(raw: string, unit: CountedUnit): string {
  return `${String((smallNumber(raw) ?? 0) / 1_000).replace(".", ",")} ${COUNTED[unit].word}`;
}

/**
 * The answer a text gets: `countedAs`, or the price in full where the price reader would read those words as another
 * price — «4,655 triệu» is 4,655 million to it, so 4.655 million is answered as «4655000 đ».
 */
export function answerFor(raw: string, unit: CountedUnit): string {
  const value = (smallNumber(raw) ?? 0) * COUNTED[unit].times;
  const words = countedAs(raw, unit);
  const read = readPrice(words);
  return read.ok && read.value === value ? words : `${value} đ`;
}

/**
 * Whether a person answered this text by itself. That answer carries the spelling, as every typed one does
 * (`answerSpelling`); the one for the whole column does not, and neither is ever remembered. One nobody can read left
 * the price asked, so the answer for the column goes to it too. The cell says which: a bare «8» is read by the unit of
 * the file, so its words alone do not tell.
 */
const isOwnAnswer = (answer: ValueChoice | undefined, isTaken: boolean): boolean =>
  answer?.raw !== undefined && isTaken;

/** The answers one press gives: every text of the question but those a person answered by themselves. */
export function answerAll(q: Pick<PriceQuestion, "texts">, unit: CountedUnit): Choices["values"] {
  return Object.fromEntries(
    q.texts
      .filter((t) => !t.isOwn)
      .map((t) => [t.key, { value: answerFor(t.raw, unit), remember: false }]),
  );
}

/**
 * The answers after one press. What an earlier press said of the column goes: a price that was out of the question then,
 * its row left out, asks again and never keeps the unit the person has since changed.
 */
export function pressAll(
  values: Choices["values"],
  q: Pick<PriceQuestion, "column" | "texts">,
  unit: CountedUnit,
): Choices["values"] {
  const ofColumn = valueKey(q.column, "");
  const others = Object.entries(values).filter(
    ([key, answer]) =>
      !(key.startsWith(ofColumn) && isColumnAnswer(key.slice(ofColumn.length), answer)),
  );
  return { ...Object.fromEntries(others), ...answerAll(q, unit) };
}

const isPrice = ({ target, mark }: ColumnMatch): boolean =>
  (mark === "keep" || mark === "fixed") &&
  target !== null &&
  "standard" in target &&
  (target.standard === "Listing.listPrice" || target.standard === "Listing.closePrice");

/**
 * Whether 8 million and 8 billion are what a number of the column may be. The price of one square metre is not the price
 * of the home whatever it counts, and dollars are not đồng: each of those is asked by itself, as before.
 */
const countsHomes = ({ header, facts }: ColumnMatch): boolean =>
  facts?.priceAs !== "MillionPerSqm" && !namesPerSqm(header) && !namesOtherMoney(header);

interface SmallPrice {
  raw: string;
  key: string;
  value: number;
  /** The cell took the answer it holds. */
  isTaken: boolean;
  /** It took the answer for the column: it stays in the question whatever else changes, or nothing could change it. */
  isHeld: boolean;
}

/**
 * The small numbers of a column that ask for their unit, answered or not, in the file's order. An answered one is known
 * by what it asked: a far price a person answered never moves the middle of the others.
 */
function smallPrices(
  marked: Pick<MarkedTable, "columns" | "cells">,
  rows: readonly (readonly string[])[],
  column: number,
  values: Choices["values"],
): SmallPrice[] {
  const unitAt = marked.columns.findIndex(
    (c) => c.target && "standard" in c.target && c.target.standard === "unitCode",
  );
  return marked.cells.flatMap((cells, r) => {
    const cell = cells[column];
    // A row the import leaves out for its repeated code asks nothing (questionsOf).
    if (!cell || cells[unitAt]?.why === "duplicate-unit") return [];
    const isTaken = cell.mark !== "ask";
    if ((isTaken ? cell.asked : cell.why) !== "price-unread") return [];
    const raw = (rows[r]?.[column] ?? "").trim();
    const value = smallNumber(raw);
    const key = valueKey(column, raw);
    return value === null
      ? []
      : { raw, key, value, isTaken, isHeld: isTaken && isColumnAnswer(raw, values[key]) };
  });
}

/**
 * The question of each price column that has one: two different texts at least, none far from the middle of them. A price
 * that holds the answer for the column keeps its question alone and far from the others too: there it is changed.
 */
export function priceQuestionsOf(
  marked: Pick<MarkedTable, "columns" | "cells">,
  rows: readonly (readonly string[])[],
  { values }: Pick<Choices, "values">,
): PriceQuestion[] {
  return marked.columns
    .filter((c) => isPrice(c) && countsHomes(c))
    .flatMap((column) => {
      const all = smallPrices(marked, rows, column.index, values);
      if (all.length === 0) return [];
      const middle = medianOf(all.map((p) => p.value));
      const near = all.filter((p) => p.isHeld || !isFarPrice(p.value, middle));
      const counts = new Map<string, PriceText>();
      for (const { raw, key, isTaken } of near)
        counts.set(key, {
          raw,
          key,
          cells: (counts.get(key)?.cells ?? 0) + 1,
          isOwn: isOwnAnswer(values[key], isTaken),
        });
      const texts = [...counts.values()];
      if (texts.length < 2 && !near.some((p) => p.isHeld)) return [];
      const shared = texts.filter((t) => !t.isOwn);
      const chosen =
        COUNTED_UNITS.find(
          (unit) =>
            shared.length > 0 &&
            shared.every((t) => values[t.key]?.value === answerFor(t.raw, unit)),
        ) ?? null;
      const byValue = near.toSorted((a, b) => a.value - b.value);
      return {
        column: column.index,
        header: column.header,
        first: near[0]!.raw,
        cells: near.length,
        low: byValue[0]!.raw,
        high: byValue.at(-1)!.raw,
        texts,
        keys: texts.map((t) => t.key),
        chosen,
      };
    });
}
