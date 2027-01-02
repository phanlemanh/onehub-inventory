// The snapshots of older code are compared through asBeforeTheWait. It may hide the three marks of a press and nothing
// else, or a snapshot would stay green while the import changed.
import { expect, it } from "vitest";

import type { ColumnMatch, MarkedTable } from "@/modules/imports";

import { asBeforeTheWait } from "./cot-cho";

const kept: ColumnMatch = {
  index: 0,
  header: "Lời nhắn",
  target: { newField: { name: "Lời nhắn", kind: "text", options: [] } },
  mark: "fixed",
  why: "chosen",
  learnLabel: null,
  pressed: true,
};
const chosen: ColumnMatch = {
  ...kept,
  index: 1,
  header: "Giá",
  target: { standard: "Listing.listPrice" },
};
delete chosen.pressed;
const table = {
  columns: [kept, chosen],
  createCount: 2,
  questions: [],
  customFields: { room: 19, names: {} },
} as unknown as MarkedTable;
const { pressed: _, ...older } = kept;
const snapshot = {
  columns: [{ ...older, why: "new-field" }, chosen],
  createCount: 2,
  questions: [],
};

it("hides the press, its reason and the list of the company's fields", () => {
  expect(asBeforeTheWait(table)).toEqual(snapshot);
});

it.each<[string, Partial<MarkedTable>]>([
  ["a count", { createCount: 1 }],
  ["a question", { questions: [{ kind: "unit-missing", codes: ["A"], cells: 1 }] }],
  ["the field of a kept column", { columns: [{ ...kept, target: { skip: true } }, chosen] }],
  ["the mark of a kept column", { columns: [{ ...kept, mark: "keep" }, chosen] }],
  ["another reason of a pressed column", { columns: [{ ...kept, why: "template" }, chosen] }],
  ["the reason of a column nobody pressed", { columns: [kept, { ...chosen, why: "template" }] }],
])("lets %s show", (_, change) => {
  expect(asBeforeTheWait({ ...table, ...change })).not.toEqual(snapshot);
});
