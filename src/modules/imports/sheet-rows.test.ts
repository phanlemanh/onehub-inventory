// The count of every sheet and the package without its long sheets (row NT-I, nap-tep-trang-dau-qua-dai), on workbooks
// written here. The limit is passed low, so each file stays small; the real limits are measured through readTable in
// tests/nap-tep-trang-dau.test.ts.
import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";
import readXlsxFile from "read-excel-file/universal";
import { describe, expect, it } from "vitest";

import { manyRows, xlsxOf } from "../../../tests/fixtures/nhap-excel/xlsx-sinh";

import { countValueRows } from "./read-file";
import { countSheets, withoutSheets } from "./sheet-rows";

const LIMIT = 50;
/** `n` rows with a value, the header one of them. */
const rows = (n: number) => manyRows(n).slice(0, n);
const told = (bytes: Uint8Array, limit = LIMIT) =>
  countSheets(bytes, limit)?.map(({ name, rows: n, over }) => ({ name, rows: n, over }));

describe("countSheets", () => {
  it.each([
    ["first", 0],
    ["in the middle", 1],
    ["last", 2],
  ])("a long sheet %s stops past the limit, the others are counted to their end", (_, at) => {
    const small = [
      { name: "Đang bán", rows: rows(40) },
      { name: "Ghi chú", rows: rows(3) },
    ];
    const sheets = [...small];
    sheets.splice(at, 0, { name: "Lưu trữ", rows: rows(400) });
    const want = [
      { name: "Đang bán", rows: 40, over: false },
      { name: "Ghi chú", rows: 3, over: false },
    ];
    want.splice(at, 0, { name: "Lưu trữ", rows: LIMIT + 1, over: true });
    expect(told(xlsxOf(sheets))).toEqual(want);
  });

  it("exactly the limit is not over it, one row more is", () => {
    const at = (n: number) => told(xlsxOf([{ name: "A", rows: rows(n) }]));
    expect(at(LIMIT)).toEqual([{ name: "A", rows: LIMIT, over: false }]);
    expect(at(LIMIT + 1)).toEqual([{ name: "A", rows: LIMIT + 1, over: true }]);
  });

  it("rows that only carry a style are not counted; an empty sheet has none", () => {
    const book = xlsxOf([
      { name: "Trống", rows: [] },
      { name: "Kẻ sẵn", rows: rows(5), formatted: 200, styledCells: 200 },
    ]);
    expect(told(book)).toEqual([
      { name: "Trống", rows: 0, over: false },
      { name: "Kẻ sẵn", rows: 5, over: false },
    ]);
  });

  it("workbook order and names hold when the parts are stored the other way round, with a prefix, uncompressed", () => {
    const sheets = [
      { name: "Lưu trữ & cũ", rows: rows(400) },
      { name: "Đang bán", rows: rows(40) },
    ];
    const want = [
      { name: "Lưu trữ & cũ", rows: LIMIT + 1, over: true },
      { name: "Đang bán", rows: 40, over: false },
    ];
    const plain = xlsxOf(sheets);
    expect(told(plain)).toEqual(want);
    expect(told(xlsxOf(sheets, { filesReversed: true, prefix: "x" }))).toEqual(want);
    expect(told(zipSync(unzipSync(plain), { level: 0 }))).toEqual(want);
  });

  it("a sheet the file ends before is not told, and what was counted before it stays", () => {
    const whole = xlsxOf([
      { name: "Lưu trữ", rows: rows(400) },
      { name: "Đang bán", rows: rows(40) },
    ]);
    const parts = unzipSync(whole);
    delete parts["xl/worksheets/sheet2.xml"];
    expect(told(zipSync(parts))).toEqual([
      { name: "Lưu trữ", rows: LIMIT + 1, over: true },
      { name: "Đang bán", rows: null, over: false },
    ]);
  });

  it("a package that does not list its sheets, or is no package, gives null", () => {
    const parts = unzipSync(xlsxOf([{ name: "A", rows: rows(3) }]));
    parts["xl/workbook.xml"] = strToU8("<workbook/>");
    expect(countSheets(zipSync(parts), LIMIT)).toBeNull();
    expect(countSheets(strToU8("not a zip"), LIMIT)).toBeNull();
  });

  // The reader still counts with countValueRows until this row is wired in: the two must not tell different numbers.
  it("the first sheet with a value is counted as countValueRows counts it", () => {
    const books = [
      [{ name: "A", rows: rows(40) }],
      [
        { name: "Trống", rows: [] },
        { name: "B", rows: rows(400) },
      ],
      [{ name: "C", rows: rows(LIMIT) }],
    ];
    for (const sheets of books) {
      const bytes = xlsxOf(sheets);
      const first = told(bytes)!.find((s) => s.over || s.rows !== 0)!;
      expect(countValueRows(bytes, LIMIT)).toEqual({
        sheet: first.name,
        rows: first.rows,
        over: first.over,
      });
    }
  });
});

describe("withoutSheets", () => {
  it("the long sheet reads as empty under its name; the others read as they did", async () => {
    const bytes = xlsxOf([
      { name: "Lưu trữ", rows: rows(400) },
      { name: "Đang bán", rows: rows(40) },
    ]);
    const long = countSheets(bytes, LIMIT)!.filter((s) => s.over);
    const slim = withoutSheets(bytes, new Set(long.map((s) => s.path)));
    const read = async (b: Uint8Array) =>
      (await readXlsxFile(b.slice().buffer)) as { sheet: string; data: unknown[][] }[];
    const [before, after] = [await read(bytes), await read(slim)];
    expect(before[0]!.data).toHaveLength(400);
    expect(after.map((s) => s.sheet)).toEqual(["Lưu trữ", "Đang bán"]);
    expect(after[0]!.data).toEqual([]);
    expect(after[1]).toEqual(before[1]);
  });

  it("every other part keeps its bytes, and the given package is not changed", () => {
    const bytes = xlsxOf([
      { name: "Lưu trữ", rows: rows(400) },
      { name: "Đang bán", rows: rows(40) },
    ]);
    const copy = bytes.slice();
    const path = countSheets(bytes, LIMIT)![0]!.path;
    const [before, after] = [unzipSync(bytes), unzipSync(withoutSheets(bytes, new Set([path])))];
    expect(Object.keys(after).sort()).toEqual(Object.keys(before).sort());
    for (const name of Object.keys(before))
      if (name !== path) expect(after[name], name).toEqual(before[name]);
    expect(strFromU8(after[path]!)).not.toContain("<row");
    expect(bytes).toEqual(copy);
  });
});
