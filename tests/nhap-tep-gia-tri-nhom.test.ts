// E1 of NT-C2 (nap-tep-gia-tri-theo-nhom): a cell reads by the group of its spelling, the spellings of one value make one
// question, and a free text of a standard field takes its group's spelling. Cases are written before the code.
import { describe, expect, it } from "vitest";

import { label } from "@/modules/company-config";
import { markTable, NO_CHOICES, type LayerView } from "@/modules/imports";

const TODAY = "2026-12-18";
const BASE: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const WITH_ALIAS: LayerView = {
  ...BASE,
  aliases: [{ field: "Unit.propertySubType", raw: "LK", value: "Townhouse" }],
};

const ctx = (rows: string[][], layer: LayerView = BASE) => ({
  layer,
  today: TODAY,
  units: new Map(
    rows.map((r) => [
      r[0]!.toLowerCase(),
      { kind: "catalog" as const, via: "catalog" as const, unitKeys: [`k-${r[0]}`] },
    ]),
  ),
  listed: new Set<string>(),
});

const subTypeHeader = label("PropertySubType");

describe("a cell reads by the group of its spelling (AC-1)", () => {
  it("the company's spelling with marks around it reads as the company's spelling", () => {
    const rows = [
      ["A-1", "LK."],
      ["A-2", "Lk-"],
      ["A-3", "LK GÓC"],
    ];
    const t = markTable(
      { headers: ["Mã căn", subTypeHeader], rows },
      ctx(rows, WITH_ALIAS),
      NO_CHOICES,
    );
    const got = t.cells.map((r) => [r[1]!.mark, r[1]!.value, r[1]!.why]);
    expect(got).toEqual([
      ["fixed", "Townhouse", "company-alias"],
      ["fixed", "Townhouse", "company-alias"],
      ["ask", null, "unknown-value"],
    ]);
  });

  it("a standard word written with marks reads as the standard word", () => {
    const word = label("SubTypeTownhouse");
    const rows = [["A-1", `${word.replace(" ", "-")}.`]];
    const t = markTable({ headers: ["Mã căn", subTypeHeader], rows }, ctx(rows), NO_CHOICES);
    expect([t.cells[0]![1]!.mark, t.cells[0]![1]!.value, t.cells[0]![1]!.why]).toEqual([
      "fixed",
      "Townhouse",
      "standard-folded",
    ]);
  });
});
