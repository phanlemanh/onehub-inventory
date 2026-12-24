// The shape of a workbook (row NT-A, nap-tep-doc-dung-hinh-dang): which sheet holds the units, which row is the header,
// and how merged header cells name the columns under them. Pure, so the screen and the tests read one rule (HD1–HD3 of
// docs/plan/pham-vi-nap-tep-1.md).
import { fold } from "@/modules/company-config";

import { isFormulaError } from "./cell-readers";
import type { FileOrigin } from "./file-context";
import { isBrokenHeader } from "./guess";

/** A merged range of a sheet, 0-based and inclusive. */
export interface Merge {
  r0: number;
  c0: number;
  r1: number;
  c1: number;
}

/** One sheet as read: every row at its place in the sheet (row i is sheet row i + 1), blank rows kept, and its merges. */
export interface BookSheet {
  /** Null for a .csv, which has no sheet. */
  name: string | null;
  rows: string[][];
  merges: Merge[];
  /** Row NT-I: more rows with a value than this, so the sheet was never read: `rows` and `merges` are empty. */
  tooLong?: number;
}

/** What the header rules read of a sheet. */
type SheetView = { rows: readonly (readonly string[])[]; merges: readonly Merge[] };

/** Which sheet, which header row (an index into its rows), and the sheets merged after it (same header). */
export interface Shape {
  sheet: number;
  headerRow: number;
  merged: number[];
}

export interface SheetInfo {
  name: string | null;
  /** The header row the machine found, -1 when the sheet has no row with a value. */
  headerRow: number;
  /** Data rows under the header the machine found. */
  rowCount: number;
  /** False when the count stopped early: the sheet has more rows than `rowCount` (row NT-I). */
  exact: boolean;
  overLimit: boolean;
}

/** A sheet over the row limit as the screen names it: its rows under the header, or the early stop when not exact. */
export type LongSheet = { name: string; rows: number; exact: boolean };

/** The named sheets over the limit, in workbook order. */
export const longSheets = (info: readonly SheetInfo[]): LongSheet[] =>
  info.flatMap((s) =>
    s.overLimit && s.name !== null ? [{ name: s.name, rows: s.rowCount, exact: s.exact }] : [],
  );

/** How many rows with a value the header is looked for in (HD2: «trong mười dòng đầu»). */
export const HEADER_SEARCH_ROWS = 10;

const blank = (row: readonly string[]) => row.every((c) => (c ?? "").trim() === "");

/** A number, a date, a percent or a phone as sheets write them: digits with separators only. */
const numberLike = (t: string) => /\d/.test(t) && /^[\s\d.,%+\-/:()]+$/.test(t);

/** The rows of a sheet that carry a value, by their place in the sheet. */
export function valuedRows(rows: readonly (readonly string[])[]): number[] {
  const out: number[] = [];
  rows.forEach((r, i) => {
    if (!blank(r)) out.push(i);
  });
  return out;
}

/** The cells of a row that read as a column name: text, not a number, a date or a percent, not repeated in the row. */
export function nameCells(row: readonly string[]): number {
  const seen = new Set<string>();
  for (const c of row) {
    const t = (c ?? "").trim();
    if (t === "" || numberLike(t) || t.length > 80) continue;
    seen.add(fold(t));
  }
  return seen.size;
}

/**
 * The header row: among the first ten rows with a value, the one that would give the most column names; on a tie the
 * upper one. The names are read as headersAt reads them: a cell a merged range covers takes the range's words, and a
 * column under a group row with no name of its own takes the group's.
 */
export function headerRowOf(
  rows: readonly (readonly string[])[],
  merges: readonly Merge[] = [],
): number {
  let best = -1;
  let bestScore = -1;
  for (const i of valuedRows(rows).slice(0, HEADER_SEARCH_ROWS)) {
    // Scored by each column's own name, a merged range's words included, or the group's where it has none: never the
    // group joined to a value, so a data row under a group row scores by its own cells.
    const score = nameCells(partsAt({ rows, merges }, i).map((p) => p.own || p.group));
    if (score > bestScore) {
      best = i;
      bestScore = score;
    }
  }
  return best;
}

const width = (rows: readonly (readonly string[])[], merges: readonly Merge[]) => {
  let w = 0;
  for (const r of rows) if (r.length > w) w = r.length;
  for (const m of merges) if (m.c1 + 1 > w) w = m.c1 + 1;
  return w;
};

const cell = (sheet: SheetView, r: number, c: number) => (sheet.rows[r]?.[c] ?? "").trim();

/** Each column of a row: its own words (a merged range covering the row gives its words) and its group row's words. */
function partsAt(sheet: SheetView, h: number): { own: string; group: string }[] {
  const w = width(sheet.rows, sheet.merges);
  const out: { own: string; group: string }[] = [];
  for (let j = 0; j < w; j += 1) {
    let own = cell(sheet, h, j);
    let group = "";
    for (const m of sheet.merges) {
      if (j < m.c0 || j > m.c1) continue;
      if (m.r0 <= h && h <= m.r1) {
        if (own === "") own = cell(sheet, m.r0, m.c0);
      } else if (m.r1 === h - 1 && m.c1 > m.c0) group = cell(sheet, m.r0, m.c0);
    }
    out.push({ own, group });
  }
  return out;
}

/**
 * The column names of a header row. A merged cell that covers the header row names every column of its range; a merged
 * cell on the row just above that spans several columns and stops there (a group row) goes before the name of each
 * column under it, «Nhóm · Cột», and names a column that has none.
 */
export function headersAt(sheet: SheetView, h: number): string[] {
  return partsAt(sheet, h).map(({ own, group }) =>
    group && own && fold(group) !== fold(own) ? `${group} · ${own}` : own || group,
  );
}

/** The data rows under a header row: every row below it with a value. */
const dataRows = (sheet: BookSheet, h: number) => sheet.rows.slice(h + 1).filter((r) => !blank(r));

/**
 * Header and rows of one or more sheets; a column with no name and no value anywhere is dropped (as tableOf). `keep` is
 * the place in the sheet of each column kept.
 */
function buildKeeping(headers: readonly string[], rows: readonly (readonly string[])[]) {
  let w = headers.length;
  for (const r of rows) if (r.length > w) w = r.length;
  const keep: number[] = [];
  for (let i = 0; i < w; i += 1) {
    const named = (headers[i] ?? "").trim() !== "";
    if (named || rows.some((r) => (r[i] ?? "").trim() !== "")) keep.push(i);
  }
  return {
    keep,
    table: {
      headers: keep.map((i) => (headers[i] ?? "").trim()),
      rows: rows.map((r) => keep.map((i) => r[i] ?? "")),
    },
  };
}

/** A header column a name came from: its place in the table and the sheet whose header named it. */
export interface Borrowed {
  index: number;
  sheet: string;
}

/** The names of a header row without the blank columns after the last name. */
const trimmed = (headers: readonly string[]) => {
  const out = [...headers];
  while (out.length > 0 && (out[out.length - 1] ?? "").trim() === "") out.pop();
  return out;
};

/**
 * Row NT-B, GH3 (AC-3): the chosen sheet's header with each broken name (empty, a bare number, a name a program gave)
 * taken from the same place on another sheet of the same shape — the same number of columns, and at least half of the
 * chosen sheet's other names equal there. The sheet with the most equal names wins (the earlier one on a tie). A name
 * that is broken there too, or that the chosen sheet already has, is not taken: no two columns on one name.
 */
export function borrowHeaders(
  book: readonly BookSheet[],
  shape: Pick<Shape, "sheet" | "headerRow">,
): { headers: string[]; borrowed: Borrowed[] } {
  const own = headersAt(book[shape.sheet]!, shape.headerRow);
  const mine = trimmed(own);
  const named = mine.map((h, i) => (isBrokenHeader(h) ? -1 : i)).filter((i) => i >= 0);
  let best: { name: string; names: string[]; hits: number } | undefined;
  book.forEach((s, i) => {
    if (i === shape.sheet || s.name === null) return;
    const h = headerRowOf(s.rows, s.merges);
    if (h < 0) return;
    const theirs = trimmed(headersAt(s, h));
    if (theirs.length !== mine.length) return;
    const hits = named.filter((k) => fold(theirs[k]!) === fold(mine[k]!)).length;
    if (named.length === 0 || hits * 2 < named.length) return;
    if (!best || hits > best.hits) best = { name: s.name, names: theirs, hits };
  });
  const headers = [...own];
  const borrowed: Borrowed[] = [];
  if (!best) return { headers, borrowed };
  const taken = new Set(named.map((k) => fold(mine[k]!)));
  mine.forEach((h, k) => {
    if (!isBrokenHeader(h)) return;
    const name = best!.names[k]!.trim();
    if (isBrokenHeader(name) || taken.has(fold(name))) return;
    taken.add(fold(name));
    headers[k] = name;
    borrowed.push({ index: k, sheet: best!.name });
  });
  return { headers, borrowed };
}

/**
 * What the screen lists for each sheet: its name, the header row found, its data rows and whether it is over the limit.
 * With `chosen`, the chosen sheet counts from the header row the person chose, as tableOfShape reads it.
 */
export function sheetsInfo(
  book: readonly BookSheet[],
  rowLimit: number,
  chosen?: Pick<Shape, "sheet" | "headerRow">,
): SheetInfo[] {
  return book.map((s, i) => {
    if (s.tooLong !== undefined)
      return { name: s.name, headerRow: -1, rowCount: s.tooLong, exact: false, overLimit: true };
    const headerRow = i === chosen?.sheet ? chosen.headerRow : headerRowOf(s.rows, s.merges);
    const rowCount = headerRow < 0 ? 0 : dataRows(s, headerRow).length;
    return { name: s.name, headerRow, rowCount, exact: true, overLimit: rowCount > rowLimit };
  });
}

/** The sheet with the most data rows within the limit (on a tie the earlier one), with the header row found; null if none. */
export function defaultShape(book: readonly BookSheet[], rowLimit: number): Shape | null {
  const info = sheetsInfo(book, rowLimit);
  let best = -1;
  info.forEach((s, i) => {
    if (s.headerRow < 0 || s.overLimit) return;
    if (best < 0 || s.rowCount > info[best]!.rowCount) best = i;
  });
  return best < 0 ? null : { sheet: best, headerRow: info[best]!.headerRow, merged: [] };
}

/**
 * The header as a key, column by column: a blank name keeps its place, so two sheets match only when every name stands
 * in the same column (tableOfShape joins rows by position). Blank columns after the last name are left out.
 */
const headerKey = (headers: readonly string[]) => {
  const names = headers.map((h) => fold(h));
  while (names.length > 0 && names[names.length - 1] === "") names.pop();
  return names.join("|");
};

/**
 * The other sheets whose header, as found, is the same list as the chosen sheet's, name by name in the same columns
 * (case and spaces aside). A sheet with a blank column at another place is not offered: its values would land in the
 * wrong columns (owner's choice at the Evidence Gate of row NT-A, 11/12).
 */
export function sameHeaderOf(book: readonly BookSheet[], shape: Shape, rowLimit: number): number[] {
  const info = sheetsInfo(book, rowLimit);
  const key = headerKey(headersAt(book[shape.sheet]!, shape.headerRow));
  if (key === "") return [];
  const out: number[] = [];
  info.forEach((s, i) => {
    if (i === shape.sheet || s.headerRow < 0 || s.rowCount === 0 || s.overLimit) return;
    if (headerKey(headersAt(book[i]!, s.headerRow)) === key) out.push(i);
  });
  return out;
}

/** At most this many rows above a header, and this much of each, say what the sheet is about (row NT-D). */
const TITLE_ROWS = 10;
const TITLE_LIMIT = 200;
/** The words above a header row, the nearest rows when there are many. */
const titlesAbove = (sheet: BookSheet, h: number): string[] =>
  sheet.rows
    .slice(0, h)
    .flatMap(
      (r) =>
        r
          .filter((c) => (c ?? "").trim() !== "" && !isFormulaError(c))
          .join(" ")
          .trim() || [],
    )
    .slice(-TITLE_ROWS)
    .map((t) => t.slice(0, TITLE_LIMIT));

/** The table of a shape: the chosen sheet's header, then the data rows of it and of the merged sheets, in workbook order. */
export function tableOfShape(
  book: readonly BookSheet[],
  shape: Shape,
): {
  headers: string[];
  rows: string[][];
  sheetLabel: string | null;
  borrowed: Borrowed[];
  origin: Omit<FileOrigin, "fileName">;
} {
  const order = [shape.sheet, ...shape.merged].sort((a, b) => a - b);
  const rows: string[][] = [];
  const sheets: FileOrigin["sheets"] = [];
  for (const i of order) {
    const s = book[i]!;
    const h = i === shape.sheet ? shape.headerRow : headerRowOf(s.rows, s.merges);
    const from = rows.length;
    for (const r of dataRows(s, h)) rows.push(r.map((c) => c ?? ""));
    sheets.push({ name: s.name, from, to: rows.length, titleRows: titlesAbove(s, h) });
  }
  const names = order.map((i) => book[i]!.name).filter((n): n is string => n !== null);
  const b = borrowHeaders(book, shape);
  const { keep, table } = buildKeeping(b.headers, rows);
  return {
    ...table,
    sheetLabel: names.length > 0 ? names.join(" + ") : null,
    borrowed: b.borrowed
      .map((x) => ({ index: keep.indexOf(x.index), sheet: x.sheet }))
      .filter((x) => x.index >= 0),
    origin: { sheets },
  };
}
