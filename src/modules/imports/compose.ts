// Row NT-B, GH5 (AC-5): a unit code composed from three columns — tower, floor, stack — when the file has no unit code
// column. A joiner is accepted only when exactly one form of the shared catalog reads back the same three parts on every
// tried row; otherwise nothing is composed and the person picks the unit code column. Pure: the screen, the server's
// marks and its unit lookup all read the codes through composedRows.
import { normaliseFloor, readUnitCode, type UnitCodeForm } from "@/modules/catalog";

import { isFormulaError } from "./cell-readers";

/** How many rows with values are tried: the design's «mười dòng đầu». Fewer rows: all of them. */
export const TRIED_ROWS = 10;

export interface ComposeAt {
  tower: number;
  floor: number;
  stack: number;
}

export type Joiner = "-" | ".";
const JOINERS: readonly Joiner[] = ["-", "."];

const part = (row: readonly string[], i: number) => (row[i] ?? "").trim();

/** The first of the three cells that holds a formula's error, as written: such a row has no code (row NT-H). */
const errorIn = (row: readonly string[], at: ComposeAt) =>
  [at.tower, at.floor, at.stack].map((i) => row[i] ?? "").find(isFormulaError);

/** The code of one row: tower, floor (a bare digit padded to two), stack, joined. */
export function codeOf(row: readonly string[], at: ComposeAt, joiner: Joiner): string {
  const floor = part(row, at.floor);
  return [part(row, at.tower), /^\d$/.test(floor) ? `0${floor}` : floor, part(row, at.stack)].join(
    joiner,
  );
}

/** The joiner and form that read every tried row back into its own three parts, or null. */
export function composeUnitCode(
  rows: readonly (readonly string[])[],
  at: ComposeAt,
  /** The catalog's forms; a test passes its own to reach the ties the shared eight never make. */
  codeForms?: readonly UnitCodeForm[],
): { joiner: Joiner; form: string } | null {
  const tried = rows
    .filter((r) => part(r, at.tower) !== "" && part(r, at.floor) !== "" && part(r, at.stack) !== "")
    .filter((r) => errorIn(r, at) === undefined)
    .slice(0, TRIED_ROWS);
  if (tried.length === 0) return null;
  const fits = JOINERS.flatMap((joiner) => {
    const forms = new Set<string>();
    for (const r of tried) {
      const read = readUnitCode(codeOf(r, at, joiner), codeForms);
      if (!("form" in read)) return [];
      const same =
        read.building === part(r, at.tower).toUpperCase() &&
        read.floor === normaliseFloor(part(r, at.floor).toUpperCase()) &&
        read.stack === part(r, at.stack).toUpperCase();
      if (!same) return [];
      forms.add(read.form);
    }
    return forms.size === 1 ? [{ joiner, form: [...forms][0]! }] : [];
  });
  return fits.length === 1 ? fits[0]! : null;
}

/**
 * A stack as sheets write it under a header folded to «can»: one or two digits with an optional letter, or S and two digits. A room number
 * of three digits («101») is a company's own unit code, not a stack.
 */
const STACK = /^(\d{1,2}[A-Z]?|S\d{2})$/i;

/** True when most cells of a column are stacks, not whole unit codes; a formula's error counts as an empty cell. */
export function stackLike(cells: readonly string[]): boolean {
  const filled = cells
    .map((c) => c.trim())
    .filter((c) => c !== "" && !isFormulaError(c))
    .slice(0, 200);
  return filled.length > 0 && filled.filter((c) => STACK.test(c)).length / filled.length >= 0.8;
}

/**
 * The rows with each composed unit code written into its stack column, for every reader of unit codes. A row with a
 * formula's error in one of the three gets that error there, so it is refused the way an error in a unit code column is.
 */
export function composedRows(
  columns: readonly { index: number; composed?: ComposeAt & { joiner: Joiner } }[],
  rows: readonly (readonly string[])[],
): readonly (readonly string[])[] {
  const c = columns.find((x) => x.composed);
  if (!c) return rows;
  const at = c.composed!;
  return rows.map((r) => {
    const out = [...r];
    out[c.index] =
      errorIn(r, at) ??
      (part(r, at.tower) && part(r, at.floor) && part(r, at.stack) ? codeOf(r, at, at.joiner) : "");
    return out;
  });
}
