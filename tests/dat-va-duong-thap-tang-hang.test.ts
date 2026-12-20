// Row DT-8 (dat-va-duong-thap-tang), E1 and E6 at the level of the unit section's rows: which of the eight land and road
// rows each kind shows, how a length and an area read, and that «Diện tích» keeps its row beside the two land areas.
import { describe, expect, it } from "vitest";

import type { ConceptCode } from "../src/generated/labels";
import { label } from "../src/modules/company-config";
import { unitFieldRows } from "../src/modules/listings/ui/unit-fields";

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
