// The columns that wait for a person (row nap-tep-cot-la-cho-bam-giu): no custom field of the company is made before
// somebody presses «Giữ», so a column no standard field takes is held, blocked, with the field it would go into beside
// it. What a column looks like only sorts it on the screen, alone or with the rest: a wrong guess never lets one in.
// Pure and safe in the browser.
import { fold } from "@/modules/company-config";

import type { ColumnMatch, LayerView } from "./mark";
import { personalIn } from "./personal-cell";
import { isPersonHeader, REDACT_MARKS, redactCell } from "./redact";
import { cleanHeader, isUnitCode } from "./targets";

/**
 * Why a held column is asked by itself: a phone or an email on its way into a field of the company that says no such
 * thing · its cells hold a person's data · its name speaks of a person · «DT», a phone or an area.
 */
export type HeldSign = "stray" | "cells" | "name" | "phone-or-area";

/** Whether a column waits for «Giữ» or «Bỏ cột». */
export const isHeld = (c: ColumnMatch): boolean => c.proposed !== undefined;

/**
 * Whether a row makes a listing now, or as soon as every waiting column is answered. What the machine will do with a row
 * is said while a column waits too: it stands on the same steps, and does not depend on that answer.
 */
export const willCreate = (row: { fate: string; waits?: true }): boolean =>
  row.fate === "create" || row.waits === true;

/** The held columns of a table: the ones asked one by one, and the ones a single press answers together. */
export function heldGroups(columns: readonly ColumnMatch[]): {
  alone: ColumnMatch[];
  together: ColumnMatch[];
} {
  const held = columns.filter(isHeld);
  return { alone: held.filter((c) => c.sign), together: held.filter((c) => !c.sign) };
}

/** How many questions the held columns ask: one for each asked alone, one for all the others. */
export function heldQuestions(columns: readonly ColumnMatch[]): number {
  const { alone, together } = heldGroups(columns);
  return alone.length + (together.length > 0 ? 1 : 0);
}

const PERSON_WORDS =
  /(?:^|[^a-z0-9])(?:chu|owner|seller|vendor|landlord|vo|chong|ben a|ben b|moi gioi|broker|agent|sales?|kh|co|bac|chi|anh|ong|ba|em|cccd|cmnd|cmt|ho chieu|passport|hotline|telegram|viber|dai dien|so huu)(?:$|[^a-z0-9])/;
const PHONE_OR_AREA = /(?:^|[^a-z0-9])dt(?:$|[^a-z0-9])/;
/** A number under five digits, with its decimals: a column of these alone holds no phone. */
const MEASURE = /^\d{1,4}(?:[.,]\d{1,2})?$/;
const MARKS: readonly string[] = Object.values(REDACT_MARKS);

/** Each text once: a file repeats its texts, and the redaction rule costs most on the long ones. */
const distinct = (cells: readonly string[]): string[] => [
  ...new Set(cells.map((c) => c.trim()).filter(Boolean)),
];

/** Why a held column looks like a person's; undefined when neither its cells nor its name say so. */
export function personSign(header: string, cells: readonly string[]): HeldSign | undefined {
  const said = distinct(cells);
  const isMarked = (read: string) => MARKS.some((m) => read.includes(m));
  if (said.some((v) => isMarked(redactCell(v)))) return "cells";
  // Read as a person reads it: a mark typed apart, or a character nobody sees, must not hide a word.
  const name = cleanHeader(header);
  if (isPersonHeader(name) || PERSON_WORDS.test(fold(name))) return "name";
  const isMeasures = said.length > 0 && said.every((v) => MEASURE.test(v));
  return !isMeasures && PHONE_OR_AREA.test(fold(name)) ? "phone-or-area" : undefined;
}

const SAYS_CONTACT = /lien he|lien lac|contact/;
const SAYS_PHONE = /s ?[dđ]t|so dt|dien thoai|phone|mobile|hotline|zalo/;
/** Words with those letters that say no phone: «USDT» is a currency, «HSĐT», «TSĐT», «CSĐT» are files and bodies. */
const NO_PHONE = /(?<![a-z])(?:usdt|[htc]sdt)(?![a-z])/g;

/**
 * Whether a cell carries a phone or an email into a field the company has whose name says no such thing. A custom field
 * has no kind for either, so its name decides. What a phone looks like is the rule of personal-cell.ts, and here one
 * that only may be a phone asks as well: a question lets nothing in, and an unasked number is read by the whole company.
 */
export function isStray(
  field: Pick<LayerView["fields"][number], "name" | "kind">,
  header: string,
  cells: readonly string[],
): boolean {
  const name = fold(field.name);
  if (SAYS_CONTACT.test(name)) return false;
  const phones = !SAYS_PHONE.test(name.replace(NO_PHONE, " "));
  const emails = !name.includes("mail");
  if (!phones && !emails) return false;
  const reads = field.kind === "text" || field.kind === "single_select" ? "words" : "amounts";
  return distinct(cells).some((v) => {
    const found = personalIn(v, { header, reads });
    return (
      (phones && found.some((k) => k === "phone-in-cell" || k === "phone-maybe")) ||
      (emails && found.includes("email-in-cell"))
    );
  });
}

/** Whether the cells of a column that reads as numbers, days or yes and no hold a name, a phone, an email or an address. */
export const holdsPerson = (cells: readonly string[]): boolean =>
  distinct(cells).some(
    (v) =>
      personalIn(v, { header: "", reads: "amounts" }).length > 0 ||
      redactCell(v).includes(REDACT_MARKS.name),
  );

/** Digits a number cannot give back: a zero before others («012» is a code, «08/05/2026» a day), or more than it holds. */
const LOST_AS_NUMBER = /^0\d[\d\s.,]*$|^\D*(?:\d\D?){16,}/;
/**
 * A fraction a number gives back digit for digit, with «m2» after it or not: «33.333333333333336» is what Excel holds of
 * 100/3, and loses nothing. A whole number is no fraction: one this long is a code, whether a number holds it or not.
 */
const isWholeFraction = (cell: string): boolean => {
  const written = cell
    .trim()
    .replace(/\s*m[2²]$/iu, "")
    .replace(",", ".");
  return /^-?\d+\.\d+$/.test(written) && String(Number(written)) === written;
};
export const losesDigits = (cells: readonly string[]): boolean =>
  distinct(cells).some((v) => LOST_AS_NUMBER.test(v) && !isWholeFraction(v));

/**
 * Whether an import was opened by the rules before this row: a new field on it with no sign of a press, or a column
 * kept as written past the limit of fields, which nobody was asked about. Its batches are refused, and the person opens
 * the file again.
 */
export const isOpenedUnasked = (columns: readonly ColumnMatch[]): boolean =>
  columns.some(
    (c) =>
      (c.target && "newField" in c.target && !c.pressed) || (c.why as string) === "field-overflow",
  );

/**
 * The unit code column that a person's answers made against the company's memory. It waits, whatever its codes say: «01»
 * of floor 14 would go into the unit «01» made from floor 12, and nobody would be asked. `kept` is the same file read
 * with the memory standing over those answers; the unit code column it has too is not judged here.
 */
export function codeAgainstMemory(
  out: readonly ColumnMatch[],
  kept: readonly ColumnMatch[],
): ColumnMatch | undefined {
  const codesOf = (of: readonly ColumnMatch[]) =>
    of.filter((c) => c.target && isUnitCode(c.target));
  const [code] = codesOf(out);
  if (!code || code.composed) return undefined;
  const before = codesOf(kept);
  const isSame = before.length === 1 && before[0]!.index === code.index && !before[0]!.composed;
  return isSame ? undefined : code;
}
