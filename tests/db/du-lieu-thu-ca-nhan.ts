// The placeholder rule of the trial data (du-lieu-thu, AC-4), one rule for both readings: the plan, read without a
// database (tests/du-lieu-thu.test.ts), and what the load wrote, read back from every company table
// (tests/db/du-lieu-thu.db.test.ts). Names «[Tên] …», numbers 0900 000 0xx, addresses @example.test.

/** Addresses written anywhere in a text. */
export const emailsIn = (s: string): string[] =>
  s.match(/[^\s@,;()"'{}\\]+@[^\s@,;()"'{}\\]+/g) ?? [];

/** Digit runs of a phone number's length, spaces and dots allowed between groups, never part of an id. */
export const phonesIn = (s: string): string[] =>
  (s.match(/(?<![\w-])0[\d .]{8,13}\d(?![\w-])/g) ?? [])
    .map((run) => run.replace(/\D/g, ""))
    .filter((digits) => digits.length >= 10);

// Family names that lead most Vietnamese names. A capitalised run after one of them, not after «[Tên] », reads as a
// person's name in free text (a call note, a label). A name led by another word is not caught here; name columns hold the
// stricter rule below, so a name off the placeholder there is caught whatever it starts with.
const FAMILY_NAMES = [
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
  "Đinh",
  "Trịnh",
  "Lương",
];
const PERSON = new RegExp(
  `(?<!\\[Tên\\] )(?<![\\p{L}])(?:${FAMILY_NAMES.join("|")})(?: \\p{Lu}\\p{Ll}*){1,3}`,
  "gu",
);

/** Runs of free text that read as a person's name off the placeholder. */
export const personNamesIn = (s: string): string[] => s.match(PERSON) ?? [];

/**
 * What breaks the placeholder rule: an address off example.test, a number off 0900 000 0xx, a person's name in free text,
 * a value of a name column without «[Tên]». `allowedEmails` are addresses the run itself brings (the owner's).
 */
export function personalDataProblems(
  texts: readonly string[],
  names: readonly string[],
  allowedEmails: readonly string[] = [],
): string[] {
  const allowed = new Set(allowedEmails.map((e) => e.toLowerCase()));
  return [
    ...texts
      .flatMap(emailsIn)
      .filter((e) => !/@example\.test$/i.test(e) && !allowed.has(e.toLowerCase())),
    ...texts.flatMap(phonesIn).filter((n) => !/^09000000\d\d$/.test(n)),
    ...[...texts, ...names].flatMap(personNamesIn),
    ...names.filter((n) => !/^\[Tên\]/.test(n)),
  ];
}
