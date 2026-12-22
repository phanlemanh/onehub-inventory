// The rows of every sheet of a .xlsx, counted while its parts are decompressed, before the full reader opens the file
// (row 11b counted the data sheet; row NT-I, nap-tep-trang-dau-qua-dai, counts each one, so one long sheet no longer
// decides for the whole file). A sheet past the limit is taken out of the package here and never reaches the reader.
import {
  type AsyncFlateStreamHandler,
  Inflate,
  strFromU8,
  strToU8,
  Unzip,
  type UnzipDecoder,
  unzipSync,
  zipSync,
} from "fflate";

const XML_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
};
export const unescapeXml = (v: string) =>
  v.replace(/&(amp|lt|gt|quot|apos);/g, (whole, e: string) => XML_ENTITIES[e] ?? whole);

/** One attribute of a tag, with or without a namespace prefix (`r:id`, `id`). */
export function attr(tag: string, key: string): string | null {
  const m = new RegExp(`\\s(?:[\\w.-]+:)?${key}="([^"]*)"`).exec(tag);
  return m?.[1] ?? null;
}

export interface SheetPart {
  name: string;
  path: string;
}

/** The sheets of a workbook in workbook order, each with the path of its part; null when the package says otherwise. */
export function sheetsOf(bytes: Uint8Array): SheetPart[] | null {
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
  const sheets: SheetPart[] = [];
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

type Counts = ReadonlyMap<string, Pick<SheetCount, "rows" | "done" | "over">>;

/**
 * Decompress the sheets' parts piece by piece, counting each, until `enough` says so or the file ends. A damaged file
 * ends the count early: what was counted up to there stays in the map.
 */
function countParts(
  bytes: Uint8Array,
  sheets: readonly SheetPart[],
  stopAbove: number,
  enough: (counts: Counts) => boolean,
): Counts {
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
  const PIECE = 64 * 1024;
  try {
    for (let at = 0; at < bytes.length; at += PIECE) {
      unzip.push(bytes.subarray(at, at + PIECE), at + PIECE >= bytes.length);
      if (enough(counts)) break;
    }
  } catch {
    // The full reader says what is wrong with the file.
  }
  return counts;
}

export interface CountedSheet extends SheetPart {
  /** Rows that carry a value; null when the file ended or broke before this sheet was read to its end. */
  rows: number | null;
  /** The count stopped once past the limit: `rows` is only a lower bound. */
  over: boolean;
}

/**
 * The rows that carry a value in each sheet, in workbook order, each sheet stopping once past `stopAbove` (row NT-I).
 * Null when the package does not say which sheets it has; the full reader then decides as it always did.
 */
export function countSheets(bytes: Uint8Array, stopAbove: number): CountedSheet[] | null {
  let sheets: SheetPart[] | null;
  try {
    sheets = sheetsOf(bytes);
  } catch {
    return null;
  }
  if (!sheets) return null;
  const all = sheets;
  const counts = countParts(bytes, all, stopAbove, (c) =>
    all.every((s) => c.get(s.path)?.done || c.get(s.path)?.over),
  );
  return all.map((s) => {
    const count = counts.get(s.path);
    const told = count !== undefined && (count.done || count.over);
    return { ...s, rows: told ? count.rows : null, over: count?.over ?? false };
  });
}

/** A sheet with no row, in the place of one that is too long to read. */
const EMPTY_SHEET = strToU8(
  '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData/></worksheet>',
);

/**
 * The same package with each of these parts swapped for an empty sheet, stored without compression: the reader opens it
 * at once. The long parts are not decompressed. Throws on a damaged package, as the reader does.
 */
export function withoutSheets(bytes: Uint8Array, paths: ReadonlySet<string>): Uint8Array {
  const parts = unzipSync(bytes, { filter: (f) => !paths.has(f.name) });
  for (const path of paths) parts[path] = EMPTY_SHEET;
  return zipSync(parts, { level: 0 });
}
