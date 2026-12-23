// A small writer of real .xlsx files for the row-limit tests of row 11b (nhap-tep-qua-nhieu-dong): a zip of the five
// parts Excel needs, compressed with fflate at level 9, sheets in workbook order. Text cells are inline strings, numbers are <v>.
// A row of `formatted` is a <row> tag that carries only a style, the way Excel keeps rows someone once formatted; a row of
// `styledCells` holds cells that carry a style and no value. `filesReversed` names the sheet files against workbook order,
// and `prefix` writes every spreadsheet tag with a namespace prefix (x:row, x:c, x:v), as some writers do.
// A cell {date: "YYYY-MM-DD"} is a real date of Excel: a serial number with a date style (row NT-C). The style part is
// written only for a book that holds one, so every other book keeps its bytes.
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { crc32 } from "node:zlib";

import { deflateSync, strFromU8, strToU8, unzipSync, Zip, type ZipInputFile } from "fflate";

export type SheetCell = string | number | null | { date: string };

export type SheetSpec = {
  name: string;
  rows: readonly (readonly SheetCell[])[];
  /** Rows after the data that carry a style and no cell value. */
  formatted?: number;
  /** Rows after the data whose cells carry a style and no value. */
  styledCells?: number;
};

export type BookOptions = {
  /** The first sheet of the workbook is stored as the last sheet file, and the files are zipped in name order. */
  filesReversed?: boolean;
  /** A namespace prefix for every spreadsheet tag. */
  prefix?: string;
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const col = (i: number) => String.fromCharCode(65 + i);
/** The number Excel keeps for a day: days since 30/12/1899. */
const serialOf = (day: string) =>
  (Date.parse(`${day}T00:00:00Z`) - Date.UTC(1899, 11, 30)) / 86_400_000;
const DATE_STYLE = 1;

function sheetXml(spec: SheetSpec, prefix: string): string {
  const x = prefix ? `${prefix}:` : "";
  const ns = prefix ? `xmlns:${prefix}` : "xmlns";
  const parts: string[] = [];
  let r = 0;
  for (const row of spec.rows) {
    r += 1;
    const cells = row
      .map((v, i) => {
        if (v === null) return "";
        const ref = `${col(i)}${r}`;
        if (typeof v === "object")
          return `<${x}c r="${ref}" s="${DATE_STYLE}"><${x}v>${serialOf(v.date)}</${x}v></${x}c>`;
        return typeof v === "number"
          ? `<${x}c r="${ref}"><${x}v>${v}</${x}v></${x}c>`
          : `<${x}c r="${ref}" t="inlineStr"><${x}is><${x}t xml:space="preserve">${esc(v)}</${x}t></${x}is></${x}c>`;
      })
      .join("");
    parts.push(cells ? `<${x}row r="${r}">${cells}</${x}row>` : `<${x}row r="${r}"/>`);
  }
  for (let i = 0; i < (spec.formatted ?? 0); i += 1) {
    r += 1;
    parts.push(`<${x}row r="${r}" s="1" customFormat="1" ht="15"/>`);
  }
  for (let i = 0; i < (spec.styledCells ?? 0); i += 1) {
    r += 1;
    parts.push(
      `<${x}row r="${r}"><${x}c r="A${r}" s="1"/><${x}c r="B${r}" s="1"></${x}c></${x}row>`,
    );
  }
  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    `<${x}worksheet ${ns}="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<${x}sheetData>${parts.join("")}</${x}sheetData></${x}worksheet>`
  );
}

/** Two cell styles: the plain one, and Excel's built-in short date (number format 14). */
const STYLES =
  '<?xml version="1.0" encoding="UTF-8"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
  '<fonts count="1"><font/></fonts><fills count="1"><fill/></fills><borders count="1"><border/></borders>' +
  '<cellStyleXfs count="1"><xf/></cellStyleXfs>' +
  '<cellXfs count="2"><xf numFmtId="0"/><xf numFmtId="14" applyNumberFormat="1"/></cellXfs></styleSheet>';

/** The bytes of a workbook with these sheets. */
export function xlsxOf(sheets: readonly SheetSpec[], options: BookOptions = {}): Uint8Array {
  const prefix = options.prefix ?? "";
  const x = prefix ? `${prefix}:` : "";
  const ns = prefix ? `xmlns:${prefix}` : "xmlns";
  // The number of the sheet file that holds sheet i of the workbook.
  const fileOf = (i: number) => (options.filesReversed ? sheets.length - i : i + 1);
  const types = sheets
    .map(
      (_, i) =>
        `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`,
    )
    .join("");
  const book = sheets
    .map((s, i) => `<${x}sheet name="${esc(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`)
    .join("");
  const rels = sheets
    .map(
      (_, i) =>
        `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${fileOf(i)}.xml"/>`,
    )
    .join("");
  const dated = sheets.some((s) =>
    s.rows.some((row) => row.some((c) => c !== null && typeof c === "object")),
  );
  const files: Record<string, Uint8Array> = {
    "[Content_Types].xml": strToU8(
      '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        (dated
          ? '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
          : "") +
        `${types}</Types>`,
    ),
    "_rels/.rels": strToU8(
      '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
        "</Relationships>",
    ),
    "xl/workbook.xml": strToU8(
      `<?xml version="1.0" encoding="UTF-8"?><${x}workbook ${ns}="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ` +
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
        `<${x}sheets>${book}</${x}sheets></${x}workbook>`,
    ),
    "xl/_rels/workbook.xml.rels": strToU8(
      '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        (dated
          ? '<Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
          : "") +
        `${rels}</Relationships>`,
    ),
    ...(dated ? { "xl/styles.xml": strToU8(STYLES) } : {}),
  };
  const order = sheets.map((s, i) => [s, i] as const);
  if (options.filesReversed) order.reverse();
  for (const [s, i] of order)
    files[`xl/worksheets/sheet${fileOf(i)}.xml`] = strToU8(sheetXml(s, prefix));
  return zipped(files);
}

/** Parts this large are deflated in a child process (see `deflated`). */
const LARGE_PART = 1024 * 1024;
const FIXTURE = "tests/fixtures/nhap-excel/xlsx-sinh.ts";
/** The fflate the child loads; a test that compares bytes loads the same file. */
export const FFLATE_PATH = createRequire(import.meta.url).resolve("fflate");
/**
 * How long the child may take on one part before it is killed. execFileSync blocks the event loop, so the 120 s limit of
 * the slow cases in tests/nhap-tep-qua-nhieu-dong.test.ts cannot fire while a child hangs; this limit sits under it. The
 * 1,600,000-row sheet took about 30 s for the whole writer on a loaded machine (2026-12-10).
 */
export const CHILD_LIMIT_MS = 90_000;
/** argv[1] is the fflate path, argv[2] the file that holds the part. The child never reads its stdin. */
const DEFLATE_IN_CHILD = `const { deflateSync } = require(process.argv[1]);
const input = require("node:fs").readFileSync(process.argv[2]);
process.stdout.write(deflateSync(input, { level: 9 }));`;

/** A child deflate that passed its limit and was killed. */
export class ChildDeflateTimeout extends Error {
  readonly pid: number | undefined;

  constructor(size: number, limitMs: number, pid: number | undefined) {
    super(
      `${FIXTURE}: the child deflate of a ${size}-byte part passed its ${limitMs} ms limit and was killed`,
    );
    this.name = "ChildDeflateTimeout";
    this.pid = pid;
  }
}

export type ChildDeflateOptions = {
  /** Kill the child after this many ms (default CHILD_LIMIT_MS). */
  limitMs?: number;
  /** The child's program, for tests (default: deflate with fflate at level 9). */
  script?: string;
  /** The directory the part's temporary file is written to (default: the system's temporary directory). */
  tmpRoot?: string;
};

// One file per part, never a folder: the repository makes temporary folders only through tests/support/temp-dir.ts, and
// that helper registers vitest hooks, which throw when Playwright loads this file (tests/e2e-db/nhap-excel.spec.ts) from
// a process that inherited VITEST. The file is removed as soon as its child is done.
let partCount = 0;

type ChildFailure = NodeJS.ErrnoException & {
  pid?: number;
  status?: number | null;
  signal?: NodeJS.Signals | null;
  stderr?: Buffer | string;
};

function childError(e: unknown, size: number, limitMs: number): Error {
  const err = e as ChildFailure;
  if (err.code === "ETIMEDOUT") return new ChildDeflateTimeout(size, limitMs, err.pid);
  const how = err.status != null ? `code ${err.status}` : `signal ${err.signal ?? "unknown"}`;
  const detail = String(err.stderr ?? err.message ?? "").trim();
  return new Error(
    `${FIXTURE}: the child deflate of a ${size}-byte part failed with ${how}${detail ? `: ${detail}` : ""}`,
    {
      cause: e,
    },
  );
}

/**
 * One part deflated by fflate at level 9 in a child Node process. The part goes through a temporary file, never stdin: a
 * child that read stdin to its end hung for 36 minutes when another process kept the write end open
 * (_acceptance/pyyaml-tuy-chon, d-20261207T042328Z-29). The child is killed at its limit, and the temporary directory is
 * removed whatever the outcome.
 */
export function deflateInChild(
  raw: Uint8Array,
  options: ChildDeflateOptions = {},
): Uint8Array<ArrayBuffer> {
  const limitMs = options.limitMs ?? CHILD_LIMIT_MS;
  partCount += 1;
  const part = join(
    options.tmpRoot ?? tmpdir(),
    `xlsx-sinh-part-${process.pid}-${partCount}-${randomUUID()}.bin`,
  );
  try {
    writeFileSync(part, raw);
    return new Uint8Array(
      execFileSync(
        process.execPath,
        ["-e", options.script ?? DEFLATE_IN_CHILD, FFLATE_PATH, part],
        {
          stdio: ["ignore", "pipe", "pipe"],
          timeout: limitMs,
          killSignal: "SIGKILL",
          maxBuffer: 4 * raw.length + 1024,
        },
      ),
    );
  } catch (e) {
    throw childError(e, raw.length, limitMs);
  } finally {
    rmSync(part, { force: true });
  }
}

/**
 * One part deflated by fflate at level 9. A large part is deflated in a child Node process: under the test run's
 * coverage fflate's deflate took four minutes on the 1,600,000-row sheet, and no other deflate (Node's zlib wrote
 * 11.9 MB) keeps that file under 10 MB. The bytes are the same either way.
 */
function deflated(raw: Uint8Array): Uint8Array<ArrayBuffer> {
  if (raw.length < LARGE_PART) return new Uint8Array(deflateSync(raw, { level: 9 }));
  return deflateInChild(raw);
}

/** A zip of these parts, each deflated by `deflated`. */
function zipped(files: Record<string, Uint8Array>): Uint8Array {
  const chunks: Uint8Array[] = [];
  let done = false;
  const zip = new Zip((err, chunk, final) => {
    if (err) throw err;
    chunks.push(chunk);
    if (final) done = true;
  });
  for (const [filename, raw] of Object.entries(files)) {
    const file: ZipInputFile = {
      filename,
      compression: 8,
      crc: crc32(raw),
      size: raw.length,
      terminate: () => {},
    };
    zip.add(file);
    file.ondata?.(null, deflated(raw), true);
  }
  zip.end();
  if (!done) throw new Error("the zip did not finish");
  const out = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0));
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}

/** A header row then `n` rows of one text value each. */
export const manyRows = (n: number): string[][] => [
  ["Mã căn"],
  ...Array.from({ length: n }, (_, i) => [`X-${i}`]),
];

/** A header row then `n` rows of one number each: the shortest rows a sheet holds, to fill a file near 10 MB. */
export const manyNumbers = (n: number): (string | number)[][] => [
  ["Mã căn"],
  ...Array.from({ length: n }, (_, i) => [i + 1]),
];

/**
 * A workbook whose text cells sit in the shared table, the way Excel itself writes them (row NT-I): one table for every
 * sheet, each distinct text once. The skeleton is xlsxOf's.
 */
export function xlsxShared(
  sheets: readonly { name: string; rows: readonly (readonly string[])[] }[],
): Uint8Array {
  const files = unzipSync(xlsxOf(sheets.map((s) => ({ name: s.name, rows: [] }))));
  const at = new Map<string, number>();
  const indexOf = (text: string) => {
    const known = at.get(text);
    if (known !== undefined) return known;
    at.set(text, at.size);
    return at.size - 1;
  };
  sheets.forEach((s, i) => {
    const rows = s.rows.map((row, r) => {
      const cells = row.map((v, c) =>
        v === "" ? "" : `<c r="${col(c)}${r + 1}" t="s"><v>${indexOf(v)}</v></c>`,
      );
      return `<row r="${r + 1}">${cells.join("")}</row>`;
    });
    files[`xl/worksheets/sheet${i + 1}.xml`] = strToU8(
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
        `<sheetData>${rows.join("")}</sheetData></worksheet>`,
    );
  });
  const texts = [...at.keys()].map((t) => `<si><t xml:space="preserve">${esc(t)}</t></si>`);
  files["xl/sharedStrings.xml"] = strToU8(
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      `<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${texts.join("")}</sst>`,
  );
  const put = (part: string, before: string, tag: string) => {
    files[part] = strToU8(strFromU8(files[part]!).replace(before, `${tag}${before}`));
  };
  put(
    "[Content_Types].xml",
    "</Types>",
    '<Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>',
  );
  put(
    "xl/_rels/workbook.xml.rels",
    "</Relationships>",
    '<Relationship Id="rIdShared" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>',
  );
  return zipped(files);
}
