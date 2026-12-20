// Row BH-6 (_acceptance/bang-hang-loc-nguoi-giu): the keeper column of the inventory and its filter.
// E11 «luoi-khac-giu-nguyen» (AC-10): grids that declare no labels per value behave as they did when the row opened —
// the table in tests/support/luoi-khac-goc.json was recorded on that tree, before the grid learnt labels per value.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { fittedWidthCh, valueColumn } from "@/components/candidate/column-kind";
import { filterOptions } from "@/components/candidate/data-region";
import { filterWords } from "@/components/candidate/filter-words";
import { columnCellText, filterRows, sortRows } from "@/components/candidate/grid-view";

import { observeGrids } from "./support/luoi-khac-quan-sat";

const BASE = JSON.parse(
  readFileSync(new URL("./support/luoi-khac-goc.json", import.meta.url), "utf8"),
) as Record<string, unknown>;

describe("luoi-khac-giu-nguyen (E11)", () => {
  it("every column of the three grids without labels per value shows, lists, sizes and writes as before", () => {
    const now = observeGrids();
    expect(Object.keys(now).length, "cột được quan sát").toBe(15);
    expect(Object.keys(now).sort()).toEqual(Object.keys(BASE).sort());
    for (const key of Object.keys(BASE)) expect(now[key], key).toEqual(BASE[key]);
  });

  it("a column with labels per value shows, lists, sorts and sizes by its labels", () => {
    const column = valueColumn({
      field: "Listing.listAgentKey",
      header: "h:keeper",
      kind: "select",
      valueLabels: { "u-1": "[Tên] B", "u-2": "[Tên] A dài hơn hẳn", nobody: "[Tên] C" },
    });
    const rows = [
      { id: "a", "Listing.listAgentKey": "u-2" },
      { id: "b", "Listing.listAgentKey": "nobody" },
      { id: "c", "Listing.listAgentKey": "u-1" },
      { id: "d", "Listing.listAgentKey": "u-2" },
    ];
    expect(rows.map((r) => columnCellText(column, r["Listing.listAgentKey"]))).toEqual([
      "[Tên] A dài hơn hẳn",
      "[Tên] C",
      "[Tên] B",
      "[Tên] A dài hơn hẳn",
    ]);
    expect(filterOptions(column, rows)).toEqual([
      { value: "u-2", label: "[Tên] A dài hơn hẳn" },
      { value: "nobody", label: "[Tên] C" },
      { value: "u-1", label: "[Tên] B" },
    ]);
    expect(filterWords(column, ["nobody"], {})).toContain("[Tên] C");
    expect(filterWords(column, ["nobody"], {})).not.toContain("nobody");
    expect(
      filterRows(rows, [column], { "Listing.listAgentKey": ["nobody"] }).map((r) => r.id),
    ).toEqual(["b"]);
    expect(
      sortRows(rows, [column], { field: "Listing.listAgentKey", direction: "asc" }).map(
        (r) => r.id,
      ),
    ).toEqual(["a", "d", "c", "b"]);
    // By code the order would be b, c, a, d; by label (A, B, C) it is the one above.
    // The width follows the longest label, as a person column does, not the code.
    expect(fittedWidthCh(column, ["u-1", "u-2", "nobody"])).toBeGreaterThan(
      fittedWidthCh(column, ["u-1"]),
    );
  });
});
