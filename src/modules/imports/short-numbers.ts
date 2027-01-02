// Long numbers in what leaves the machine for the column guess (row nap-tep-che-so-ngan). redact.ts masks a phone and an
// account from nine digits; a landline («38250012»), a hotline or a passport is shorter and looks like a price. So from
// seven digits a cell goes out only in a shape with a name: a date, two years in a row, an amount with its currency,
// small numbers with their units, a unit code, or one of a column of round prices. This rule runs after the rule of
// send-rule.ts and only ever masks more. Declared limits: the record's contract, «Còn hở».
import { NUMBER_FIELD_WORDS } from "./known-words";
import { REDACT_MARKS } from "./redact";

/** From this many digits a cell or a run of a column name goes out only in a named shape. */
export const LONG_DIGITS = 7;
/** A column of round prices holds at least this many different ones. */
const ROUND_PRICES = 3;
/** Nothing with a shape is longer; a longer cell is only counted, never matched. */
const SHAPE_LENGTH = 60;

/** Letters people type for digits: «O9I2345678», «38 25 OO 12». odd-forms.ts adds the ones of other alphabets. */
export const LETTERS_FOR_0 = "OoＯｏ";
export const LETTERS_FOR_1 = "IiＩｉlｌ";
const DIGIT_LIKE = `0-9${LETTERS_FOR_0}${LETTERS_FOR_1}`;
const DIGIT_LIKE_RUN = new RegExp(`[${DIGIT_LIKE}]+`, "gu");
const asDigits = (run: string) =>
  run
    .replace(new RegExp(`[${LETTERS_FOR_0}]`, "gu"), "0")
    .replace(new RegExp(`[${LETTERS_FOR_1}]`, "gu"), "1");
const isLetter = (sign: string | undefined) => sign !== undefined && /[\p{L}\p{M}]/u.test(sign);

/**
 * The digits of a text. O is read as 0, I and l as 1, in a run that holds a digit, and in a run that stands alone between
 * signs («38 25 OO 12»), never inside a word; the 2 of «m2» is no digit.
 */
export function digitsOf(text: string): string {
  const read = text.normalize("NFKC").replace(/m2(?![0-9])/gi, "m");
  if (!/[0-9]/.test(read)) return "";
  return [...read.matchAll(DIGIT_LIKE_RUN)]
    .filter(
      ({ 0: run, index }) =>
        /[0-9]/.test(run) || !(isLetter(read[index - 1]) || isLetter(read[index + run.length])),
    )
    .map(([run]) => asDigits(run))
    .join("");
}

const isYear = (y: string) => /^(?:19|20)[0-9]{2}$/.test(y);
const isDayAndMonth = (day: string, month: string) =>
  +day >= 1 && +day <= 31 && +month >= 1 && +month <= 12;
const YEAR_FIRST = /^([0-9]{4})([-/.])([0-9]{1,2})\2([0-9]{1,2})$/;
const YEAR_LAST = /^([0-9]{1,2})([-/.])([0-9]{1,2})\2([0-9]{4})$/;
const TWO_YEARS = /^([0-9]{4})\s*[-/]\s*([0-9]{4})$/;
/** A date of 1900 to 2099, the day or the month first (D1), or a year and the next (D2). */
function isDateOrYears(text: string): boolean {
  const first = YEAR_FIRST.exec(text);
  if (first) return isYear(first[1]!) && isDayAndMonth(first[4]!, first[3]!);
  const last = YEAR_LAST.exec(text);
  if (last)
    return (
      isYear(last[4]!) && (isDayAndMonth(last[1]!, last[3]!) || isDayAndMonth(last[3]!, last[1]!))
    );
  const pair = TWO_YEARS.exec(text);
  return pair !== null && isYear(pair[1]!) && isYear(pair[2]!) && +pair[2]! === +pair[1]! + 1;
}

const escaped = (w: string) => w.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");
const PRICE_WORDS = NUMBER_FIELD_WORDS.filter((w) => /^giá |price$/u.test(w)).map(escaped);
const MONEY = "tỷ|ty|triệu|trieu|tr|k|đồng|vnđ|đ|d|usd|vnd";
/** A rent names its month behind the currency, never behind a bare number: «38250012/tháng» has no shape. */
const A_MONTH = "(?:\\s*/\\s*tháng)?";
const CURRENCY_FIRST = "usd|vnd";
const WHOLE = "(?:[0-9]+|[0-9]{1,3}(?:[., ][0-9]{3})+)";
const AMOUNT = `${WHOLE}(?:[.,][0-9]{1,2})?`;
/** One amount with its currency, after a price word or not (D3). */
const PRICED = new RegExp(
  `^(?:(?:${PRICE_WORDS.join("|")})\\s*:?\\s*)?` +
    `(?:(?:${CURRENCY_FIRST})\\s*${AMOUNT}|${AMOUNT}\\s*(?:${MONEY})${A_MONTH})$`,
  "u",
);
const UNIT = `m2|%|tháng|${MONEY}`;
const MEASURED = new RegExp(`([0-9]+(?:[.,][0-9]+)*)\\s*(?:${UNIT})\\s*`, "uy");
/** Numbers of fewer than seven digits, each with its unit (D4). */
function isSmallMeasures(text: string): boolean {
  let at = 0;
  while (at < text.length) {
    MEASURED.lastIndex = at;
    const found = MEASURED.exec(text);
    if (!found || found[1]!.replace(/[.,]/g, "").length >= LONG_DIGITS) return false;
    at = MEASURED.lastIndex;
  }
  return at > 0;
}

// One or two letters, none an O or an I, then groups of at most two digits, the last of at most four (D5). More letters
// need a sign between («SH-S2.05-1208»): «SĐT38.25.0012» is a word. The four short words a phone is written behind are no
// building, wherever they stand: «ĐT38.25.0012», «S-ĐT38.25.0012».
const PHONE_WORDS = "ĐT|DT|DĐ|LH";
const GROUP = "[A-ZĐ]{0,2}[0-9]{1,2}[A-ZĐ]{0,2}";
const UNIT_CODE = new RegExp(
  `^(?!.*(?:${PHONE_WORDS})[-./]?[0-9])[A-HJ-NP-ZĐ]{1,2}(?:[-.]${GROUP}|[0-9]{1,2}[A-ZĐ]{0,2})(?:[-./]${GROUP})*[-./][A-ZĐ]{0,2}[0-9]{2,4}[A-ZĐ]{0,2}$`,
  "u",
);
const isUnitCode = (text: string) => UNIT_CODE.test(text) && !/[OI][0-9]|[0-9][OI]/.test(text);

/** Whether a whole cell is one of the shapes D1 to D5 of the contract, whatever its column holds. */
export function hasNamedShape(cell: string): boolean {
  const text = cell.normalize("NFKC").trim();
  if (text.length > SHAPE_LENGTH) return false;
  const lower = text.toLocaleLowerCase("vi");
  return isDateOrYears(text) || PRICED.test(lower) || isSmallMeasures(lower) || isUnitCode(text);
}

// One number alone, in one run or in groups of three behind one kind of sign, ending in three zeros.
const ROUND_PRICE = /^[1-9](?:[0-9]*|[0-9]{0,2}([., ])[0-9]{3}(?:\1[0-9]{3})*)$/;
function isRoundPrice(cell: string): boolean {
  const text = cell.normalize("NFKC").trim();
  return text.length <= SHAPE_LENGTH && ROUND_PRICE.test(text) && text.endsWith("000");
}

/**
 * The cells of a column that must not go out as typed. Every cell is given, the ones masked already too: a round price
 * goes out only when all the long numbers without a shape are round prices (D6), so one phone anywhere holds them all.
 */
export function heldCells(cells: readonly string[]): ReadonlySet<string> {
  const long = [...new Set(cells)].filter(
    (c) => digitsOf(c).length >= LONG_DIGITS && !hasNamedShape(c),
  );
  const isPriceColumn =
    long.every(isRoundPrice) && new Set(long.map(digitsOf)).size >= ROUND_PRICES;
  return new Set(isPriceColumn ? [] : long);
}

// The groups of one number of a column name: anything but a letter or a digit may stand between them, as in redact.ts. The
// 2 of «m2» starts none. A group of nothing but such letters («OO») stands alone between signs; one of I or l alone does not start
// a number, for «Quý I, II 2026» counts quarters.
const LETTERS = `${LETTERS_FOR_0}${LETTERS_FOR_1}`;
const WITH_A_DIGIT = `[${LETTERS}]*[0-9][${DIGIT_LIKE}]*`;
const alone = (letters: string) => `(?<![\\p{L}\\p{M}])${letters}(?![\\p{L}\\p{M}])`;
const LETTERS_ONLY = alone(`[${LETTERS}]+`);
const WITH_AN_O = alone(`[${LETTERS_FOR_1}]*[${LETTERS_FOR_0}][${LETTERS}]*`);
const HEADER_NUMBER = new RegExp(
  `(?:(?<![mM](?=2(?![0-9])))${WITH_A_DIGIT}|${WITH_AN_O})` +
    `(?:[^\\p{L}0-9]+(?:${WITH_A_DIGIT}|${LETTERS_ONLY}))*`,
  "gu",
);

/** A column name cut to `cut` characters, each long number in it a mark; no letter past the old cut shows. */
export function maskHeaderNumbers(header: string, cut: number): string {
  let out = "";
  let at = 0;
  for (const found of header.matchAll(HEADER_NUMBER)) {
    if (found.index >= cut) break;
    if (digitsOf(found[0]).length < LONG_DIGITS || isDateOrYears(found[0])) continue;
    out += header.slice(at, found.index);
    at = found.index + found[0].length;
    if (out.length + REDACT_MARKS.account.length > cut) return out;
    out += REDACT_MARKS.account;
  }
  return out + header.slice(at, Math.max(at, cut));
}
