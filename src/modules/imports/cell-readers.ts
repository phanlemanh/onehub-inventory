// How one written cell reads as a day, a number, a price or a floor (rows 11 and NT-C): pure and safe in the browser, so
// the preview and the write read a cell the same way. What has two readings, or none, is never guessed.
import { isFloor } from "@/modules/catalog";
import { fold } from "@/modules/company-config";
import { hasMixedMarks, readPrice as readTypedPrice, type PriceRead } from "@/modules/listings";

import type { PriceUnit } from "./file-context";

/**
 * The error values a spreadsheet writes in a cell whose formula failed (HD3 of docs/plan/pham-vi-nap-tep-1.md): the
 * seven every Excel has, those Excel 365 added, and Google Sheets' own «#ERROR!» (row NT-H).
 */
export const FORMULA_ERRORS = [
  "#REF!",
  "#N/A",
  "#VALUE!",
  "#DIV/0!",
  "#NAME?",
  "#NULL!",
  "#NUM!",
  "#SPILL!",
  "#CALC!",
  "#FIELD!",
  "#BLOCKED!",
  "#CONNECT!",
  "#UNKNOWN!",
  "#BUSY!",
  "#PYTHON!",
  "#GETTING_DATA",
  "#EXTERNAL!",
  "#TIMEOUT!",
  "#ERROR!",
] as const;

/**
 * A cell that holds a formula's error, not a value: read as an empty cell and kept as written on the import's record
 * (row NT-A, AC-7). Only the error spelled exactly, spaces around it aside: «#N/A còn» is text, not an error.
 */
export function isFormulaError(raw: string): boolean {
  return (FORMULA_ERRORS as readonly string[]).includes(raw.trim().toUpperCase());
}

/** The day a column is read on: a day written without its year takes the year of it. */
export interface ReadingDay {
  /** YYYY-MM-DD on the Vietnam calendar. */
  readOn: string;
  /** The column only holds days that have come: a day past `readOn` is one of the year before. */
  notFuture: boolean;
}

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
const DMY = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})$/;
const DM = /^(\d{1,2})[/.-](\d{1,2})$/;
const MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
/** «8-May», the way Excel shows a day it made out of «5/8» or «8-5». */
const D_MONTH = new RegExp(`^(\\d{1,2})[- ](${MONTHS.join("|")})$`, "i");
/** «May-08», the way Excel shows a month and a year. */
const MONTH_Y = new RegExp(`^(${MONTHS.join("|")})[- ](\\d{2}|\\d{4})$`, "i");
const pad = (n: number) => String(n).padStart(2, "0");

/** The day as YYYY-MM-DD when the calendar has it, null otherwise. */
function realDay(y: number, m: number, d: number): string | null {
  const at = new Date(Date.UTC(y, m - 1, d));
  if (at.getUTCFullYear() !== y || at.getUTCMonth() !== m - 1 || at.getUTCDate() !== d) return null;
  return `${y}-${pad(m)}-${pad(d)}`;
}

/** The day and the month of a day written without its year. */
function dayAndMonth(text: string): [number, number] | null {
  const dm = DM.exec(text);
  if (dm) return [Number(dm[1]), Number(dm[2])];
  const named = D_MONTH.exec(text);
  return named ? [Number(named[1]), MONTHS.indexOf(named[2]!.toLowerCase()) + 1] : null;
}

/** Whether a cell is shaped like a day without a year, a real one or not. */
export const isShortDate = (raw: string): boolean => dayAndMonth(raw.trim()) !== null;

/**
 * A day written YYYY-MM-DD, DD/MM/YYYY or DD/MM/YY that really exists, as YYYY-MM-DD; null otherwise. A day without its
 * year («07/05», «8-May») reads only when the caller says on which day it is read.
 */
export function readDate(raw: string, at?: ReadingDay): string | null {
  const t = raw.trim();
  const iso = ISO.exec(t);
  if (iso) return realDay(Number(iso[1]), Number(iso[2]), Number(iso[3]));
  const dmy = DMY.exec(t);
  if (dmy) {
    const year = Number(dmy[3]) + (dmy[3]!.length === 2 ? 2000 : 0);
    return realDay(year, Number(dmy[2]), Number(dmy[1]));
  }
  const short = at ? dayAndMonth(t) : null;
  if (!at || !short) return null;
  const [d, m] = short;
  const year = Number(at.readOn.slice(0, 4));
  const day = realDay(year, m, d);
  return day && at.notFuture && day > at.readOn ? realDay(year - 1, m, d) : day;
}

/** A cell that holds a day where a number or a unit code is due: Excel turned what was typed into a date. */
export function isExcelDate(raw: string): boolean {
  const t = raw.trim();
  if (ISO.test(t) || (DMY.test(t) && /\d{4}$/.test(t))) return readDate(t) !== null;
  return D_MONTH.test(t) || MONTH_Y.test(t);
}

/**
 * A price as the cells of a column are compared by. A number with both marks reads here as if the marks were one, so the
 * other cells of its column stand where they stood; it is never written by this reading, and asks instead
 * (`readWritten`, row gia-chua-ro-don-vi).
 */
export const readPrice = (raw: string): PriceRead =>
  readTypedPrice(hasMixedMarks(raw) ? raw.replace(/[.,]/g, "") : raw);

type NumberText = { kind: "value"; value: number } | { kind: "two-ways"; decimal: number } | null;

const DECIMAL = /^-?\d+([.,]\d+)?$/;
/** One dot before three digits: «1.250» is 1250 to one person and 1.25 to another. */
const ONE_GROUP = /^-?[1-9]\d{0,2}\.\d{3}$/;
/** Dots between thousands, a comma before the decimals: «1.250.000», «1.250,5». */
const GROUPED = /^-?[1-9]\d{0,2}(?:(?:\.\d{3}){2,}(?:,\d+)?|\.\d{3},\d+)$/;

function numberText(t: string): NumberText {
  if (ONE_GROUP.test(t)) return { kind: "two-ways", decimal: Number(t) };
  if (GROUPED.test(t))
    return { kind: "value", value: Number(t.replaceAll(".", "").replace(",", ".")) };
  return DECIMAL.test(t) ? { kind: "value", value: Number(t.replace(",", ".")) } : null;
}

/** A number as sheets write it: «75,2», «75.2», «75,2 m²», «1.250,5»; «two-ways» when it has two readings. */
export const readNumberText = (raw: string): NumberText =>
  numberText(fold(raw).replace(/\s*(m2|m²)$/u, ""));

/** The number a cell holds when it has one reading; null otherwise. */
export function readNumber(raw: string): number | null {
  const read = readNumberText(raw);
  return read?.kind === "value" ? read.value : null;
}

const BILLION = 1_000_000_000;
const MILLION = 1_000_000;
/** The bare numbers a column counted in billions may hold: past them the unit is not sure. */
const inRange = (n: number) => n >= 1 && n <= 100;
const WITH_BILLION = /^\d+(?:[.,]\d+)? ?(?:ty|t)(?: ?\d{1,3})?$/;

/** Whether a cell is evidence that its column counts in billions: a number from 1 to 100, bare or with that unit. */
export function saysBillions(raw: string): boolean {
  const t = fold(raw);
  const bare = numberText(t);
  if (bare) return bare.kind === "value" && inRange(bare.value);
  const price = WITH_BILLION.test(t) ? readPrice(raw) : null;
  return price !== null && price.ok && inRange(price.value / BILLION);
}

/** One group of three behind a comma: «4,650» is 4650 to one person and 4.65 to another, as «4.650» is. */
export const isCommaGroup = (raw: string): boolean => /^[1-9]\d{0,2},\d{3}$/.test(fold(raw));

/** Whether every small number of a column is one comma group: none of them shows that the comma is a decimal mark. */
function countsInCommaGroups(cells: readonly string[]): boolean {
  const small = cells.filter((raw) => {
    const read = readNumberText(raw);
    return read !== null && (read.kind === "two-ways" || read.value < MILLION);
  });
  return small.length > 0 && small.every(isCommaGroup);
}

/**
 * Whether most cells of a price column are numbers of billions. Where nobody said the unit (`isUnitOpen`), a column of
 * comma groups alone says no more than the same column with dots.
 */
export function countsInBillions(cells: readonly string[], isUnitOpen: boolean): boolean {
  const isOpen = isUnitOpen && countsInCommaGroups(cells);
  const count = cells.filter((raw) => saysBillions(raw) && !(isOpen && isCommaGroup(raw))).length;
  return count * 2 > cells.length;
}

/**
 * A price as written, or a bare number of a column counted in billions. «4.650» in such a column is one price however it
 * is read: 4.65 billion, or 4,650 million.
 */
export function readPriceCell(
  raw: string,
  inBillions: boolean,
): { value: number; why: "price-read" | "price-billion" } | null {
  const full = readPrice(raw);
  if (full.ok) return { value: full.value, why: "price-read" };
  const bare = inBillions ? numberText(fold(raw)) : null;
  if (!bare) return null;
  const n = bare.kind === "value" ? bare.value : bare.decimal;
  return inRange(n) ? { value: Math.round(n * BILLION), why: "price-billion" } : null;
}

/**
 * A price in the unit a person said for the whole file (row NT-D, AC-6). A cell that writes its own unit is read by it. A
 * bare number under a million is counted in the unit said, from a million on it is written in full; of a price per
 * square metre no bare number is a price. «4.650» is the one price both units give (readPriceCell).
 *
 * A unit the machine guessed (`guessed`) reads a bare number only as a price of 1 to 100 billion, as readPriceCell does:
 * «450» is not 450 billion until a person says so.
 */
export function readPriceIn(
  raw: string,
  unit: PriceUnit,
  guessed = false,
): { value: number; why: "price-read" | "price-billion" | "price-million" } | null {
  const bare = numberText(fold(raw));
  if (bare && unit === "MillionPerSqm") return null;
  const full = readPrice(raw);
  if (full.ok) return { value: full.value, why: "price-read" };
  if (!bare || (unit !== "Billion" && unit !== "Million")) return null;
  const billions = unit === "Billion";
  const n = bare.kind === "value" ? bare.value : billions ? bare.decimal : bare.decimal * 1000;
  // The same limits as a price in full: past the ceiling, or under a million, nobody means it.
  const read = readPrice(String(Math.round(n * (billions ? BILLION : MILLION))));
  if (!read.ok || (guessed && !inRange(read.value / BILLION))) return null;
  return { value: read.value, why: billions ? "price-billion" : "price-million" };
}

/** What the bare numbers of a price column may not be, by its header or by who said the unit (row gia-so-tran-dung-don-vi). */
export interface PriceDoubt {
  /** Which bare numbers are asked: 1 to 100 million đồng, any under a billion, any written in full, or any at all. */
  bare?: "to-100m" | "to-500m" | "under-1b" | "in-full" | "all";
  /** With to-500m: the asking prices count in billions, so a cell is asked without the word «per square metre». */
  inBillions?: true;
  /**
   * Beside asking prices in full: a number too small to be in full counts in one of these units when that lands near the
   * middle asking price, and is asked otherwise.
   */
  beside?: { middle: number | null; units: readonly ("Billion" | "Million")[] };
  /** The column holds prices per square metre: a cell with its own unit is asked too, up to 500 million đồng. */
  perSqm?: true;
  /** The column counts in thousands of đồng: a bare number of 1 to 100 million is that many thousands. */
  thousand?: true;
  /** The person said millions: «4,650» is asked, for it is 4.65 million by the comma and 4,650 million as prices go. */
  commaGroup?: true;
  /** The unit of an earlier import asks here, so every spelling of a number is asked alike (wholeInFull, hasTwoReadings). */
  past?: true;
}

/** How a price column reads its cells: every fact of the whole file one reading needs. */
export interface PriceReading {
  inBillions: boolean;
  said?: PriceUnit | undefined;
  guessed?: boolean | undefined;
  doubt?: PriceDoubt | undefined;
}

export type PriceCell =
  | { value: number; why: "price-read" | "price-billion" | "price-million" | "price-thousand" }
  | { value: null; why: "price-unread" | "price-per-sqm" };

/** No whole price in đồng is this small where the column counts in another unit, and none in thousands is past it. */
const DOUBTED_TO = 100 * MILLION;
/** A price per square metre of any home is under it; past it a cell with its own unit is the whole price. */
const PER_SQM_TO = 500 * MILLION;

/** A cell of digits and separators alone, in any spelling readPrice takes: it writes no unit. */
export const isBareNumber = (raw: string): boolean => /^\d+(?:[.,]\d+)*$/.test(raw.trim());

/**
 * The đồng a bare number is when it is written in full; null for a smaller number and for a cell with its own unit. The
 * part after the decimal mark is kept, where readPrice rounds it off: in thousands of đồng it is hundreds of đồng.
 */
export function bareInFull(raw: string): number | null {
  const full = isBareNumber(raw) ? readPrice(raw) : null;
  if (!full?.ok) return null;
  const text = raw.trim();
  return /^\d{7,}[.,]\d+$/.test(text) ? Number(text.replace(",", ".")) : full.value;
}

/** «4.650.000,500» is 4650000 and a part of a đồng to one person and 4650000500 to another; «4650000.5» is one number. */
const isTwoWay = (raw: string): boolean => raw.includes(".") && raw.includes(",");

/** Millions with thousands marks and a part after the other mark: «4.650.000,5», «4,650,000.500». */
const MARKED_WITH_PART = /^\d{1,3}(?:([.,])\d{3})(?:\1\d{3})+(?!\1)[.,]\d+$/;

/** The number in full a remembered unit asks about, in whole đồng as a price is kept: past a limit only when that is. */
export function wholeInFull(raw: string): number | null {
  const full = bareInFull(raw);
  return full === null ? null : Math.round(full);
}

/**
 * Whether a person has to read this number whatever the unit: it writes millions with a part of a đồng, or it is past
 * what the remembered unit asks about (`upTo`) in one of its two readings alone. Up to there the unit asks by itself, but
 * for a closing price near asking prices that say their unit (isFarBeside): that one is written, as before this rule.
 */
export const hasTwoReadings = (raw: string, upTo: number): boolean =>
  MARKED_WITH_PART.test(raw.trim()) || (isTwoWay(raw) && (wholeInFull(raw) ?? 0) > upTo);

/** Whether a bare price is past what a column in thousands holds: it is then written in full. */
export const isPastThousands = (value: number): boolean => value > DOUBTED_TO;

/** How many times the middle price a price may be, or how small a part of it, before a person is asked. */
const FAR = 5;
export const isFarPrice = (value: number, middle: number): boolean =>
  value > FAR * middle || value * FAR < middle;

/** The middle value; between the two middle ones when there is an even number of them. */
export function medianOf(values: readonly number[]): number {
  const sorted = values.toSorted((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

/** The asking prices a closing price is held against: their middle, and the largest number in doubt. */
export interface PriceBeside {
  middle: number;
  upTo: number;
}
/** How far the numbers in doubt go while a unit is remembered: past it a number is the price of a home. */
export const doubtedTo = (isPerSqm: boolean): number => (isPerSqm ? PER_SQM_TO : DOUBTED_TO);
/** A bare number in doubt that is no price near the asking ones, or that has two readings. */
export function isFarBeside(raw: string, { middle, upTo }: PriceBeside): boolean {
  if (hasTwoReadings(raw, upTo)) return true;
  const price = wholeInFull(raw);
  return price !== null && price <= upTo && isFarPrice(price, middle);
}

/** A bare number of seven digits or more: in full whatever its size, though past the ceiling it is no price. */
const isLongNumber = (raw: string): boolean =>
  /^(?:\d{7,}|\d{1,3}(?:([.,])\d{3})(?:\1\d{3})+)$/.test(raw.trim());
/** That number, the same in every spelling and past the ceiling too; null for any other cell. */
export const longNumber = (raw: string): number | null =>
  isLongNumber(raw) ? Number(raw.trim().replace(/[.,]/g, "")) : null;

/** A small number beside asking prices in full: the price it is near them, or the question. */
function readBeside(
  raw: string,
  { middle, units }: NonNullable<PriceDoubt["beside"]>,
  asked: PriceCell,
): PriceCell {
  if (middle === null) return asked;
  const prices = units.flatMap((unit) => readPriceIn(raw, unit, true) ?? []);
  return prices.find((price) => !isFarPrice(price.value, middle)) ?? asked;
}

/** A bare number of a plain column remembered per square metre: under 500 million it is one, past it the whole price. */
function readPerSqmBefore(raw: string, full: number | null, asked: PriceCell): PriceCell | null {
  if (full === null) return isLongNumber(raw) ? { value: null, why: "price-unread" } : null;
  return full <= PER_SQM_TO ? asked : { value: full, why: "price-read" };
}

/** What a doubt says of a cell before its unit is asked for; null leaves the cell to the unit of the column. */
function readDoubted(raw: string, doubt: PriceDoubt): PriceCell | null {
  if (!isBareNumber(raw)) {
    const own = doubt.perSqm ? readPrice(raw) : null;
    return own?.ok && own.value <= PER_SQM_TO ? { value: null, why: "price-per-sqm" } : null;
  }
  if (doubt.commaGroup && isCommaGroup(raw)) return { value: null, why: "price-unread" };
  const isPerSqm = doubt.bare === "to-500m";
  if (doubt.past && hasTwoReadings(raw, doubtedTo(isPerSqm)))
    return { value: null, why: "price-unread" };
  const full = doubt.past ? wholeInFull(raw) : bareInFull(raw);
  if (doubt.beside && full === null && !isLongNumber(raw))
    return readBeside(raw, doubt.beside, {
      value: null,
      why: isPerSqm ? "price-per-sqm" : "price-unread",
    });
  if (isPerSqm)
    return readPerSqmBefore(raw, full, {
      value: null,
      why: doubt.inBillions ? "price-unread" : "price-per-sqm",
    });
  const isDoubted = full !== null && full <= DOUBTED_TO;
  // «4.650,000» is 4650 to one person and 4650000 to another: nothing is multiplied by a guess.
  if (doubt.thousand && isDoubted && !isTwoWay(raw))
    return { value: Math.round(full * 1000), why: "price-thousand" };
  if (doubt.bare === "all" || (doubt.bare === "in-full" && full !== null))
    return { value: null, why: doubt.perSqm ? "price-per-sqm" : "price-unread" };
  const isAsked =
    doubt.bare === "under-1b"
      ? full === null || full < BILLION
      : doubt.bare === "to-100m" && isDoubted;
  return isAsked ? { value: null, why: "price-unread" } : null;
}

/** The one reading of a price cell, for the cell and for the middle price of its column alike. */
export function readPriceUnder(
  raw: string,
  { inBillions, said, guessed, doubt }: PriceReading,
): PriceCell {
  const doubted = doubt && readDoubted(raw, doubt);
  if (doubted) return doubted;
  const read = said ? readPriceIn(raw, said, guessed) : readPriceCell(raw, inBillions);
  if (read) return read;
  const isPerSqm = said === "MillionPerSqm" && readNumberText(raw) !== null;
  return { value: null, why: isPerSqm ? "price-per-sqm" : "price-unread" };
}

/** A floor written the way sheets write it, read to the catalog's floor text; null when it does not read. */
export function readFloor(raw: string): string | null {
  const t = fold(raw)
    .replace(/^(tang|lau|t)\s*/, "")
    .replace(/^0+(?=\d)/, "")
    .toUpperCase();
  return isFloor(t) ? t : null;
}
