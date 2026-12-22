// Row NT-J (nap-tep-ai-gia-tri): the 46 words an import reads by itself in three columns, and the words it leaves to a
// person. Both lists are typed here by hand from the design, never read from the code; every case goes through markTable
// on a sheet with a note column, so a cell of several parts splits as it does for a person.
import { describe, expect, it } from "vitest";

import { fold } from "@/modules/company-config";
import {
  markTable,
  NO_CHOICES,
  type Choices,
  type LayerView,
  type MarkedTable,
} from "@/modules/imports";
import { FORMULA_ERRORS } from "@/modules/imports/cell-readers";
import { NOTE_HEADER } from "@/modules/imports/known-words";
import { SHARED_WORDS } from "@/modules/imports/shared-words";
import { pasteTable, pasteVerdicts } from "@/modules/imports/ui/paste-add-plan";

const LAYER: LayerView = {
  labels: [],
  fields: [{ code: "ghi_chu", name: NOTE_HEADER, kind: "text", options: [] }],
  aliases: [],
  templates: [],
};
const CODE = "Mã căn";
const FURNISHED = "Nội thất";
const KIND = "Loại căn";
const FACES = "Hướng";
const STATUS = "Trạng thái";
const LEGAL = "Pháp lý";

const TARGET = {
  [FURNISHED]: "Listing.furnished",
  [KIND]: "Unit.propertySubType",
  [FACES]: "Unit.directionFaces",
  [STATUS]: "Listing.standardStatus",
  [LEGAL]: "Listing.legalStatus",
  Phí: "Listing.feeInclusion",
} as const;

/** A sheet marked with each column on its field, as a person who matched the columns sees it. */
function mark(
  headers: string[],
  rows: string[][],
  choices: Partial<Choices> = {},
  layer = LAYER,
): MarkedTable {
  const named = [CODE, ...headers, NOTE_HEADER];
  const table = rows.map((r, i) => [`A-${i}`, ...r, ""]);
  const columns = Object.fromEntries(
    headers.flatMap((h, i) =>
      h in TARGET ? [[i + 1, { target: { standard: TARGET[h as keyof typeof TARGET] } }]] : [],
    ),
  );
  return markTable(
    { headers: named, rows: table },
    {
      layer,
      today: "2026-12-22",
      units: new Map(
        table.map((r) => [
          fold(r[0]!),
          { kind: "catalog" as const, via: "catalog" as const, unitKeys: [`k-${r[0]}`] },
        ]),
      ),
      listed: new Set(),
    },
    { ...NO_CHOICES, ...choices, columns: { ...columns, ...choices.columns } },
  );
}
const cell = (header: string, raw: string, layer = LAYER) =>
  mark([header], [[raw]], {}, layer).cells[0]![1]!;

const F = "Furnished";
const U = "Unfurnished";
const HOUSE = "Single Family Residence";
const CONDO = "Condominium";
const PLOT = "Unimproved Land";
/** The design's table, word by word: column, the word as a sheet writes it, the value it reads as. */
const WORDS: readonly (readonly [string, string, string])[] = [
  [FURNISHED, "Đầy đủ", F],
  [FURNISHED, "Full", F],
  [FURNISHED, "Fully", F],
  [FURNISHED, "Fully furnished", F],
  [FURNISHED, "Partly", "Partially"],
  [FURNISHED, "Part", "Partially"],
  [FURNISHED, "Không", U],
  [FURNISHED, "No", U],
  [FURNISHED, "None", U],
  [FURNISHED, "Bare", U],
  [FURNISHED, "Unfurnished", U],
  [FURNISHED, "Thô", U],
  [KIND, "Villa", HOUSE],
  [KIND, "Twin villa", HOUSE],
  [KIND, "Biệt thự đơn lập", HOUSE],
  [KIND, "Biệt thự song lập", HOUSE],
  [KIND, "Townhouse", "Townhouse"],
  [KIND, "Nhà phố liền kề", "Townhouse"],
  [KIND, "Apartment", CONDO],
  [KIND, "Apt", CONDO],
  [KIND, "Penthouse", CONDO],
  [KIND, "Studio", CONDO],
  [KIND, "Land", PLOT],
  [KIND, "Đất nền", PLOT],
  [FACES, "South", "Nam"],
  [FACES, "North", "Bắc"],
  [FACES, "East", "Đông"],
  [FACES, "West", "Tây"],
  [FACES, "South East", "Đông Nam"],
  [FACES, "North East", "Đông Bắc"],
  [FACES, "South West", "Tây Nam"],
  [FACES, "North West", "Tây Bắc"],
  [FACES, "SE", "Đông Nam"],
  [FACES, "NE", "Đông Bắc"],
  [FACES, "SW", "Tây Nam"],
  [FACES, "NW", "Tây Bắc"],
  [FACES, "E", "Đông"],
  [FACES, "W", "Tây"],
  [FACES, "S", "Nam"],
  [FACES, "ĐN", "Đông Nam"],
  [FACES, "ĐB", "Đông Bắc"],
  [FACES, "TN", "Tây Nam"],
  [FACES, "TB", "Tây Bắc"],
  [FACES, "Đ", "Đông"],
  [FACES, "T", "Tây"],
  [FACES, "B", "Bắc"],
];
const bare = (word: string) =>
  word.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "D");

describe("AC-1 · a word of the table is read in its own column", () => {
  it("the table holds exactly the 46 words written here", () => {
    expect(WORDS).toHaveLength(46);
    expect(Object.values(SHARED_WORDS).flatMap((w) => Object.keys(w))).toHaveLength(WORDS.length);
  });

  it.each(WORDS)("%s: «%s» reads as %s, written four ways", (header, word, value) => {
    for (const raw of [word.toLowerCase(), word.toUpperCase(), bare(word), ` ${word}. `]) {
      const c = cell(header, raw);
      expect([raw, c.mark, c.value], `word of the table still asked: ${word}`).toEqual([
        raw,
        "fixed",
        value,
      ]);
    }
    expect(mark([header], [[word]]).questions.filter((q) => q.kind === "value")).toEqual([]);
  });

  it.each(WORDS)("%s: «%s» is not read in another closed column", (header, word) => {
    for (const other of [FURNISHED, KIND, FACES, STATUS].filter((h) => h !== header))
      expect([other, cell(other, word).mark], `word read in another column: ${word}`).toEqual([
        other,
        "ask",
      ]);
  });

  it("a cell of several parts ends as the same cell with the standard word", () => {
    const outcome = (raw: string) => {
      const t = mark([FURNISHED], [[raw]]);
      return [t.cells[0]![1]!.value, t.rows[0]!.note, t.rows[0]!.proposal];
    };
    expect(outcome("Full, view hồ")).toEqual(outcome("Đầy đủ nội thất, view hồ"));
    expect(outcome("Full, view hồ")).toEqual([F, "view hồ", undefined]);
    expect(outcome("Full - đã bán")).toEqual([F, undefined, "sold"]);
    expect(cell(FACES, "ĐN/TN").mark, "two directions were taken for one").toBe("ask");
  });

  it("the company's own meaning stands over the table, however the cell writes the word", () => {
    const layer: LayerView = {
      ...LAYER,
      aliases: [{ field: "Listing.furnished", raw: "Full", value: "Partially" }],
    };
    for (const raw of ["Full", "FULL.", "full"]) {
      const c = cell(FURNISHED, raw, layer);
      expect([c.value, c.why], "shared word beat the company word").toEqual([
        "Partially",
        "company-alias",
      ]);
    }
  });

  it("the company's own field of the same name keeps its own options", () => {
    const layer: LayerView = {
      ...LAYER,
      fields: [
        ...LAYER.fields,
        {
          code: "huong_rieng",
          name: "Hướng riêng",
          kind: "single_select",
          options: ["Nam", "Bắc"],
        },
      ],
    };
    const t = mark(
      ["Hướng riêng"],
      [["South"]],
      {
        columns: { 1: { target: { custom: "huong_rieng" } } },
      },
      layer,
    );
    expect([t.cells[0]![1]!.mark, t.cells[0]![1]!.value]).toEqual(["ask", null]);
  });
});

describe("AC-4 · a word left out of the table is read as before", () => {
  it.each([
    [KIND, ["LK", "LK góc", "LK-XK", "NP", "SH", "SL", "TL", "House"]],
    ["Phí", ["Đã gồm", "Chưa gồm"]],
    [FACES, ["N"]],
    [FURNISHED, ["Cơ bản", "CB"]],
  ])("%s still asks %j", (header, words) => {
    for (const word of words)
      expect([word, cell(header, word).mark], `word outside the table was read: ${word}`).toEqual([
        word,
        "ask",
      ]);
  });

  const LEFT = ["Còn", "Còn hàng", "Available", "Active"];
  it.each(LEFT)(
    "«%s» never puts a listing on sale, alone, in a sold cell or in a sold row",
    (word) => {
      for (const sold of [undefined, true, false]) {
        const t = mark(
          [STATUS, LEGAL],
          [
            [word, "Sổ hồng"],
            [`${word} - đã bán`, "Sổ hồng"],
            [word, "Sổ hồng, đã bán"],
          ],
          sold === undefined ? {} : { proposals: { sold } },
        );
        expect(
          t.cells.map((r) => r[1]!.value),
          `a sold row went on sale: ${word}`,
        ).not.toContain("Active");
      }
    },
  );

  it.each(LEFT)("a pasted row with «%s» is still held", (word) => {
    const plan = pasteTable(
      [
        { field: "Listing.unitNumber", header: CODE },
        { field: "Listing.standardStatus", header: STATUS },
      ],
      [
        ["A-1", word],
        ["A-2", "Đang bán"],
      ],
    );
    const t = markTable(
      plan,
      { layer: LAYER, today: "2026-12-22", units: new Map(), listed: new Set() },
      plan.choices,
    );
    expect(pasteVerdicts(t).map((v) => v.kind)).toEqual(["blocked", "pending"]);
  });

  it.each(FORMULA_ERRORS)(
    "a formula's error «%s» is no word and asks nothing, in any column",
    (error) => {
      const headers = [FURNISHED, KIND, FACES, STATUS, "Phí"];
      const t = mark(headers, [headers.map(() => error), headers.map(() => error.toLowerCase())]);
      for (const row of t.cells)
        expect(row.slice(1, 1 + headers.length), "a formula's error became a word").toEqual(
          headers.map(() => ({ mark: "keep", value: null, why: "formula-error" })),
        );
      expect(t.questions).toEqual([]);
    },
  );

  it("positive control: the standard word puts it on sale", () => {
    expect(cell(STATUS, "Đang bán").value).toBe("Active");
  });
});
