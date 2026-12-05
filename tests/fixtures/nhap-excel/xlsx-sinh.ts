// A small writer of real .xlsx files for the row-limit tests of row 11b (nhap-tep-qua-nhieu-dong): a zip of the five
// parts Excel needs, compressed with fflate at level 9, sheets in workbook order. Text cells are inline strings, numbers are <v>.
// A row of `formatted` is a <row> tag that carries only a style, the way Excel keeps rows someone once formatted; a row of
// `styledCells` holds cells that carry a style and no value. `filesReversed` names the sheet files against workbook order,
// and `prefix` writes every spreadsheet tag with a namespace prefix (x:row, x:c, x:v), as some writers do.
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { crc32 } from "node:zlib";

import { deflateSync, strToU8, Zip, type ZipInputFile } from "fflate";

export type SheetSpec = {
  name: string;
  rows: readonly (readonly (string | number | null)[])[];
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
  const files: Record<string, Uint8Array> = {
    "[Content_Types].xml": strToU8(
      '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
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
        `${rels}</Relationships>`,
    ),
  };
  const order = sheets.map((s, i) => [s, i] as const);
  if (options.filesReversed) order.reverse();
  for (const [s, i] of order)
    files[`xl/worksheets/sheet${fileOf(i)}.xml`] = strToU8(sheetXml(s, prefix));
  return zipped(files);
}

/** Parts this large are deflated in a child process (see `deflated`). */
const LARGE_PART = 1024 * 1024;
const FFLATE = createRequire(import.meta.url).resolve("fflate");
const DEFLATE_IN_CHILD = `const { deflateSync } = require(process.argv[1]);
const input = require("node:fs").readFileSync(0);
process.stdout.write(deflateSync(input, { level: 9 }));`;

/**
 * One part deflated by fflate at level 9. A large part is deflated in a child Node process: under the test run's
 * coverage fflate's deflate took four minutes on the 1,600,000-row sheet, and no other deflate (Node's zlib wrote
 * 11.9 MB) keeps that file under 10 MB. The bytes are the same either way.
 */
function deflated(raw: Uint8Array): Uint8Array<ArrayBuffer> {
  if (raw.length < LARGE_PART) return new Uint8Array(deflateSync(raw, { level: 9 }));
  return new Uint8Array(
    execFileSync(process.execPath, ["-e", DEFLATE_IN_CHILD, FFLATE], {
      input: raw,
      maxBuffer: 4 * raw.length + 1024,
    }),
  );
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
