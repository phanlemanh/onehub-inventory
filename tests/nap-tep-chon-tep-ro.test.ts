// E1 of row NT-P (nap-tep-chon-tep-ro): what the first step of the import screen says under its quick preview (CF3),
// and the column letters of the preview table (CF2). Every book is a real .xlsx written by xlsx-sinh.ts and read back
// through readBook, never an array laid out by hand in the reader's shape. The matrix is written before the code:
// one case per error word, per place an error can sit, per kind of broken header.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it, vi } from "vitest";

import { FORMULA_ERRORS, isFormulaError } from "@/modules/imports/cell-readers";
import { readBook, ROW_LIMIT } from "@/modules/imports/read-file";
import { borrowHeaders, defaultShape, tableOfShape, type Shape } from "@/modules/imports/shape";
import { FILE_WORDS as W } from "@/modules/imports/ui/file-words";
import { columnLetter, stepOneNotes } from "@/modules/imports/ui/read-from-file";

import { xlsxOf, type SheetSpec } from "./fixtures/nhap-excel/xlsx-sinh";

const DIR = join(import.meta.dirname, "fixtures", "nhap-excel", "chon-tep");
const HEAD = ["Mã căn", "Toà", "Tầng", "Diện tích", "Giá bán"];
const unit = (n: number, ...over: [number, string][]) => {
  const r = [`A${String(n).padStart(2, "0")}`, "A1", String(n), `${60 + n},5`, `${n} tỷ`];
  for (const [i, v] of over) r[i] = v;
  return r;
};

async function bookOf(sheets: SheetSpec[]) {
  const r = await readBook(new Blob([xlsxOf(sheets) as BlobPart]), "thu.xlsx");
  if (!r.ok) throw new Error(r.problem);
  return r.book;
}
const one = (rows: string[][]) => bookOf([{ name: "Quỹ hàng", rows }]);
const at = (headerRow: number, merged: number[] = []): Shape => ({ sheet: 0, headerRow, merged });

/** The error cells of the table the import builds, counted on their own, for the relation of E1. */
const errorCellsOf = (book: Awaited<ReturnType<typeof bookOf>>, shape: Shape) =>
  tableOfShape(book, shape).rows.flat().filter(isFormulaError).length;

describe("columnLetter", () => {
  it("names columns as a spreadsheet does", () => {
    expect([0, 1, 25, 26, 27, 51, 52, 701, 702].map(columnLetter)).toEqual([
      "A",
      "B",
      "Z",
      "AA",
      "AB",
      "AZ",
      "BA",
      "ZZ",
      "AAA",
    ]);
  });
});

describe("E1 (1)–(7): each spreadsheet error is one group with its count and its own meaning", () => {
  it.each(FORMULA_ERRORS.map((e, i) => [e, i + 1] as const))("%s, %i cells", async (error, n) => {
    const rows = [HEAD, ...Array.from({ length: 12 }, (_, i) => unit(i + 1))];
    // n cells of this error in column D, spread over rows inside and past the ten of the preview.
    for (let k = 0; k < n; k += 1) rows[1 + k]![3] = error;
    const book = await one(rows);
    const notes = stepOneNotes(book, at(0));
    expect(notes.errors).toEqual([{ error, count: n }]);
    expect(errorCellsOf(book, at(0))).toBe(n);
    const line = W.errorLine(error, n);
    expect(line.startsWith(`${error} · ${n} ô — `), `no meaning for ${error}`).toBe(true);
    expect(
      line.slice(`${error} · ${n} ô — `.length).replace(/\.$/, "").trim(),
      `no meaning for ${error}`,
    ).not.toBe("undefined");
  });

  it("the seven meanings differ one from another", () => {
    const meanings = FORMULA_ERRORS.map((e) => W.errorLine(e, 1).split(" — ")[1]);
    expect(new Set(meanings).size, "two errors share one meaning").toBe(FORMULA_ERRORS.length);
  });
});

describe("E1 (8)–(11): where an error sits", () => {
  it("(8) an error only on sheet row 40, past the ten rows of the preview, is counted", async () => {
    const rows = [HEAD, ...Array.from({ length: 45 }, (_, i) => unit(i + 1))];
    rows[39]![4] = "#VALUE!";
    const book = await one(rows);
    expect(stepOneNotes(book, at(0)).errors, "counted only the preview").toEqual([
      { error: "#VALUE!", count: 1 },
    ]);
  });

  it("(9) an error in the second of two merged sheets is counted; not merged, it is not", async () => {
    const book = await bookOf([
      { name: "Toà A", rows: [HEAD, unit(1), unit(2)] },
      { name: "Toà B", rows: [HEAD, unit(3, [4, "#NUM!"]), unit(4)] },
    ]);
    expect(stepOneNotes(book, at(0, [1])).errors).toEqual([{ error: "#NUM!", count: 1 }]);
    expect(stepOneNotes(book, at(0)).errors).toEqual([]);
    expect(errorCellsOf(book, at(0, [1]))).toBe(1);
  });

  it("(10) words that only look like errors are not counted; one real #REF! on the same book is", async () => {
    const near = [
      HEAD,
      unit(1, [3, "#REF"]),
      unit(2, [3, "REF!"]),
      unit(3, [4, "#N/A còn"]),
      unit(4, [4, "# 5"]),
    ];
    expect(stepOneNotes(await one(near), at(0)).errors).toEqual([]);
    const control = [...near, unit(5, [3, "#REF!"])];
    expect(stepOneNotes(await one(control), at(0)).errors).toEqual([{ error: "#REF!", count: 1 }]);
  });

  it("(11) an error on a row above the header row is not counted", async () => {
    const book = await one([
      ["Bảng hàng tháng 12", "#VALUE!"],
      [],
      HEAD,
      unit(1),
      unit(2, [4, "#DIV/0!"]),
    ]);
    expect(stepOneNotes(book, at(2)).errors).toEqual([{ error: "#DIV/0!", count: 1 }]);
    expect(errorCellsOf(book, at(2))).toBe(1);
  });
});

describe("E1 (12)–(16): broken header cells", () => {
  it("(12) an empty header cell over a column with values: its letter and the name the column step shows", async () => {
    const book = await one([["Mã căn", "Toà", "", "Diện tích", "Giá bán"], unit(1), unit(2)]);
    const notes = stepOneNotes(book, at(0));
    const table = tableOfShape(book, at(0));
    // Every column is kept, so the table's index is the sheet's; the column step names an empty header «Cột N».
    expect(table.headers[2]).toBe("");
    expect(notes.brokenHeaders).toEqual([
      { column: 2, written: "", shownAs: "Cột 3", borrowedFrom: null },
    ]);
    expect(columnLetter(notes.brokenHeaders[0]!.column)).toBe("C");
  });

  it("(13) «12» and «Column 3» are broken headers; «Giá 2» is not", async () => {
    const book = await one([["Mã căn", "Toà", "Column 3", "12", "Giá 2"], unit(1), unit(2)]);
    const notes = stepOneNotes(book, at(0));
    const table = tableOfShape(book, at(0));
    expect(notes.brokenHeaders.map((b) => [b.column, b.written])).toEqual([
      [2, "Column 3"],
      [3, "12"],
    ]);
    for (const b of notes.brokenHeaders)
      expect(b.shownAs, "note name differs from the table").toBe(
        table.headers[b.column] || `Cột ${b.column + 1}`,
      );
  });

  it("(14) an empty header cell over a column with no value says nothing", async () => {
    const book = await one([
      ["Mã căn", "Toà", "", "Diện tích"],
      ["A01", "A1", "", "61,5"],
    ]);
    expect(stepOneNotes(book, at(0)).brokenHeaders).toEqual([]);
  });

  it("(14b) a dropped column shifts the number the column step gives the next one", async () => {
    // Column B has no name and no value: the column step never sees it, so column D is its «Cột 3».
    const book = await one([
      ["Mã căn", "", "Toà", "", "Giá bán"],
      ["A01", "", "A1", "6", "3 tỷ"],
    ]);
    expect(stepOneNotes(book, at(0)).brokenHeaders).toEqual([
      { column: 3, written: "", shownAs: "Cột 3", borrowedFrom: null },
    ]);
  });

  it("(15) a name borrowed from a sheet of the same shape: the name and the sheet borrowHeaders gives", async () => {
    const book = await bookOf([
      { name: "Toà A", rows: [["Mã căn", "Toà", "", "Diện tích", "Giá bán"], unit(1), unit(2)] },
      { name: "Toà B", rows: [HEAD, unit(3), unit(4)] },
    ]);
    const lent = borrowHeaders(book, at(0));
    expect(lent.headers[2]).toBe("Tầng");
    expect(stepOneNotes(book, at(0)).brokenHeaders).toEqual([
      { column: 2, written: "", shownAs: lent.headers[2], borrowedFrom: "Toà B" },
    ]);
  });

  it("(16) another header row: the notes are worked out from the new row", async () => {
    const book = await one([
      ["Mã căn", "", "Tầng"],
      ["Mã", "Toà", "12"],
      ["A01", "A1", "6"],
      ["A02", "A2", "#N/A"],
    ]);
    const first = stepOneNotes(book, at(0));
    expect(first.brokenHeaders.map((b) => b.column)).toEqual([1]);
    expect(first.errors).toEqual([{ error: "#N/A", count: 1 }]);
    const second = stepOneNotes(book, at(1));
    expect(second.brokenHeaders.map((b) => [b.column, b.written])).toEqual([[2, "12"]]);
    expect(second.errors).toEqual([{ error: "#N/A", count: 1 }]);
  });
});

describe("the fixture of 28 columns the browser test reads", () => {
  async function fixture(file: string) {
    const r = await readBook(new Blob([readFileSync(join(DIR, file))]), file);
    if (!r.ok) throw new Error(r.problem);
    const shape = defaultShape(r.book, ROW_LIMIT);
    if (!shape) throw new Error("no shape");
    return { book: r.book, shape };
  }

  it("counts every error under the header, in the order of the list, and the sum matches the table", async () => {
    const { book, shape } = await fixture("nhieu-cot.csv");
    expect(shape.headerRow).toBe(2);
    expect(stepOneNotes(book, shape).errors).toEqual([
      { error: "#REF!", count: 1 },
      { error: "#N/A", count: 1 },
      { error: "#VALUE!", count: 4 },
    ]);
    const sum = stepOneNotes(book, shape).errors.reduce((n, e) => n + e.count, 0);
    expect(sum).toBe(errorCellsOf(book, shape));
  });

  it("names the two header cells that name no column, with the name the column step shows", async () => {
    const { book, shape } = await fixture("nhieu-cot.csv");
    expect(stepOneNotes(book, shape).brokenHeaders).toEqual([
      { column: 5, written: "", shownAs: "Cột 6", borrowedFrom: null },
      { column: 21, written: "Column 22", shownAs: "Column 22", borrowedFrom: null },
    ]);
    const table = tableOfShape(book, shape);
    expect(table.headers[5]).toBe("");
    expect(table.headers[21]).toBe("Column 22");
  });
});

describe("the sentence under the error lines (E6, grading round 1)", () => {
  it("names the company by its label, never by a word written in the copy", async () => {
    const real = await vi.importActual<typeof import("@/modules/company-config")>(
      "@/modules/company-config",
    );
    vi.resetModules();
    vi.doMock("@/modules/company-config", () => ({
      ...real,
      label: (c: Parameters<typeof real.label>[0], o?: Parameters<typeof real.label>[1]) =>
        c === "Company" ? "Đơn Vị Thử" : real.label(c, o),
    }));
    try {
      const { FILE_WORDS } = await import("@/modules/imports/ui/file-words");
      expect(FILE_WORDS.errorsWhy(), "company word written in the copy").toContain("đơn vị thử");
    } finally {
      vi.doUnmock("@/modules/company-config");
      vi.resetModules();
    }
  });

  it("says exactly three things, one sentence each, in the order of the criterion", () => {
    const said = W.errorsWhy()
      .split(/(?<=\.)\s+/)
      .map((s) => s.trim());
    expect(said, "not three sentences").toHaveLength(3);
    expect(said[0]).toMatch(/^Đây là lỗi trong tệp, không phải lỗi của .+ hay quyền của bạn\.$/);
    expect(said[1]).toMatch(/để trống các ô này .* giữ chữ gốc/);
    expect(said[2]).toMatch(/sửa trong Excel rồi chọn lại tệp\.$/);
  });
});
