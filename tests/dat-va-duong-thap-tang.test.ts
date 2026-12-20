// Row DT-8 (dat-va-duong-thap-tang), evals E5 and E7 in units: which of the listing's own value, the catalog unit's and
// the row's road wins for the eight land and road fields (AC-4, AC-5), and which typed values are refused (AC-7). The
// matrices are written before the code; each cell names its expected winner.
import { describe, expect, it } from "vitest";

import {
  effectiveLandRoad,
  LAND_ROAD_FIELDS,
  LAND_SOURCE_OF,
  landRoadFits,
  readLandRoad,
  type CatalogLandRoad,
  type LandRoadField,
  type OwnLandRoad,
  type RowRoad,
} from "../src/modules/listings/land-road";

/** Three fields stand for the eight: the two the row also holds, and one only the unit holds. */
const VALUES = {
  roadWidth: { own: 6, unit: 4, row: 8 },
  roadFrontageType: { own: "City Street", unit: "Car Alley", row: "Motorbike Alley" },
  lotWidth: { own: 5.5, unit: 4.2, row: 9 },
} as const;
type Probe = keyof typeof VALUES;

type Own = "Typed" | "File" | "none";
type Winner = "own" | "unit" | "row" | "none";
/** [field, own value, unit has a value, row has a value, the winner]. 36 cells, fixed here and in E5. */
const CELLS_EXPECTED = 36;
const MATRIX: readonly [Probe, Own, boolean, boolean, Winner][] = [
  ["roadWidth", "Typed", true, true, "own"],
  ["roadWidth", "Typed", true, false, "own"],
  ["roadWidth", "Typed", false, true, "own"],
  ["roadWidth", "Typed", false, false, "own"],
  ["roadWidth", "File", true, true, "own"],
  ["roadWidth", "File", true, false, "own"],
  ["roadWidth", "File", false, true, "own"],
  ["roadWidth", "File", false, false, "own"],
  ["roadWidth", "none", true, true, "unit"],
  ["roadWidth", "none", true, false, "unit"],
  ["roadWidth", "none", false, true, "row"],
  ["roadWidth", "none", false, false, "none"],
  ["roadFrontageType", "Typed", true, true, "own"],
  ["roadFrontageType", "Typed", true, false, "own"],
  ["roadFrontageType", "Typed", false, true, "own"],
  ["roadFrontageType", "Typed", false, false, "own"],
  ["roadFrontageType", "File", true, true, "own"],
  ["roadFrontageType", "File", true, false, "own"],
  ["roadFrontageType", "File", false, true, "own"],
  ["roadFrontageType", "File", false, false, "own"],
  ["roadFrontageType", "none", true, true, "unit"],
  ["roadFrontageType", "none", true, false, "unit"],
  ["roadFrontageType", "none", false, true, "row"],
  ["roadFrontageType", "none", false, false, "none"],
  ["lotWidth", "Typed", true, true, "own"],
  ["lotWidth", "Typed", true, false, "own"],
  ["lotWidth", "Typed", false, true, "own"],
  ["lotWidth", "Typed", false, false, "own"],
  ["lotWidth", "File", true, true, "own"],
  ["lotWidth", "File", true, false, "own"],
  ["lotWidth", "File", false, true, "own"],
  ["lotWidth", "File", false, false, "own"],
  ["lotWidth", "none", true, true, "unit"],
  ["lotWidth", "none", true, false, "unit"],
  // The row holds a road, never a lot: a lot width handed in as the row's is not read.
  ["lotWidth", "none", false, true, "none"],
  ["lotWidth", "none", false, false, "none"],
];

function inputs(field: Probe, own: Own, unit: boolean, row: boolean) {
  const v = VALUES[field];
  const listing: OwnLandRoad =
    own === "none" ? {} : ({ [field]: v.own, [LAND_SOURCE_OF[field]]: own } as OwnLandRoad);
  const catalog: CatalogLandRoad = unit ? ({ [field]: v.unit } as CatalogLandRoad) : {};
  const building = (row ? { [field]: v.row } : {}) as RowRoad;
  return { listing, catalog, building };
}

describe("E5 · AC-4, AC-5 · own over the unit over the row", () => {
  it("the matrix has every cell", () => {
    expect(MATRIX.length).toBe(CELLS_EXPECTED);
  });

  it.each(MATRIX)("%s · own %s · unit %s · row %s → %s", (field, own, unit, row, winner) => {
    const { listing, catalog, building } = inputs(field, own, unit, row);
    const got = effectiveLandRoad(listing, catalog, building)[field];
    const v = VALUES[field];
    const want = {
      own: { value: v.own, source: own },
      unit: { value: v.unit, source: "Catalog" },
      row: { value: v.row, source: "Catalog" },
      none: { value: null, source: null },
    }[winner];
    if (winner !== "row" && got.fromRow)
      throw new Error(
        `building road shown over the unit's own: ${field} reads ${String(got.value)}`,
      );
    expect({ value: got.value, source: got.source }).toEqual(want);
    expect(got.fromRow).toBe(winner === "row");
  });

  it("an own value that is not the catalog's is marked as differing; the same value in other words is not", () => {
    const shown = effectiveLandRoad(
      {
        roadFrontageType: "City Street",
        roadFrontageTypeSource: "Typed",
        lotWidth: 5,
        lotWidthSource: "Typed",
      },
      { roadFrontageType: "Car Alley", lotWidth: 5 },
      {},
    );
    expect(shown.roadFrontageType.differs).toBe(true);
    expect(shown.lotWidth.differs).toBe(false);
    expect(shown.roadFrontageType.catalogValue).toBe("Car Alley");
  });

  it("the row's road counts as the catalog's value for «Lấy lại danh mục»", () => {
    const shown = effectiveLandRoad(
      { roadWidth: 6, roadWidthSource: "Typed" },
      {},
      { roadWidth: 8 },
    );
    expect(shown.roadWidth).toMatchObject({
      value: 6,
      catalogValue: 8,
      differs: true,
      fromRow: false,
    });
  });

  it("reads all eight fields, in the model's order", () => {
    expect(Object.keys(effectiveLandRoad({}, {}, {}))).toEqual([...LAND_ROAD_FIELDS]);
    expect(LAND_ROAD_FIELDS).toEqual([
      "lotSizeArea",
      "buildingAreaTotal",
      "lotWidth",
      "lotDepth",
      "lotShape",
      "roadFrontageType",
      "roadWidth",
      "openSides",
    ]);
  });
});

type Read = ["ok", unknown] | ["no", string];
/** [field, typed text, what the reader says]. Written before the code. */
const READS: readonly [LandRoadField, string, Read][] = [
  ["lotSizeArea", "72,5", ["ok", 72.5]],
  ["lotSizeArea", "90 m2", ["ok", 90]],
  ["lotSizeArea", "-5", ["no", "not-positive"]],
  ["lotSizeArea", "0", ["no", "not-positive"]],
  ["lotSizeArea", "chín mươi", ["no", "not-a-number"]],
  ["lotSizeArea", "", ["no", "empty"]],
  ["buildingAreaTotal", "240,5 m²", ["ok", 240.5]],
  ["buildingAreaTotal", "-1", ["no", "not-positive"]],
  ["lotWidth", "5,5", ["ok", 5.5]],
  ["lotWidth", "5.5 m", ["ok", 5.5]],
  ["lotWidth", "-1", ["no", "not-positive"]],
  ["lotWidth", "năm", ["no", "not-a-number"]],
  ["lotWidth", "9".repeat(400), ["no", "not-a-number"]],
  ["lotDepth", "20", ["ok", 20]],
  ["lotDepth", "1e3", ["no", "not-a-number"]],
  ["roadWidth", "4", ["ok", 4]],
  ["roadWidth", "-0,5", ["no", "not-positive"]],
  ["openSides", "1", ["ok", 1]],
  ["openSides", "3", ["ok", 3]],
  ["openSides", "4", ["no", "not-an-option"]],
  ["openSides", "0", ["no", "not-an-option"]],
  ["openSides", "2,5", ["no", "not-whole"]],
  ["openSides", "hai", ["no", "not-a-number"]],
  ["lotShape", "WidensToBack", ["ok", "WidensToBack"]],
  ["lotShape", "Round", ["no", "not-an-option"]],
  ["lotShape", "", ["no", "empty"]],
  ["roadFrontageType", "Car Alley", ["ok", "Car Alley"]],
  ["roadFrontageType", "car alley", ["ok", "Car Alley"]],
  ["roadFrontageType", "Highway", ["no", "not-an-option"]],
];

describe("E7 · AC-7 · a wrong land or road value is refused, the same way by the reader and the door", () => {
  it.each(READS)("%s «%s» → %j", (field, raw, want) => {
    const got = readLandRoad(field, raw);
    const said: Read = got.ok ? ["ok", got.value] : ["no", got.problem];
    if (field === "openSides" && raw === "4" && got.ok) throw new Error("open sides 4 accepted");
    expect(said).toEqual(want);
  });

  it.each(READS.filter(([, , r]) => r[0] === "ok"))(
    "what the reader takes for %s «%s» the door takes too",
    (field, raw) => {
      const got = readLandRoad(field, raw);
      expect(got.ok && landRoadFits(field, got.value)).toBe(true);
    },
  );

  const REFUSED: readonly [LandRoadField, unknown][] = [
    ["openSides", 4],
    ["openSides", 0],
    ["openSides", 2.5],
    ["lotWidth", -1],
    ["lotWidth", 0],
    ["lotWidth", Number.POSITIVE_INFINITY],
    ["lotWidth", "5"],
    ["lotSizeArea", Number.NaN],
    ["lotShape", "Round"],
    ["roadFrontageType", "car alley"],
  ];
  it.each(REFUSED)("the door refuses %s = %s", (field, value) => {
    if (field === "openSides" && value === 4 && landRoadFits(field, value))
      throw new Error("open sides 4 accepted");
    expect(landRoadFits(field, value)).toBe(false);
  });
});
