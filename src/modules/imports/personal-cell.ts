// Personal data inside a cell of a column about something else (row NT-C, AC-5): a phone number or an address typed into
// a note, a price or a unit code. Such a cell holds no value, whatever its column is, and only its masked text is kept.
// Pure and safe in the browser: the preview, the write and the words the company learns ask this one rule. Declared
// limits, what is not found: a phone typed in letters, split across cells, or cut by , / ; : | with a space beside it or
// into groups of one or two digits; nine digits without their first zero, inside a text, in five groups or more, with one
// digit apart at their start, before a unit of money or area, or ending in 00 right after another number; an address with
// no kind word («34 [Tên]») or with neither capitals nor marks.
import { fold } from "@/modules/company-config";

import { wordsIn } from "./guess";
import { redactCell, REDACT_MARKS } from "./redact";
import type { Target } from "./targets";
import { numeralValue } from "./unicode-numerals";

type NewField = Extract<Target, { newField: unknown }>["newField"];

export type PersonalKind = "phone-in-cell" | "address-in-cell";

export const isPersonalWhy = (why: string): why is PersonalKind =>
  why === "phone-in-cell" || why === "address-in-cell";

export interface PersonalAt {
  /** The header of the cell's column: an address is due under a header that names one. */
  header: string;
  /** The column holds amounts: nine digits that end in three zeros are money, not a phone without its first zero. */
  amounts: boolean;
  /** The text went through fold(): a proper name can no longer be told by its capital. */
  folded?: boolean;
}

/** Digits and whatever stands between them but a letter: one number, or several numbers of one sentence. */
const RUN = /[0-9](?:[^\p{L}0-9]*[0-9])*/gu;
/** These join a list, a date, an hour or a fraction: they stand inside one number only when nothing is around them. */
const JOINS_LIST = /[,/;:|]/;
/** Every numeral of one whole value in the digits 0-9, whatever its script: «٠٩», «❾». */
const inAsciiDigits = (text: string) =>
  text.normalize("NFKC").replace(/[^\P{N}0-9]/gu, (ch) => {
    const code = ch.codePointAt(0)!;
    if (!/^\p{Nd}$/u.test(ch)) return String(numeralValue(code) ?? ch);
    // Unicode writes the decimal digits of a script as a run of ten code points, zero first.
    let zero = code;
    while (/^\p{Nd}$/u.test(String.fromCodePoint(zero - 1))) zero -= 1;
    return String((code - zero) % 10);
  });
const MOBILE = /^0[35789]\d{8}$/;
const LANDLINE = /^02\d{8,9}$/;
/** With the country code, its plus sign kept, lost or written 00, with or without the zero people leave in after it. */
const WITH_COUNTRY = /^0{0,2}840?(?:[35789]\d{8}|2\d{8,9})$/;
/** A phone whose first zero a sheet dropped when it read it as a number. */
const ZERO_LOST = /^[35789]\d{8}$/;
/** After a plus sign: a phone of another country. */
const ABROAD = /^[1-9]\d{9,14}$/;
/** The same, dialled from here: 00 and the country code. */
const DIALLED_ABROAD = /^00[1-9]\d{9,12}$/;
const LONGEST = 15;
/** A unit of money or of area right after the last digit: what stands before it is an amount. */
const UNIT_AFTER = /^[^\p{L}0-9/]*(?:đồng|dong|vnđ|vnd|đ|m2|mét vuông)(?![\p{L}\p{M}/])/iu;

/** Some neighbouring groups of digits of a run, with the signs before and between them. */
interface Span {
  groups: readonly string[];
  between: readonly string[];
  before: string;
  /** The first group stands in a date. */
  inDate: boolean;
  /** Whether another number of the run touches it with no space between: «5.350.500.500» touches «350.500.500». */
  touched: boolean;
  /** A sum or an area: a unit follows it, or it is the end of a longer round sum, «350 500 500» in «5 350 500 500». */
  amount: boolean;
}

const inThousands = (groups: readonly string[], between: readonly string[]): boolean =>
  groups.length > 1 &&
  /^[1-9]\d{0,2}$/.test(groups[0]!) &&
  groups.slice(1).every((g) => g.length === 3) &&
  /^[ .,]$/.test(between[0]!) &&
  between.every((s) => s === between[0]);

/** «84.900.000.000», «84,900,000,000»: with spaces it may as well be a phone with its country code. */
const isMoney = ({ groups, between }: Span): boolean =>
  inThousands(groups, between) && between[0] !== " " && groups.at(-1) === "000";

const DAY = /^(?:0?[1-9]|[12]\d|3[01])$/;
const MONTH = /^(?:0?[1-9]|1[0-2])$/;
const YEAR = /^(?:19|20)\d\d$/;
const SHORT_YEAR = /^\d\d$/;

/**
 * The groups of a run that stand in a date: «03.05.2026», «03.2027», or a short date when another date is there
 * («03.05.26 – 04.05.26»). One sign joins a date and another one, or none, stands around it. `signs[i]` is before group i.
 */
function groupsInDates(groups: readonly string[], signs: readonly string[]): ReadonlySet<number> {
  const at = (from: number, ...shape: RegExp[]): number[] => {
    const sign = signs[from + 1]!;
    const fits =
      from + shape.length <= groups.length &&
      /^\S$/.test(sign) &&
      shape.every((s, i) => s.test(groups[from + i]!) && (i === 0 || signs[from + i] === sign)) &&
      signs[from] !== sign &&
      signs[from + shape.length] !== sign;
    return fits ? shape.map((_, i) => from + i) : [];
  };
  const all = (...shape: RegExp[]) => groups.map((_, from) => at(from, ...shape));
  const full = [...all(DAY, MONTH, YEAR), ...all(MONTH, YEAR)].filter((d) => d.length > 0);
  const short = all(DAY, MONTH, SHORT_YEAR).filter((d) => d.length > 0);
  return new Set([...full, ...(short.length + full.length > 1 ? short : [])].flat());
}

/** Whether the list signs of a span are typed inside one number: «0900,000,001», not «0812, 305, 306». */
const joinedTight = ({ groups, between }: Span): boolean =>
  between.every((s) => !JOINS_LIST.test(s)) ||
  (between.every((s) => s.length === 1) &&
    (/^(?:00)?84$/.test(groups[0]!)
      ? groups.length <= 4 && groups.slice(1).every((g) => g.length >= 3)
      : groups.length <= 3 && groups.every((g) => g.length >= 3)));

/**
 * Whether the digits of a span are one phone number. The rule never asks how they are grouped: a list of the groupings
 * people use let a new one through three times. It names what only looks like a phone instead: a date, a sum of money.
 */
function isPhone(span: Span, amounts: boolean): boolean {
  if (!joinedTight(span)) return false;
  const digits = span.groups.join("");
  const plus = /\+[^\p{L}0-9]*$/u.test(span.before);
  if (plus && WITH_COUNTRY.test(digits)) return true;
  const oneNumber = span.between.every((s) => /^[\s.()\p{Pd}]+$/u.test(s));
  const roundSum =
    digits.endsWith("000") && (span.groups.length === 1 || inThousands(span.groups, span.between));
  if (plus && span.before.endsWith("+") && ABROAD.test(digits)) return oneNumber && !roundSum;
  if (oneNumber && DIALLED_ABROAD.test(digits) && span.groups[0]!.startsWith("00")) return true;
  if (MOBILE.test(digits) || LANDLINE.test(digits)) return !span.inDate;
  if (span.amount) return false;
  if (WITH_COUNTRY.test(digits)) return !(isMoney(span) || (amounts && digits.endsWith("000")));
  // Nine digits are a phone inside a text when nothing touches them, they are no round sum, and they are grouped the way
  // a number is said.
  const { groups, between, touched } = span;
  const inFew = groups.length <= 3 || (groups.length === 4 && new Set(between).size === 1);
  return (
    ZERO_LOST.test(digits) && !digits.endsWith("000") && !touched && groups[0]!.length > 1 && inFew
  );
}

function holdsPhone(run: string, before: string, after: string, amounts: boolean): boolean {
  const groups = run.match(/\d+/g)!;
  const signs = [before, ...run.split(/\d+/).slice(1, -1), ""];
  const dated = groupsInDates(groups, signs);
  const unitAfter = UNIT_AFTER.test(after);
  const endsLongerSum = (from: number, to: number) =>
    from > 0 &&
    groups[to]!.endsWith("00") &&
    inThousands(groups.slice(from - 1, to + 1), signs.slice(from, to + 1));
  return groups.some((_, from) => {
    let length = 0;
    for (let to = from; to < groups.length; to += 1) {
      length += groups[to]!.length;
      if (length > LONGEST) return false;
      const span = {
        groups: groups.slice(from, to + 1),
        between: signs.slice(from + 1, to + 1),
        before: signs[from]!,
        inDate: dated.has(from),
        touched:
          (from > 0 && !/\s/.test(signs[from]!)) ||
          (to < groups.length - 1 && !/\s/.test(signs[to + 1]!)),
        amount: (unitAfter && to === groups.length - 1) || endsLongerSum(from, to),
      };
      if (isPhone(span, amounts)) return true;
    }
    return false;
  });
}

const SIGNS = /[^\p{L}0-9,/;:|+]/gu;

function hasPhone(text: string, at: PersonalAt): boolean {
  const whole = text.replace(SIGNS, "");
  if (ZERO_LOST.test(whole)) return !(at.amounts && whole.endsWith("000"));
  return [...text.matchAll(RUN)].some((m) => {
    const before = /[^\p{L}0-9]*$/u.exec(text.slice(0, m.index))![0];
    return holdsPhone(m[0], before, text.slice(m.index + m[0].length), at.amounts);
  });
}

/** The kinds of place an address names, each as people type it, with its marks, without them, and shortened. */
const PLACES: readonly (readonly [kind: string, words: string])[] = [
  ["lane", "ngõ|ngo|ngách|ngach|hẻm|hem|kiệt|kiet"],
  ["road", "đường|duong"],
  ["street", "(?<!thành\\s)(?<!thanh\\s)(?:phố|pho)"],
  ["ward", "phường|phuong|p\\."],
  ["district", "quận|quan|huyện|huyen|q\\.|h\\."],
  ["commune", "xã|xa|thị trấn|thi tran|x\\.|tt\\."],
  ["city", "thành phố|thanh pho|tp\\.?|tỉnh|tinh"],
];
const placeOf = (words: string) =>
  new RegExp(`(?<![\\p{L}\\p{M}\\d])(?:${words})(?:(?<=\\.)\\s*|\\s+)(?=\\S)`, "giu");
const PLACE_PATTERNS = PLACES.map(([, words]) => placeOf(words));
/** A house number right before its lane, road or street: «12 đường …», «Số 12A ngõ …», «34/5 phố …». */
const HOUSE = new RegExp(
  `(?<![\\p{L}\\p{M}\\d.,])\\d+[a-z]?(?:[/-]\\d+[a-z]?)*\\s*,?\\s*(?:${PLACES.slice(0, 3)
    .map(([, words]) => words)
    .join("|")})\\s+(?=\\S)`,
  "giu",
);
/**
 * Typed without capitals, only the units of government with their marks tell a place from a plain word («quan tâm»,
 * «đường rộng»): two of them, or one after a house number and its road.
 */
const GOVERNED = ["phường", "quận|huyện", "xã(?!\\s+hội)|thị trấn", "thành phố|tỉnh"].map(placeOf);
/** «đường 12m», «hẻm 5 mét» say how wide the road is, not which one it is. */
const WIDTH = /^\d+(?:[.,]\d+)?\s*(?:m|mét|met)(?![\p{L}\p{M}])/iu;

function hasAddress(text: string, at: PersonalAt): boolean {
  const header = wordsIn(at.header);
  if ([" dia chi ", " vi tri ", " duong ", " pho "].some((w) => header.includes(w))) return false;
  const named = (m: RegExpExecArray) => {
    const rest = text.slice(m.index + m[0].length);
    if (WIDTH.test(rest)) return false;
    return (at.folded ? /^[\p{L}\d[]/u : /^[\p{Lu}\d[]/u).test(rest);
  };
  if ([...text.matchAll(HOUSE)].some(named)) return true;
  if (PLACE_PATTERNS.filter((p) => [...text.matchAll(p)].some(named)).length >= 2) return true;
  const governed = GOVERNED.filter((p) => text.search(p) >= 0).length;
  return governed >= (text.search(HOUSE) >= 0 ? 1 : 2);
}

/** The personal data a cell holds, the phone first; empty for a cell that holds none. */
export function personalIn(raw: string, at: PersonalAt): PersonalKind[] {
  const text = inAsciiDigits(raw);
  return [
    ...(hasPhone(text, at) ? ["phone-in-cell" as const] : []),
    ...(hasAddress(text, at) ? ["address-in-cell" as const] : []),
  ];
}

const ADDRESS_MARK = "[địa chỉ]";

/**
 * What the import's record keeps of a cell with personal data. An address has no sure end, so its whole cell is masked;
 * around a phone the other words stay, by the one redaction rule of redact.ts. What that rule leaves is read once more:
 * if a phone can still be found in it, nothing of the cell stays.
 */
export function keptText(raw: string, kinds: readonly PersonalKind[]): string {
  const phone = kinds.includes("phone-in-cell");
  if (kinds.includes("address-in-cell"))
    return phone ? `${REDACT_MARKS.phone} ${ADDRESS_MARK}` : ADDRESS_MARK;
  const masked = redactCell(raw);
  return personalIn(masked, { header: "", amounts: false }).length > 0
    ? REDACT_MARKS.phone
    : masked;
}

/** A column's cells as the column guess reads them: one with personal data says nothing of what the column holds. */
export const withoutPersonal = (cells: readonly string[], header: string): string[] =>
  cells.map((c) => (personalIn(c, { header, amounts: true }).length > 0 ? "" : c));

/** A new field whose options hold no personal data, whoever listed them; left with no option it is a text field. */
export function cleanDraft(draft: NewField, header: string): NewField {
  const options = draft.options.filter(
    (o) => personalIn(o, { header, amounts: false }).length === 0,
  );
  if (options.length === draft.options.length) return draft;
  return { ...draft, kind: options.length > 0 ? draft.kind : "text", options };
}

/** Whether a word the company would learn holds personal data; `folded` for a key that went through fold(). */
export const learnsPersonal = (word: string): boolean =>
  personalIn(word, { header: "", amounts: false, folded: word === fold(word) }).length > 0;
