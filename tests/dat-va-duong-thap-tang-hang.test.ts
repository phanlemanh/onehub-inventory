// Row DT-8 (dat-va-duong-thap-tang), E1 and E6 at the level of the unit section's rows: which of the eight land and road
// rows each kind shows, how a length and an area read, and that «Diện tích» keeps its row beside the two land areas.
import { describe, expect, it } from "vitest";

import type { ConceptCode } from "../src/generated/labels";
import { label } from "../src/modules/company-config";
import { feeHeaders } from "../src/app/(app)/inventory-fees";
import { customColumn } from "../src/components/candidate/column-kind";
import { filterRows, sortRows } from "../src/components/candidate/grid-view";
import { LAND_ROAD_FIELDS } from "../src/modules/listings/land-road";
import {
  COMPLEX_FIELD,
  FEE_INCLUSION_FIELD,
  INVENTORY_FIELDS,
  NET_TO_SELLER_FIELD,
  inventoryColumns,
  type InventoryField,
} from "../src/modules/listings/ui/inventory-rows";
import { EMPTY } from "../src/lib/format";
import { shownValue, unitFieldRows } from "../src/modules/listings/ui/unit-fields";

const WORDS = {
  word: (code: ConceptCode, options?: { alt?: boolean }) => label(code, options),
  known: {},
  subTypeValues: {},
};

const LAND = {
  lotSizeArea: 90,
  buildingAreaTotal: 240.5,
  lotWidth: 5.5,
  lotDepth: 16,
  lotShape: "WidensToBack",
  roadFrontageType: "Car Alley",
  roadWidth: 4,
  openSides: 2,
};
const LAND_FIELDS = Object.keys(LAND);

const rowsOf = (propertySubType: string) =>
  unitFieldRows({ propertySubType, livingArea: 72.5, ...LAND }, WORDS);

describe("E1 · AC-1 · the eight rows by kind, a length in metres", () => {
  it.each(["Townhouse", "Single Family Residence"])("a %s shows all eight", (kind) => {
    const shown = rowsOf(kind).map((r) => r.field);
    expect(LAND_FIELDS.filter((f) => !shown.includes(f as never))).toEqual([]);
  });

  it("a town house with none of the eight still shows all eight lines, each «—», as E4 reads after a take-back", () => {
    const rows = unitFieldRows({ propertySubType: "Townhouse", livingArea: 72.5 }, WORDS);
    const missing = LAND_FIELDS.filter((f) => !rows.some((r) => r.field === f));
    if (missing.length > 0) throw new Error(`empty lot field ${missing[0]} left out of the record`);
    for (const f of LAND_FIELDS)
      expect(shownValue(rows.find((r) => r.field === f)!), `${f} shown`).toBe(EMPTY);
  });

  it("a condominium shows none of them", () => {
    const shown = rowsOf("Condominium").map((r) => r.field as string);
    const leaked = LAND_FIELDS.filter((f) => shown.includes(f));
    if (leaked.length > 0) throw new Error(`condominium record shows lot field ${leaked[0]}`);
  });

  it.each([
    ["lotWidth", "5,5 m"],
    ["lotDepth", "16 m"],
    ["roadWidth", "4 m"],
    ["lotSizeArea", "90 m²"],
    ["buildingAreaTotal", "240,5 m²"],
    ["openSides", "2"],
    ["lotShape", label("LotShapeWidensToBack")],
    ["roadFrontageType", label("RoadFrontageCarAlley")],
  ])("%s reads %s", (field, expected) => {
    const row = rowsOf("Townhouse").find((r) => r.field === field);
    if (field === "lotWidth" && row?.value !== expected)
      throw new Error(`lot width reads ${String(row?.value)}, expected 5,5 m`);
    expect(row?.value).toBe(expected);
  });
});

describe("E6 · AC-6 · «Diện tích» keeps its row beside the two land areas", () => {
  it("living area, lot size area and building area total are three rows with their own labels", () => {
    const rows = rowsOf("Townhouse");
    const area = rows.find((r) => r.field === "livingArea");
    if (!area) throw new Error("living area replaced by lot size");
    expect(area).toMatchObject({ label: label("LivingArea"), value: "72,5 m²" });
    expect(rows.find((r) => r.field === "lotSizeArea")?.label).toBe(label("LotSizeArea"));
    expect(rows.find((r) => r.field === "buildingAreaTotal")?.label).toBe(
      label("BuildingAreaTotal"),
    );
  });
});

describe("E6 · the inventory grid adds no column for the land and road values", () => {
  /** The grid as the inventory page asks for it: the eight standard headers, the complex and the fee columns. */
  const headers = {
    ...(Object.fromEntries(INVENTORY_FIELDS.map((f) => [f, f])) as Record<InventoryField, string>),
    [COMPLEX_FIELD]: COMPLEX_FIELD,
  };
  const fields = inventoryColumns(headers, [], feeHeaders()).map((c) => c.field);

  it("keeps the columns it had before the row, in their order", () => {
    expect(fields).toEqual([
      "Listing.unitNumber",
      "Listing.buildingName",
      "Listing.subdivisionName",
      COMPLEX_FIELD,
      "Listing.standardStatus",
      "Listing.listPrice",
      NET_TO_SELLER_FIELD,
      "Unit.livingArea",
      "Unit.bedroomsTotal",
      "Listing.lastConfirmedAt",
      FEE_INCLUSION_FIELD,
    ]);
  });

  it("shows none of the eight on the listing or on the unit, and no length column", () => {
    const land = LAND_ROAD_FIELDS.flatMap((f) => [`Listing.${f}`, `Unit.${f}`]);
    expect(fields.filter((f) => land.includes(f))).toEqual([]);
    const kinds = inventoryColumns(headers, [], feeHeaders()).map((c) => c.kind);
    expect(kinds).not.toContain("length");
  });
});

describe("E6 · a length column filters and sorts as a number, like every number kind", () => {
  const width = customColumn({ code: "lotWidth", header: "Ngang", kind: "length" });
  const rows = [10, 9, 5, 12.5, 2.3, 2.25].map((value, i) => ({
    id: `r${i}`,
    [width.field]: value,
  }));
  const values = (out: readonly Record<string, unknown>[]) => out.map((r) => r[width.field]);

  it("«4-6» keeps a width from 4 to 6 m, not the widths whose text holds «4-6»", () => {
    expect(values(filterRows(rows, [width], { [width.field]: "4-6" }))).toEqual([5]);
  });

  it("sorts 9 before 10 and 2,25 before 2,3, both ways", () => {
    const asc = sortRows(rows, [width], { field: width.field, direction: "asc" });
    expect(values(asc)).toEqual([2.25, 2.3, 5, 9, 10, 12.5]);
    const desc = sortRows(rows, [width], { field: width.field, direction: "desc" });
    expect(values(desc)).toEqual([12.5, 10, 9, 5, 2.3, 2.25]);
  });
});
