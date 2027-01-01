// The columns that wait for a person (row nap-tep-cot-la-cho-bam-giu): no custom field of the company is made before
// somebody presses «Giữ», so a column no standard field takes is held, blocked, with the field it would go into beside
// it. What a column looks like only sorts it on the screen, alone or with the rest: a wrong guess never lets one in.
// Pure and safe in the browser.
import { fold } from "@/modules/company-config";

import type { ColumnMatch, LayerView } from "./mark";
import { personalIn } from "./personal-cell";
import { isPersonHeader, REDACT_MARKS, redactCell } from "./redact";
import { cleanHeader, isUnitCode } from "./targets";

/**
 * Why a held column is asked by itself: a phone or an email on its way into a field of the company that says no such
 * thing · its cells hold a person's data · its name speaks of a person · «DT», a phone or an area.
 */
export type HeldSign = "stray" | "cells" | "name" | "phone-or-area";

/** Whether a column waits for «Giữ» or «Bỏ cột». */
export const isHeld = (c: ColumnMatch): boolean => c.proposed !== undefined;

/**
 * Whether a row makes a listing now, or as soon as every waiting column is answered. What the machine will do with a row
 * is said while a column waits too: it stands on the same steps, and does not depend on that answer.
 */
export const willCreate = (row: { fate: string; waits?: true }): boolean =>
  row.fate === "create" || row.waits === true;

/** The held columns of a table: the ones asked one by one, and the ones a single press answers together. */
export function heldGroups(columns: readonly ColumnMatch[]): {
  alone: ColumnMatch[];
  together: ColumnMatch[];
} {
  const held = columns.filter(isHeld);
  return { alone: held.filter((c) => c.sign), together: held.filter((c) => !c.sign) };
}

/** How many questions the held columns ask: one for each asked alone, one for all the others. */
export function heldQuestions(columns: readonly ColumnMatch[]): number {
  const { alone, together } = heldGroups(columns);
  return alone.length + (together.length > 0 ? 1 : 0);
}

const PERSON_WORDS =
  /(?:^|[^a-z0-9])(?:chu|owner|seller|vendor|landlord|vo|chong|ben a|ben b|moi gioi|broker|agent|sales?|kh|co|bac|chi|anh|ong|ba|em|cccd|cmnd|cmt|ho chieu|passport|hotline|telegram|viber|dai dien|so huu)(?:$|[^a-z0-9])/;
const PHONE_OR_AREA = /(?:^|[^a-z0-9])dt(?:$|[^a-z0-9])/;
/** A number under five digits, with its decimals: a column of these alone holds no phone. */
const MEASURE = /^\d{1,4}(?:[.,]\d{1,2})?$/;

/** Each text once: a file repeats its texts, and the redaction rule costs most on the long ones. */
const distinct = (cells: readonly string[]): string[] => [
  ...new Set(cells.map((c) => c.trim()).filter(Boolean)),
];

/** Why a held column looks like a person's; undefined when neither its cells nor its name say so. */
export function personSign(header: string, cells: readonly string[]): HeldSign | undefined {
  if (sayPerson(cells)) return "cells";
  const said = distinct(cells);
  // Read as a person reads it: a mark typed apart, or a character nobody sees, must not hide a word.
  const name = cleanHeader(header);
  if (isPersonHeader(name) || PERSON_WORDS.test(fold(name))) return "name";
  const isMeasures = said.length > 0 && said.every((v) => MEASURE.test(v));
  return !isMeasures && PHONE_OR_AREA.test(fold(name)) ? "phone-or-area" : undefined;
}

/**
 * A number with decimals, its unit after it or not: «380,808511» is a price by the square metre, though its digits are
 * those of a phone without its zero. One that starts with a zero and a digit is a phone cut in two: «0900.000011».
 */
const DECIMAL =
  /^-?(?:0|[1-9]\d*)[.,]\d+\s*(?:m[2²]?|đ|₫|đồng|vnđ|vnd|k|nghìn|tr|triệu|tỷ|tỉ|%)?$/iu;
/**
 * A sum of money: in up to four groups of thousands, or with its unit. None starts with a zero, as a phone does, and more
 * groups are more than one number: «900 000 011 900 000 012».
 */
const SUM =
  /^-?[1-9](?:\d{0,2}([ .,])\d{3}(?:\1\d{3}){0,2}\s*(?:đ|₫|đồng|vnđ|vnd)?|\d*\s*(?:đ|₫|đồng|vnđ|vnd))$/iu;
/**
 * Digits in groups by spaces, no unit after them. People write a phone, a citizen's card and an account so, and money by
 * a dot or a comma: «100 000 011» is no sum, and a round one is for the rule of personal-cell.ts to tell from a phone.
 */
const SPACED_NUMBER = /^\d{1,3}(?: \d{3})+$/;
const SPACED_SUM = /[1-9]00$/;
const isSum = (cell: string): boolean =>
  SUM.test(cell) && (!SPACED_NUMBER.test(cell) || SPACED_SUM.test(cell));
/** A round number with no mark and no unit: money among the choices of a list, though in a note it may be a phone. */
const BARE_ROUND = /^[1-9]\d*000$/;
/** A cell that is one amount: of its digits only the shape of a phone counts, not how many there are. */
const isAmount = (cell: string): boolean => DECIMAL.test(cell) || isSum(cell);

/** One sum with its unit, in groups by one mark or in none. Two numbers are no sum: «900.000.011, 50.000.000đ». */
const SUM_WITH_UNIT =
  /^[1-9](?:\d{0,2}([ .,])\d{3}(?:\1\d{3}){0,3}|\d*)(?:[.,]\d{1,2})?\s*(?:đ|₫|đồng|vnđ|vnd)$/iu;
/** Billions by dots or commas: «2.350.125.500». */
const BILLIONS = /^[1-9]([.,])\d{3}\1\d{3}\1\d{3}$/;
const IN_THREES =
  /(?<![\d.,])([1-9]\d{0,2}([.,])\d{3}(?:\2\d{3})+)(?:[.,]0{1,2})?(?![.,]?\d)(?!\s*(?:đ|₫|vnđ|vnd))/giu;
const LONG_NUMBER_DIGITS = 9;
/**
 * A long number in threes, anywhere in the cell, that does not end as money does and has no «đ» after it: «VCB
 * 101.000.000.011» is an account, and «79.090.000.011» a citizen's card without its zero. A price odd to the last đồng
 * is doubted with them: «2.050.300.450».
 */
const hasOddInThrees = (cell: string): boolean =>
  [...cell.matchAll(IN_THREES)].some(
    ([, number = ""]) =>
      number.replace(/\D/g, "").length >= LONG_NUMBER_DIGITS && !number.endsWith("00"),
  );
/** A sum no phone is written as. */
const isSureSum = (cell: string): boolean => SUM_WITH_UNIT.test(cell) || BILLIONS.test(cell);

const WHOLE_WITH_DECIMALS = /^(\d{9,})[.,]0+$/;
const SCIENTIFIC = /^\d(?:[.,]\d+)?e\+?\d{1,2}$/i;
/**
 * A cell as a person would have typed it, for the rules on people only: a tool writes a phone as «900000011.0» or
 * «9.00000011E+8», an old keyboard writes «Ð» for «Đ», and a page copied from the web brings signs of no width.
 */
function asTyped(cell: string): string {
  const whole = WHOLE_WITH_DECIMALS.exec(cell)?.[1];
  if (whole) return whole;
  const value = SCIENTIFIC.test(cell) ? Number(cell.replace(",", ".")) : NaN;
  // One that ends in 000 has lost its last digits: it says a size, not a number of a person.
  if (Number.isSafeInteger(value) && value % 1000 !== 0) return String(value);
  return cell.replace(/[\u200B\u2060\uFEFF]/g, "").replace(/\u00D0/g, "\u0110");
}
const PIECE = 1000;
const OVERLAP = 60;
/** A very long cell in pieces that overlap by more than a phone or a mail: the rules take the square of a length. */
const inPieces = (cell: string): readonly string[] =>
  cell.length <= PIECE
    ? [cell]
    : Array.from({ length: Math.ceil(cell.length / (PIECE - OVERLAP)) }, (_, i) =>
        cell.slice(i * (PIECE - OVERLAP), i * (PIECE - OVERLAP) + PIECE),
      );
const typed = (cells: readonly string[]): readonly string[] =>
  distinct(distinct(cells).flatMap(inPieces)).map(asTyped);
const MOST_PHONE_DIGITS = 11;
/** Whether a number with decimals, no unit after it, has the digits of a phone and no more: «380,808511», «900.000011». */
const isPhoneShaped = (cell: string): boolean =>
  /^[\d.,]+$/.test(cell) &&
  cell.replace(/\D/g, "").length <= MOST_PHONE_DIGITS &&
  personalIn(cell, { header: "", reads: "amounts" }).length > 0;
/**
 * The cells of a column that may say a phone: a price by the square metre has the shape of one by chance, so the numbers
 * with decimals are left out, unless every one of them has it.
 */
const withoutPlainDecimals = (cells: readonly string[]): readonly string[] =>
  cells.filter((v) => DECIMAL.test(v)).every(isPhoneShaped)
    ? cells
    : cells.filter((v) => !DECIMAL.test(v));

/**
 * A number after a word that names it, a few words between them or not («STK VCB 1010011», «CMND của chủ nhà là …»).
 * A bare number needs nine digits, and one in threes reads as money: «SĐT 912.345.000» is no sum.
 */
const numberAfter = (names: string, words: number, digits: number): RegExp =>
  new RegExp(
    `(?:^|[^a-z])(?:${names})(?:[^a-z0-9]+[a-z]+){0,${words}}[^a-z0-9]*\\d(?:[^a-z0-9]*\\d){${digits - 1}}`,
  );
const PHONE_AFTER_NAME = numberAfter("sdt|dien thoai|zalo|hotline|phone|tel", 3, 9);
const ACCOUNT_AFTER_NAME = [
  numberAfter(
    "stk|tai khoan|account|acct|acc|cmnd|cmtnd|cmt|cccd|can cuoc|ho chieu|passport",
    6,
    6,
  ),
  // «TK» is the furnishing of a flat too, so only the name of a bank may stand between.
  numberAfter("tk", 1, 6),
];
/** A day and an hour: «SĐT: 15/03/2026» and «CCCD cấp 15/03/2021» name no number. */
const DAY_OR_HOUR =
  /(?<!\d)(?:(?:0?[1-9]|[12]\d|3[01])([/.-])(?:0?[1-9]|1[0-2])\1(?:19|20)\d{2}|\d{1,2}[:h]\d{2}(?::\d{2})?)(?!\d)/g;
const named = (cell: string): string => fold(cell).replace(DAY_OR_HOUR, " ");
const namesPhone = (cell: string): boolean => PHONE_AFTER_NAME.test(named(cell));
const namesAccount = (cell: string): boolean =>
  ACCOUNT_AFTER_NAME.some((after) => after.test(named(cell)));

/**
 * Whether a cell says a person's name, phone or mail, or has a long number nothing explains: an account, a citizen's
 * card. A sum of money, a day and an hour explain their digits, so a list of deposits stays a list.
 */
function saysPerson(cell: string): boolean {
  if (hasOddInThrees(cell)) return true;
  if (isSureSum(cell)) return false;
  const found = personalIn(cell, {
    header: "",
    reads: isSum(cell) || BARE_ROUND.test(cell) ? "amounts" : "words",
  });
  return (
    found.some((k) => k !== "address-in-cell") ||
    namesPhone(cell) ||
    namesAccount(cell) ||
    redactCell(cell).includes(REDACT_MARKS.name)
  );
}

/**
 * Whether the cells of a column say a person's data. One answer for two things: the column is asked about by itself, and
 * once kept it is a field of text, for the whole company reads the choices of a field. Two answers let a phone that was
 * asked about into the choices, or took the choices of a column nobody doubted. A doubt is enough, and a wrong one costs
 * the column its choices: the line that asks says so before the press.
 */
export const sayPerson = (cells: readonly string[]): boolean =>
  withoutPlainDecimals(typed(cells)).some(saysPerson);

const SAYS_CONTACT = /lien he|lien lac|contact/;
const SAYS_PHONE = /s ?[dđ]t|so dt|dien thoai|phone|mobile|hotline|zalo/;
/** Words with those letters that say no phone: «USDT» is a currency, «HSĐT», «TSĐT», «CSĐT» are files and bodies. */
const NO_PHONE = /(?<![a-z])(?:usdt|[htc]sdt)(?![a-z])/g;

/**
 * Whether a cell carries a phone or an email into a field the company has whose name says no such thing. A custom field
 * has no kind for either, so its name decides. What a phone looks like is the rule of personal-cell.ts, and here one
 * that only may be a phone asks as well: a question lets nothing in, and an unasked number is read by the whole company.
 */
export function isStray(
  field: Pick<LayerView["fields"][number], "name" | "kind">,
  header: string,
  cells: readonly string[],
): boolean {
  const name = fold(field.name);
  if (SAYS_CONTACT.test(name)) return false;
  const phones = !SAYS_PHONE.test(name.replace(NO_PHONE, " "));
  const emails = !name.includes("mail");
  if (!phones && !emails) return false;
  const isWords = field.kind === "text" || field.kind === "single_select";
  const reads = isWords ? "words" : "amounts";
  const said = withoutPlainDecimals(typed(cells)).filter((v) =>
    isWords ? !SUM_WITH_UNIT.test(v) : !isSureSum(v) && !DECIMAL.test(v),
  );
  return said.some((v) => {
    const found = personalIn(v, { header, reads: isAmount(v) ? "amounts" : reads });
    return (
      (phones &&
        (found.some((k) => k === "phone-in-cell" || k === "phone-maybe") || namesPhone(v))) ||
      (emails && found.includes("email-in-cell"))
    );
  });
}

/** Digits a number cannot give back: a zero before others («012» is a code, «08/05/2026» a day), or more than it holds. */
const LOST_AS_NUMBER = /^0\d[\d\s.,]*$|^\D*(?:\d\D?){16,}/;
/**
 * A fraction a number gives back digit for digit, with «m2» after it or not: «33.333333333333336» is what Excel holds of
 * 100/3, and loses nothing. A whole number is no fraction: one this long is a code, whether a number holds it or not.
 */
const isWholeFraction = (cell: string): boolean => {
  const written = cell
    .trim()
    .replace(/\s*m[2²]$/iu, "")
    .replace(",", ".");
  return /^-?\d+\.\d+$/.test(written) && String(Number(written)) === written;
};
export const losesDigits = (cells: readonly string[]): boolean =>
  distinct(cells).some((v) => LOST_AS_NUMBER.test(v) && !isWholeFraction(v));

/**
 * Whether an import was opened by the rules before this row: a new field on it with no sign of a press, or a column
 * kept as written past the limit of fields, which nobody was asked about. Its batches are refused, and the person opens
 * the file again.
 */
export const isOpenedUnasked = (columns: readonly ColumnMatch[]): boolean =>
  columns.some(
    (c) =>
      (c.target && "newField" in c.target && !c.pressed) || (c.why as string) === "field-overflow",
  );

/**
 * The unit code column that a person's answers made against the company's memory. It waits, whatever its codes say: «01»
 * of floor 14 would go into the unit «01» made from floor 12, and nobody would be asked. `kept` is the same file read
 * with the memory standing over those answers; the unit code column it has too is not judged here.
 */
export function codeAgainstMemory(
  out: readonly ColumnMatch[],
  kept: readonly ColumnMatch[],
): ColumnMatch | undefined {
  const codesOf = (of: readonly ColumnMatch[]) =>
    of.filter((c) => c.target && isUnitCode(c.target));
  const [code] = codesOf(out);
  if (!code || code.composed) return undefined;
  const before = codesOf(kept);
  const isSame = before.length === 1 && before[0]!.index === code.index && !before[0]!.composed;
  return isSame ? undefined : code;
}
