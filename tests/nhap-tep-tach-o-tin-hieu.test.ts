// Step D of NT-C3 (d-20261220T094128Z-16), written before the code: a sale word comes out of every cell of a column that
// splits, two parts read included; every cell of such a column with a «đã cọc» part is counted; a new choice field takes
// its options from the text its cells read once the sale part is out.
import { describe, expect, it } from "vitest";

import { fold } from "@/modules/company-config";
import {
  depositCount,
  NO_CHOICES,
  type CellMark,
  type Choices,
  type LayerView,
} from "@/modules/imports";
import { NOTE_HEADER } from "@/modules/imports/known-words";

import { markKept as markTable } from "./cot-cho";

const TODAY = "2026-12-20";
/**
 * The company has its note field (Task 5, route d′): a sheet with no note column of its own still has a home for the
 * notes, so the cells split as the rule says. A company without one keeps them whole (tests/nhap-tep-tach-o-ghi.test.ts).
 */
const BASE: LayerView = {
  labels: [],
  fields: [{ code: "ghi_chu", name: NOTE_HEADER, kind: "text", options: [] }],
  aliases: [],
  templates: [],
};
const CATALOG = { kind: "catalog" as const, via: "catalog" as const };
const ctxOf = (rows: readonly (readonly string[])[]) => ({
  layer: BASE,
  today: TODAY,
  units: new Map(rows.map((r) => [fold(r[0]!), { ...CATALOG, unitKeys: [`k-${fold(r[0]!)}`] }])),
  listed: new Set<string>(),
});
const gaveOf = (c: CellMark | undefined) =>
  c?.split ? { value: c.value, note: c.split.note, signal: c.split.signal } : ("whole" as const);
const mark = (headers: string[], rows: string[][]) =>
  markTable({ headers, rows }, ctxOf(rows), NO_CHOICES);

const newField = (name: string, kind: "text" | "number"): Choices => ({
  ...NO_CHOICES,
  columns: { 1: { target: { newField: { name, kind, options: [] } } } },
});

const SEPARATORS = [", ", ",", "; ", " / ", "/", " - ", " – ", " — ", "\n", "\r\n", " và "];

describe("two parts read and a sale word: the sale word still comes out (Q4)", () => {
  const cases = SEPARATORS.flatMap((s) => [
    {
      name: `closed ${JSON.stringify(s)}`,
      headers: ["Mã căn", "Loại căn"],
      rows: [["TO-1", `Căn hộ${s}Nhà phố${s}đã bán`]],
      want: { value: null, note: [], signal: "sold" },
    },
    {
      name: `free ${JSON.stringify(s)}`,
      headers: ["Mã căn", "Pháp lý"],
      rows: [
        ["TO-1", `Sổ hồng${s}HĐMB${s}đã bán`],
        ["TO-2", "Sổ hồng"],
        ["TO-3", "HĐMB"],
      ],
      want: { value: `Sổ hồng${s}HĐMB`.trim(), note: [], signal: "sold" },
    },
    {
      name: `building ${JSON.stringify(s)}`,
      headers: ["Mã căn", "Toà"],
      rows: [["TO-1", `Toà A${s}Khu B${s}đã bán`]],
      want: "whole" as const,
    },
    // Shape 5 (S4 round 4): every split kind of E1's column axis, not three of them.
    {
      name: `own field ${JSON.stringify(s)}`,
      headers: ["Mã căn", "Tình trạng căn"],
      rows: [
        ["TO-1", `Hoàn thiện${s}Thô${s}đã bán`],
        ["TO-2", "Hoàn thiện"],
        ["TO-3", "Thô"],
      ],
      choices: newField("Tình trạng căn", "text"),
      // An own field gives up its sale part and keeps the rest as written.
      want: { value: `Hoàn thiện${s}Thô`.trim(), note: [], signal: "sold" },
    },
    {
      name: `number field ${JSON.stringify(s)}`,
      headers: ["Mã căn", "Số tầng cao"],
      rows: [
        ["TO-1", `12${s}14${s}đã bán`],
        ["TO-2", "12"],
        ["TO-3", "14"],
      ],
      choices: newField("Số tầng cao", "number"),
      // The rest reads as today: «12, 14» is no number, so the field has no value for it; written tight, «12,14» is one
      // number with the decimal comma, as the field reads it without a sale word.
      want: { value: s === "," ? 12.14 : null, note: [], signal: "sold" },
    },
    {
      name: `skip ${JSON.stringify(s)}`,
      headers: ["Mã căn", "Pháp lý"],
      rows: [
        ["TO-1", `Sổ hồng${s}HĐMB${s}đã bán`],
        ["TO-2", "Sổ hồng"],
        ["TO-3", "HĐMB"],
      ],
      choices: { ...NO_CHOICES, columns: { 1: { target: { skip: true as const } } } },
      want: "whole" as const,
    },
    {
      name: `code-part ${JSON.stringify(s)}`,
      headers: ["Mã căn", "Dãy"],
      rows: [
        ["S1.06", `S1${s}S2${s}đã bán`],
        ...["S1.01", "S1.02", "S1.03", "S1.04", "S1.05"].map((c) => [c, "S1"]),
      ],
      want: "whole" as const,
    },
    {
      name: `unit code ${JSON.stringify(s)}`,
      headers: ["Pháp lý", "Mã căn"],
      rows: [["Sổ hồng", `TO-1${s}TO-2${s}đã bán`]],
      want: "whole" as const,
    },
  ]);
  it.each(cases)("$name", ({ name, headers, rows, want, ...rest }) => {
    const choices: Choices = ("choices" in rest ? rest.choices : undefined) ?? NO_CHOICES;
    const t = markTable({ headers, rows }, ctxOf(rows), choices);
    expect(gaveOf(t.cells[0]![1]), `a sale word left in: ${name}`).toEqual(want);
    expect(t.rows[0]!.proposal ?? null, `the row's proposal: ${name}`).toBe(
      want === "whole" ? null : "sold",
    );
  });

  it("the cases cross every separator with every column kind of E1", () => {
    const kinds = new Set(cases.map((c) => c.name.slice(0, c.name.indexOf(' "'))));
    expect([cases.length, kinds.size]).toEqual([SEPARATORS.length * 8, 8]);
  });

  it("the rest of a closed cell asks as today, by its own text", () => {
    const t = mark(["Mã căn", "Loại căn"], [["TO-1", "Căn hộ / Nhà phố / đã bán"]]);
    const asked = t.questions.flatMap((q) => (q.kind === "value" ? [[q.raw, q.why]] : []));
    expect([t.cells[0]![1]!.mark, asked]).toEqual(["ask", [["Căn hộ / Nhà phố", "unknown-value"]]]);
  });
});

describe("every cell of a column that splits with a «đã cọc» part is counted (Q5)", () => {
  it("one part, two parts read, a split cell and a masked cell all count; Toà does not", () => {
    const rows = [
      ["TO-1", "đã cọc", "A, đã cọc"],
      ["TO-2", "Căn hộ / Nhà phố, đã cọc", "B"],
      ["TO-3", "Căn hộ, đã cọc", "A"],
      ["TO-4", "Nguyễn Văn Mẫu, đã cọc", "B"],
      ["TO-5", "Căn hộ", "cọc rồi"],
    ];
    const t = mark(["Mã căn", "Loại căn", "Toà"], rows);
    const counted = t.cells.map((r) => r.map((c) => c.deposit === true));
    expect(counted, "a deposit cell left out of the count").toEqual([
      [false, true, false],
      [false, true, false],
      [false, true, false],
      [false, true, false],
      [false, false, false],
    ]);
    expect(depositCount(t)).toBe(4);
  });

  it("a free column whose only deposit cells are one part still counts them", () => {
    const rows = [
      ["TO-1", "đã cọc"],
      ["TO-2", "cọc rồi"],
      ["TO-3", "Sổ hồng"],
    ];
    expect(depositCount(mark(["Mã căn", "Pháp lý"], rows))).toBe(2);
  });

  it("control: a column that never splits counts nothing", () => {
    const rows = [
      ["TO-1", "đã cọc"],
      ["TO-2", "A, đã cọc"],
    ];
    expect(depositCount(mark(["Mã căn", "Toà"], rows))).toBe(0);
  });
});

describe("a new choice field takes the text its cells read (Q8)", () => {
  const rows = [
    ["TO-1", "Thô"],
    ["TO-2", "Thô, đã bán"],
    ["TO-3", "Hoàn thiện"],
    ["TO-4", "Hoàn thiện - đã bán"],
    ["TO-5", "Thô"],
    ["TO-6", "Hoàn thiện"],
  ];

  it("«Thô, đã bán» gives the option «Thô», not one of its own", () => {
    const t = mark(["Mã căn", "Tình trạng căn"], rows);
    const target = t.columns[1]!.target;
    const options = target && "newField" in target ? target.newField.options : null;
    expect(options, "a sale word in a choice").toEqual(["Thô", "Hoàn thiện"]);
  });

  it("each cell reads an option and gives its signal", () => {
    const t = mark(["Mã căn", "Tình trạng căn"], rows);
    expect(t.cells.map((r) => [r[1]!.mark, r[1]!.value, r[1]!.split?.signal ?? null])).toEqual([
      ["keep", "Thô", null],
      ["fixed", "Thô", "sold"],
      ["keep", "Hoàn thiện", null],
      ["fixed", "Hoàn thiện", "sold"],
      ["keep", "Thô", null],
      ["keep", "Hoàn thiện", null],
    ]);
  });

  it("control: a masked cell stays whole, and a column with one is a text field: no choice says a name", () => {
    const masked = [
      ...rows,
      ["TO-7", "Nguyễn Văn Mẫu, đã bán"],
      ["TO-8", "Nguyễn Văn Mẫu, đã bán"],
    ];
    const t = mark(["Mã căn", "Tình trạng căn"], masked);
    const target = t.columns[1]!.target;
    const options = target && "newField" in target ? target.newField.options : [];
    expect([options.includes("Nguyễn Văn Mẫu, đã bán"), t.cells[6]![1]!.split]).toEqual([
      false,
      undefined,
    ]);
    expect(target).toMatchObject({ newField: { kind: "text", options: [] } });
    expect(t.cells[6]![1]!.value).toBe("Nguyễn Văn Mẫu, đã bán");
  });
});
