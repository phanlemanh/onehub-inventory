// Row DT-9 (ma-can-khong-co-day), the grid grouped by building with units in none. Filter of
// _acceptance/ma-can-khong-co-day/rang/chay.sh: «nhom» — E7, the group half: which group each row is in, by an answer
// written beforehand, and that a grid without the new option groups as before. Sample names only: [MAU].
import { describe, expect, it } from "vitest";

import { sampleInventoryRows } from "@/app/(app)/inventory-sample-rows";
import type { GridRow } from "@/components/candidate/data-region";
import { GROUP_ID_PREFIX, groupRows, rowNumbers } from "@/components/candidate/grid-view";
import {
  COMPLEX_FIELD,
  INVENTORY_FIELDS,
  INVENTORY_GROUP_BY,
  inventoryColumns,
  placeGroupOf,
  type InventoryHeaders,
} from "@/modules/listings/ui/inventory-rows";

const COLUMN = inventoryColumns({
  ...Object.fromEntries(INVENTORY_FIELDS.map((f) => [f, f])),
  [COMPLEX_FIELD]: COMPLEX_FIELD,
} as unknown as InventoryHeaders).find((c) => c.field === INVENTORY_GROUP_BY)!;

const P = "[MAU] Dự án P";
const Q = "[MAU] Dự án Q";
const A = "[MAU] Khu A";
const B = "[MAU] Khu B";

const row = (
  id: string,
  project: string | null,
  complex: string | null,
  building: string | null,
): GridRow =>
  ({
    id,
    "Listing.subdivisionName": project,
    [COMPLEX_FIELD]: complex,
    "Listing.buildingName": building,
  }) as GridRow;

const ROWS: GridRow[] = [
  row("pa1", P, A, ""),
  row("qa1", Q, A, null),
  row("pb1", P, B, " "),
  row("k1", P, B, "LK01"),
  row("p1", P, null, ""),
  // An apartment waiting for the catalog: its project is known, its building is not written.
  row("wait", Q, null, null),
  row("lost", null, null, ""),
  // A complex named as a building of the same project (Review Focus 2).
  row("s-in", P, null, "S1"),
  row("s-none", P, "S1", ""),
  row("pa2", P, A, ""),
];

const read = (rows: readonly GridRow[], all: readonly GridRow[] = rows) =>
  groupRows(rows, COLUMN, placeGroupOf(all)).map((g) => [
    g.label,
    g.named ?? false,
    g.rows.map((r) => r.id),
  ]);

describe("nhom (E7)", () => {
  it("nhom: a unit in no building is in the group of its complex, else its project; none known stays last", () => {
    expect(read(ROWS), "two projects share one group").toEqual([
      ["LK01", false, ["k1"]],
      ["S1", false, ["s-in"]],
      [P, true, ["p1"]],
      [Q, true, ["wait"]],
      [`${A} · ${P}`, true, ["pa1", "pa2"]],
      [`${A} · ${Q}`, true, ["qa1"]],
      [B, true, ["pb1"]],
      ["S1", true, ["s-none"]],
      ["", false, ["lost"]],
    ]);
  });

  it("nhom: every group has its own id, also a complex named as a building, and the numbers run on", () => {
    const groups = groupRows(ROWS, COLUMN, placeGroupOf(ROWS));
    expect(new Set(groups.map((g) => g.id)).size, "two groups share one id").toBe(groups.length);
    for (const g of groups) expect(g.id.startsWith(GROUP_ID_PREFIX)).toBe(true);
    // A building whose name is another group's key is still its own group.
    const key = placeGroupOf(ROWS)(ROWS[0]!)!.key;
    const odd = [...ROWS, row("odd", P, null, key)];
    const all = groupRows(odd, COLUMN, placeGroupOf(odd));
    expect(new Set(all.map((g) => g.id)).size, "two groups share one id").toBe(all.length);
    expect([...rowNumbers(groups).values()]).toEqual(ROWS.map((_, i) => i + 1));
  });

  it("nhom: a group keeps its name and id while a filter hides the other project's rows", () => {
    const shown = ROWS.filter((r) => r["Listing.subdivisionName"] === P);
    expect(read(shown, ROWS).map(([label]) => label)).toContain(`${A} · ${P}`);
    const id = (rows: readonly GridRow[]) =>
      groupRows(rows, COLUMN, placeGroupOf(ROWS)).find((g) => g.label === `${A} · ${P}`)!.id;
    expect(id(shown)).toBe(id(ROWS));
  });

  it("nhom: names that differ only by spaces are one group", () => {
    const spaced = [row("a", P, A, ""), row("b", ` ${P} `, A.replace(" ", "  "), "")];
    expect(read(spaced)).toEqual([[A, true, ["a", "b"]]]);
  });

  it("nhom: without the option the groups are those of before: the units in no building in one, last", () => {
    // The answer is the one groupRows gave at the commit this branch left main; a blank name was a group of its own.
    expect(groupRows(ROWS, COLUMN)).toEqual([
      { id: "nhom: ", label: " ", rows: [ROWS[2]] },
      { id: "nhom:LK01", label: "LK01", rows: [ROWS[3]] },
      { id: "nhom:S1", label: "S1", rows: [ROWS[7]] },
      { id: "nhom:", label: "", rows: ROWS.filter((r) => !["k1", "s-in", "pb1"].includes(r.id)) },
    ]);
    // A company whose units all stand in a building sees no difference with it either.
    const flats = sampleInventoryRows() as GridRow[];
    expect(groupRows(flats, COLUMN, placeGroupOf(flats))).toEqual(groupRows(flats, COLUMN));
  });
});
