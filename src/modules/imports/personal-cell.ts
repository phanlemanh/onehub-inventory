// Personal data inside a cell of a column about something else (row NT-C, AC-5): a phone number or an address typed into
// a note, a price or a unit code. Such a cell holds no value, whatever its column is, and only its masked text is kept.
// Pure and safe in the browser: the preview, the write and the words the company learns ask this one rule. Declared
// limits: a phone typed in letters, split across cells or cut by , / ; : or |, and an address with no kind word («34 [Tên]») or with
// neither capitals nor marks, are not found.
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

/**
 * Any sign between two groups of one number, as redact.ts reads it, but for those that join lists, dates and hours: they
 * cut a run. A sign is never listed by name: a list is what let dashes of other widths through.
 */
const SIGN = "[^\\p{L}0-9,/;:|+]";
const RUN = new RegExp(`\\+?[0-9](?:${SIGN}*[0-9])*`, "gu");
const SIGNS = new RegExp(SIGN, "gu");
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
/** After a plus sign, with or without the zero people leave in: «+84 (0) 900…». */
const WITH_COUNTRY = /^840?(?:[35789]\d{8}|2\d{8,9})$/;
/** A whole cell of nine digits: a phone whose first zero a sheet dropped when it read it as a number. */
const ZERO_LOST = /^[35789]\d{8}$/;
/** The same loss for a number typed with its country: the plus sign went, the digits stand in one block. */
const PLUS_LOST = /^84[35789]\d{8}$/;

/** Whether some neighbouring groups of a run are written the way people write one phone number. */
function holdsPhone(run: string): boolean {
  const groups = run.match(/\d+/g)!;
  const signs = run.replace(/^\+/, "").split(/\d+/).slice(1, -1);
  for (let from = 0; from < groups.length; from += 1) {
    const isPhone = (digits: string) =>
      from === 0 && run.startsWith("+")
        ? WITH_COUNTRY.test(digits)
        : MOBILE.test(digits) || LANDLINE.test(digits);
    let digits = "";
    for (let to = from; to < groups.length && digits.length < 12; to += 1) {
      digits += groups[to]!;
      if (!isPhone(digits)) continue;
      const count = to - from + 1;
      // «03.05.2026 10» has ten digits too: short first groups make a phone only in few groups, or in five equal pairs.
      const inPairs =
        count === 5 &&
        groups.slice(from, to + 1).every((g) => g.length === 2) &&
        new Set(signs.slice(from, to)).size === 1;
      if (count <= 3 || (count === 4 && groups[from]!.length >= 3) || inPairs) return true;
      if (from === 0 && run.startsWith("+") && count <= 5) return true;
    }
  }
  return false;
}

function hasPhone(text: string, at: PersonalAt): boolean {
  const whole = text.trim().replace(SIGNS, "");
  if (ZERO_LOST.test(whole) || PLUS_LOST.test(text.trim()))
    return !(at.amounts && whole.endsWith("000"));
  return [...text.matchAll(RUN)].some(([run]) => holdsPhone(run));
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
