// Row NT-B, GH3 (AC-3): a broken header of the chosen sheet takes the name at its place on a sheet of the same shape.
import { describe, expect, it } from "vitest";

import { borrowHeaders, tableOfShape, type BookSheet } from "./shape";

const sheet = (name: string, headers: string[], rows = 3): BookSheet => ({
  name,
  merges: [],
  rows: [
    headers,
    ...Array.from({ length: rows }, (_, k) => headers.map((_, i) => String(k * 10 + i + 1))),
  ],
});
const NAMED = ["", "Khu", "Mã căn", "DT m2", "Giá bán", "View"];
const BROKEN = ["", "", "Mã căn", "DT m2", "11.5", "View"];
const shape = { sheet: 0, headerRow: 0, merged: [] };

describe("borrowHeaders (GH3)", () => {
  it("a broken header takes the name at the same place on a same-shape sheet, and says which sheet", () => {
    const b = borrowHeaders([sheet("Trang tính1", BROKEN, 20), sheet("Trang tính2", NAMED)], shape);
    expect(b.headers).toEqual(["", "Khu", "Mã căn", "DT m2", "Giá bán", "View"]);
    expect(b.borrowed).toEqual([
      { index: 1, sheet: "Trang tính2" },
      { index: 4, sheet: "Trang tính2" },
    ]);
  });

  it("a name the other sheet also leaves broken is not borrowed (the row-number column stays unnamed)", () => {
    const b = borrowHeaders([sheet("A", BROKEN), sheet("B", NAMED)], shape);
    expect(b.headers[0]).toBe("");
    expect(b.borrowed.map((x) => x.index)).not.toContain(0);
  });

  it("a name the chosen sheet already has elsewhere is not borrowed: no two columns on one name", () => {
    const other = ["", "Mã căn", "Mã căn", "DT m2", "Giá bán", "View"];
    const b = borrowHeaders([sheet("A", BROKEN), sheet("B", other)], shape);
    expect(b.headers[1]).toBe("");
    expect(b.borrowed.map((x) => x.index)).toEqual([4]);
  });

  it("a sheet with another column count is not the same shape: nothing borrowed", () => {
    const b = borrowHeaders([sheet("A", BROKEN), sheet("B", [...NAMED, "Lầu"])], shape);
    expect(b.headers).toEqual(BROKEN);
    expect(b.borrowed).toEqual([]);
  });

  it("fewer than half of the other names in the same places is not the same shape", () => {
    const other = ["", "Khu", "X", "Y", "Giá bán", "Z"];
    const b = borrowHeaders([sheet("A", BROKEN), sheet("B", other)], shape);
    expect(b.borrowed).toEqual([]);
  });

  it("the table of the shape carries the borrowed names and their places in its own columns", () => {
    const t = tableOfShape([sheet("Trang tính1", BROKEN, 20), sheet("Trang tính2", NAMED)], shape);
    expect(t.headers[4]).toBe("Giá bán");
    expect(t.borrowed).toEqual([
      { index: 1, sheet: "Trang tính2" },
      { index: 4, sheet: "Trang tính2" },
    ]);
  });
});
