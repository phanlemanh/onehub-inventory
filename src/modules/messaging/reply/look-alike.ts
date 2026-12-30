// Row ZL-6 (tra-loi-thanh-ket-qua-goi, AC-7): letters drawn as digits are read as the digits they are drawn as, before
// anything is measured. So the one rule of the product says what is a phone or an account, however it was typed, in one
// message or two. Where no such letter stands in a number, nothing changes.

/** Drawn as 0 and 1 in every hand: a digit wherever they stand among digits. */
const ALWAYS: Readonly<Record<string, string>> = { "0": "OoΟοОоՕօØø", "1": "lIiıΙιІіӀӏ" };
/** Letters of blocks and floors too: digits only where the whole reads as a phone, or stands inside a long number. */
const IN_DOUBT: Readonly<Record<string, string>> = {
  ...{
    "0": "DQ",
    "2": "Zz",
    "3": "EЗз",
    "4": "AЧч",
    "5": "SsЅѕ",
    "6": "bGб",
    "7": "T",
    "8": "BВ",
    "9": "gq",
  },
};
const table = (of: Readonly<Record<string, string>>) =>
  new Map(Object.entries(of).flatMap(([digit, all]) => [...all].map((c) => [c, digit] as const)));
/** What a Vietnamese keyboard makes of two letters typed one after the other: «oo», «os». Each is two digits. */
const TWO: readonly (readonly [string, string])[] = [
  ["ô", "00"],
  ["Ô", "00"],
  ["ó", "05"],
  ["Ó", "05"],
];
const SURE = new Map([...table(ALWAYS), ...TWO]);
const ALL = new Map([...SURE, ...table(IN_DOUBT)]);

/** Fewer digits than this name nobody, and a price or a unit is often no longer. */
const LEAST = 6;
/** A number this long is no unit code: in one piece, and in several. */
const LONG_PIECE = 7;
const LONG_RUN = 9;
const PHONE = /^(?:0|84)[1-9]\d{8}/;

type Read = ReadonlyMap<string, string>;
interface Piece {
  at: number;
  typed: string;
  digits: string;
}

const digitOf = (c: string, read: Read): string | undefined => {
  const plain = c.normalize("NFKC");
  return /^\d$/.test(plain) ? plain : (read.get(plain) ?? (/^\p{N}$/u.test(c) ? "0" : undefined));
};
const hasDigit = (s: string): boolean => /\p{N}/u.test(s);
const isZeros = (s: string): boolean =>
  [...s].every((c) => /^0+$/.test(SURE.get(c.normalize("NFKC")) ?? ""));

/** «l2», «S1», «1205B», «12A05»: a block, a unit, a floor. A round letter names none. */
const isPlace = (typed: string): boolean =>
  /^\p{N}{1,2}A\p{N}{2}$/u.test(typed) ||
  (/^\p{L}\p{N}{1,2}$/u.test(typed) && !isZeros(typed[0]!)) ||
  /^\p{N}+[A-HS]$/u.test(typed);

/** The pieces that follow one another and are digits to the last sign, under one way to read letters. */
function runs(text: string, read: Read, inDoubt: boolean): Piece[][] {
  const all: Piece[][] = [[]];
  const codes = [...text.matchAll(CODES)].map((m) => [m.index, m.index + m[0].length] as const);
  for (const m of text.matchAll(/[\p{L}\p{N}\p{M}]+/gu)) {
    const typed = m[0];
    const digits = [...typed].map((c) => digitOf(c, read));
    const number =
      !codes.some(([from, to]) => m.index >= from && m.index < to) &&
      digits.every((d) => d !== undefined) &&
      (inDoubt || (hasDigit(typed) ? !isPlace(typed) : isZeros(typed)));
    if (number) all.at(-1)!.push({ at: m.index, typed, digits: digits.join("") });
    else all.push([]);
  }
  return all;
}

/** A word beside a number and no part of it: a lone «o» beside a price is «ở», unless more of the number is letters. */
function wordsOf(run: readonly Piece[]): (p: Piece) => boolean {
  const letters = run.filter(({ typed }) => /\p{L}/u.test(typed)).length;
  return ({ typed }) =>
    !hasDigit(typed) &&
    !(isZeros(typed) && (letters > 1 || typed.length > 2)) &&
    !(letters > 1 && /^[DQ]$/.test(typed));
}
function trimmedEnd(run: readonly Piece[]): Piece[] {
  const isWord = wordsOf(run);
  return run.slice(0, run.findLastIndex((p) => !isWord(p)) + 1);
}
function trimmed(run: readonly Piece[]): Piece[] {
  const isWord = wordsOf(run);
  const from = run.findIndex((p) => !isWord(p));
  return from === -1 ? [] : trimmedEnd(run).slice(from);
}

/** A full price in thousands: billions, or a rent round to ten thousand. */
const PRICE =
  "[1-9]\\d{0,2}([.,])\\d{3}(?:\\1\\d{3}){2}(?!\\d)|[1-9]\\d?([.,])\\d{2}0\\2(?:000)(?!\\d)";
const AT_PRICE = new RegExp(`^(?:${PRICE})`);

/** «oi so 3.950.000.000», «0512A 3.950.000.000»: words or a unit, and a price; no phone starts there. */
function isBeforePrice(text: string, run: readonly Piece[]): boolean {
  const price = run.findIndex(({ at }) => AT_PRICE.test(text.slice(at)));
  return price > 0 && run.slice(0, price).every(({ typed }) => !hasDigit(typed) || isPlace(typed));
}

/**
 * «S1.01-0905», «B2-12A05», «P1-0512A», one or a list of them. Where more digits follow that are neither a price nor one
 * short number, it may be the start of a phone, and is not taken for a code.
 */
const CODE = "[A-HJ-NPR-Z]{1,3}\\d{1,2}(?:[.-]\\d{2})?-(?:\\d{4}[A-HS]?|\\d{2}A\\d{2})";
const CODES = new RegExp(
  `(?<![\\p{L}\\p{N}]|\\p{N}[\\s.-])${CODE}(?:[\\s,/;]+${CODE})*(?![\\p{L}\\p{N}])` +
    `(?=\\s*(?:$|[^\\p{L}\\p{N}\\s.-]|${PRICE}|\\d[\\d.,]*\\s?[tT]|\\d{1,4}(?![\\p{L}\\p{N}]|[^\\p{L}]{0,3}\\p{N})|\\p{Ll}))`,
  "gu",
);

const written = (text: string, pieces: readonly Piece[]): string => {
  let out = text;
  // From the end: a letter that stands for two digits moves what follows it.
  for (const { at, typed, digits } of [...pieces].sort((a, b) => b.at - a.at))
    if (digits.length === typed.length || TWO.some(([c]) => typed.includes(c)))
      out = out.slice(0, at) + digits + out.slice(at + typed.length);
  return out;
};
const digitsOf = (run: readonly Piece[]): string => run.map((p) => p.digits).join("");

/** A sign no line holds, and no letter or digit: a number may go on over it, as over the end of a line. */
const BREAK = "\uE000";

/**
 * The lines with every such letter written as its digit.
 * @param account an account is spoken of around them: then a letter in doubt is a digit too
 */
export function asTypedDigits(lines: readonly string[], account: boolean): string[] {
  let text = lines.map((l) => l.normalize("NFC").replaceAll(BREAK, " ")).join(BREAK);
  text = written(
    text,
    runs(text, ALL, true).flatMap((run) => {
      // A word may stand right before the number, as «so»: every group is tried as its first one.
      const phone = run.findIndex((_, i) => PHONE.test(digitsOf(run.slice(i))));
      if (phone !== -1 && !isBeforePrice(text, run.slice(phone))) {
        // The last group may be letters alone: it is taken for a word only when there is a phone without it.
        const whole = run.slice(phone);
        const short = trimmedEnd(whole);
        return PHONE.test(digitsOf(short)) ? short : whole;
      }
      if (!account) return [];
      return [trimmed(run), run].find((r) => digitsOf(r).length >= LEAST) ?? [];
    }),
  );
  // A long number with a letter in doubt inside it, no part of which reads as a place.
  text = written(
    text,
    runs(text, ALL, false).flatMap((run) =>
      digitsOf(run).length >= LONG_RUN
        ? trimmed(run)
        : run.filter(
            ({ typed }) => typed.length >= LONG_PIECE && /^\p{N}.*\p{L}.*\p{N}$/u.test(typed),
          ),
    ),
  );
  text = written(
    text,
    runs(text, SURE, false)
      .map((run) => trimmed(run))
      .filter((run) => digitsOf(run).length >= LEAST)
      .flat(),
  );
  return text.split(BREAK);
}
