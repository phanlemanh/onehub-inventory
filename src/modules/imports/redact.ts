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

const SEP = "[\\s.\\-]?";
const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/gu;
// A Vietnamese phone: +84 or 0, then nine or ten more digits, groups split by a space, a dot or a dash.
const PHONE = new RegExp(`(?<![\\d])(?:\\+84|0)(?:${SEP}\\d){8,10}(?![\\d])`, "gu");
// Any other run of nine or more digits, groups split the same way: an account number.
const ACCOUNT = new RegExp(`(?<![\\d])\\d(?:${SEP}\\d){8,}(?![\\d])`, "gu");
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
    .replace(EMAIL, REDACT_MARKS.email)
    .replace(PHONE, REDACT_MARKS.phone)
    .replace(ACCOUNT, REDACT_MARKS.account)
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
