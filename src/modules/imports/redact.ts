// The redaction rule of the import (row NT-E, AC-2): what a cell may carry when its values leave the machine for the
// column guess. One pure place, checked by the leak suite (tests/nap-tep-ai-ro-ri.test.ts). A name from a common
// surname is masked in title case or capitals, with or without its marks. Declared limit: a name in lowercase, or after
// a short honorific with no dot («c thử», «a Mẫu»), is not masked; a column whose header speaks of a person sends no
// value at all. A cell is masked by redactCell, whole; a column name may keep one plain word after an honorific
// («Ghi chú / Note», row NT-K2, Hỏi-3) through redactText, and only the column name does.
import { fold } from "@/modules/company-config";
import { numeralValue } from "./unicode-numerals";

export const REDACT_MARKS = {
  phone: "[SĐT]",
  account: "[STK]",
  email: "[email]",
  name: "[Tên]",
} as const;

/** Surnames a run of capitalised words may start with to be read as a person's name. */
export const VIET_SURNAMES = [
  "Nguyễn",
  "Trần",
  "Lê",
  "Phạm",
  "Hoàng",
  "Huỳnh",
  "Phan",
  "Vũ",
  "Võ",
  "Đặng",
  "Bùi",
  "Đỗ",
  "Hồ",
  "Ngô",
  "Dương",
  "Lý",
] as const;

/** The same surnames as people type them without marks: a sheet is often written that way. */
const BARE_SURNAMES = [
  "Nguyen",
  "Tran",
  "Le",
  "Pham",
  "Hoang",
  "Huynh",
  "Phan",
  "Vu",
  "Vo",
  "Dang",
  "Bui",
  "Do",
  "Ho",
  "Ngo",
  "Duong",
  "Ly",
];
const SURNAMES = [...VIET_SURNAMES, ...BARE_SURNAMES].flatMap((w) => [
  w,
  w.toLocaleUpperCase("vi"),
]);

export const HONORIFIC_WORDS = [
  ...["anh", "chị", "cô", "chú", "ông", "bà", "em", "bác", "dì", "cậu", "thím", "mợ", "thầy"],
  ...["mr", "ms", "mrs"],
];
const HONORIFICS = HONORIFIC_WORDS;
// One letter is an honorific only with its dot; after a whole word the dot is part of the gap («Mr. Mẫu»).
const SHORT_HONORIFICS = ["a.", "c."];

const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/gu;
// A number is read whole before it is called a phone or an account. From its first digit to its last, everything
// between two groups that is not a letter or a digit (0-9) is dropped: spaces and line breaks, dots, dashes of any
// width, slashes, brackets, emoji, a sign such as «½», as many as the cell holds. What is left is the digits, and
// only those are measured, so there is no gap to outgrow and no sign that cuts a number into pieces too short to mask.
// The same class leaked in S4-r1, S4-r2 and S4-r3 of row NT-E through listed separators; this rule has no list.
/** What may stand between two groups of one number: anything that is not a letter or a digit 0-9. */
export const NUMBER_GAP = "[^\\p{L}0-9]";
const DIGIT_RUN = new RegExp(`(?<![0-9])(?:\\+${NUMBER_GAP}*)?[0-9](?:${NUMBER_GAP}*[0-9])*`, "gu");
// A run from nine digits is an account; after a word that names an account, from six.
const ACCOUNT_DIGITS = 9;
export const LABELLED_ACCOUNT_DIGITS = 6;
const ACCOUNT_LABEL = /(?:^|[^a-z])(?:stk|tk|tai khoan|account|acct|acc)(?: no| so)?\s*[:#.-]?$/u;
// Every Unicode numeral is written in ASCII digits before a number is read, so none of them can sit between two
// groups as a sign: a value of one digit 0-9 is that digit (the decimal digits of every script, the forms NFKC brings
// to a digit, and ❶ ➀ ➊ ⓵ ⓿ ⑴ ⒈ 🄁 from unicode-numerals.ts, which S4-r5 found passing as written); a whole value of
// more digits is that number (⑩ → 10, Ⅻ → 12); a value that is not whole (½, ¾) is the digit 0, so a number broken by
// one is still read whole and masked. That is the threat model of this rule (design doc, §4); letters that look like
// digits, numbers spelled in words and a number split across cells are outside it.
const NUMERIC = /\p{N}/gu;
const DECIMAL = /^\p{Nd}$/u;
const ASCII_DIGIT = /^[0-9]$/;
function asAsciiDigits(ch: string): string {
  const compatible = ch.normalize("NFKC");
  if (ASCII_DIGIT.test(compatible)) return compatible;
  const code = ch.codePointAt(0)!;
  if (!DECIMAL.test(ch)) return String(numeralValue(code) ?? 0);
  // Unicode writes the decimal digits of a script as a run of ten code points, zero first.
  let zero = code;
  while (DECIMAL.test(String.fromCodePoint(zero - 1))) zero -= 1;
  return String((code - zero) % 10);
}

/** A text the way the rule reads it, before anything is masked: one encoding of each letter, every numeral in 0-9. */
export const asTheRuleReads = (raw: string): string =>
  raw.normalize("NFC").replace(NUMERIC, asAsciiDigits);

/** What a run of digits is: a Vietnamese phone (+84 or 0, nine to eleven digits in all), an account, or neither. */
function digitRunMark(run: string, before: string): string {
  const digits = run.replace(/[^0-9]/g, "");
  const phone = run.startsWith("+")
    ? digits.startsWith("84") && digits.length >= 10 && digits.length <= 12
    : digits.startsWith("0") && digits.length >= 9 && digits.length <= 11;
  if (phone) return REDACT_MARKS.phone;
  if (digits.length >= ACCOUNT_DIGITS) return REDACT_MARKS.account;
  if (digits.length >= LABELLED_ACCOUNT_DIGITS && ACCOUNT_LABEL.test(fold(before)))
    return REDACT_MARKS.account;
  return run;
}

// A capitalised word, in title case or in capitals.
const WORD = "\\p{Lu}[\\p{L}\\p{M}]*";
// What joins two words of one name: spaces, with a middle word typed small («Nguyễn thị Mẫu»); one sign with no space
// around it, whichever sign it is («Mẫu-Thử», «Nguyễn_Văn_Mẫu»); the dot after an initial («N. V. Mẫu»).
const JOINER =
  "(?:\\s+(?:(?:văn|thị|van|thi)\\s+)?|[^\\p{L}\\p{M}0-9\\s]|(?<=(?<![\\p{L}])\\p{Lu})\\.\\s+)";
// A name is masked to its last capitalised word, however many it has: a count here left the rest of a longer name in
// clear («chị Nguyễn Thị Thử Mẫu» went out as «chị [Tên] Mẫu»), the way listed separators once cut numbers.
const MORE_WORDS = `(?:${JOINER}${WORD})`;
// Between an honorific and its name any run of signs may stand («anh: Mẫu», «Chị - Thử», «anh(Mẫu)»); a mark the rule
// already wrote there is not a name.
const GAP = "[^\\p{L}\\p{M}0-9]";
const NOT_A_MARK = "(?!(?:SĐT|STK)\\])";
const cased = (w: string) => [w, w[0]!.toUpperCase() + w.slice(1)];
const inCapitals = (w: string) => w.toLocaleUpperCase("vi");
// Every regex metacharacter, the backslash first among them, so a word of the list is matched as written.
const escape = (w: string) => w.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");
// An honorific in capitals needs a gap after it, or «CÔNG SUẤT» would read as «CÔ» and a name.
const CAPITAL_HONORIFICS = `(?:${HONORIFICS.map(inCapitals).join("|")})${GAP}+`;
const HONORIFICS_AS_TYPED = [
  ...HONORIFICS.flatMap(cased),
  ...SHORT_HONORIFICS.flatMap(cased).map(escape),
];
const AFTER_HONORIFIC = new RegExp(
  `(?<![\\p{L}])((?:${HONORIFICS_AS_TYPED.join("|")})${GAP}*|${CAPITAL_HONORIFICS})` +
    `${NOT_A_MARK}${WORD}${MORE_WORDS}*(?![\\p{L}])`,
  "gu",
);
const FROM_SURNAME = new RegExp(
  `(?<![\\p{L}])(?:${SURNAMES.join("|")})${MORE_WORDS}+(?![\\p{L}])`,
  "gu",
);

export interface RedactOptions {
  /** Whether the run of words after an honorific is a plain word that goes out as typed (column names only). */
  plainAfterHonorific?: (run: string) => boolean;
}

/** A stretch of a text as it may leave the machine; `was` is there when it is a mark, and is what the mark stands for. */
export interface RedactedPart {
  readonly text: string;
  readonly was?: string;
}

/** The parts between two places of their joined text; a mark cut in two keeps what it stood for on its first half. */
function cutParts(parts: readonly RedactedPart[], from: number, to: number): RedactedPart[] {
  const out: RedactedPart[] = [];
  let at = 0;
  for (const p of parts) {
    const start = at;
    at += p.text.length;
    if (at <= from || start >= to) continue;
    const text = p.text.slice(Math.max(0, from - start), to - start);
    out.push(p.was === undefined ? { text } : { text, was: start >= from ? p.was : "" });
  }
  return out;
}

const textOf = (parts: readonly RedactedPart[]) => parts.map((p) => p.text).join("");
const wasOf = (parts: readonly RedactedPart[]) => parts.map((p) => p.was ?? p.text).join("");

/**
 * One pass of the rule over what the passes before it left: each run found becomes its mark, from the place `markOf`
 * gives (after an honorific, which stays); null leaves the run as typed.
 */
function maskRuns(
  parts: readonly RedactedPart[],
  run: RegExp,
  markOf: (found: RegExpExecArray, text: string) => { mark: string; after?: number } | null,
): readonly RedactedPart[] {
  const text = textOf(parts);
  const out: RedactedPart[] = [];
  let done = 0;
  for (const found of text.matchAll(run)) {
    const read = markOf(found, text);
    if (!read) continue;
    const from = found.index + (read.after ?? 0);
    const to = found.index + found[0].length;
    const was = wasOf(cutParts(parts, from, to));
    out.push(...cutParts(parts, done, from), { text: read.mark, was });
    done = to;
  }
  return out.length === 0 ? parts : [...out, ...cutParts(parts, done, text.length)];
}

/**
 * The redaction rule, as the parts of the text it leaves: joined, their `text` is the text as it may leave the machine;
 * `was` says what each mark stands for, so a caller that must know what was masked asks the rule, never a second look.
 */
export function redactedParts(raw: string, opts?: RedactOptions): readonly RedactedPart[] {
  let parts: readonly RedactedPart[] = [{ text: asTheRuleReads(raw) }];
  // Numbers first: a mail address read first could swallow the middle of a number and leave its ends in clear.
  parts = maskRuns(parts, DIGIT_RUN, (found, text) => {
    const mark = digitRunMark(found[0], text.slice(0, found.index));
    return mark === found[0] ? null : { mark };
  });
  parts = maskRuns(parts, EMAIL, () => ({ mark: REDACT_MARKS.email }));
  parts = maskRuns(parts, AFTER_HONORIFIC, (found) => {
    const honorific = found[1]!;
    return opts?.plainAfterHonorific?.(found[0].slice(honorific.length))
      ? null
      : { mark: REDACT_MARKS.name, after: honorific.length };
  });
  return maskRuns(parts, FROM_SURNAME, () => ({ mark: REDACT_MARKS.name }));
}

/** A text as it may leave the machine: phones, accounts, mails and the names the rule reads masked. */
export function redactText(raw: string, opts?: RedactOptions): string {
  return textOf(redactedParts(raw, opts));
}

/** A cell's text as it may leave the machine: no exception, a run after an honorific is always masked. */
export function redactCell(raw: string): string {
  return redactText(raw);
}

const PERSON_WORDS = new Set([
  "ten",
  "khach",
  "nguoi",
  "zalo",
  "stk",
  "sdt",
  "email",
  "mail",
  "phone",
  "name",
]);
const PERSON_PHRASES = [
  "lien he",
  "lien lac",
  "dien thoai",
  "tai khoan",
  "chu nha",
  "so tk",
  "contact",
];

/** A header about a person or a way to reach one: such a column sends its header and no value. */
export function isPersonHeader(header: string): boolean {
  const f = fold(header);
  return (
    f.split(/[^a-z0-9]+/).some((w) => PERSON_WORDS.has(w)) ||
    PERSON_PHRASES.some((p) => f.includes(p))
  );
}
