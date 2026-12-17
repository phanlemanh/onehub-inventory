// Personal data inside a cell of a column about something else (row NT-C, AC-5): a phone number or an address typed into
// a note, a price or a unit code. Pure and safe in the browser: the preview, the write and the words the company learns
// ask this one rule. Two rounds of grading showed that a rule which decides every run of digits alone is wrong both ways,
// so it has three answers: surely a phone (never in a listing), maybe one (a person is asked, out until they press), no.
// Declared limits, what is not found: a phone in letters, over two cells, with a letter between its digits, or under nine
// digits; one without its first zero, or with a bare 84, that ends in 000 and is written like money; one whose digits
// read as a real day with its year.
import { fold } from "@/modules/company-config";

import { wordsIn } from "./guess";
import { redactCell, REDACT_MARKS } from "./redact";
import type { Target } from "./targets";
import { numeralValue } from "./unicode-numerals";

type NewField = Extract<Target, { newField: unknown }>["newField"];

export type PersonalKind = "phone-in-cell" | "address-in-cell" | "phone-maybe";

export const isPersonalWhy = (why: string): why is PersonalKind =>
  why === "phone-in-cell" || why === "address-in-cell" || why === "phone-maybe";

/**
 * The answer «Đưa vào tin» to a cell that may hold a phone: the cell is read as if this rule were not there. It means
 * nothing on any other cell. Not null: leaving an empty answer box sends null too.
 */
export const PUT_IN_LISTING = "::put-in-listing::";

export interface PersonalAt {
  /** The header of the cell's column: an address is due under a header that names one. */
  header: string;
  /** The column holds numbers or days: a cell that is one whole amount is judged by its shape alone. */
  amounts: boolean;
  /** The text went through fold(): a proper name can no longer be told by its capital. */
  folded?: boolean;
  /** The text is a unit code no catalog form reads: any neighbouring groups of it may be a phone. */
  code?: boolean;
}

/** Digits and whatever stands between them but a letter: one number, or several numbers of one sentence. */
const RUN = /[0-9](?:[^\p{L}0-9]*[0-9])*/gu;
/**
 * Every numeral of one whole value in the digits 0-9, whatever its script: «٠٩», «❾». The power after a letter is that of
 * a unit, «m²», and stays out of the number that follows it.
 */
const inAsciiDigits = (text: string) =>
  text
    .replace(/(?<=\p{L})[¹²³]/gu, " ")
    .normalize("NFKC")
    .replace(/[^\P{N}0-9]/gu, (ch) => {
      const code = ch.codePointAt(0)!;
      if (!/^\p{Nd}$/u.test(ch)) return String(numeralValue(code) ?? ch);
      // Unicode writes the decimal digits of a script as a run of ten code points, zero first.
      let zero = code;
      while (/^\p{Nd}$/u.test(String.fromCodePoint(zero - 1))) zero -= 1;
      return String((code - zero) % 10);
    });

/** The digits a phone is made of: with its first zero, with 84, 084 or 0084, without either, or dialled abroad. */
const PHONE_SHAPED =
  /^(?:0[35789]\d{8}|02\d{8,9}|(?:00)?840?(?:[35789]\d{8}|2\d{8,9})|0840?[35789]\d{8}|[35789]\d{8}|2\d{8,9}|00[1-9]\d{9,12})$/;
const LONGEST = 15;
/** Fewer digits than this are no phone; as many, and nothing that explains them, may be one. */
const SHORTEST = 9;

/** One run of digits: its groups, and the sign before each one, the end of the run last. */
interface Run {
  groups: readonly string[];
  signs: readonly string[];
  after: string;
}

function runsOf(text: string): Run[] {
  return [...text.matchAll(RUN)].map((m) => ({
    groups: m[0].match(/\d+/g)!,
    signs: [
      /[^\p{L}0-9]*$/u.exec(text.slice(0, m.index))![0],
      ...m[0].split(/\d+/).slice(1, -1),
      "",
    ],
    after: text.slice(m.index + m[0].length),
  }));
}

/** Every span of neighbouring groups whose digits have the shape of a phone, as [first group, last group]. */
function phoneSpans(groups: readonly string[]): [number, number][] {
  return groups.flatMap((_, from) => {
    const found: [number, number][] = [];
    let digits = "";
    for (let to = from; to < groups.length; to += 1) {
      digits += groups[to]!;
      if (digits.length > LONGEST) break;
      if (PHONE_SHAPED.test(digits)) found.push([from, to]);
    }
    return found;
  });
}

const WITH_ZERO = /^(?:0[35789]\d{8}|02\d{8,9})$/;
/** How people group a number that has its first zero, and one after its country code. */
const USUAL = new Set("10 11 4-3-3 3-3-4 4-2-2-2 4-6 3-7 3-4-4 4-3-4 4-7 3-8".split(" "));
const USUAL_ABROAD = new Set("9 10 3-3-3 2-3-4 3-2-2-2 3-6 2-7 2-4-4 3-3-4 2-8".split(" "));
const shapeOf = (groups: readonly string[]) => groups.map((g) => g.length).join("-");

/** A phone beyond doubt: all its digits there, in one piece or grouped the usual way by one space, dot or dash. */
function isSurePhone({ groups, signs }: Run, from: number, to: number): boolean {
  const own = groups.slice(from, to + 1);
  const between = signs.slice(from + 1, to + 1);
  const sign = between[0];
  if (between.some((s) => s !== sign || !/^[ .\p{Pd}]$/u.test(s))) return false;
  // The same dot or dash goes on past the span: these groups are a part of something longer.
  const goesOn =
    (from > 0 && signs[from] === sign) || (to < groups.length - 1 && signs[to + 1] === sign);
  if (sign !== undefined && sign !== " " && goesOn) return false;
  const digits = own.join("");
  if (WITH_ZERO.test(digits)) return USUAL.has(shapeOf(own));
  const country = digits.startsWith("0084") ? "0084" : signs[from]!.endsWith("+") ? "84" : null;
  if (!country || !digits.startsWith(country) || !PHONE_SHAPED.test(digits)) return false;
  return own[0] === country
    ? USUAL_ABROAD.has(shapeOf(own.slice(1)))
    : own[0]!.startsWith(country) &&
        (own.length === 1 ||
          USUAL_ABROAD.has(shapeOf([own[0]!.slice(country.length), ...own.slice(1)])));
}

const DAY = /^(?:0?[1-9]|[12]\d|3[01])$/;
const MONTH = /^(?:0?[1-9]|1[0-2])$/;
const YEAR = /^(?:19|20)\d\d$/;
const SHORT_YEAR = /^\d\d$/;
const HOUR = /^(?:[01]?\d|2[0-3])$/;
const MINUTE = /^[0-5]\d$/;
const isRealDay = (y: string, m: string, d: string): boolean =>
  new Date(Date.UTC(Number(y), Number(m) - 1, Number(d))).getUTCDate() === Number(d);

/** Groups joined by one sign that is no space, with nothing, a space, a dash of a range or a comma on both sides. */
function joined({ groups, signs }: Run, ...shape: RegExp[]): number[][] {
  return groups.flatMap((_, from) => {
    const end = from + shape.length;
    const sign = signs[from + 1]!;
    if (end > groups.length || !/^\S$/.test(sign)) return [];
    if (!shape.every((s, i) => s.test(groups[from + i]!) && (i === 0 || signs[from + i] === sign)))
      return [];
    const apart = (s: string) => s !== sign && /^(?:|\s+|\s*\p{Pd}\s*|\s*[,;]\s*)$/u.test(s);
    const free =
      (from === 0 || apart(signs[from]!)) && (end === groups.length || apart(signs[end]!));
    return free ? [shape.map((__, i) => from + i)] : [];
  });
}

/** A unit of money right after the last digit; «đồng ý», «đồng chủ nhà» and «Đ. [Tên]» are none. */
const MONEY_AFTER =
  /^[^\p{L}0-9/]*(?:(?:đồng|dong)(?!\s*(?:ý|y|chủ|chu|nghiệp)(?!\p{L}))|vnđ|vnd|đ(?!\.)|triệu|tr)(?![\p{L}\p{M}])/iu;

/** Groups of thousands a sum may have after its first one: up to thousands of billions. */
const MOST_THOUSANDS = 4;

/** Sums of a run in groups of thousands, or one bare number with its unit: where each stands and whether it is round. */
function sumsIn({ groups, signs, after }: Run): { at: number[]; round: boolean }[] {
  const unit = MONEY_AFTER.test(after);
  if (unit && groups.length === 1 && !groups[0]!.startsWith("0"))
    return [{ at: [0], round: groups[0]!.endsWith("000") }];
  return groups.flatMap((first, from) => {
    const sign = signs[from + 1]!;
    if (!/^[1-9]\d{0,2}$/.test(first) || !/^[ .,]$/.test(sign)) return [];
    let to = from;
    while (to + 1 < groups.length && signs[to + 1] === sign && groups[to + 1]!.length === 3)
      to += 1;
    const isPart = (from > 0 && signs[from] === sign) || signs[to + 1] === sign;
    if (to === from || to - from > MOST_THOUSANDS || isPart) return [];
    const round = groups[to] === "000";
    // With spaces the groups may as well be those of a phone: only a round sum with its unit, alone, is money.
    if (sign === " " && !(round && unit && from === 0 && to === groups.length - 1)) return [];
    return [{ at: Array.from({ length: to - from + 1 }, (_, i) => from + i), round }];
  });
}

/** The groups of a run that are surely a day, an hour or a sum: they explain themselves, and the rest may be a phone. */
function explained(run: Run): ReadonlySet<number> {
  const { groups } = run;
  const days = [
    ...joined(run, DAY, MONTH, YEAR).filter(([d, m, y]) =>
      isRealDay(groups[y!]!, groups[m!]!, groups[d!]!),
    ),
    ...joined(run, YEAR, MONTH, DAY).filter(([y, m, d]) =>
      isRealDay(groups[y!]!, groups[m!]!, groups[d!]!),
    ),
  ];
  // Two whole days joined by the very sign inside them: «08-02-2026-25-01-2026».
  const range = [
    ...joined(run, DAY, MONTH, YEAR, DAY, MONTH, YEAR),
    ...joined(run, YEAR, MONTH, DAY, YEAR, MONTH, DAY),
  ].filter((at) => {
    const [a, b, c, d, e, f] = at.map((i) => groups[i]!);
    return groups[at[0]!]!.length === 4
      ? isRealDay(a!, b!, c!) && isRealDay(d!, e!, f!)
      : isRealDay(c!, b!, a!) && isRealDay(f!, e!, d!);
  });
  days.push(...range);
  const short = joined(run, DAY, MONTH, SHORT_YEAR);
  const months = joined(run, MONTH, YEAR);
  const hours = joined(run, HOUR, MINUTE).filter(([h]) => run.signs[h! + 1] === ":");
  const times = [...months, ...(days.length + short.length > 1 ? short : []), ...hours];
  const timed = new Set([...days, ...times].flat());
  const spans = phoneSpans(groups);
  const isOnlyTimes =
    timed.size === groups.length && (days.length > 0 || !PHONE_SHAPED.test(groups.join("")));
  if (isOnlyTimes) return timed;
  const sure = new Set(days.flat());
  const isIn = (at: number, [from, to]: [number, number]) => at >= from && at <= to;
  // A piece that a phone-shaped span runs through explains nothing, unless a real day stands in that span.
  const isFree = (piece: number[]) =>
    !spans.some((s) => piece.some((i) => isIn(i, s)) && ![...sure].some((i) => isIn(i, s)));
  const sums = sumsIn(run);
  const inSum = new Set(sums.flatMap((x) => x.at));
  // A round sum stands, but for a phone inside it that does not end in 000, and for what is left of a phone beside it: a
  // country code or a zero before, any number after («24.000.000 75») that starts no day, hour or other sum.
  const standsAlone = (piece: number[]) => {
    const [from, to] = [piece[0]!, piece.at(-1)!];
    const hides = spans.some(
      ([a, b]) =>
        a >= from &&
        b <= to &&
        !groups
          .slice(a, b + 1)
          .join("")
          .endsWith("000"),
    );
    if (hides) return false;
    const hasCode =
      from > 0 &&
      /^(?:0|84|084|0084|840)$/.test(groups[from - 1]!) &&
      spans.some((s) => isIn(from - 1, s) && isIn(to, s));
    const next = groups[to + 1];
    const isTail = next !== undefined && !timed.has(to + 1) && !inSum.has(to + 1);
    const hasTail = isTail && spans.some((s) => isIn(to, s) && isIn(to + 1, s));
    return !hasCode && !hasTail;
  };
  return new Set([
    ...sure,
    ...times.filter(isFree).flat(),
    ...sumsIn(run)
      .filter((s) => (s.round ? standsAlone(s.at) : isFree(s.at)))
      .flatMap((s) => s.at),
  ]);
}

/** A whole cell that is one amount: a number, plain or in thousands, with or without its unit. */
const AMOUNT =
  /^[^\p{L}0-9]*(?:\d+|\d{1,3}(?:([ .,])\d{3})(?:\1\d{3})*)(?:[.,]\d+)?[^\p{L}0-9]*(?:(?:đồng|dong|vnđ|vnd|đ|d|k|nghìn|triệu|trieu|trđ|tr|tỷ|tỉ|ty|ti|m2|m)[^\p{L}0-9]*)?$/iu;

/** Whether an amount has the shape of a phone, or of two of them, and is no round one. */
function isPhoneAsAmount(digits: string): boolean {
  const isPair = Array.from(digits).some(
    (_, i) => PHONE_SHAPED.test(digits.slice(0, i)) && PHONE_SHAPED.test(digits.slice(i)),
  );
  return isPair || (PHONE_SHAPED.test(digits) && !digits.endsWith("000"));
}

/** Whether a run that holds no sure phone may hold one. */
function isMaybePhone(run: Run, at: PersonalAt, isAmount: boolean): boolean {
  const digits = run.groups.join("");
  if (digits.length < SHORTEST) return false;
  if (isAmount) return isPhoneAsAmount(digits);
  // A plus sign before a long number of a code is the country code of a phone, whatever the country.
  if (at.code) return run.signs[0]!.endsWith("+") || phoneSpans(run.groups).length > 0;
  const clear = explained(run);
  let left = 0;
  return run.groups.some((g, i) => {
    left = clear.has(i) ? 0 : left + g.length;
    return left >= SHORTEST;
  });
}

function phoneOfRun(run: Run, at: PersonalAt, isAmount: boolean): PersonalKind | null {
  const isSure = run.groups.some((_, from) =>
    [0, 1, 2, 3, 4].some(
      (more) => from + more < run.groups.length && isSurePhone(run, from, from + more),
    ),
  );
  if (isSure) return "phone-in-cell";
  return isMaybePhone(run, at, isAmount) ? "phone-maybe" : null;
}

function phoneIn(text: string, at: PersonalAt): PersonalKind | null {
  const isAmount = at.amounts && AMOUNT.test(text);
  const found = runsOf(text).map((run) => phoneOfRun(run, at, isAmount));
  return found.find((k) => k === "phone-in-cell") ?? found.find((k) => k !== null) ?? null;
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

/** The personal data a cell holds, what is sure first; empty for a cell that holds none. */
export function personalIn(raw: string, at: PersonalAt): PersonalKind[] {
  const text = inAsciiDigits(raw);
  const phone = phoneIn(text, at);
  const address = hasAddress(text, at) ? ["address-in-cell" as const] : [];
  if (!phone) return address;
  return phone === "phone-maybe" ? [...address, phone] : [phone, ...address];
}

const ADDRESS_MARK = "[địa chỉ]";
const IN_WORDS: PersonalAt = { header: "", amounts: false };

/**
 * What the import's record keeps of a cell with personal data. An address has no sure end, so its whole cell is masked.
 * Around a phone, or what may be one, the other words stay: every run of digits that holds it is masked whole, then the
 * one redaction rule of redact.ts reads the rest. If a phone can still be found in it, nothing of the cell stays.
 */
export function keptText(raw: string, kinds: readonly PersonalKind[]): string {
  const hasPhone = kinds.some((k) => k !== "address-in-cell");
  if (kinds.includes("address-in-cell"))
    return hasPhone ? `${REDACT_MARKS.phone} ${ADDRESS_MARK}` : ADDRESS_MARK;
  const text = inAsciiDigits(raw);
  const isAmount = AMOUNT.test(text);
  const runs = runsOf(text);
  let n = 0;
  const masked = redactCell(
    text.replace(RUN, (run) => {
      const read = runs[n++]!;
      const holds = phoneOfRun(read, IN_WORDS, false) ?? phoneOfRun(read, IN_WORDS, isAmount);
      return holds ? REDACT_MARKS.phone : run;
    }),
  );
  const isMasked = masked.includes(REDACT_MARKS.phone) && personalIn(masked, IN_WORDS).length === 0;
  return isMasked ? masked : REDACT_MARKS.phone;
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
  word === PUT_IN_LISTING ||
  personalIn(word, { ...IN_WORDS, folded: word === fold(word) }).length > 0;

/** The same for a unit code, which is read by its own groups of digits. */
export const learnsPersonalCode = (code: string): boolean =>
  personalIn(code, { ...IN_WORDS, folded: code === fold(code), code: true }).length > 0;
