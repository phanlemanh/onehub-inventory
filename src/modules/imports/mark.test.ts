// AC-6 of row 12b (them-can-tren-luoi), found in S4 round 3: a block pasted into the grid's add row names a target for
// every column, and a file template the company learned from a file with the same header row must not answer for it.
// A file import, which leaves its columns open, is still answered by the template.
import { describe, expect, it } from "vitest";

import { label, templateSignature } from "@/modules/company-config";

import { matchColumns, NO_CHOICES, type Choices, type ColumnMatch, type LayerView } from "./mark";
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
