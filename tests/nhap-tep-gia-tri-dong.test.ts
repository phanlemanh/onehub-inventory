// E2 of row NT-C (nap-tep-doc-dung-gia-tri, AC-6): one unit code on several rows of the file, read by the real
// markTable. The matrix was written before the code.
import { describe, expect, it } from "vitest";

import * as imports from "@/modules/imports";
import {
  keptCellsOf,
  markTable,
  NO_CHOICES,
  valueKey,
  type Choices,
  type LayerView,
  type UnitFound,
} from "@/modules/imports";
import { pasteVerdicts } from "@/modules/imports/ui/paste-add-plan";

const LAYER: LayerView = {
  labels: [],
  fields: [
    { code: "chu", name: "Riêng chữ", kind: "text", options: [] },
    { code: "so", name: "Riêng số", kind: "number", options: [] },
    { code: "ngay", name: "Riêng ngày", kind: "date", options: [] },
    { code: "co", name: "Riêng có không", kind: "boolean", options: [] },
    { code: "chon", name: "Riêng chọn một", kind: "single_select", options: ["A", "B"] },
  ],
  aliases: [],
  templates: [],
};
const ctx = (over: { units?: Map<string, UnitFound>; listed?: Set<string> } = {}) => ({
  layer: LAYER,
  today: "2026-12-17",
  units: over.units ?? new Map<string, UnitFound>(),
  listed: over.listed ?? new Set<string>(),
});

describe("one unit code on several rows", () => {
  type Group = {
    name: string;
    codes: string[];
    units?: [string, UnitFound][];
    listed?: string[];
    skipRows?: number[];
    /** The row picked, counted from 1, sent as the answer of the group. */
    answer?: [string, string];
    /** The fate of each row, and the row the question says is picked (0-based); null when there is no question. */
    fates: string[];
    picked: number | null;
  };
  const catalog = (key: string): UnitFound => ({
    kind: "catalog",
    via: "catalog",
    unitKeys: [key],
  });
  const GROUPS: Group[] = [
    { name: "the same text", codes: ["A-1", "A-1"], fates: ["create", "blocked"], picked: 0 },
    {
      name: "two ways to write one catalog unit",
      codes: ["A-1", "A.1"],
      units: [
        ["a-1", catalog("k-1")],
        ["a.1", catalog("k-1")],
      ],
      fates: ["create", "blocked"],
      picked: 0,
    },
    { name: "new codes by case", codes: ["a-1", " A-1 "], fates: ["create", "blocked"], picked: 0 },
    {
      name: "a pending unit",
      codes: ["A-1", "A-1"],
      units: [["a-1", { kind: "pending", pendingUnitId: "p-1" }]],
      fates: ["create", "blocked"],
      picked: 0,
    },
    {
      name: "three rows",
      codes: ["A-1", "A-1", "B-1", "A-1"],
      fates: ["create", "blocked", "create", "blocked"],
      picked: 0,
    },
    {
      name: "the first row left out",
      codes: ["A-1", "A-1", "A-1"],
      skipRows: [0],
      fates: ["skipped", "create", "blocked"],
      picked: 1,
    },
    {
      name: "a unit with an open listing",
      codes: ["A-1", "A-1", "B-1"],
      units: [["a-1", catalog("k-1")]],
      listed: ["k-1"],
      fates: ["listed", "listed", "create"],
      picked: null,
    },
    {
      name: "the second row picked",
      codes: ["A-1", "A-1"],
      answer: ["A-1", "2"],
      fates: ["blocked", "create"],
      picked: 1,
    },
    {
      name: "an answer outside the group",
      codes: ["A-1", "A-1", "B-1"],
      answer: ["A-1", "3"],
      fates: ["create", "blocked", "create"],
      picked: 0,
    },
    {
      name: "an answer that is no row",
      codes: ["A-1", "A-1"],
      answer: ["A-1", "hai"],
      fates: ["create", "blocked"],
      picked: 0,
    },
  ];
  const run = (g: Group) => {
    const rows = g.codes.map((code, i) => [code, `${4 + i} tỷ`]);
    const choices: Choices = {
      ...NO_CHOICES,
      ...(g.skipRows ? { skipRows: g.skipRows } : {}),
      ...(g.answer
        ? { values: { [valueKey(0, g.answer[0])]: { value: g.answer[1], remember: false } } }
        : {}),
    };
    const t = markTable(
      { headers: ["Mã căn", "Giá chào"], rows },
      ctx({ units: new Map(g.units ?? []), listed: new Set(g.listed ?? []) }),
      choices,
    );
    return { t, rows };
  };

  it("the matrix holds every group written before the code", () => {
    expect(GROUPS).toHaveLength(10);
  });

  it.each(GROUPS)("$name", (g) => {
    const { t, rows } = run(g);
    expect(t.counts.block, "repeated code blocks the file").toBe(0);
    expect(t.rows.map((r) => r.fate)).toEqual(g.fates);
    expect(t.canApply).toBe(true);
    expect(t.createCount).toBe(g.fates.filter((f) => f === "create").length);
    // A row left out for its repeated code is not one «whose code names several units».
    expect(t.notCreatedCount).toBe(0);
    const left = g.fates.flatMap((f, i) => (f === "blocked" ? [i] : []));
    for (const i of left) {
      expect([t.cells[i]![0]!.mark, t.cells[i]![0]!.why]).toEqual(["ask", "duplicate-unit"]);
      expect(keptCellsOf(t, rows).filter((k) => k.row === i)).toEqual([
        { row: i, col: 0, why: "duplicate-unit" },
        { row: i, col: 1, why: "row-not-created" },
      ]);
    }
    const asked = t.questions.filter((q) => (q.kind as string) === "unit-repeated");
    if (g.picked === null) return expect(asked).toEqual([]);
    const group = [g.picked, ...left].toSorted((a, b) => a - b);
    const code = g.codes[group[0]!]!.trim();
    expect(asked).toEqual([
      { kind: "unit-repeated", key: valueKey(0, code), code, rows: group, picked: g.picked },
    ]);
  });

  it("a paste into the grid still leaves the later row out for the same reason", () => {
    const { t } = run(GROUPS[0]!);
    expect(pasteVerdicts(t)).toEqual([
      { kind: "pending" },
      { kind: "blocked", why: "duplicate-unit" },
    ]);
  });

  it("a word in the code column on 200 rows is one question and one listing", () => {
    const rows = Array.from({ length: 200 }, () => ["đã bán", "4 tỷ"]);
    const t = markTable({ headers: ["Mã căn", "Giá chào"], rows }, ctx(), NO_CHOICES);
    expect(t.counts.block, "repeated code blocks the file").toBe(0);
    expect(t.createCount).toBe(1);
    expect(t.questions.filter((q) => (q.kind as string) === "unit-repeated")).toHaveLength(1);
  });

  it("a row left out asks nothing of its own cells", () => {
    const rows = [
      ["A-1", "4 tỷ"],
      ["A-1", "không rõ"],
    ];
    const t = markTable({ headers: ["Mã căn", "Giá chào"], rows }, ctx(), NO_CHOICES);
    expect(t.questions.filter((q) => q.kind === "value")).toEqual([]);
  });

  it("a batch leaves out the rows the whole file left out, not its own", () => {
    const rows = [
      ["A-1", "4 tỷ"],
      ["B-1", "5 tỷ"],
      ["A-1", "6 tỷ"],
    ];
    const headers = ["Mã căn", "Giá chào"];
    const choices = { ...NO_CHOICES, values: { "0|a-1": { value: "3", remember: false } } };
    const whole = markTable({ headers, rows }, ctx(), choices);
    const batch = (from: number, to: number) =>
      markTable(
        { headers, rows: rows.slice(from, to) },
        { ...ctx(), columns: imports.factsAt(whole.columns, from, to - from) },
        choices,
      );
    expect([...batch(0, 2).rows, ...batch(2, 3).rows].map((r) => r.fate)).toEqual(
      whole.rows.map((r) => r.fate),
    );
  });
});

describe("the reasons a person is asked for, summed up", () => {
  it("counts the new reasons only, with at most five row numbers each", () => {
    const rows = [
      ...Array.from({ length: 7 }, (_, i) => [`T-${i}`, "4 tỷ", "1.250"]),
      ["T-0", "4 tỷ", ""],
      ["T-9", "không rõ", ""],
      ["T-10", "40 tỷ", ""],
    ];
    const t = markTable({ headers: ["Mã căn", "Giá chào", "Riêng số"], rows }, ctx(), NO_CHOICES);
    expect(imports.askedReasonsOf(t)).toEqual([
      { why: "price-far", cells: 1, rows: [9] },
      { why: "number-two-ways", cells: 7, rows: [0, 1, 2, 3, 4] },
      { why: "duplicate-unit", cells: 1, rows: [7] },
    ]);
  });
});
