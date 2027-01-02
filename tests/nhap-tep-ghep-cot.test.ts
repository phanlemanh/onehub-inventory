// E1 of row NT-B (nap-tep-ghep-cot-theo-chuan, AC-2, AC-6): the value rules of the column step, a matrix written before
// the code, one pinned outcome per case. Exactly 20 cases; the four row-mark cases (17), (20), (21), (24) left with HD4
// at the scope gate (owner, 11/12/2026). Every case calls the real matchColumns on a table built here.
import { describe, expect, it } from "vitest";

import { templateSignature } from "@/modules/company-config";
import {
  markTable,
  matchColumns,
  NO_CHOICES,
  readShape,
  type BookSheet,
  type Choices,
  type ColumnMatch,
  type LayerView,
} from "@/modules/imports";

import { matchKept } from "./cot-cho";

const EMPTY: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const fieldsOf = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    code: `f${i + 1}`,
    name: `Trường có sẵn ${i + 1}`,
    kind: "text" as const,
    options: [],
  }));
const codes = (n: number) =>
  Array.from({ length: n }, (_, k) => `VT${(k % 7) + 1}-${String((k % 30) + 1).padStart(2, "0")}`);
/** A table of `n` rows: the unit code first, then one column per generator. */
const table = (n: number, ...columns: ((k: number) => string)[]) =>
  codes(n).map((code, k) => [code, ...columns.map((g) => g(k))]);
const run = (
  headers: string[],
  rows: string[][],
  layer: LayerView = EMPTY,
  choices: Choices = NO_CHOICES,
): ColumnMatch[] => matchColumns(headers, layer, choices, rows);
/** The field a column goes into: at once, or once «Giữ» is pressed (row nap-tep-cot-la-cho-bam-giu). */
const goesInto = (c: ColumnMatch) => c.target ?? c.proposed;
const kindOf = (c: ColumnMatch) => {
  const to = goesInto(c);
  return to && "newField" in to ? to.newField.kind : null;
};
const standardOf = (c: ColumnMatch) =>
  c.target && "standard" in c.target ? c.target.standard : null;

interface Case {
  id: string;
  name: string;
  check: () => void;
}

const MATRIX: Case[] = [
  {
    id: "1",
    name: "an unnamed column whose values start the unit code is a part of the code, read from the values",
    check: () => {
      const rows = codes(40).map((code) => [code, code.split("-")[0]!]);
      const c = run(["Mã căn", ""], rows)[1]!;
      expect(c.why, "header-only match").toBe("code-part");
      expect(c.mark).toBe("block");
      expect(kindOf(c)).toBe("single_select");
      const pressed = matchKept(["Mã căn", ""], EMPTY, NO_CHOICES, rows)[1]!;
      expect([pressed.why, pressed.mark, kindOf(pressed)]).toEqual([
        "code-part",
        "fixed",
        "single_select",
      ]);
    },
  },
  {
    id: "2",
    name: "a column named «11.5» with values 7–30 is the asking price, read from the values",
    check: () => {
      const c = run(
        ["Mã căn", "11.5"],
        table(40, (k) => String([7, 11.5, 13, 18, 30][k % 5])),
      )[1]!;
      expect(standardOf(c), "broken header kept").toBe("Listing.listPrice");
      expect(c.why).toBe("value-guess");
    },
  },
  {
    id: "3",
    name: "«Phí CN» whose cells the shared value dictionary reads (N, BP) is the fee field, no question",
    check: () => {
      const c = run(
        ["Mã căn", "Phí CN"],
        table(40, (k) => ["N", "N", "BP", "bp", "N"][k % 5]!),
      )[1]!;
      expect(standardOf(c), "header-only match").toBe("Listing.feeInclusion");
      expect(c.mark).toBe("fixed");
      expect(c.why).toBe("value-guess");
    },
  },
  {
    id: "4",
    name: "a column of dates is a new custom field of kind date",
    check: () => {
      const c = run(
        ["Mã căn", "Ngày nhập"],
        table(40, (k) => `2026-0${(k % 9) + 1}-1${k % 9}`),
      )[1]!;
      expect(kindOf(c)).toBe("date");
      expect(c.why).toBe("new-field");
    },
  },
  {
    id: "5",
    name: "a column of có, không, k is a new custom field of kind yes/no",
    check: () => {
      const c = run(
        ["Mã căn", "Có ảnh chưa"],
        table(40, (k) => ["có", "không", "k", "có"][k % 4]!),
      )[1]!;
      expect(kindOf(c)).toBe("boolean");
    },
  },
  {
    id: "6",
    name: "a column of 1–4 repeated is a single-choice field with four options",
    check: () => {
      const c = run(
        ["Mã căn", "Loại"],
        table(40, (k) => String((k % 4) + 1)),
      )[1]!;
      expect(kindOf(c)).toBe("single_select");
      const to = goesInto(c);
      expect(to && "newField" in to ? to.newField.options : []).toEqual(["1", "2", "3", "4"]);
    },
  },
  {
    id: "7",
    name: "a column of 31 distinct words is a text field, not a choice",
    check: () => {
      const c = run(
        ["Mã căn", "Ghi chú"],
        table(62, (k) => `ghi chú số ${k % 31}`),
      )[1]!;
      expect(kindOf(c)).toBe("text");
    },
  },
  {
    id: "8",
    name: "a column of scattered numbers is a number field",
    check: () => {
      const c = run(
        ["Mã căn", "Mã nội bộ"],
        table(40, (k) => String(1000 + k * 37.5)),
      )[1]!;
      expect(kindOf(c)).toBe("number");
    },
  },
  {
    id: "9",
    name: "two standard fields level on the values are one question with the machine's pick first",
    check: () => {
      const c = run(
        ["Mã căn", ""],
        table(40, (k) => String([38, 45, 52.5, 41, 49][k % 5])),
      )[1]!;
      expect(c.mark).toBe("ask");
      expect(c.why).toBe("value-tie");
      expect(c.candidates).toEqual(["Listing.listPrice", "Unit.livingArea"]);
    },
  },
  {
    id: "10",
    name: "a column guessed by values never takes a field a header already holds",
    check: () => {
      const cols = run(
        ["Mã căn", "Giá bán", ""],
        table(
          40,
          (k) => String([9, 11, 13][k % 3]),
          (k) => String([8.5, 10, 12.5][k % 3]),
        ),
      );
      expect(standardOf(cols[1]!)).toBe("Listing.listPrice");
      expect(standardOf(cols[2]!)).not.toBe("Listing.listPrice");
    },
  },
  {
    id: "11",
    name: "a broken header takes the name at its place on a same-shape sheet; another shape does not",
    check: () => {
      // The borrowing happens where the book is read (shape.ts): the server gets the borrowed name as the file's own,
      // and the read table says which column took it from which sheet («why other-sheet» of the screen).
      // «Column1» is broken too: the other sheet names that place «Ghi chú», so it is borrowed (S4-r1 t8).
      const named = ["", "Khu", "Mã căn", "Giá bán", "Ghi chú"];
      const broken = ["", "", "Mã căn", "11.5", "Column1"];
      const rowsOf = (n: number) =>
        codes(n).map((code, k) => [
          String(k + 1),
          code.split("-")[0]!,
          code,
          String([9, 12, 15][k % 3]),
          "x",
        ]);
      const book = (other: string[]): BookSheet[] => [
        { name: "Trang tính1", merges: [], rows: [broken, ...rowsOf(30)] },
        { name: "Trang tính2", merges: [], rows: [other, ...rowsOf(5)] },
      ];
      const t = readShape(book(named), { sheet: 0, headerRow: 0, merged: [] });
      if (!t.ok) throw new Error(t.problem);
      expect(t.headers, "broken header kept").toEqual(["", "Khu", "Mã căn", "Giá bán", "Ghi chú"]);
      // The borrowed list is the screen's «why other-sheet»: which column took its name from which sheet.
      expect(t.borrowed).toEqual([
        { index: 1, sheet: "Trang tính2" },
        { index: 3, sheet: "Trang tính2" },
        { index: 4, sheet: "Trang tính2" },
      ]);
      const cols = run(t.headers, t.rows);
      expect(standardOf(cols[3]!)).toBe("Listing.listPrice");
      expect(cols[3]!.why).toBe("header-dictionary");
      const other = readShape(book([...named, "Tầng"]), { sheet: 0, headerRow: 0, merged: [] });
      if (!other.ok) throw new Error(other.problem);
      expect(other.headers[3]).toBe("11.5");
      expect(other.borrowed).toBeUndefined();
    },
  },
  {
    id: "12",
    name: "18 fields in use and 4 unknown columns: all four wait, none is kept outside a field",
    check: () => {
      const cols = run(
        ["Mã căn", "Lạ 1", "Lạ 2", "Lạ 3", "Lạ 4"],
        table(
          30,
          (k) => `một ${k}`,
          (k) => `hai ${k}`,
          (k) => `ba ${k}`,
          (k) => `bốn ${k}`,
        ),
        { ...EMPTY, fields: fieldsOf(18) },
      );
      expect(cols.slice(1).map((c) => c.why)).toEqual([
        "new-field",
        "new-field",
        "new-field",
        "new-field",
      ]);
      expect(cols.slice(1).map((c) => [c.mark, c.target])).toEqual(
        Array.from({ length: 4 }, () => ["block", null]),
      );
    },
  },
  {
    id: "13",
    name: "tower, floor and stack in three columns compose a code exactly one catalog form reads back",
    check: () => {
      const headers = ["Toà", "Tầng", "Căn", "Giá bán"];
      const rowsOf = (tower: (k: number) => string) =>
        Array.from({ length: 20 }, (_, k) => [
          tower(k),
          String((k % 9) + 2).padStart(2, "0"),
          "03",
          "4.5",
        ]);
      const ok = rowsOf((k) => `A1${k % 3}`);
      const cols = run(headers, ok);
      expect(cols[2]!.why).toBe("composed");
      expect(cols[2]!.target).toEqual({ standard: "unitCode" });
      expect(cols[2]!.composed).toEqual({ tower: 0, floor: 1, stack: 2, joiner: "-" });
      const marked = markTable(
        { headers, rows: ok },
        { layer: EMPTY, today: "2026-12-11", units: new Map(), listed: new Set() },
        NO_CHOICES,
      );
      expect(marked.rows[0]!.unit).toEqual({ newPending: "A10-02-03" });
      // No form reads «Toà lớn-02-03»: nothing composed, the file has no unit code column, the «Mã căn» row asks.
      const bad = run(
        headers,
        rowsOf(() => "Toà lớn"),
      );
      expect(bad[2]!.why).not.toBe("composed");
      expect(
        bad.some((c) => c.target && "standard" in c.target && c.target.standard === "unitCode"),
      ).toBe(false);
      expect(bad[0]!.why).toBe("no-unit-column");
    },
  },
  {
    id: "14",
    name: "a template sharing most headers answers those columns; renamed ones go through the rules; under half, none",
    check: () => {
      const headers = ["Mã căn", "Giá bán", "Phí CN", "Loại", "Ghi chú", "Diện tích"];
      const template = {
        id: "t1",
        signature: templateSignature(headers),
        columns: [
          { standard: "Unit.unitNumber" },
          { standard: "Listing.listPrice" },
          { standard: "Listing.feeInclusion" },
          { skip: true as const },
          { skip: true as const },
          { standard: "Unit.livingArea" },
        ],
      };
      const layer = { ...EMPTY, templates: [template] };
      const renamed = ["Mã căn", "Giá bán", "Phí CN", "Loại", "Ghi chú mới", "DT"];
      const rows = table(
        30,
        (k) => String(10 + (k % 5)),
        (k) => ["N", "BP"][k % 2]!,
        (k) => String((k % 4) + 1),
        (k) => `ghi ${k}`,
        (k) => String(60 + (k % 9)),
      );
      const cols = run(renamed, rows, layer);
      expect(
        cols.slice(0, 4).map((c) => c.why),
        "template not partial",
      ).toEqual(["template", "template", "template", "template"]);
      expect(cols[4]!.why).not.toBe("template");
      expect(cols[5]!.why).not.toBe("template");
      const few = run(["Mã căn", "A", "B", "C", "D", "E"], rows, layer);
      expect(few.filter((c) => c.why === "template")).toHaveLength(0);
    },
  },
  {
    id: "15",
    name: "owner columns are dropped without a question; sending one into a field is blocked; «Ngân hàng» is a field",
    check: () => {
      const headers = ["Mã căn", "SĐT", "Tên chủ", "Xác nhận chủ nhà", "Ngân hàng"];
      const rows = table(
        30,
        (k) => `0900 000 0${String(k).padStart(2, "0")}`,
        () => "[Tên]",
        (k) => (k % 2 ? "đã xác nhận" : ""),
        (k) => (k % 3 ? "Ngân hàng A" : "Ngân hàng B"),
      );
      const cols = run(headers, rows);
      for (const c of cols.slice(1, 4)) {
        expect(c.mark, "owner column asked").toBe("keep");
        expect(c.why).toBe("owner-column");
      }
      expect(cols[4]!.why).toBe("new-field");
      const sent = run(headers, rows, EMPTY, {
        ...NO_CHOICES,
        columns: { 1: { target: { standard: "Listing.listPrice" } } },
      });
      expect(sent[1]!.mark).toBe("block");
      expect(sent[1]!.why).toBe("owner-column");
    },
  },
  {
    id: "16",
    name: "an unnamed column 1, 2, 3… is a row number and dropped; whole numbers out of order are not",
    check: () => {
      const seq = run(
        ["", "Mã căn"],
        codes(30).map((code, k) => [String(k + 1), code]),
      )[0]!;
      expect(seq.why).toBe("sequence");
      expect(seq.target).toEqual({ skip: true });
      const notSeq = run(
        ["", "Mã căn"],
        codes(30).map((code, k) => [String([3, 1, 2][k % 3]), code]),
      )[0]!;
      expect(notSeq.why).not.toBe("sequence");
    },
  },
  {
    id: "18",
    name: "an empty column is dropped as empty",
    check: () => {
      const c = run(
        ["Mã căn", "Trống"],
        table(20, () => ""),
      )[1]!;
      expect(c.why).toBe("empty-column");
      expect(c.target).toEqual({ skip: true });
    },
  },
  {
    id: "19",
    name: "two columns on the asking price block each other; neither writes over the other",
    check: () => {
      const cols = run(
        ["Mã căn", "Giá bán", "Giá bán"],
        table(
          20,
          () => "10",
          () => "12",
        ),
      );
      expect(cols[1]!.mark).toBe("block");
      expect(cols[2]!.mark).toBe("block");
      expect(cols[1]!.why).toBe("same-target");
    },
  },
  {
    id: "22",
    name: "20 fields in use and 2 unknown columns: both wait",
    check: () => {
      const cols = run(
        ["Mã căn", "Lạ 1", "Lạ 2"],
        table(
          20,
          (k) => `một ${k}`,
          (k) => `hai ${k}`,
        ),
        { ...EMPTY, fields: fieldsOf(20) },
      );
      expect(cols.slice(1).map((c) => [c.mark, c.why])).toEqual([
        ["block", "new-field"],
        ["block", "new-field"],
      ]);
    },
  },
  {
    id: "23",
    name: "the company's own label wins as company-label; the preferred label is standard-label",
    check: () => {
      const cols = run(
        ["Mã căn", "Block", "Diện tích"],
        table(
          20,
          () => "A",
          () => "60",
        ),
        { ...EMPTY, labels: [{ concept: "Building", label: "Block" }] },
      );
      expect(cols[1]!.why).toBe("company-label");
      expect(cols[2]!.why).toBe("standard-label");
    },
  },
];

describe("nap-tep-ghep-cot-theo-chuan (E1)", () => {
  it("holds exactly the 20 cases written before the code", () => {
    expect(MATRIX).toHaveLength(20);
  });
  for (const c of MATRIX) {
    it(`(${c.id}) ${c.name}`, c.check);
  }
});
