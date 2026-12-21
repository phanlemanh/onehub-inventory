// nap-tep-co-khong-giu-chu: a cell of an own yes-or-no field gives its yes or no to the field and keeps every other word,
// in the listing's note or in a question about the whole cell (contract AC-1 to AC-6). Written before the code.
import { describe, expect, it } from "vitest";

import { fold, TEXT_VALUE_LIMIT } from "@/modules/company-config";
import { markTable, NO_CHOICES, valueKey, type Choices, type LayerView } from "@/modules/imports";
import { NOTE_HEADER } from "@/modules/imports/known-words";

import {
  NO_WORDS,
  readYesNo,
  readYesNoPart,
  readYesNoWhole,
  YES_WORDS,
} from "@/modules/imports/guess";

describe("readYesNoPart", () => {
  it.each([
    { raw: "có", field: "Có sổ", value: true, read: "có", rest: "" },
    { raw: "k", field: "Có sổ", value: false, read: "k", rest: "" },
    { raw: "có ảnh", field: "Có ảnh", value: true, read: "có ảnh", rest: "" },
    { raw: "chưa có ảnh", field: "Có ảnh", value: false, read: "chưa có ảnh", rest: "" },
    { raw: "CÓ SỔ", field: "Có sổ", value: true, read: "CÓ SỔ", rest: "" },
    { raw: "có.", field: "Có sổ", value: true, read: "có.", rest: "" },
    { raw: "có 2 ảnh", field: "Có ảnh", value: true, read: "có", rest: "2 ảnh" },
    { raw: "có ảnh đẹp", field: "Có ảnh", value: true, read: "có", rest: "ảnh đẹp" },
    {
      raw: "Có, chủ k nghe máy",
      field: "Có sổ",
      value: true,
      read: "Có",
      rest: ", chủ k nghe máy",
    },
    { raw: "  rồi đấy ", field: "Có sổ", value: true, read: "rồi", rest: "đấy" },
  ])("$raw in field «$field» → $value, read «$read», rest «$rest»", ({ raw, field, ...want }) => {
    expect(readYesNoPart(raw, field)).toEqual(want);
  });

  it.each([
    ["chủ nói có", "Có sổ"],
    ["", "Có sổ"],
    [", có", "Có sổ"],
  ])("«%s» does not start with a yes or no word: null", (raw, field) => {
    expect(readYesNoPart(raw, field)).toBeNull();
  });
});

describe("readYesNoWhole", () => {
  it.each([
    ["có ảnh", "Có ảnh", true],
    ["chưa có ảnh", "Có ảnh", false],
    ["có 2 ảnh", "Có ảnh", null],
    ["Có, 0900 000 001", "Có sổ", null],
    ["Có, chủ k nghe máy", "Có sổ", null],
    ["chủ nói có", "Có sổ", null],
  ])("«%s» in field «%s» → %s", (raw, field, want) => {
    expect(readYesNoWhole(raw, field)).toBe(want);
  });

  it("reads every single yes or no word as readYesNo does", () => {
    const words = [...YES_WORDS, ...NO_WORDS];
    expect(words.length).toBeGreaterThan(10);
    for (const word of words) expect(readYesNoWhole(word, "X"), word).toBe(readYesNo(word));
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// The table part (E1, E1b, E1c, E1d): markTable as the preview and every batch call it, for a yes-or-no field the company
// has and one made from the file, under each home a note can have. Each row of MATRIX is one expectation, written first.

const TODAY = "2026-12-22";
const CATALOG = { kind: "catalog" as const, via: "catalog" as const };
const ctxOf = (rows: readonly (readonly string[])[], layer: LayerView) => ({
  layer,
  today: TODAY,
  units: new Map(rows.map((r) => [fold(r[0]!), { ...CATALOG, unitKeys: [`k-${fold(r[0]!)}`] }])),
  listed: new Set<string>(),
});

type Home = "field" | "column" | "none" | "too long";
type Own = "existing" | "new";
const HOMES: readonly Home[] = ["field", "column", "none", "too long"];
const OWNS: readonly Own[] = ["existing", "new"];

/** What a yes-or-no cell should give: its value and note, a sale proposal, or a question about the whole cell. */
type Want =
  | { value: boolean; note?: string; sold?: true }
  | { ask: "wrong-kind" }
  /** A note goes home when there is one; with no home or too long a note, the whole cell asks. */
  | { value: boolean; note: string; sold?: true; homeless: "ask" };

const MATRIX: readonly { cell: string; field?: string; want: Want }[] = [
  { cell: "có", want: { value: true } },
  { cell: "có sổ", want: { value: true } },
  { cell: "k", want: { value: false } },
  { cell: "Có, chủ k nghe máy", want: { value: true, note: "chủ k nghe máy", homeless: "ask" } },
  {
    cell: "có 2 ảnh, thiếu sổ",
    field: "Có ảnh",
    want: { value: true, note: "2 ảnh, thiếu sổ", homeless: "ask" },
  },
  { cell: "có 2 ảnh", field: "Có ảnh", want: { value: true, note: "2 ảnh", homeless: "ask" } },
  { cell: "có ảnh", field: "Có ảnh", want: { value: true } },
  { cell: "Không, đã bán", want: { value: false, sold: true } },
  {
    cell: "có sổ, đã bán, chủ đi vắng",
    want: { value: true, note: "chủ đi vắng", sold: true, homeless: "ask" },
  },
  { cell: "đã bán, có sổ", want: { value: true, sold: true } },
  { cell: "rồi đấy", want: { value: true, note: "đấy", homeless: "ask" } },
  { cell: "chủ nói có", want: { ask: "wrong-kind" } },
  { cell: "chủ k nghe máy, có", want: { ask: "wrong-kind" } },
];

const NOTE_CODE = "ghi_chu";
const FIELD_CODE = "co_khong";

/** One row: the unit code, the yes-or-no cell and, for the column home, the file's own note column. */
function tableFor(cell: string, fieldName: string, home: Home, own: Own) {
  const withColumn = home === "column" || home === "too long";
  const headers = ["Mã căn", fieldName, ...(withColumn ? [NOTE_HEADER] : [])];
  const written = home === "too long" ? "x".repeat(TEXT_VALUE_LIMIT - 3) : "";
  const rows = [["TO-1", cell, ...(withColumn ? [written] : [])]];
  const layer: LayerView = {
    labels: [],
    fields: [
      ...(home === "field"
        ? [{ code: NOTE_CODE, name: NOTE_HEADER, kind: "text" as const, options: [] }]
        : []),
      ...(own === "existing"
        ? [{ code: FIELD_CODE, name: fieldName, kind: "boolean" as const, options: [] }]
        : []),
    ],
    aliases: [],
    templates: [],
  };
  const target =
    own === "existing"
      ? { custom: FIELD_CODE }
      : { newField: { name: fieldName, kind: "boolean" as const, options: [] } };
  const columns: Choices["columns"] = withColumn
    ? {
        1: { target },
        2: { target: { newField: { name: NOTE_HEADER, kind: "text", options: [] } } },
      }
    : { 1: { target } };
  const choices: Choices = { ...NO_CHOICES, columns };
  return { headers, rows, layer, choices };
}

function outcomeOf(cell: string, fieldName: string, home: Home, own: Own, answer?: string) {
  const { headers, rows, layer, choices } = tableFor(cell, fieldName, home, own);
  const answered: Choices = answer
    ? { ...choices, values: { [valueKey(1, cell)]: { value: answer, remember: false } } }
    : choices;
  const t = markTable({ headers, rows }, ctxOf(rows, layer), answered);
  return { mark: t.cells[0]![1]!, row: t.rows[0]! };
}

describe("markTable yes-no matrix (E1)", () => {
  for (const { cell, field = "Có sổ", want } of MATRIX)
    for (const home of HOMES)
      for (const own of OWNS)
        it(`«${cell}» in «${field}», note home ${home}, ${own} field`, () => {
          const { mark, row } = outcomeOf(cell, field, home, own);
          const homeless = home === "none" || home === "too long";
          const asks = "ask" in want || ("homeless" in want && homeless);
          if (asks) {
            expect.soft(mark.mark, `yes-no read without a question: ${cell}`).toBe("ask");
            expect.soft(mark.value, `yes-no guessed from inner word: ${cell}`).toBeNull();
            expect.soft(row.note ?? "", `yes-no rest lost: ${cell}`).toBe("");
            return;
          }
          expect.soft(mark.mark, `yes-no rest lost: ${cell}`).not.toBe("ask");
          expect.soft(mark.value, `${cell}`).toBe(want.value);
          const note = "note" in want ? want.note : "";
          expect
            .soft(row.note ?? "", note ? `yes-no rest lost: ${cell}` : `field-name words noted`)
            .toBe(note);
          expect.soft(row.proposal ?? null, `${cell} proposal`).toBe(want.sold ? "sold" : null);
          expect.soft(row.statusTaken, `status changed without a person`).toBeUndefined();
        });
});

describe("a whole-cell question is answered by the whole cell (AC-3)", () => {
  it.each(OWNS)("%s field: the answer reaches the field under valueKey(column, cell)", (own) => {
    const { mark } = outcomeOf("Có, chủ k nghe máy", "Có sổ", "none", own, "true");
    expect(mark.value).toBe(true);
    expect(mark.mark).not.toBe("ask");
  });
});

describe("one-word cells read as on main 51ea28c0a (E1d)", () => {
  // Copied from markTable at the base commit for these cells: a yes-or-no word alone or with the field's name words.
  const BASE_51EA28C0A: readonly [string, string, boolean, string][] = [
    ["có", "Có sổ", true, "fixed"],
    ["Có", "Có sổ", true, "fixed"],
    ["k", "Có sổ", false, "fixed"],
    ["có ảnh", "Có ảnh", true, "fixed"],
    ["chưa có ảnh", "Có ảnh", false, "fixed"],
  ];
  it.each(BASE_51EA28C0A)("«%s» in «%s» → %s, %s", (cell, field, value, markWas) => {
    for (const own of OWNS) {
      const { mark, row } = outcomeOf(cell, field, "field", own);
      expect([mark.value, mark.mark, row.note ?? ""]).toEqual([value, markWas, ""]);
    }
  });
});
