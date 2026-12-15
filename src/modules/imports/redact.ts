// The redaction rule of the import (row NT-E, AC-2): what a cell may carry when its values leave the machine for the
// column guess. One pure place, checked by the leak suite (tests/nap-tep-ai-ro-ri.test.ts). A name from a common
// surname is masked in title case or capitals, with or without its marks. Declared limit: a name in lowercase, or after
// a short honorific with no dot («c thử», «a Mẫu»), is not masked; a column whose header speaks of a person sends no
// value at all.
import { fold } from "@/modules/company-config";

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

const HONORIFICS = ["anh", "chị", "cô", "chú", "ông", "bà", "em", "mr", "ms", "mrs"];
const SHORT_HONORIFICS = ["a.", "c.", "mr.", "ms.", "mrs."];

const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/gu;
// Between two groups of digits a person may write any sign that is not a letter or a digit: spaces or a tab, a dot, a
// dash of any width, a slash, a bracket, a middle dot, a comma, as many of them as they like, with spaces around. The
// whole run is read first and only then called a phone or an account, so no separator, and no count of separators, can
// cut a number into pieces too short to mask, and a phone-like head can never leave an account's first group in clear
// (S4-r1, S4-r2 and S4-r3 of row NT-E). The gap has no cap: a sign is never a digit or a letter, so a run cannot reach
// past the text it reads.
const GAP = "\\s*(?:[^\\p{L}\\p{N}\\s]\\s*)*";
const DIGIT_RUN = new RegExp(`(?<![\\d])(?:\\+\\s*)?\\d(?:${GAP}\\d)*(?![\\d])`, "gu");
// A run from nine digits is an account; after a word that names an account, from six.
const ACCOUNT_DIGITS = 9;
const LABELLED_ACCOUNT_DIGITS = 6;
const ACCOUNT_LABEL = /(?:^|[^a-z])(?:stk|tk|tai khoan|account|acct|acc)(?: no| so)?\s*[:#.-]?$/u;
const FULL_WIDTH_DIGIT = /[\uFF10-\uFF19]/gu;

/** What a run of digits is: a Vietnamese phone (+84 or 0, nine to eleven digits in all), an account, or neither. */
function digitRunMark(run: string, before: string): string {
  const digits = run.replace(/\D/g, "");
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
const cased = (w: string) => [w, w[0]!.toUpperCase() + w.slice(1)];
// Every regex metacharacter, the backslash first among them, so a word of the list is matched as written.
const escape = (w: string) => w.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");
const AFTER_HONORIFIC = new RegExp(
  `(?<![\\p{L}])((?:${[...HONORIFICS.flatMap(cased), ...SHORT_HONORIFICS.flatMap(cased).map(escape)].join("|")})\\s*)` +
    `${WORD}(?:\\s+${WORD}){0,2}(?![\\p{L}])`,
  "gu",
);
const FROM_SURNAME = new RegExp(
  `(?<![\\p{L}])(?:${SURNAMES.join("|")})(?:\\s+${WORD}){1,3}(?![\\p{L}])`,
  "gu",
);

/** A cell's text as it may leave the machine: phones, accounts, mails and the names the rule reads masked. */
export function redactCell(raw: string): string {
  return raw
    .normalize("NFC")
    .replace(FULL_WIDTH_DIGIT, (d) => String.fromCharCode(d.charCodeAt(0) - 0xfee0))
    .replace(EMAIL, REDACT_MARKS.email)
    .replace(DIGIT_RUN, (run: string, at: number, text: string) =>
      digitRunMark(run, text.slice(0, at)),
    )
    .replace(AFTER_HONORIFIC, (_m, honorific: string) => `${honorific}${REDACT_MARKS.name}`)
    .replace(FROM_SURNAME, REDACT_MARKS.name);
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
