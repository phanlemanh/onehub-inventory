// E3 of row NT-A (nap-tep-doc-dung-hinh-dang, AC-7): a cell holding a formula's error reads as an empty cell, asks no
// one, blocks nothing, and is kept as written on the import's record. Seven errors × four kinds of column = 28 cases,
// written before the code, plus look-alikes that are not errors.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  FORMULA_ERRORS,
  formulaErrorsOf,
  isFormulaError,
  keptCellsOf,
  NO_CHOICES,
  readTable,
  type Choices,
  type LayerView,
  type UnitFound,
} from "@/modules/imports";

import { markKept as markTable } from "./cot-cho";

const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const HEADERS = ["Mã căn", "Giá", "SĐT chủ", "DT"];
// The owner's phone can only be dropped (Hỏi-12): column 2 is dropped in every case.
const CHOICES: Choices = { ...NO_CHOICES, columns: { 2: { target: { skip: true } } } };
const UNITS = new Map<string, UnitFound>([
  ["c-1", { kind: "catalog", via: "catalog", unitKeys: ["unt_c_1"] }],
  ["c-2", { kind: "catalog", via: "catalog", unitKeys: ["unt_c_2"] }],
]);
/** A row that makes a listing, so a case row never decides alone whether the import can apply. */
const BASE = ["C-2", "4650000000", "0900 000 002", "70"];

const mark = (row: string[]) => {
  const rows = [BASE, row];
  const m = markTable(
    { headers: HEADERS, rows },
    { layer: LAYER, today: "2026-12-10", units: UNITS, listed: new Set() },
    CHOICES,
  );
  return { m, rows, kept: keptCellsOf(m, rows), errors: formulaErrorsOf(m, rows) };
};

describe("o-loi-cong-thuc (E3)", () => {
  for (const e of FORMULA_ERRORS) {
    it(`${e} in a value column: empty, kept as written, no question, apply unchanged`, () => {
      const { m, kept, errors } = mark(["C-1", e, "0900 000 001", "70"]);
      expect(m.cells[1]![1], "formula error asked a person").toEqual({
        mark: "keep",
        value: null,
        why: "formula-error",
      });
      expect(m.questions).toEqual([]);
      expect(m.canApply).toBe(true);
      expect(m.rows[1]!.fate).toBe("create");
      expect(kept).toContainEqual({ row: 1, col: 1, why: "formula-error" });
      expect(errors).toEqual({ cells: 1, unitRows: 0 });
      expect(m.keptCount).toBe(kept.length);
    });

    it(`${e} in the unit code column: the row makes no listing, counted apart, its cells kept`, () => {
      const { m, kept, errors } = mark([e, "4650000000", "0900 000 001", "70"]);
      expect(m.rows[1]!.fate).toBe("blocked");
      expect(m.cells[1]!.some((c) => c.mark === "block")).toBe(false);
      expect(m.canApply).toBe(true);
      expect(m.notCreatedCount).toBe(0);
      expect(errors).toEqual({ cells: 1, unitRows: 1 });
      expect(kept.filter((k) => k.row === 1)).toEqual([
        { row: 1, col: 0, why: "formula-error" },
        { row: 1, col: 1, why: "row-not-created" },
        { row: 1, col: 3, why: "row-not-created" },
      ]);
      expect(m.keptCount).toBe(kept.length);
    });

    it(`${e} in a dropped column: never kept`, () => {
      const { m, kept, errors } = mark(["C-1", "4650000000", e, "70"]);
      expect(kept.some((k) => k.col === 2)).toBe(false);
      expect(errors).toEqual({ cells: 0, unitRows: 0 });
      expect(m.questions).toEqual([]);
      expect(m.keptCount).toBe(kept.length);
    });

    it(`${e} in a column only kept as written: kept with its own reason`, () => {
      const { m, kept, errors } = mark(["C-1", "4650000000", "0900 000 001", e]);
      expect(kept).toContainEqual({ row: 1, col: 3, why: "formula-error" });
      expect(kept).not.toContainEqual({ row: 1, col: 3, why: "unit-attribute" });
      expect(errors).toEqual({ cells: 1, unitRows: 0 });
      expect(m.keptCount).toBe(kept.length);
    });
  }

  it("look-alikes are not errors: they go through the usual rules", () => {
    for (const text of ["#REF", "REF!", "#N/A thêm", "# 5", "#ref!x"]) {
      expect(isFormulaError(text), text).toBe(false);
      const { m } = mark(["C-1", text, "0900 000 001", "70"]);
      expect(m.cells[1]![1]!.why, text).not.toBe("formula-error");
    }
    expect(isFormulaError(" #n/a ")).toBe(true);
  });

  it("nhieu-trang.xlsx through the real preview: every cell with text is a value of its listing or kept as written", async () => {
    const DIR = join(import.meta.dirname, "fixtures", "nhap-excel");
    const t = await readTable(
      new Blob([readFileSync(join(DIR, "hinh-dang", "nhieu-trang.xlsx"))]),
      "nhieu-trang.xlsx",
    );
    if (!t.ok) throw new Error(t.problem);
    const units = new Map<string, UnitFound>(
      t.rows.map((r, i) => [
        r[0]!.trim().toLowerCase(),
        { kind: "catalog", via: "catalog", unitKeys: [`unt_${i}`] },
      ]),
    );
    // The owner's phone can only be dropped (Hỏi-12); that is the one choice a person makes before «Áp» here.
    const phone = t.headers.indexOf("SĐT chủ");
    const choices: Choices = { ...NO_CHOICES, columns: { [phone]: { target: { skip: true } } } };
    const m = markTable(
      t,
      { layer: LAYER, today: "2026-12-10", units, listed: new Set() },
      choices,
    );
    expect(m.createCount, "the preview made no listing").toBe(1_500 - 1);
    const kept = new Set(keptCellsOf(m, t.rows).map((k) => `${k.row}:${k.col}`));
    const unitAt = m.columns.findIndex(
      (c) => c.target && "standard" in c.target && c.target.standard === "unitCode",
    );
    let withText = 0;
    let dropped = 0;
    const lost: string[] = [];
    t.rows.forEach((row, r) =>
      row.forEach((text, j) => {
        if (text.trim() === "") return;
        withText += 1;
        if (j === phone) return void (dropped += 1);
        const cell = m.cells[r]![j]!;
        const used = m.rows[r]!.fate === "create" && (j === unitAt || cell.value !== null);
        if (!used && !kept.has(`${r}:${j}`)) lost.push(`${r + 1}:${t.headers[j]}=${text}`);
      }),
    );
    // The independent count of the answer key, not the reader's.
    expect(withText).toBe(28_500);
    expect(dropped).toBe(t.rows.filter((r) => r[phone]!.trim() !== "").length);
    expect(lost, "cells neither a value nor kept").toEqual([]);
    // The seven formula errors are among the kept cells.
    expect(formulaErrorsOf(m, t.rows).cells).toBe(7);
  });
});
