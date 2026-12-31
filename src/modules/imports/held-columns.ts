// The columns that wait for a person (row nap-tep-cot-la-cho-bam-giu): no custom field of the company is made before
// somebody presses «Giữ», so a column no standard field takes is held, blocked, with the field it would go into beside
// it. What a column looks like only sorts it on the screen, alone or with the rest: a wrong guess never lets one in.
// Pure and safe in the browser.
import { readUnitCode } from "@/modules/catalog";
import { fold } from "@/modules/company-config";

import type { ColumnMatch } from "./mark";
import { isPersonHeader, REDACT_MARKS, redactCell } from "./redact";
import { cleanHeader, HEADER_DICTIONARY, isUnitCode, type StandardTarget } from "./targets";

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

/**
 * Whether a cell carries a phone or an email into a field the company has whose name says no such thing. A custom field
 * has no kind for either, so its name decides.
 */
export function isStray(fieldName: string, cells: readonly string[]): boolean {
  const name = fold(fieldName);
  if (SAYS_CONTACT.test(name)) return false;
  const phones = !SAYS_PHONE.test(name);
  const emails = !name.includes("mail");
  if (!phones && !emails) return false;
  return distinct(cells).some((v) => {
    const read = redactCell(v);
    return (
      (phones && read.includes(REDACT_MARKS.phone)) || (emails && read.includes(REDACT_MARKS.email))
    );
  });
}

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

const squash = (cell: string | undefined): string => fold(cell ?? "").replace(/[^a-z0-9]/g, "");
/** A floor as it stands inside a code: a bare digit is written there with a zero before it, or without. */
const floorForms = (floor: string): string[] =>
  /^\d$/.test(floor) ? [`0${floor}`, floor] : [floor];
/** The share of a column's cells that must be whole codes, as stackLike asks of stacks: a stray cell does not decide. */
const WHOLE_SHARE = 0.8;

/**
 * The unit code column that a person's answers made against the company's memory, in a file with a tower or a floor
 * column whose words its codes leave out: «01» of floor 14 would go into the unit «01» made from floor 12, and nobody
 * would be asked. `kept` is the same file read with the memory standing over those answers; the unit code column it has
 * too is not judged here.
 */
export function bareCodeOf(
  out: readonly ColumnMatch[],
  kept: readonly ColumnMatch[],
  rows: readonly (readonly string[])[],
): ColumnMatch | undefined {
  const codesOf = (of: readonly ColumnMatch[]) =>
    of.filter((c) => c.target && isUnitCode(c.target));
  const [code] = codesOf(out);
  if (!code || code.composed) return undefined;
  const before = codesOf(kept);
  if (before.length === 1 && before[0]!.index === code.index && !before[0]!.composed)
    return undefined;
  const placeOf = (t: StandardTarget) =>
    (
      [...kept, ...out].find(
        (c) => c.target && "standard" in c.target && c.target.standard === t,
      ) ?? out.find((c) => HEADER_DICTIONARY[fold(c.header)]?.target === t)
    )?.index;
  const tower = placeOf("Unit.buildingName");
  const floor = placeOf("Unit.floor");
  if (tower === undefined && floor === undefined) return undefined;
  // The tower column itself names its tower, and is no unit code for that.
  if (tower === code.index || floor === code.index) return code;
  const isWhole = (row: readonly string[]) => {
    const cell = row[code.index] ?? "";
    if ("form" in readUnitCode(cell)) return true;
    const at = (index: number | undefined) => (index === undefined ? "" : squash(row[index]));
    return floorForms(at(floor)).some((f) => squash(cell).includes(`${at(tower)}${f}`));
  };
  const filled = rows.filter((r) => (r[code.index] ?? "").trim() !== "").slice(0, 200);
  return filled.filter(isWhole).length < filled.length * WHOLE_SHARE ? code : undefined;
}
