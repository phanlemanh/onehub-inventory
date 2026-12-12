// AC-6 of row 12b (them-can-tren-luoi), found in S4 round 3: a block pasted into the grid's add row names a target for
// every column, and a file template the company learned from a file with the same header row must not answer for it.
// A file import, which leaves its columns open, is still answered by the template.
import { describe, expect, it } from "vitest";

import { label, templateSignature } from "@/modules/company-config";

import { matchColumns, NO_CHOICES, type Choices, type ColumnMatch, type LayerView } from "./mark";
import { guessColumn } from "./guess";
import { markTable } from "./table";
import { TARGET_CONCEPT } from "./targets";
import { pasteTable, skippedColumns, type PasteColumn } from "./ui/paste-add-plan";

/** The grid's columns from the unit code on, under the words the grid shows for them. */
const GRID: PasteColumn[] = [
  { field: "Listing.unitNumber", header: label(TARGET_CONCEPT.unitCode) },
  { field: "Listing.buildingName", header: label(TARGET_CONCEPT["Unit.buildingName"]) },
  { field: "Unit.livingArea", header: label(TARGET_CONCEPT["Unit.livingArea"]) },
  { field: "Unit.bedroomsTotal", header: label(TARGET_CONCEPT["Unit.bedroomsTotal"]) },
  { field: "Listing.listPrice", header: label(TARGET_CONCEPT["Listing.listPrice"]) },
];
const HEADERS = GRID.map((c) => c.header);
const ROWS = [["12A-05", "T1", "75", "2", "5000"]];

/** A template learned from a file whose header row is the grid's own: it writes the tower, the area and the bedrooms. */
const LEARNED: LayerView = {
  labels: [],
  fields: [],
  aliases: [],
  templates: [
    {
      id: "t-file",
      signature: templateSignature(HEADERS),
      columns: [
        { standard: "Unit.unitNumber" },
        { standard: "Unit.buildingName" },
        { standard: "Unit.livingArea" },
        { standard: "Unit.bedroomsTotal" },
        { standard: "Listing.listPrice" },
      ],
    },
  ],
};

const nameOf = (c: ColumnMatch): string =>
  c.target === null
    ? "none"
    : "standard" in c.target
      ? c.target.standard
      : "custom" in c.target
        ? `custom.${c.target.custom}`
        : "skip" in c.target
          ? "skip"
          : "newField";
const read = (choices: Choices) =>
  matchColumns(HEADERS, LEARNED, choices).map((c) => [nameOf(c), c.why]);

describe("a request that pins every column, against a template of the same header row", () => {
  it("control: the template's signature is the grid's header row, and a file import is answered by it", () => {
    expect(read(NO_CHOICES)).toEqual([
      ["unitCode", "template"],
      ["Unit.buildingName", "template"],
      ["Unit.livingArea", "template"],
      ["Unit.bedroomsTotal", "template"],
      ["Listing.listPrice", "template"],
    ]);
  });

  it("the paste's pinned targets win: the tower, the area and the bedrooms are dropped, the code and the price written", () => {
    const plan = pasteTable(GRID, ROWS);
    expect(read(plan.choices)).toEqual([
      ["unitCode", "chosen"],
      ["skip", "chosen"],
      ["skip", "chosen"],
      ["skip", "chosen"],
      ["Listing.listPrice", "chosen"],
    ]);
  });

  it("a file import that chose some columns only keeps the template for every column", () => {
    const some: Choices = {
      ...NO_CHOICES,
      columns: { 1: { target: { skip: true } }, 2: { target: { skip: true } } },
    };
    expect(read(some)).toEqual(read(NO_CHOICES));
  });

  it("a file import whose every column the person chose again keeps the template: the wizard never asks to learn none", () => {
    // What the wizard's column select writes for a column: the target alone, no word on learning its header.
    const all: Choices = {
      ...NO_CHOICES,
      columns: Object.fromEntries(HEADERS.map((_, i) => [i, { target: { skip: true } }])),
    };
    expect(read(all)).toEqual(read(NO_CHOICES));
  });

  it("the preview names the dropped columns from the columns the server answered, with the texts pasted", () => {
    const plan = pasteTable(GRID, ROWS);
    expect(skippedColumns(plan, matchColumns(HEADERS, LEARNED, plan.choices))).toEqual([
      { index: 1, header: HEADERS[1], samples: ["T1"] },
      { index: 2, header: HEADERS[2], samples: ["75"] },
      { index: 3, header: HEADERS[3], samples: ["2"] },
    ]);
    // Break case: a server that answered from the template drops nothing, and the sentence says so instead of repeating
    // what the browser planned.
    expect(skippedColumns(plan, matchColumns(HEADERS, LEARNED, NO_CHOICES))).toEqual([]);
  });
});

// Review Focus 5 of row NT-B's plan (AC-6): a column the template knows keeps the template's field even when its values
// now read as another kind; no question, and a value the field cannot take is kept as written with a reason.
describe("a template wins over the values (NT-B)", () => {
  const headers = ["Mã căn", "Phí"];
  const layer: LayerView = {
    labels: [],
    fields: [],
    aliases: [],
    templates: [
      {
        id: "t-fee",
        signature: templateSignature(headers),
        columns: [{ standard: "Unit.unitNumber" }, { standard: "Listing.feeInclusion" }],
      },
    ],
  };
  const rows = Array.from({ length: 12 }, (_, k) => [
    `A01-1${k % 9}-0${(k % 8) + 1}`,
    `2026-01-0${(k % 9) + 1}`,
  ]);

  it("the fee column stays the fee field, from the template, without a question", () => {
    const c = matchColumns(headers, layer, NO_CHOICES, rows)[1]!;
    expect(c.why).toBe("template");
    expect(c.target).toEqual({ standard: "Listing.feeInclusion" });
    expect(c.mark).not.toBe("ask");
  });

  it("a date in the fee column is kept as written with a reason, not dropped", () => {
    const t = markTable(
      { headers, rows },
      { layer, today: "2026-12-11", units: new Map(), listed: new Set() },
      NO_CHOICES,
    );
    const cell = t.cells[0]![1]!;
    expect(cell.value).toBeNull();
    expect(cell.why).toBeTruthy();
    expect(t.rows[0]!.fate).not.toBe("skipped");
  });
});

describe("legal status read from its short words (NT-B, design §2)", () => {
  const g = (cells: string[]) => guessColumn(cells, { taken: new Set() });
  it("ĐLS, có sổ, chưa sổ, a month after ĐLS: the legal status field", () => {
    expect(g(["chưa sổ", "ĐLS", "có sổ", "ĐLS T12/24", "CHƯA SỔ", "đls"])).toEqual({
      kind: "standard",
      target: "Listing.legalStatus",
    });
    expect(g(["Sổ đỏ", "Sổ hồng", "HĐMB", "sổ hồng"])).toEqual({
      kind: "standard",
      target: "Listing.legalStatus",
    });
  });
  it("«số 5» is a number, not a legal status; a taken legal status is not guessed twice", () => {
    expect(g(["số 5", "số 6", "số 7", "số 8"])).not.toEqual({
      kind: "standard",
      target: "Listing.legalStatus",
    });
    expect(
      guessColumn(["ĐLS", "có sổ", "chưa sổ"], { taken: new Set(["Listing.legalStatus"]) }),
    ).not.toEqual({ kind: "standard", target: "Listing.legalStatus" });
  });
});
