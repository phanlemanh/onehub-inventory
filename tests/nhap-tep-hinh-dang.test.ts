// E1 of row NT-A (nap-tep-doc-dung-hinh-dang): the file reader and the shape rules on real files. Eighteen cases written
// before the code: which sheet, which header row, merged header cells, formula errors, sheets that share a header, and
// the answer-keyed workbook tests/fixtures/nhap-excel/nhieu-trang.xlsx. tests/nhap-excel-doc-tep.test.ts and
// tests/nhap-tep-qua-nhieu-dong.test.ts keep the older files read as before.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";
import readXlsxFile from "read-excel-file/universal";
import { describe, expect, it } from "vitest";

import { readBook, readTable, tableOf, type ReadTable } from "@/modules/imports/read-file";
import {
  defaultShape,
  headerRowOf,
  headersAt,
  sameHeaderOf,
  sheetsInfo,
  tableOfShape,
} from "@/modules/imports/shape";

const DIR = join(import.meta.dirname, "fixtures", "nhap-excel");
const KEY = (
  JSON.parse(readFileSync(join(DIR, "dap-an.json"), "utf8")) as {
    hinh_dang: Record<string, Answer>;
  }
).hinh_dang["nhieu-trang.xlsx"]!;
type Answer = {
  sheet: string;
  otherSheets: string[];
  headerSheetRow: number;
  headers: string[];
  rows: number;
  cellsWithText: number;
  sameHeader: string[];
  merged: { sheets: string; rows: number };
  firstRow: string[];
  errors: { row: number; header: string; text: string }[];
};

type Cell = string | number | null | { error: string };
type Sheet = { name: string; rows: readonly (readonly Cell[])[]; merges?: string[] };

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
const col = (i: number): string =>
  i < 26 ? String.fromCharCode(65 + i) : col(Math.floor(i / 26) - 1) + col(i % 26);

/**
 * A real .xlsx, written here: inline strings, numbers, error cells as Excel writes them, merged ranges. With `excel`,
 * the habits of a file Excel itself saved: text in the shared strings part, and no row element at all for a blank row.
 */
function xlsx(sheets: readonly Sheet[], excel = false): Uint8Array {
  const shared: string[] = [];
  const text = (ref: string, v: string) => {
    if (!excel) return `<c r="${ref}" t="inlineStr"><is><t>${esc(v)}</t></is></c>`;
    let i = shared.indexOf(v);
    if (i < 0) i = shared.push(v) - 1;
    return `<c r="${ref}" t="s"><v>${i}</v></c>`;
  };
  const part = (s: Sheet) => {
    const body = s.rows
      .map((row, r) => {
        const cells = row
          .map((v, c) => {
            const ref = `${col(c)}${r + 1}`;
            if (v === null || v === "") return "";
            if (typeof v === "number") return `<c r="${ref}"><v>${v}</v></c>`;
            if (typeof v === "object")
              return `<c r="${ref}" t="e"><f>Z1/0</f><v>${esc(v.error)}</v></c>`;
            return text(ref, v);
          })
          .join("");
        return excel && cells === "" ? "" : `<row r="${r + 1}">${cells}</row>`;
      })
      .join("");
    const merges = s.merges?.length
      ? `<mergeCells count="${s.merges.length}">${s.merges.map((m) => `<mergeCell ref="${m}"/>`).join("")}</mergeCells>`
      : "";
    return `<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${body}</sheetData>${merges}</worksheet>`;
  };
  const NS = "http://schemas.openxmlformats.org";
  const files: Record<string, string> = {
    "[Content_Types].xml": `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="${NS}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`,
    "_rels/.rels": `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="rId1" Type="${NS}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="${NS}/spreadsheetml/2006/main" xmlns:r="${NS}/officeDocument/2006/relationships"><sheets>${sheets.map((s, i) => `<sheet name="${esc(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="${NS}/package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${NS}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}</Relationships>`,
  };
  sheets.forEach((s, i) => (files[`xl/worksheets/sheet${i + 1}.xml`] = part(s)));
  if (excel) {
    files["xl/sharedStrings.xml"] =
      `<?xml version="1.0" encoding="UTF-8"?><sst xmlns="${NS}/spreadsheetml/2006/main" count="${shared.length}" uniqueCount="${shared.length}">${shared.map((v) => `<si><t>${esc(v)}</t></si>`).join("")}</sst>`;
    files["xl/_rels/workbook.xml.rels"] = files["xl/_rels/workbook.xml.rels"]!.replace(
      "</Relationships>",
      `<Relationship Id="rIdS" Type="${NS}/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/></Relationships>`,
    );
    files["[Content_Types].xml"] = files["[Content_Types].xml"]!.replace(
      "</Types>",
      `<Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/></Types>`,
    );
  }
  return zipSync(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, strToU8(v)])));
}

const blob = (b: Uint8Array | string) => new Blob([b as BlobPart]);
const ok = (t: ReadTable) => {
  if (!t.ok) throw new Error(`could not read: ${t.problem}`);
  return t;
};
const book = async (sheets: readonly Sheet[]) => {
  const b = await readBook(blob(xlsx(sheets)), "so.xlsx");
  if (!b.ok) throw new Error(`could not read: ${b.problem}`);
  return b.book;
};
const rowsOf = (n: number, from = 1): Cell[][] =>
  Array.from({ length: n }, (_, i) => [`C-${from + i}`, `Toà ${(from + i) % 3}`, 50 + i]);
const HEAD = ["Mã căn", "Toà", "Diện tích"];

describe("doc-dung-hinh-dang (E1)", () => {
  it("(1) three sheets, the units on the third: that sheet is chosen", async () => {
    const t = ok(
      await readTable(
        blob(
          xlsx([
            { name: "Hướng dẫn", rows: [["Cách điền"], ["Mỗi dòng một căn"]] },
            { name: "Ghi chú", rows: [["Ghi chú"], ["[Tên]"]] },
            { name: "Quỹ hàng", rows: [HEAD, ...rowsOf(20)] },
          ]),
        ),
        "ba-trang.xlsx",
      ),
    );
    expect(t.sheet, "picked the first sheet").toBe("Quỹ hàng");
    expect(t.otherSheets).toEqual(["Hướng dẫn", "Ghi chú"]);
    expect(t.rows).toHaveLength(20);
  });

  it("(2) sheets of 30 and 1,500 rows: the 1,500 one", async () => {
    const b = await book([
      { name: "A", rows: [HEAD, ...rowsOf(30)] },
      { name: "B", rows: [HEAD, ...rowsOf(1500)] },
    ]);
    expect(defaultShape(b, 5000)?.sheet).toBe(1);
  });

  it("(3) a tie in rows: the earlier sheet", async () => {
    const b = await book([
      { name: "A", rows: [HEAD, ...rowsOf(12)] },
      { name: "B", rows: [HEAD, ...rowsOf(12)] },
    ]);
    expect(defaultShape(b, 5000)?.sheet).toBe(0);
  });

  it("(4) a sheet of 6,000 rows and one of 40: the 40 one, the other marked over the limit", async () => {
    const b = await book([
      { name: "Lớn", rows: [HEAD, ...rowsOf(6000)] },
      { name: "Nhỏ", rows: [HEAD, ...rowsOf(40)] },
    ]);
    expect(defaultShape(b, 5000)?.sheet).toBe(1);
    expect(sheetsInfo(b, 5000).map((s) => s.overLimit)).toEqual([true, false]);
  });

  it("(5) every sheet over the limit: too many rows", async () => {
    const t = await readTable(
      blob(
        xlsx([
          { name: "A", rows: [HEAD, ...rowsOf(5001)] },
          { name: "B", rows: [HEAD, ...rowsOf(6000)] },
        ]),
      ),
      "qua-tran.xlsx",
    );
    expect(t).toEqual({
      ok: false,
      problem: "too-many-rows",
      long: [
        { name: "A", rows: 5001, exact: true },
        { name: "B", rows: 6000, exact: true },
      ],
    });
  });

  it("(6) the header on the first row with a value: row 0 and the table tableOf gave", async () => {
    const raw = [HEAD, ["C-1", "Toà 1", "51"], [], ["C-2", "Toà 2", "52"]];
    const b = await book([{ name: "S", rows: raw }]);
    expect(headerRowOf(b[0]!.rows)).toBe(0);
    const t = tableOfShape(b, defaultShape(b, 5000)!);
    expect({ headers: t.headers, rows: t.rows }).toEqual(tableOf(raw.map((r) => r.map(String))));
  });

  it("(7) a title row, a blank row, then the header: the header found, the title not a data row", async () => {
    const t = ok(
      await readTable(
        blob(xlsx([{ name: "S", rows: [["QUỸ HÀNG [Tên]"], [], HEAD, ...rowsOf(5)] }])),
        "tieu-de.xlsx",
      ),
    );
    expect(t.headers, "header is the title row").toEqual(HEAD);
    expect(t.rows).toHaveLength(5);
    expect(t.rows.flat()).not.toContain("QUỸ HÀNG [Tên]");
  });

  it("(8) a group row with merged cells over the header: the row under it, columns «Nhóm · Cột»", async () => {
    const t = ok(
      await readTable(
        blob(
          xlsx([
            {
              name: "S",
              rows: [
                ["", "", "Diện tích"],
                ["Mã căn", "Toà", "Thông thủy", "Tim tường"],
                ["C-1", "Toà 1", 50, 54],
              ],
              merges: ["C1:D1"],
            },
          ]),
        ),
        "nhom.xlsx",
      ),
    );
    expect(t.headers).toEqual(["Mã căn", "Toà", "Diện tích · Thông thủy", "Diện tích · Tim tường"]);
  });

  it("(9) a merged cell across the header row: its words name every column of the range", async () => {
    const b = await book([
      {
        name: "S",
        rows: [
          ["Mã căn", "Giá", "", "Toà"],
          ["C-1", 100, 200, "Toà 1"],
        ],
        merges: ["B1:C1"],
      },
    ]);
    expect(tableOfShape(b, defaultShape(b, 5000)!).headers).toEqual([
      "Mã căn",
      "Giá",
      "Giá",
      "Toà",
    ]);
  });

  it("(10) a cell merged down from the group row into the header row: the column takes its words", async () => {
    const b = await book([
      {
        name: "S",
        rows: [
          ["Mã căn", "Giá"],
          ["", "Chào", "Thuê"],
          ["C-1", 100, 5],
        ],
        merges: ["A1:A2", "B1:C1"],
      },
    ]);
    expect(tableOfShape(b, defaultShape(b, 5000)!).headers).toEqual([
      "Mã căn",
      "Giá · Chào",
      "Giá · Thuê",
    ]);
  });

  it("(11) a column under the group with no name: it takes the group's words", async () => {
    const b = await book([
      {
        name: "S",
        rows: [
          ["", "Ghi chú", ""],
          ["Mã căn", "", "Nguồn"],
          ["C-1", "x", "Chủ nhà"],
        ],
        merges: ["B1:C1"],
      },
    ]);
    const headers = tableOfShape(b, defaultShape(b, 5000)!).headers;
    expect(headers).toEqual(["Mã căn", "Ghi chú", "Ghi chú · Nguồn"]);
    expect(headers).not.toContain("");
  });

  it("(12) rows past the tenth row with a value never change the header, however many words they hold", async () => {
    const wide = ["a1", "b1", "c1", "d1", "e1", "f1", "g1"];
    const rows: Cell[][] = [["Tiêu đề"], HEAD, ...rowsOf(8), wide];
    const b = await book([{ name: "S", rows }]);
    expect(headerRowOf(b[0]!.rows)).toBe(1);
  });

  it("(13) a header row a person chose: the table follows it", async () => {
    const b = await book([{ name: "S", rows: [["Tiêu đề"], HEAD, ...rowsOf(3)] }]);
    const t = tableOfShape(b, { sheet: 0, headerRow: 0, merged: [] });
    expect(t.headers[0]).toBe("Tiêu đề");
    expect(t.rows).toHaveLength(4);
  });

  it("(13b) a header row a person chose: the sheet's row count and the merge's sum follow it", async () => {
    // Round 4 of the Evidence Gate: the sheet button and «Gộp N trang · M dòng» counted from the machine's header row.
    const b = await book([
      { name: "A", rows: [["Tiêu đề"], HEAD, ...rowsOf(4)] },
      { name: "B", rows: [["Tiêu đề"], HEAD, ...rowsOf(3, 100)] },
    ]);
    const shape = { sheet: 0, headerRow: 0, merged: [] };
    expect(tableOfShape(b, shape).rows).toHaveLength(5);
    expect(sheetsInfo(b, 5000, shape).map((s) => s.rowCount)).toEqual([5, 3]);
    expect(sheetsInfo(b, 5000, shape)[0]!.headerRow).toBe(0);
    // Control: with no choice, each sheet counts from the header row the machine found.
    expect(sheetsInfo(b, 5000).map((s) => s.rowCount)).toEqual([4, 3]);
  });

  it("(14) seven error values of .xlsx cells, at their row and column, the last column too", async () => {
    const ERRORS = ["#REF!", "#N/A", "#VALUE!", "#DIV/0!", "#NAME?", "#NULL!", "#NUM!"];
    const t = ok(
      await readTable(
        blob(
          xlsx([
            {
              name: "S",
              rows: [
                ["Mã căn", "Giá", "Ghi chú"],
                ...ERRORS.map((e, i) => [`C-${i}`, 100, { error: e }]),
                [{ error: "#N/A" }, { error: "#REF!" }, "cuối"],
              ],
            },
          ]),
        ),
        "loi.xlsx",
      ),
    );
    expect(
      t.rows.slice(0, 7).map((r) => r[2]),
      "formula error cell lost",
    ).toEqual(ERRORS);
    expect(t.rows[7]).toEqual(["#N/A", "#REF!", "cuối"]);
  });

  it("(15) error values in a .csv are kept as written", async () => {
    const t = ok(await readTable(blob("Mã căn,Giá\nC-1,#REF!\nC-2,#DIV/0!\n"), "loi.csv"));
    expect(t.rows.map((r) => r[1])).toEqual(["#REF!", "#DIV/0!"]);
  });

  it("(16) sheets with the same header, case and spaces aside; not a sheet one column off", async () => {
    const b = await book([
      { name: "A", rows: [HEAD, ...rowsOf(5)] },
      { name: "B", rows: [["mã CĂN", " Toà ", "diện  tích"], ...rowsOf(3)] },
      { name: "C", rows: [["Mã căn", "Toà"], ...rowsOf(3)] },
    ]);
    expect(sameHeaderOf(b, defaultShape(b, 5000)!, 5000)).toEqual([1]);
  });

  it("(16b) a blank header column at another place is not the same header: no merge, so no value lands in the wrong column", async () => {
    // Owner's choice at the Evidence Gate, 11/12: «sửa trong NT-A». The names match once blanks are dropped, but a merge
    // joins rows by column position, so B's «Toà» would land under «Diện tích» and its area in a column with no name.
    const b = await book([
      { name: "A", rows: [HEAD, ...rowsOf(5)] },
      {
        name: "B",
        rows: [
          ["Mã căn", null, "Toà", "Diện tích"],
          ["C-100", null, "Toà 1", 64],
          ["C-101", null, "Toà 2", 51],
        ],
      },
      { name: "C", rows: [HEAD, ...rowsOf(3, 200)] },
    ]);
    expect(
      sameHeaderOf(b, defaultShape(b, 5000)!, 5000),
      "sheet offered for a merge one column off",
    ).toEqual([2]);
    // Positive control: the same names in the same places are still offered, trailing blank columns aside.
    const c = await book([
      { name: "A", rows: [HEAD, ...rowsOf(5)] },
      { name: "B", rows: [[...HEAD, null], ...rowsOf(3, 100)] },
    ]);
    expect(sameHeaderOf(c, defaultShape(c, 5000)!, 5000)).toEqual([1]);
    // Positive control that reaches the trailing-blank rule (round 4): B's fourth column has values but no name, so
    // its header really ends in a blank cell; it is still the same header.
    const d = await book([
      { name: "A", rows: [HEAD, ...rowsOf(5)] },
      {
        name: "B",
        rows: [[...HEAD, null], ...rowsOf(3, 100).map((r) => [...r, "ghi chú"])],
      },
    ]);
    expect(headersAt(d[1]!, 0)).toHaveLength(4);
    expect(sameHeaderOf(d, defaultShape(d, 5000)!, 5000)).toEqual([1]);
  });

  it("(17) two sheets merged: rows in workbook order, the sum of rows, the label «A + B»", async () => {
    const b = await book([
      { name: "A", rows: [HEAD, ...rowsOf(2, 1)] },
      { name: "B", rows: [HEAD, ...rowsOf(3, 100)] },
    ]);
    const t = tableOfShape(b, { sheet: 1, headerRow: 0, merged: [0] });
    expect(t.rows.map((r) => r[0])).toEqual(["C-1", "C-2", "C-100", "C-101", "C-102"]);
    expect(t.sheetLabel).toBe("A + B");
  });

  it("(18) nhieu-trang.xlsx: the answer key's sheet, header and columns, and no cell lost", async () => {
    const bytes = readFileSync(join(DIR, "hinh-dang", "nhieu-trang.xlsx"));
    const t = ok(await readTable(blob(bytes), "nhieu-trang.xlsx"));
    expect(t.sheet).toBe(KEY.sheet);
    expect(t.otherSheets).toEqual(KEY.otherSheets);
    expect(t.headers).toEqual(KEY.headers);
    expect(t.rows).toHaveLength(KEY.rows);
    expect(t.rows[0]).toEqual(KEY.firstRow);
    for (const e of KEY.errors)
      expect(t.rows[e.row - 1]![KEY.headers.indexOf(e.header)]).toBe(e.text);
    const b = await readBook(blob(bytes), "nhieu-trang.xlsx");
    if (!b.ok) throw new Error(b.problem);
    const shape = defaultShape(b.book, 5000)!;
    expect(shape.headerRow + 1).toBe(KEY.headerSheetRow);
    expect(sameHeaderOf(b.book, shape, 5000).map((i) => b.book[i]!.name)).toEqual(KEY.sameHeader);
    const merged = tableOfShape(b.book, { ...shape, merged: sameHeaderOf(b.book, shape, 5000) });
    expect({ sheets: merged.sheetLabel, rows: merged.rows.length }).toEqual(KEY.merged);
    // Read on its own, with a parser of this test, not shape.ts: every cell with text under the header is in the table,
    // at its row and column.
    const own = independentCells(bytes, KEY.sheet, KEY.headerSheetRow);
    expect(own.size).toBe(KEY.cellsWithText);
    let found = 0;
    for (const [where, text] of own) {
      const [r, c] = where.split(":").map(Number) as [number, number];
      if (t.rows[r]?.[c] === text) found += 1;
    }
    expect(found, "a cell of the sheet is missing from the table").toBe(own.size);
  });

  it("(19) Excel's own habits — shared strings, no row element for blank rows: every cell where read-excel-file puts it", async () => {
    const sheet: Sheet = {
      name: "Quỹ hàng",
      rows: [
        ["Bảng hàng tháng 12", null, null],
        [null, null, null],
        ["Mã căn", "Giá", "Ghi chú"],
        ["C-1", 100, "góc"],
        [null, null, null],
        [null, null, null],
        ["C-2", { error: "#REF!" }, "sau hai dòng trống"],
        [{ error: "#N/A" }, 200, "góc"],
      ],
    };
    const bytes = xlsx([sheet], true);
    const xml = strFromU8(unzipSync(bytes)["xl/worksheets/sheet1.xml"]!);
    expect(xml, "the file writes a row element for a blank row").not.toContain('<row r="5"');
    expect(xml).toContain('t="s"');
    const b = await readBook(blob(bytes), "excel.xlsx");
    if (!b.ok) throw new Error(b.problem);
    const rows = b.book[0]!.rows;
    // Positions as the reader the product installs gives them, for every cell that is not an error.
    const raw = (await readXlsxFile(blob(bytes))) as unknown as (string | number | null)[][];
    for (let r = 0; r < raw.length; r += 1)
      for (let c = 0; c < raw[r]!.length; c += 1) {
        const v = raw[r]![c];
        if (v === null || v === undefined) continue;
        expect(rows[r]?.[c], `cell ${col(c)}${r + 1} moved`).toBe(String(v));
      }
    expect(rows[6]?.[1], "error cell under two blank rows").toBe("#REF!");
    expect(rows[7]?.[0], "error cell in the first column").toBe("#N/A");
    const t = ok(await readTable(blob(bytes), "excel.xlsx"));
    expect(t.headers).toEqual(["Mã căn", "Giá", "Ghi chú"]);
    expect(t.rows).toEqual([
      ["C-1", "100", "góc"],
      ["C-2", "#REF!", "sau hai dòng trống"],
      ["#N/A", "200", "góc"],
    ]);
  });
});

/** The cells with text under the header row of one sheet, by «data row:column», read straight from the parts. */
function independentCells(bytes: Uint8Array, sheet: string, headerSheetRow: number) {
  const parts = unzipSync(bytes);
  const strings = [
    ...strFromU8(parts["xl/sharedStrings.xml"]!).matchAll(/<si>([\s\S]*?)<\/si>/g),
  ].map((m) => [...m[1]!.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => unxml(t[1]!)).join(""));
  const names = [...strFromU8(parts["xl/workbook.xml"]!).matchAll(/<sheet name="([^"]*)"/g)].map(
    (m) => unxml(m[1]!),
  );
  const xml = strFromU8(parts[`xl/worksheets/sheet${names.indexOf(sheet) + 1}.xml`]!);
  const out = new Map<string, string>();
  for (const m of xml.matchAll(/<c r="([A-Z]+)(\d+)"([^>]*)>([\s\S]*?)<\/c>/g)) {
    const [, letters, num, attrs, inner] = m as unknown as [string, string, string, string, string];
    const row = Number(num);
    if (row <= headerSheetRow) continue;
    const c = [...letters].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
    const v = /<v>([\s\S]*?)<\/v>/.exec(inner)?.[1] ?? "";
    const text = attrs.includes('t="s"')
      ? strings[Number(v)]!
      : attrs.includes('s="1"')
        ? new Date(Date.UTC(1899, 11, 30) + Number(v) * 86400000).toISOString().slice(0, 10)
        : unxml(v);
    if (text.trim() !== "") out.set(`${row - headerSheetRow - 1}:${c}`, text);
  }
  return out;
}

const unxml = (s: string) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
