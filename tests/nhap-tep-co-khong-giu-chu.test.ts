// nap-tep-co-khong-giu-chu: a cell of an own yes-or-no field gives its yes or no to the field and keeps every other word,
// in the listing's note or in a question about the whole cell (contract AC-1 to AC-6). Written before the code.
import { describe, expect, it } from "vitest";

import { fold, TEXT_VALUE_LIMIT } from "@/modules/company-config";
import { markTable, NO_CHOICES, valueKey, type Choices, type LayerView } from "@/modules/imports";
import { NOTE_HEADER } from "@/modules/imports/known-words";
import { NOTE_PARTS } from "@/modules/imports/split-write";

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
    // The field's name comes from the file's heading, marks and all; the marks never hide its words (round 1, t1).
    { raw: "có ảnh", field: "Có ảnh?", value: true, read: "có ảnh", rest: "" },
    { raw: "chưa có ảnh", field: "Có ảnh!", value: false, read: "chưa có ảnh", rest: "" },
    { raw: "có thực tế", field: "Ảnh (thực tế)", value: true, read: "có thực tế", rest: "" },
    { raw: "có ảnh?", field: "Có ảnh?", value: true, read: "có ảnh?", rest: "" },
    // A mark in the cell is the person's own: «có ảnh?» doubts, and the doubt is never dropped (AC-5).
    { raw: "có ảnh?", field: "Có ảnh", value: true, read: "có", rest: "ảnh?" },
    { raw: "chưa có ảnh?", field: "Có ảnh", value: false, read: "chưa", rest: "chưa có ảnh?" },
    { raw: "có (ảnh)", field: "Có ảnh", value: true, read: "có", rest: "(ảnh)" },
    // A sign that means something is no mark: it stays in the note with its words, and so does a lone mark.
    { raw: "có ảnh 👍", field: "Có ảnh?", value: true, read: "có", rest: "ảnh 👍" },
    { raw: "có 2+1", field: "Có 2 1", value: true, read: "có", rest: "2+1" },
    { raw: "có ?", field: "Có ảnh?", value: true, read: "có", rest: "?" },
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
  // Sale words right after the yes or no word, or after the field's name, with no separator (round 1, t8).
  { cell: "có đã bán", want: { value: true, sold: true } },
  { cell: "Có. Đã bán", want: { value: true, sold: true } },
  { cell: "Không. Đã bán", want: { value: false, sold: true } },
  { cell: "chưa có sổ đã bán", want: { value: false, sold: true } },
  // «đã» of a sale phrase is no yes: the phrase is the sale part, and the field asks unless another part answers it.
  { cell: "đã bán rồi", want: { ask: "wrong-kind" } },
  { cell: "đã sold", want: { ask: "wrong-kind" } },
  { cell: "có đã bán rồi", want: { value: true, sold: true } },
  { cell: "có, đã bán rồi", want: { value: true, sold: true } },
  { cell: "đã bán rồi, có sổ", want: { value: true, sold: true } },
  { cell: "có sổ?", want: { value: true, note: "sổ?", homeless: "ask" } },
  // A no word right before the sale words denies them: no proposal, the words stay in the note.
  { cell: "chưa-sold", want: { value: false, note: "chưa-sold", homeless: "ask" } },
  { cell: "chưa: sold", want: { value: false, note: "chưa: sold", homeless: "ask" } },
  { cell: "có không bán rồi", want: { value: true, note: "không bán rồi", homeless: "ask" } },
  // The no word at the end of a field's name asks about the field and denies nothing.
  {
    cell: "đã sang tên chưa đã bán",
    field: "Đã sang tên chưa",
    want: { value: true, sold: true },
  },
  { cell: "chưa có sold", want: { value: false, note: "chưa có sold", homeless: "ask" } },
  { cell: "chưa sold", want: { value: false, note: "chưa sold", homeless: "ask" } },
  { cell: "không bán rồi", want: { value: false, note: "không bán rồi", homeless: "ask" } },
  { cell: "có sổ đã bán", want: { value: true, sold: true } },
  { cell: "có sổ: đã bán T11/2024", want: { value: true, sold: true } },
  { cell: "k có sổ sold", want: { value: false, sold: true } },
  {
    cell: "có đã bán, chủ đi vắng",
    want: { value: true, note: "chủ đi vắng", sold: true, homeless: "ask" },
  },
  // Sale words among other words are no sale part, as in every column that splits: the words stay together in the note.
  {
    cell: "có 2 ảnh đã bán",
    field: "Có ảnh",
    want: { value: true, note: "2 ảnh đã bán", homeless: "ask" },
  },
  { cell: "có ảnh", field: "Có ảnh?", want: { value: true } },
  { cell: "chưa có ảnh", field: "Có ảnh?", want: { value: false } },
  { cell: "có ảnh, đã bán", field: "Có ảnh?", want: { value: true, sold: true } },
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

describe("markTable yes-no deposit: noted and counted with no separator (round 1, t8)", () => {
  it.each(["có, đã cọc", "có đã cọc", "Có. Đã cọc"])("«%s»", (cell) => {
    const { mark, row } = outcomeOf(cell, "Có sổ", "field", "existing");
    expect([mark.value, mark.deposit, row.proposal ?? null]).toEqual([true, true, null]);
    expect(fold(row.note ?? "")).toContain("da coc");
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

// ---------------------------------------------------------------------------------------------------------------------
// E2: an independent counter. It knows the separators from the contract, not from splitCell: «,» «;» anywhere, «/» unless
// between two digits, a line break, a dash with a space on both sides, the word «và» standing alone; spaces never count.

const DASHES = new Set(["-", "–", "—"]);
const DIGIT = /^\d$/;

/** The characters of a text that are not separators, in order. */
function contentOf(raw: string): string[] {
  const out: string[] = [];
  for (const m of raw.matchAll(/\S+/g)) {
    const token = m[0];
    if (token.normalize("NFC").toLowerCase() === "và") continue;
    if (DASHES.has(token) && m.index > 0 && m.index + token.length < raw.length) continue;
    const chars = [...token];
    chars.forEach((ch, k) => {
      const inDate = ch === "/" && DIGIT.test(chars[k - 1] ?? "") && DIGIT.test(chars[k + 1] ?? "");
      if (inDate || !",;/".includes(ch)) out.push(ch);
    });
  }
  return out;
}

/** A sale phrase as the contract writes it; its characters live in the proposal. */
const SALE = /(đã bán rồi|đã sold|đã bán|bán rồi|sold)( (t ?|tháng )\d{1,2}(\/\d{2,4})?)?/giu;

/** Whether a text is a sale phrase and nothing else, up to the next separator. */
const saleOnly = (text: string): boolean =>
  text
    .split(/[,;\n]/)[0]!
    .trim()
    .replace(SALE, "")
    .trim() === "";

/** A mark that cuts a cell, as the contract lists them. */
const CUT = /[,;\n]|(?<!\d)\/|\/(?!\d)|\s[-–—]\s|(?:^|\s)và(?:\s|$)/iu;

/**
 * Where the no word of a cell stands next to its note (nap-tep-co-khong-doc-dung-nghia, AC-2). «kept»: the note's first
 * part is the no word and what follows it, one unbroken run of the cell with no cut inside, so the word stands in the
 * field and in the note. «dropped»: that run is in the cell and the note left the no word out. «apart»: anything else,
 * and then the no word stands in the field alone.
 */
function noInNote(raw: string, no: string, first: string): "kept" | "dropped" | "apart" {
  if (first === "" || CUT.test(first)) return "apart";
  const head = first.match(/^[\p{L}\d]+/u)?.[0];
  if (head === no && first.length > no.length && raw.includes(first)) return "kept";
  const after = raw.indexOf(no) + no.length;
  const at = raw.indexOf(first, after);
  if (at < 0) return "apart";
  const between = raw.slice(after, at);
  return !CUT.test(between) && !/[\p{L}\d]/u.test(between) ? "dropped" : "apart";
}

/** The five places a character of a yes-or-no cell can land, from the cell's outcome. */
function placesOf(raw: string, field: string): Record<string, string[]> {
  const { mark, row } = outcomeOf(raw, field, "field", "existing");
  if (mark.mark === "ask") return { question: [raw] };
  const read = mark.split ? mark.split.read : raw;
  const words = read.trim().split(/\s+/);
  const note = row.note ? row.note.split(NOTE_PARTS) : [];
  const no = mark.value === false ? noInNote(raw, words[0]!, note[0] ?? "") : "apart";
  expect.soft(no, `no word dropped from the note: ${raw}`).not.toBe("dropped");
  return {
    value: no === "kept" ? [] : [words[0]!],
    fieldName: words.length > 1 ? [words.slice(1).join(" ")] : [],
    note,
    sale: row.proposal === "sold" ? [...raw.matchAll(SALE)].map((m) => m[0]) : [],
  };
}

describe("char count (E2)", () => {
  const cells = MATRIX.map(({ cell, field = "Có sổ" }) => ({ cell, field }));
  let chars = 0;

  it.each(cells)("every character of «$cell» lands in exactly one place", ({ cell, field }) => {
    const places = placesOf(cell, field);
    const want = contentOf(cell);
    const got = Object.values(places).flatMap((texts) => texts.flatMap(contentOf));
    chars += want.length;
    const left = [...got];
    for (const ch of want) {
      const at = left.indexOf(ch);
      expect.soft(at, `char lost: ${cell} ${ch}`).toBeGreaterThanOrEqual(0);
      if (at >= 0) left.splice(at, 1);
    }
    expect.soft(left, `char twice: ${cell}`).toEqual([]);
    // Each place keeps the cell's order: its characters are a run of the cell's own, in order.
    for (const text of Object.values(places).flat())
      expect.soft(cell.includes(text.trim()), `char order: ${cell} «${text}»`).toBe(true);
  });

  it.each(cells)(
    "field-name words stand only where the read part left no note: «$cell»",
    ({ cell, field }) => {
      const { fieldName, value, sale } = placesOf(cell, field);
      if (!fieldName?.length) return;
      const read = `${value![0]} ${fieldName[0]}`;
      const after = cell.slice(cell.indexOf(read) + read.length).trimStart();
      expect(
        after === "" || /^[,;/\n]|^[-–—]\s/u.test(after) || (sale?.length && saleOnly(after)),
        `field-name words split from note: ${cell}`,
      ).toBe(true);
    },
  );

  it.each([
    ["chưa sold", "chưa", "chưa sold", "kept"],
    ["chưa-sold", "chưa", "chưa-sold", "kept"],
    ["chưa sold", "chưa", "sold", "dropped"],
    // Past a cut the no word belongs to the field alone: a note that repeats it counts it twice.
    ["không, khách vắng", "không", "không", "apart"],
    ["không; khách vắng", "không", "không; khách vắng", "apart"],
    ["không, khách vắng", "không", "không khách vắng", "apart"],
    ["không, khách vắng", "không", "khách vắng", "apart"],
    ["k, khách vắng", "k", "khách vắng", "apart"],
  ] as const)("«%s»: the no word «%s» next to the note «%s» is %s", (raw, no, first, want) => {
    expect(noInNote(raw, no, first)).toBe(want);
  });

  it("counted every cell of the matrix", () => {
    expect(chars).toBeGreaterThan(100);
    console.log(`cells=${cells.length} chars=${chars}`);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// E4: a yes-or-no cell holding personal data never splits, asks as a whole, and gives the note no number and no name.

const MASKED = "Nguyễn Văn Mẫu";
const PERSONAL: readonly { name: string; cell: string; masked?: true }[] = [
  { name: "phone in a later part", cell: "Có, 0900 000 001" },
  { name: "phone after the yes word", cell: "có 0900 000 002" },
  { name: "phone written with dots", cell: "Có, gọi 0900.000.003" },
  { name: "a name after an honorific", cell: "Có, chị [Tên] đi vắng" },
  { name: "a twin of a masked cell", cell: "có, nguyễn văn mẫu đi vắng", masked: true },
];
const NUMBER_RUN = /\d[\d .]{7,}\d/;
const holdsName = (text: string) =>
  text.includes("[Tên]") || ` ${fold(text)} `.includes(` ${fold(MASKED)} `);

function personalOutcome(cell: string, masked: boolean) {
  const { headers, rows, layer, choices } = tableFor(cell, "Có sổ", "field", "existing");
  const all = masked ? [["TO-0", MASKED], ...rows] : rows;
  const t = markTable({ headers, rows: all }, ctxOf(all, layer), choices);
  const at = all.length - 1;
  return { mark: t.cells[at]![1]!, row: t.rows[at]! };
}

describe("personal data (E4)", () => {
  it.each(PERSONAL)(
    "$name: no split, the whole cell asks, no personal text in the note",
    ({ cell, masked }) => {
      const { mark, row } = personalOutcome(cell, masked === true);
      expect.soft(mark.split, `personal text in note: ${cell}`).toBeUndefined();
      expect.soft(mark.mark, `personal text in note: ${cell}`).toBe("ask");
      expect.soft(NUMBER_RUN.test(row.note ?? ""), `personal text in note: ${cell}`).toBe(false);
      expect.soft(holdsName(row.note ?? ""), `personal text in note: ${cell}`).toBe(false);
    },
  );

  it("positive control: the same cell without a number or a name splits and keeps a note", () => {
    const { mark, row } = personalOutcome("Có, chủ k nghe máy", false);
    expect([mark.value, row.note]).toEqual([true, "chủ k nghe máy"]);
  });
});
