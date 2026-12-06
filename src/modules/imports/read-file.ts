// Reading the chosen file in the browser (row 11, nhap-excel; ADR-0011 of Quỹ hàng: the file never reaches the server).
// Out comes a table of strings — header row and data rows — that the preview sends as JSON. Excel numbers come out as
// plain digits (4650000000, 75.2), Excel dates as YYYY-MM-DD, so the value rules read one shape whatever wrote the file.
import {
  type AsyncFlateStreamHandler,
  Inflate,
  strFromU8,
  Unzip,
  type UnzipDecoder,
  unzipSync,
} from "fflate";
import readXlsxFile, { InvalidInputError } from "read-excel-file/universal";

import { readCsv } from "./csv";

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
  | { ok: true; sheet: string | null; otherSheets: string[]; headers: string[]; rows: string[][] }
  | { ok: false; problem: ReadProblem };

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

const XML_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
};
const unescapeXml = (v: string) =>
  v.replace(/&(amp|lt|gt|quot|apos);/g, (whole, e: string) => XML_ENTITIES[e] ?? whole);

/** One attribute of a tag, with or without a namespace prefix (`r:id`, `id`). */
function attr(tag: string, key: string): string | null {
  const m = new RegExp(`\\s(?:[\\w.-]+:)?${key}="([^"]*)"`).exec(tag);
  return m?.[1] ?? null;
}

/** The sheets of a workbook in workbook order, each with the path of its part; null when the package says otherwise. */
function sheetsOf(bytes: Uint8Array): { name: string; path: string }[] | null {
  const parts = unzipSync(bytes, {
    filter: (f) => f.name === "xl/workbook.xml" || f.name === "xl/_rels/workbook.xml.rels",
  });
  const book = parts["xl/workbook.xml"];
  const rels = parts["xl/_rels/workbook.xml.rels"];
  if (!book || !rels) return null;
  const targets = new Map<string, string>();
  for (const [tag] of strFromU8(rels).matchAll(/<(?:[\w.-]+:)?Relationship\b[^>]*>/g)) {
    const id = attr(tag, "Id");
    const target = attr(tag, "Target");
    if (id && target) targets.set(id, target.startsWith("/") ? target.slice(1) : `xl/${target}`);
  }
  const sheets: { name: string; path: string }[] = [];
  for (const [tag] of strFromU8(book).matchAll(/<(?:[\w.-]+:)?sheet\b[^>]*>/g)) {
    const name = attr(tag, "name");
    const id = attr(tag, "id");
    const path = id ? targets.get(id) : undefined;
    if (name === null || !path) return null;
    sheets.push({ name: unescapeXml(name), path });
  }
  return sheets.length > 0 ? sheets : null;
}

/** The tags the count reads: a row, and the value or text of a cell, with or without a namespace prefix. */
const COUNTED_TAG = /<(\/?)(?:[\w.-]+:)?(row|v|t)\b[^>]*?(\/?)>/g;

/** The rows of one sheet that carry a value, read as its part is decompressed piece by piece. */
class SheetCount {
  rows = 0;
  done = false;
  over = false;
  private readonly text = new TextDecoder();
  private carry = "";
  private valued = false;
  private inValue = false;

  constructor(private readonly stopAbove: number) {}

  read(data: Uint8Array, final: boolean) {
    if (this.over) return;
    const all = this.carry + this.text.decode(data, { stream: !final });
    // Only whole tags are read; what follows the last «>» waits for the next piece.
    const cut = final ? all.length : all.lastIndexOf(">") + 1;
    const part = all.slice(0, cut);
    this.carry = all.slice(cut);
    let from = 0;
    for (const m of part.matchAll(COUNTED_TAG)) {
      const [, closing, name, selfClosing] = m;
      const at = m.index;
      if (name === "row") {
        if (closing) {
          if (this.valued) this.rows += 1;
          if (this.rows > this.stopAbove) {
            this.over = true;
            return;
          }
        } else if (!selfClosing) this.valued = false;
      } else if (closing) {
        if (this.inValue && at > from) this.valued = true;
        this.inValue = false;
      } else if (!selfClosing) {
        this.inValue = true;
        from = at + m[0].length;
      }
    }
    if (final) this.done = true;
  }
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
  try {
    const sheets = sheetsOf(bytes);
    if (!sheets) return null;
    const wanted = new Set(sheets.map((s) => s.path));
    const counts = new Map<string, SheetCount>();
    // fflate's own deflate decoder for zip entries, with one change: a sheet already past the limit is not
    // decompressed further.
    class Counted implements UnzipDecoder {
      static compression = 8;
      ondata: AsyncFlateStreamHandler = () => {};
      private readonly inflate = new Inflate((data, final) => this.ondata(null, data, final));
      constructor(private readonly name: string) {}
      push(data: Uint8Array, final: boolean) {
        if (counts.get(this.name)?.over) return;
        this.inflate.push(data, final);
      }
    }
    const unzip = new Unzip((file) => {
      if (!wanted.has(file.name)) return;
      const count = new SheetCount(stopAbove);
      counts.set(file.name, count);
      file.ondata = (err, data, final) => {
        if (err) throw err;
        count.read(data, final);
      };
      file.start();
    });
    unzip.register(Counted);
    // Undefined while it cannot be told yet; null when every sheet is read and none carries a value.
    const verdict = () => {
      for (const s of sheets) {
        const count = counts.get(s.path);
        if (!count) return undefined;
        if (count.over) return { sheet: s.name, rows: count.rows, over: true };
        if (!count.done) return undefined;
        if (count.rows > 0) return { sheet: s.name, rows: count.rows, over: false };
      }
      return null;
    };
    const PIECE = 64 * 1024;
    for (let at = 0; at < bytes.length; at += PIECE) {
      unzip.push(bytes.subarray(at, at + PIECE), at + PIECE >= bytes.length);
      const v = verdict();
      if (v !== undefined) return v;
    }
    return verdict() ?? null;
  } catch {
    return null;
  }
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

/** Read a chosen file into a table of strings, or say why it cannot be read. */
export async function readTable(file: Blob, name: string): Promise<ReadTable> {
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
    // Split no further than the header and one row past the limit: that is enough to refuse the file (row 11b).
    return finish(tableOf(readCsv(text, ROW_LIMIT + 2)), null, []);
  }
  if (COMPOUND_FILE.every((b, i) => bytes[i] === b)) return { ok: false, problem: "locked" };
  // Counted before it is read through: a sheet of many short rows is refused without the full reader (row 11b).
  if (countValueRows(bytes, EARLY_ROW_LIMIT)?.over) return { ok: false, problem: "too-many-rows" };
  let sheets: { sheet: string; data: unknown[][] }[];
  try {
    sheets = (await readXlsxFile(bytes.buffer)) as { sheet: string; data: unknown[][] }[];
  } catch (e) {
    if (e instanceof InvalidInputError || e instanceof Error)
      return { ok: false, problem: "broken" };
    throw e;
  }
  const tables = sheets.map((s) => ({
    name: s.sheet,
    table: tableOf(s.data.map((r) => r.map(cellText))),
  }));
  const first = tables.find((t) => t.table.headers.length > 0);
  if (!first) return { ok: false, problem: "empty" };
  return finish(
    first.table,
    first.name,
    tables.filter((t) => t !== first).map((t) => t.name),
  );
}
