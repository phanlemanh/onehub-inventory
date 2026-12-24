// Reading the chosen file in the browser (row 11, nhap-excel; ADR-0011 of Quỹ hàng: the file never reaches the server).
// Out comes a table of strings — header row and data rows — that the preview sends as JSON. Excel numbers come out as
// plain digits (4650000000, 75.2), Excel dates as YYYY-MM-DD, so the value rules read one shape whatever wrote the file.
import { strFromU8, unzipSync } from "fflate";
import readXlsxFile, { InvalidInputError } from "read-excel-file/universal";

import { readCsv } from "./csv";
import type { FileOrigin } from "./file-context";
import { richErrors } from "./rich-errors";
import {
  defaultShape,
  longSheets,
  sheetsInfo,
  tableOfShape,
  valuedRows,
  type BookSheet,
  type Borrowed,
  type LongSheet,
  type Merge,
  type Shape,
} from "./shape";
import { attr, countSheets, sheetsOf, unescapeXml, withoutSheets } from "./sheet-rows";

export const FILE_LIMIT_BYTES = 10 * 1024 * 1024;
export const ROW_LIMIT = 5000;
/**
 * Past this many rows that carry a value, a .xlsx is refused before the full reader opens it (row 11b). The early count
 * sees no cell text — a cell of spaces counts as a value — so it decides only far past the limit; under it the full
 * reader counts exactly.
 */
export const EARLY_ROW_LIMIT = 10 * ROW_LIMIT;

export type ReadProblem =
  | "wrong-type"
  | "too-big"
  | "too-many-rows"
  | "empty"
  | "header-only"
  | "broken"
  | "locked"
  | "not-utf8";

export type ReadTable =
  | {
      ok: true;
      sheet: string | null;
      otherSheets: string[];
      headers: string[];
      rows: string[][];
      /** Row NT-A: every sheet as read and the shape the table was built from, for the screen to offer the others. */
      book?: BookSheet[];
      shape?: Shape;
      /** Row NT-B, GH3: the columns whose broken header took a name from a sheet of the same shape. */
      borrowed?: Borrowed[];
      /** Row NT-D: where each sheet stands in the table, and the words above its header. */
      origin?: Omit<FileOrigin, "fileName">;
    }
  | Refused;

/** Why a file is refused; «too-many-rows» of a .xlsx names each sheet over the limit (row NT-I). */
export type Refused = { ok: false; problem: ReadProblem; long?: LongSheet[] };

/** «Too many rows», with the sheets it is about when they have names (a .csv has none). */
const tooMany = (long: LongSheet[]): Refused =>
  long.length > 0
    ? { ok: false, problem: "too-many-rows", long }
    : { ok: false, problem: "too-many-rows" };

/** An Excel file saved with a password, and the old .xls, are compound files, not zip: they start with these bytes. */
const COMPOUND_FILE = [0xd0, 0xcf, 0x11, 0xe0];

const pad = (n: number) => String(n).padStart(2, "0");

/** One cell as the value rules read it. */
export function cellText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date)
    return `${value.getUTCFullYear()}-${pad(value.getUTCMonth() + 1)}-${pad(value.getUTCDate())}`;
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "";
  if (typeof value === "boolean") return value ? "true" : "false";
  return String(value);
}

const blank = (row: readonly string[]) => row.every((c) => c.trim() === "");

/**
 * Header and rows from raw rows: the header is the first non-empty row; empty rows are left out; a column with no header
 * and no value anywhere is dropped; two columns with the same header stay two columns.
 */
export function tableOf(raw: readonly (readonly string[])[]): {
  headers: string[];
  rows: string[][];
} {
  const rows = raw.map((r) => r.map((c) => c ?? "")).filter((r) => !blank(r));
  const header = rows.shift() ?? [];
  // A loop, not Math.max(...rows): spreading many thousands of rows into one call overflows the stack (row 11b).
  let width = header.length;
  for (const r of rows) if (r.length > width) width = r.length;
  const keep: number[] = [];
  for (let i = 0; i < width; i += 1) {
    const named = (header[i] ?? "").trim() !== "";
    if (named || rows.some((r) => (r[i] ?? "").trim() !== "")) keep.push(i);
  }
  return {
    headers: keep.map((i) => (header[i] ?? "").trim()),
    rows: rows.map((r) => keep.map((i) => r[i] ?? "")),
  };
}

/**
 * The rows that carry a value in the data sheet of a .xlsx — the first sheet, in workbook order, with such a row —
 * counted while its part is decompressed, stopping once past `stopAbove` (row 11b). Null when the count cannot tell;
 * the full reader then decides as it always did.
 */
export function countValueRows(
  bytes: Uint8Array,
  stopAbove: number,
): { sheet: string; rows: number; over: boolean } | null {
  // Each sheet before the first with a value must be told: an untold one could be the data sheet.
  for (const s of countSheets(bytes, stopAbove) ?? []) {
    if (s.rows === null) return null;
    if (s.over || s.rows > 0) return { sheet: s.name, rows: s.rows, over: s.over };
  }
  return null;
}

function finish(
  table: { headers: string[]; rows: string[][] },
  sheet: string | null,
  otherSheets: string[],
): ReadTable {
  if (table.headers.length === 0) return { ok: false, problem: "empty" };
  if (table.rows.length === 0) return { ok: false, problem: "header-only" };
  if (table.rows.length > ROW_LIMIT) return { ok: false, problem: "too-many-rows" };
  return { ok: true, sheet, otherSheets, ...table };
}

/** «A1» → [row 0, column 0]; null when the reference is not a cell's. */
function cellAt(ref: string): [number, number] | null {
  const m = /^\$?([A-Z]{1,3})\$?(\d+)$/.exec(ref.trim().toUpperCase());
  if (!m) return null;
  let col = 0;
  for (const ch of m[1]!) col = col * 26 + (ch.charCodeAt(0) - 64);
  return [Number(m[2]) - 1, col - 1];
}

/** A cell whose formula failed: the reader of values gives nothing for it, its part says the error (row NT-A, AC-7). */
const ERROR_CELL = /<(?:[\w.-]+:)?c\b([^>]*?\bt="e"[^>]*?)(?:\/>|>([\s\S]*?)<\/(?:[\w.-]+:)?c>)/g;
const VALUE = /<(?:[\w.-]+:)?v\b[^>]*>([\s\S]*?)<\/(?:[\w.-]+:)?v>/;
const MERGE = /<(?:[\w.-]+:)?mergeCell\b[^>]*>/g;

/** An error cell: its row, its column, its text, and its mark to the real error Excel 365 keeps apart (row NT-H). */
type ErrorCell = { row: number; col: number; text: string; vm: number | null };

/** What the reader of values does not give for one sheet part: its error cells, by place, and its merged ranges. */
function partExtras(xml: string): { errors: ErrorCell[]; merges: Merge[] } {
  const errors: ErrorCell[] = [];
  for (const m of xml.matchAll(ERROR_CELL)) {
    const ref = attr(` ${m[1]}`, "r");
    const at = ref ? cellAt(ref) : null;
    const v = m[2] ? VALUE.exec(m[2])?.[1] : undefined;
    const vm = attr(` ${m[1]}`, "vm");
    if (at && v !== undefined)
      errors.push({
        row: at[0],
        col: at[1],
        text: unescapeXml(v).trim(),
        vm: vm === null ? null : Number(vm),
      });
  }
  const merges: Merge[] = [];
  for (const [tag] of xml.matchAll(MERGE)) {
    const [a, b] = (attr(tag, "ref") ?? "").split(":");
    const from = a ? cellAt(a) : null;
    const to = b ? cellAt(b) : from;
    if (from && to)
      merges.push({
        r0: Math.min(from[0], to[0]),
        c0: Math.min(from[1], to[1]),
        r1: Math.max(from[0], to[0]),
        c1: Math.max(from[1], to[1]),
      });
  }
  return { errors, merges };
}

/** The rows with a value a .csv is split into at most: the header and one row past the limit (row 11b). */
const CSV_CAP = ROW_LIMIT + 2;

export type ReadBook = { ok: true; book: BookSheet[] } | Refused;

/**
 * Read a chosen file into its sheets, every row at its place with blank rows kept, error cells as the error they
 * show, and the merged ranges (row NT-A). A .csv is one sheet with no name. No sheet is chosen here: shape.ts does that.
 */
export async function readBook(file: Blob, name: string): Promise<ReadBook> {
  const lower = name.toLowerCase();
  const kind = lower.endsWith(".xlsx") ? "xlsx" : lower.endsWith(".csv") ? "csv" : null;
  if (!kind) return { ok: false, problem: "wrong-type" };
  if (file.size > FILE_LIMIT_BYTES) return { ok: false, problem: "too-big" };
  if (file.size === 0) return { ok: false, problem: "empty" };
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (kind === "csv") {
    // Strict: a .csv saved in another encoding (Excel on Windows often saves one) is refused with its reason, never
    // read with replacement characters (VP11 S4-r2 item 12). UTF-8 with or without its BOM reads.
    let text: string;
    try {
      text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
      return { ok: false, problem: "not-utf8" };
    }
    // Split no further than the header and one row past the limit (row 11b). A file that reaches that cap goes on past
    // it: refused as too long rather than read cut short, wherever its header row turns out to be (row NT-A).
    const rows = readCsv(text, CSV_CAP).map((r) => r.map((c) => c ?? ""));
    if (valuedRows(rows).length >= CSV_CAP) return { ok: false, problem: "too-many-rows" };
    return { ok: true, book: [{ name: null, rows, merges: [] }] };
  }
  if (COMPOUND_FILE.every((b, i) => bytes[i] === b)) return { ok: false, problem: "locked" };
  // Counted before it is read through (row 11b), each sheet on its own (row NT-I): one far past the limit is swapped
  // for an empty one, so the full reader never opens it; when no other sheet has a value the file is refused here.
  const counted = countSheets(bytes, EARLY_ROW_LIMIT) ?? [];
  const long = counted.filter((s) => s.over);
  if (long.length > 0 && counted.every((s) => s.over || s.rows === 0))
    return tooMany(long.map((s) => ({ name: s.name, rows: EARLY_ROW_LIMIT, exact: false })));
  let sheets: { sheet: string; data: unknown[][] }[];
  let parts: { name: string; path: string }[] | null = null;
  let xml: Record<string, Uint8Array> = {};
  try {
    const read = long.length > 0 ? withoutSheets(bytes, new Set(long.map((s) => s.path))) : bytes;
    sheets = (await readXlsxFile(read.buffer as ArrayBuffer)) as {
      sheet: string;
      data: unknown[][];
    }[];
    parts = sheetsOf(read);
    if (parts) {
      const wanted = new Set(parts.map((p) => p.path));
      xml = unzipSync(read, { filter: (f) => wanted.has(f.name) });
    }
  } catch (e) {
    if (e instanceof InvalidInputError || e instanceof Error)
      return { ok: false, problem: "broken" };
    throw e;
  }
  // Opened once, and only for a workbook with a marked cell.
  let rich: ReturnType<typeof richErrors> | null = null;
  const realError = (vm: number) => (rich ??= richErrors(bytes))(vm);
  const book = sheets.map((s, i): BookSheet => {
    const rows = s.data.map((r) => r.map(cellText));
    const part = parts?.find((p) => p.name === s.sheet) ?? parts?.[i];
    if (part && long.some((l) => l.path === part.path))
      return { name: s.sheet, rows: [], merges: [], tooLong: EARLY_ROW_LIMIT };
    const bytesOf = part ? xml[part.path] : undefined;
    if (!bytesOf) return { name: s.sheet, rows, merges: [] };
    const { errors, merges } = partExtras(strFromU8(bytesOf));
    for (const { row: r, col: c, text, vm } of errors) {
      while (rows.length <= r) rows.push([]);
      const row = rows[r]!;
      while (row.length <= c) row.push("");
      if (row[c]!.trim() === "") row[c] = (vm === null ? null : realError(vm)) ?? text;
    }
    return { name: s.sheet, rows, merges };
  });
  return { ok: true, book };
}

/** The longest sheet name the import's record keeps (imports-http.ts sheetName). */
const SHEET_LABEL_LIMIT = 200;

/** The table of one shape of a book, checked as every read table is: not empty, not header only, within the limit. */
export function readShape(book: readonly BookSheet[], shape: Shape | null): ReadTable {
  if (!shape) {
    // No sheet within the limit has a header: over the limit if one with a header is, else empty.
    const info = sheetsInfo(book, ROW_LIMIT);
    return info.some((s) => s.overLimit)
      ? tooMany(longSheets(info))
      : { ok: false, problem: "empty" };
  }
  const t = tableOfShape(book, shape);
  const label =
    t.sheetLabel && t.sheetLabel.length > SHEET_LABEL_LIMIT
      ? `${t.sheetLabel.slice(0, SHEET_LABEL_LIMIT - 1)}…`
      : t.sheetLabel;
  const used = new Set([shape.sheet, ...shape.merged]);
  const read = finish(
    { headers: t.headers, rows: t.rows },
    label,
    book.filter((s, i) => !used.has(i) && s.name !== null).map((s) => s.name!),
  );
  if (!read.ok)
    return read.problem === "too-many-rows"
      ? tooMany(longSheets([sheetsInfo(book, ROW_LIMIT, shape)[shape.sheet]!]))
      : read;
  return {
    ...read,
    origin: t.origin,
    ...(t.borrowed.length > 0 ? { borrowed: t.borrowed } : {}),
  };
}

/**
 * Read a chosen file into a table of strings, or say why it cannot be read: the sheet with the most data rows within the
 * limit, from the header row the machine finds (row NT-A, shape.ts).
 */
export async function readTable(file: Blob, name: string): Promise<ReadTable> {
  const b = await readBook(file, name);
  if (!b.ok) return b;
  const shape = defaultShape(b.book, ROW_LIMIT);
  const t = readShape(b.book, shape);
  if (!t.ok && t.problem === "header-only") {
    const long = longSheets(sheetsInfo(b.book, ROW_LIMIT));
    if (long.length > 0) return tooMany(long);
  }
  return t.ok && shape ? { ...t, book: b.book, shape } : t;
}
