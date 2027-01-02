// A phone number, an account number or a mail address typed in an odd form, brought to the plain form that the masks of redact.ts
// and short-numbers.ts read. What comes out is only ever read, and shown in place of what was typed when it hides more: see
// headerToSend. Which word names an account, and how long an account is, is asked of redact.ts; the Latin letters that stand for
// digits, and the length of a long number, are those of short-numbers.ts. Nothing of either is written down a second time here.
import { REDACT_MARKS, redactText } from "./redact";
import { LETTERS_FOR_0, LETTERS_FOR_1, LONG_DIGITS } from "./short-numbers";
import { numeralValue } from "./unicode-numerals";

/** Letters drawn like O and I, in the alphabets where nobody here types a column name. The masks read Latin O and I as 0 and 1. */
const LIKE_O = "ОоӦӧΟοΌόՕօ";
const LIKE_I = "ІіЇїӀӏΙιΊίլı";
const CHINESE_DIGITS = "零一二三四五六七八九";
/** Letters that stand for a blank, a dash or a dot: modifier letters, Hangul fillers and strokes, clicks, single strokes. */
const SIGN_LETTER =
  "\\p{Lm}\\u115F\\u1160\\u119E\\u3161\\u3164\\u318D\\u1173\\u3163\\uFFA0\\uFFDA\\uFFDC\\u01C0-\\u01C3\\u1427\\u4E28\\u4E36\\u4E3F\\uA78F\\uA7F7";

const LETTER_FIGURE = `[${LETTERS_FOR_0}${LETTERS_FOR_1}${LIKE_O}${LIKE_I}]`;
const FIGURE = `(?:\\p{N}|[${CHINESE_DIGITS}]|${LETTER_FIGURE})`;
const BETWEEN = `(?:[^\\p{L}\\p{N}]|[${SIGN_LETTER}])`;
/** One number as a person reads it: figures, and letters for figures, with any signs between them. */
const NUMBER_RUN = new RegExp(`${FIGURE}(?:${BETWEEN}*${FIGURE})*`, "gu");
const EACH_FIGURE = new RegExp(FIGURE, "gu");
/** What the rule for column names does not take for a sign: a sign letter, and any sign outside ASCII that shows, which it may read as a mark. */
const EACH_UNREAD_SIGN = new RegExp(
  `[${SIGN_LETTER}]|(?![\\p{Cf}\\s])[^\\p{L}\\p{N}\\x00-\\x7F]`,
  "gu",
);
const ONE_SIGN_LETTER = new RegExp(`^[${SIGN_LETTER}]$`, "u");
const ONE_SIGN = new RegExp(`^${BETWEEN}$`, "u");
/** A sign letter drawn as a dash or a dot: between two years or the parts of a date it keeps them as they are. */
const EACH_DASH_LETTER = /[\u30FC\uFF70\u3161\uFFDA\u0640]/gu;
const EACH_DOT_LETTER = /\u318D/gu;
const EACH_SIGN_LETTER = new RegExp(`[${SIGN_LETTER}]`, "gu");
/** The longest word that names an account, with «số» behind it, is well within this many characters. */
const LABEL_REACH = 40;

/** Full-width and mathematical letters, digits and signs, each with a plain one that Unicode names. */
const STYLED = /[\uFF01-\uFF5E\u2102-\u2138\u2145-\u2149\u{1D400}-\u{1D7FF}]/gu;
const unstyled = (text: string): string =>
  text.replace(STYLED, (character) => {
    const plain = character.normalize("NFKC");
    return [...plain].length === 1 ? plain : character;
  });

/** Characters nobody sees, which would part an address. Between two digits they stay: «123» and «456» are no longer number. */
const ONE_UNSEEN = "\\p{Cf}\\p{DI}\\u2800";
const EACH_UNSEEN = new RegExp(`[${ONE_UNSEEN}]`, "gu");
const UNSEEN = new RegExp(
  `(?<![\\p{N}${ONE_UNSEEN}])[${ONE_UNSEEN}]+|[${ONE_UNSEEN}]+(?![\\p{N}${ONE_UNSEEN}])`,
  "gu",
);

// It starts where a word starts, so a long word is read once and not again from each of its letters.
const LOCAL = "(?<![\\p{L}\\p{N}])[\\p{L}\\p{N}][\\p{L}\\p{M}\\p{N}_.+-]*";
const AT_SIGN = "\\s{0,20}[@﹫ⓐ]\\s{0,20}";
const AT_IN_BRACKETS = "\\s{0,20}[(\\[{<]\\s{0,20}(?:at|@)\\s{0,20}[)\\]}>]\\s{0,20}";
const DOT_IN_BRACKETS = "\\s{0,20}[(\\[{<]\\s{0,20}(?:dot|\\.)\\s{0,20}[)\\]}>]\\s{0,20}";
const DOT = `(?:\\s{0,20}[.。｡․﹒]\\s{0,2}|[·•・‧]|${DOT_IN_BRACKETS})`;
// The two halves share no character: a Hangul filler is a letter and unseen at once, and read both ways it doubles the time each time.
const HOST = `(?:(?![${ONE_UNSEEN}])(?:[\\p{L}\\p{N}-]|(?![\\s\\p{L}\\p{N}])[${ONE_UNSEEN}])+${DOT})+`;
const END = `(?:(?![\\p{L}\\p{N}])|(?=[${ONE_UNSEEN}]))`;
// A space beside the sign is no address by itself («Giá @ 2.5 tỷ»), so the last part must be an ending people use,
// or stand after a dot in brackets.
/** Letters of other alphabets that are drawn as the Latin one of an ending. */
const DRAWN_ALIKE: Readonly<Record<string, string>> = {
  a: "аα",
  c: "с",
  e: "е",
  i: "іι",
  n: "п",
  o: "оο",
  v: "ν",
};
const ENDING = `[a-z${Object.values(DRAWN_ALIKE).join("")}рху]{2,24}${END}`;
const COMMON_ENDING = `(?:${"com|vn|net|org|info|edu|gov|io|biz".replace(
  /[a-z]/g,
  (letter) => `[${letter}${DRAWN_ALIKE[letter] ?? ""}]`,
)})${END}`;
const ODD_MAIL = new RegExp(
  `(${LOCAL})["'”’»]?(?:${AT_IN_BRACKETS}(${HOST}${ENDING})|${AT_SIGN}(${HOST}(?:${COMMON_ENDING}|(?<=[)\\]}>]\\s{0,20})${ENDING})))`,
  "giu",
);
const EACH_DOT = new RegExp(DOT, "giu");

/** The Latin letter or the digit one figure stands for; any other character is itself. */
export function plainFigure(typed: string): string {
  const figure = unstyled(typed);
  if (LIKE_O.includes(figure)) return "O";
  if (LIKE_I.includes(figure)) return "I";
  const digit = CHINESE_DIGITS.indexOf(figure);
  return digit < 0 ? figure : String(digit);
}

/** Whether a character is a letter that only stands for a blank, a dash or a dot. */
export const isSignLetter = (character: string): boolean => ONE_SIGN_LETTER.test(character);

const isLetter = (character: string): boolean =>
  /^\p{L}/u.test(character) && !isSignLetter(character);

/** How many digits a run is read as: «⑫» is two, as in redact.ts, and a letter for a figure is one. */
function digitsIn(run: string): number {
  if (!/\p{N}|[零一二三四五六七八九]/u.test(run)) return 0;
  return (run.match(EACH_FIGURE) ?? []).reduce((sum, figure) => {
    const isOneDigit = !/[\p{Nl}\p{No}]/u.test(figure);
    return sum + (isOneDigit ? 1 : String(numeralValue(figure.codePointAt(0)!) ?? 0).length);
  }, 0);
}

/** Where the signs that end `text` at `end` begin. */
function signsBefore(text: string, end: number): number {
  let at = end;
  while (at > 0) {
    const isPair = at > 1 && /[\uDC00-\uDFFF]/.test(text[at - 1]!);
    const character = text.slice(at - (isPair ? 2 : 1), at);
    if (!ONE_SIGN.test(character)) break;
    at -= character.length;
  }
  return at;
}

/** What may be the end of the word before a number, or the start of the word behind it, and no figure of the number. */
const LETTERS_AT_THE_START = new RegExp(`^${LETTER_FIGURE}{1,20}`, "u");
const WORD_AT_THE_START = new RegExp(
  `^(?:[${LETTERS_FOR_0}${LETTERS_FOR_1}]{1,20}|${LETTER_FIGURE})(?=${BETWEEN})`,
  "u",
);
const WORD_AT_THE_END = new RegExp(
  `(?:(?:^|(?<=${BETWEEN}))${LETTER_FIGURE}|[${LETTERS_FOR_0}${LETTERS_FOR_1}]{1,3})$`,
  "u",
);
const CHINESE_AT_THE_START = new RegExp(`^[${CHINESE_DIGITS}]{1,20}(?=${BETWEEN})`, "u");
const CHINESE_AT_THE_END = new RegExp(`[${CHINESE_DIGITS}]{1,20}$`, "u");
/** «Studio三»: Latin letters glued to what stands before them, and one Chinese digit alone. */
const WORD_BEFORE_CHINESE = new RegExp(
  `^[${LETTERS_FOR_0}${LETTERS_FOR_1}]{1,20}(?=[${CHINESE_DIGITS}]${BETWEEN})`,
  "u",
);
/** Parts a letter for a figure from the word it touches, for the masks read it only alone. Taken out again before a name is sent. */
export const GLUE = "\uE000";
const isChinese = (character: string) => /^\p{Script=Han}/u.test(character);

const ODD_FIGURE = /\p{L}|(?![0-9])\p{N}/u;
/**
 * Where the number in a run starts and ends. The letters of a word beside it are no figures: «Kho 12/10/2026», «12 oanh»,
 * «2025-2026 Общая», «第一 2025-2026». A number in an odd form keeps them, for its last figures may touch the next word.
 */
function numberIn(run: string, before: string, next: string): [start: number, end: number] {
  const studio = isLetter(before) ? WORD_BEFORE_CHINESE.exec(run)?.[0].length : undefined;
  if (studio) return [studio, run.length];
  const atStart = isChinese(before) ? CHINESE_AT_THE_START : WORD_AT_THE_START;
  const start = isLetter(before) ? (atStart.exec(run)?.[0].length ?? 0) : 0;
  const atEnd = isChinese(next) ? CHINESE_AT_THE_END : WORD_AT_THE_END;
  const word = isLetter(next) ? (atEnd.exec(run)?.[0].length ?? 0) : 0;
  const signs = signsBefore(run, run.length - word);
  const end = word > 0 && signs < run.length - word && signs > start ? signs : run.length;
  const isOdd = ODD_FIGURE.test(run.slice(start, end).replace(EACH_SIGN_LETTER, ""));
  return isOdd ? [0, run.length] : [start, end];
}

/** Whether the rule of redact.ts takes so many digits behind these words for an account. */
function isAccountBehind(words: string, digits: number): boolean {
  const read = words.replace(EACH_SIGN_LETTER, " ").replace(EACH_UNSEEN, "");
  const number = "1".repeat(Math.min(digits, LONG_DIGITS));
  return redactText(`${read} ${number}`).endsWith(REDACT_MARKS.account);
}
/**
 * Latin letters alone make a number odd only inside it («12OO34»). Apart from the digits, or in a code with signs, they are a word, a
 * Roman numeral or a unit: «TK II/2026», «TK lo 1205», «TK O1-1205».
 */
const LATIN_ONLY = new RegExp(
  `^(?:[0-9]|[${LETTERS_FOR_0}${LETTERS_FOR_1}]|[^\\p{L}\\p{N}])+$`,
  "u",
);
const isPlainCode = (run: string): boolean =>
  /\p{L}/u.test(run) &&
  LATIN_ONLY.test(run) &&
  (/[-./,]/.test(run) || run.split(/[^\p{L}\p{N}]+/u).some((group) => /^\p{L}+$/u.test(group)));
const ODD_SIGN = new RegExp(`[${SIGN_LETTER}${ONE_UNSEEN}]`, "u");
/** A plain number behind an odd sign that is a month, a date, two years or a price: no account. */
const PLAIN_SHAPE =
  /^(?:(?:[0-9]{1,2}[-./]){1,2}(?:19|20)[0-9]{2}|(?:19|20)[0-9]{2}\s*[-/]\s*(?:19|20)[0-9]{2})$/;
const CURRENCY_NEXT = /^\s*(?:đ|k|tr|tỷ|ty|vnd|usd)(?![\p{L}\p{M}])/iu;

/**
 * A number typed in an odd form behind a word that names an account, as a mark: redact.ts reads digits only, and only a few signs
 * behind the word. A number typed plainly is left to it. Null when this is no such number.
 */
function maskedAccount(whole: string, at: number, text: string, after: string): string | null {
  if (digitsIn(whole) === 0) return null;
  // The word itself may end in a letter for a figure: «STK so 12», «STK soІ 20034».
  const isGlued = signsBefore(text, at) === at && at > 0;
  const most = isGlued ? (LETTERS_AT_THE_START.exec(whole)?.[0].length ?? 0) : 0;
  for (let taken = 0; taken <= most; taken += 1) {
    const signs = /^[^\p{L}\p{N}]*/u.exec(whole.slice(taken))![0].length;
    const run = whole.slice(taken + signs);
    const digits = digitsIn(run);
    if (digits === 0) return null;
    const before = text.slice(Math.max(0, at - LABEL_REACH), at) + whole.slice(0, taken + signs);
    const all = taken + signs > 0 ? before : text.slice(0, at);
    const end = signsBefore(all, all.length);
    const words = all.slice(Math.max(0, end - LABEL_REACH), end);
    const isPlain = !ODD_FIGURE.test(run);
    const isOdd = !isPlain || [run, all.slice(end), words].some((part) => ODD_SIGN.test(part));
    if (
      !isOdd ||
      isPlainCode(run) ||
      (isPlain && (PLAIN_SHAPE.test(run) || CURRENCY_NEXT.test(after)))
    )
      continue;
    if (isAccountBehind(words, digits))
      return `${whole.slice(0, taken + signs)}${taken > 0 && signs === 0 ? " " : ""}${REDACT_MARKS.account}`;
  }
  return null;
}

/** A figure that is no digit 0-9 and no Latin letter, a letter for a sign, a mark, or something nobody sees. */
const HAS_AN_ODD_CHARACTER = new RegExp(
  `(?![0-9${LETTERS_FOR_0}${LETTERS_FOR_1}])[\\p{N}\\p{L}]|[\\p{M}${ONE_UNSEEN}\\u00A8\\u00AF\\u00B4\\u00B8\\u02D8-\\u02DD\\uFFE3]`,
  "u",
);

function plainNumber(run: string, before: string, next: string): string {
  // A number with no odd character in it the signed rules read by themselves: a long dash or a space of Word is none.
  if (digitsIn(run) < LONG_DIGITS || !HAS_AN_ODD_CHARACTER.test(run)) return run;
  const plain = run
    .replace(EACH_FIGURE, plainFigure)
    .replace(EACH_DASH_LETTER, "-")
    .replace(EACH_DOT_LETTER, ".")
    .replace(EACH_UNREAD_SIGN, "·");
  const startsGlued = /^\p{L}/u.test(before) && /^\p{L}/u.test(plain);
  const endsGlued = /^\p{L}/u.test(next) && /\p{L}$/u.test(plain);
  return `${startsGlued ? GLUE : ""}${plain}${endsGlued ? GLUE : ""}`;
}

const HAS_AN_AT = /[@﹫ⓐ]|[([{<]\s*at/iu;
const plainMails = (text: string): string =>
  HAS_AN_AT.test(text)
    ? text.replace(
        ODD_MAIL,
        (_, who: string, bracketed?: string, signed?: string) =>
          `${who}@${(bracketed ?? signed ?? "").replace(EACH_DOT, ".")}`,
      )
    : text;

/** The text in the plain form. With `accounts`, an account the masks would not read is a mark already. */
export function plainForms(raw: string, accounts?: "masked"): string {
  const letters = raw
    .replaceAll(GLUE, " ")
    .normalize("NFC")
    // A styled digit stays as typed until the numbers are read: it tells that the number has an odd form.
    .replace(STYLED, (character) => (/\p{N}/u.test(character) ? character : unstyled(character)))
    .replace(/[﹫ⓐ]/gu, "@");
  // Addresses first: a letter of theirs may stand for a figure, and a sign of theirs for one between two figures.
  const numbers = plainMails(letters).replace(
    NUMBER_RUN,
    (found: string, at: number, text: string) => {
      const behind = text.slice(at + found.length, at + found.length + LABEL_REACH);
      const next = behind.replace(/^\p{M}+/u, "")[0] ?? "";
      const [start, end] = numberIn(found, text[at - 1] ?? "", next);
      const run = found.slice(start, end);
      const account = accounts && maskedAccount(run, at + start, text, found.slice(end) + behind);
      const plain = account ?? plainNumber(run, text[at + start - 1] ?? "", next);
      return found.slice(0, start) + plain + found.slice(end);
    },
  );
  // Once more when nobody sees what parted an address, for a word behind it may then touch it.
  return plainMails(numbers.replace(UNSEEN, ""));
}
