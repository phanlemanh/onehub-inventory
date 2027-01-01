// A phone number, an account number or a mail address typed in an odd form, brought to the plain form that the masks of redact.ts
// and short-numbers.ts read. What comes out is only ever read, and shown in place of what was typed when it hides more: see
// headerToSend.

/** Letters drawn like O and I, in the alphabets where nobody here types a column name. The masks read Latin O and I as 0 and 1. */
const LIKE_O = "ОоΟοՕօ";
const LIKE_I = "ІіӀӏΙι";
const CHINESE_DIGITS = "零一二三四五六七八九";
/** Letters that stand for a blank, a dash or a dot: modifier letters, Hangul fillers and strokes, clicks, single Chinese strokes. */
const SIGN_LETTER =
  "\\p{Lm}\\u115F\\u1160\\u119E\\u3161\\u3164\\u318D\\uFFA0\\u01C0-\\u01C3\\u4E28\\u4E36\\u4E3F";

const FIGURE = `[\\p{N}OoIl${LIKE_O}${LIKE_I}${CHINESE_DIGITS}]`;
const BETWEEN = `(?:[^\\p{L}\\p{N}]|[${SIGN_LETTER}])`;
/** One number as a person reads it: figures, and letters for figures, with any signs between them. */
const NUMBER_RUN = new RegExp(`${FIGURE}(?:${BETWEEN}*${FIGURE})*`, "gu");
const EACH_FIGURE = new RegExp(FIGURE, "gu");
/** What the rule for column names does not take for a sign: a sign letter, and a mark that sits on the character before it. */
const EACH_UNREAD_SIGN = new RegExp(`[${SIGN_LETTER}\\p{M}]`, "gu");
const ONE_SIGN_LETTER = new RegExp(`^[${SIGN_LETTER}]$`, "u");
/** A sign letter drawn as a dash: a dash between two years or the parts of a date keeps them as they are. */
const EACH_DASH_LETTER = /[\u30FC\uFF70\u3161\u0640]/gu;
/** The shortest number the rule for column names masks, and the shortest after a word that names an account (redact.ts). */
const SHORTEST_MASKED = 7;
const SHORTEST_ACCOUNT = 6;
const ACCOUNT_LABEL =
  /(?<!\p{L})(?:stk|tk|tài khoản|tai khoan|account|acct|acc)(?: no| so| số)?[^\p{L}\p{N}]*$/iu;

/** Full-width and mathematical letters, digits and signs, each with a plain one that Unicode names. */
const STYLED = /[\uFF01-\uFF5E\u{1D400}-\u{1D7FF}]/gu;

const LOCAL = "[\\p{L}\\p{N}][\\p{L}\\p{M}\\p{N}_.+-]*";
const AT_SIGN = "\\s*[@﹫ⓐ]\\s*";
const AT_IN_BRACKETS = "\\s*[(\\[{]\\s*(?:at|@)\\s*[)\\]}]\\s*";
const DOT_IN_BRACKETS = "\\s*[(\\[{]\\s*(?:dot|\\.)\\s*[)\\]}]\\s*";
const DOT = `(?:\\s*[.。｡]\\s?|${DOT_IN_BRACKETS})`;
const HOST = `(?:[\\p{L}\\p{N}-]+${DOT})+`;
const END = "(?![\\p{L}\\p{N}])";
// A space beside the sign is no address by itself («Giá @ 2.5 tỷ»), so the last part must be an ending people use,
// or stand after a dot in brackets.
const COMMON_ENDING = `(?:com|vn|net|org|info|edu|gov|io|biz)${END}`;
const ODD_MAIL = new RegExp(
  `(${LOCAL})(?:${AT_IN_BRACKETS}(${HOST}[a-z]{2,24}${END})|${AT_SIGN}(${HOST}(?:${COMMON_ENDING}|(?<=[)\\]}]\\s*)[a-z]{2,24}${END})))`,
  "giu",
);
/** Characters nobody sees, which would part an address. Between two digits they stay: «123» and «456» are no longer number. */
const ONE_UNSEEN = "\\p{Cf}\\p{DI}\\u2800";
const UNSEEN = new RegExp(
  `(?<![\\p{N}${ONE_UNSEEN}])[${ONE_UNSEEN}]+|[${ONE_UNSEEN}]+(?![\\p{N}${ONE_UNSEEN}])`,
  "gu",
);
const EACH_DOT = new RegExp(DOT, "giu");

/** The Latin letter or the digit one figure stands for; any other character is itself. */
export function plainFigure(typed: string): string {
  const figure = typed.replace(STYLED, (character) => character.normalize("NFKC"));
  if (LIKE_O.includes(figure)) return "O";
  if (LIKE_I.includes(figure)) return "I";
  const digit = CHINESE_DIGITS.indexOf(figure);
  return digit < 0 ? figure : String(digit);
}

/** Whether a character is a letter that only stands for a blank, a dash or a dot. */
export const isSignLetter = (character: string): boolean => ONE_SIGN_LETTER.test(character);

function plainNumber(run: string, at: number, text: string): string {
  const figures = run.match(EACH_FIGURE)?.length ?? 0;
  if (figures < SHORTEST_ACCOUNT || !/\p{N}|[零一二三四五六七八九]/u.test(run)) return run;
  if (figures < SHORTEST_MASKED && !ACCOUNT_LABEL.test(text.slice(0, at))) return run;
  return run
    .replace(EACH_FIGURE, plainFigure)
    .replace(EACH_DASH_LETTER, "-")
    .replace(EACH_UNREAD_SIGN, "·");
}

export function plainForms(raw: string): string {
  return raw
    .normalize("NFC")
    .replace(STYLED, (character) => character.normalize("NFKC"))
    .replace(NUMBER_RUN, plainNumber)
    .replace(UNSEEN, "")
    .replace(
      ODD_MAIL,
      (_, who: string, bracketed?: string, signed?: string) =>
        `${who}@${(bracketed ?? signed ?? "").replace(EACH_DOT, ".")}`,
    );
}
