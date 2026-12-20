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

/** A value of each of the eight per place it may come from; the row's is handed in even where a row holds none. */
const VALUES = {
  roadWidth: { own: 6, unit: 4, row: 8 },
  roadFrontageType: { own: "City Street", unit: "Car Alley", row: "Motorbike Alley" },
  lotWidth: { own: 5.5, unit: 4.2, row: 9 },
  lotSizeArea: { own: 90, unit: 72.5, row: 1200 },
  buildingAreaTotal: { own: 240.5, unit: 200, row: 3000 },
  lotDepth: { own: 16, unit: 18, row: 40 },
  lotShape: { own: "Irregular", unit: "Regular", row: "WidensToBack" },
  openSides: { own: 2, unit: 1, row: 3 },
} as const satisfies Record<LandRoadField, { own: unknown; unit: unknown; row: unknown }>;
type Probe = keyof typeof VALUES;

type Own = "Typed" | "File" | "none";
type Winner = "own" | "unit" | "row" | "none";
/** [field, own value, unit has a value, row has a value, the winner]. 8 fields × 3 × 2 × 2 = 96 cells, fixed here. */
const CELLS_EXPECTED = 96;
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
  ["lotSizeArea", "Typed", true, true, "own"],
  ["lotSizeArea", "Typed", true, false, "own"],
  ["lotSizeArea", "Typed", false, true, "own"],
  ["lotSizeArea", "Typed", false, false, "own"],
  ["lotSizeArea", "File", true, true, "own"],
  ["lotSizeArea", "File", true, false, "own"],
  ["lotSizeArea", "File", false, true, "own"],
  ["lotSizeArea", "File", false, false, "own"],
  ["lotSizeArea", "none", true, true, "unit"],
  ["lotSizeArea", "none", true, false, "unit"],
  ["lotSizeArea", "none", false, true, "none"],
  ["lotSizeArea", "none", false, false, "none"],
  ["buildingAreaTotal", "Typed", true, true, "own"],
  ["buildingAreaTotal", "Typed", true, false, "own"],
  ["buildingAreaTotal", "Typed", false, true, "own"],
  ["buildingAreaTotal", "Typed", false, false, "own"],
  ["buildingAreaTotal", "File", true, true, "own"],
  ["buildingAreaTotal", "File", true, false, "own"],
  ["buildingAreaTotal", "File", false, true, "own"],
  ["buildingAreaTotal", "File", false, false, "own"],
  ["buildingAreaTotal", "none", true, true, "unit"],
  ["buildingAreaTotal", "none", true, false, "unit"],
  ["buildingAreaTotal", "none", false, true, "none"],
  ["buildingAreaTotal", "none", false, false, "none"],
  ["lotDepth", "Typed", true, true, "own"],
  ["lotDepth", "Typed", true, false, "own"],
  ["lotDepth", "Typed", false, true, "own"],
  ["lotDepth", "Typed", false, false, "own"],
  ["lotDepth", "File", true, true, "own"],
  ["lotDepth", "File", true, false, "own"],
  ["lotDepth", "File", false, true, "own"],
  ["lotDepth", "File", false, false, "own"],
  ["lotDepth", "none", true, true, "unit"],
  ["lotDepth", "none", true, false, "unit"],
  ["lotDepth", "none", false, true, "none"],
  ["lotDepth", "none", false, false, "none"],
  ["lotShape", "Typed", true, true, "own"],
  ["lotShape", "Typed", true, false, "own"],
  ["lotShape", "Typed", false, true, "own"],
  ["lotShape", "Typed", false, false, "own"],
  ["lotShape", "File", true, true, "own"],
  ["lotShape", "File", true, false, "own"],
  ["lotShape", "File", false, true, "own"],
  ["lotShape", "File", false, false, "own"],
  ["lotShape", "none", true, true, "unit"],
  ["lotShape", "none", true, false, "unit"],
  ["lotShape", "none", false, true, "none"],
  ["lotShape", "none", false, false, "none"],
  ["openSides", "Typed", true, true, "own"],
  ["openSides", "Typed", true, false, "own"],
  ["openSides", "Typed", false, true, "own"],
  ["openSides", "Typed", false, false, "own"],
  ["openSides", "File", true, true, "own"],
  ["openSides", "File", true, false, "own"],
  ["openSides", "File", false, true, "own"],
  ["openSides", "File", false, false, "own"],
  ["openSides", "none", true, true, "unit"],
  ["openSides", "none", true, false, "unit"],
  ["openSides", "none", false, true, "none"],
  ["openSides", "none", false, false, "none"],
];

function inputs(field: Probe, own: Own, unit: boolean, row: boolean) {
  const v = VALUES[field];
  const listing: OwnLandRoad =
    own === "none" ? {} : ({ [field]: v.own, [LAND_SOURCE_OF[field]]: own } as OwnLandRoad);
  const catalog: CatalogLandRoad = unit ? ({ [field]: v.unit } as CatalogLandRoad) : {};
  const building = (row ? { [field]: v.row } : {}) as RowRoad;
  return { listing, catalog, building };
}

/** What is wrong with the value a cell shows, in the words E5 pins; null when the expected place won. */
function winnerWrong(
  field: Probe,
  own: Own,
  winner: Winner,
  got: { value: unknown; source: unknown; fromRow: boolean },
): string | null {
  const v = VALUES[field];
  if (winner !== "row" && (got.fromRow || got.value === v.row))
    return field === "openSides"
      ? "open sides took a building value"
      : `building road shown over the unit's own: ${field}`;
  if (own === "Typed" && got.source === "File") return `File value shown over Typed for ${field}`;
  return null;
}

describe("E5 · AC-4, AC-5 · own over the unit over the row", () => {
  it("the matrix has every cell, each once, of every one of the eight fields", () => {
    expect(MATRIX.length).toBe(CELLS_EXPECTED);
    expect(new Set(MATRIX.map((cell) => cell.slice(0, 4).join("|"))).size).toBe(CELLS_EXPECTED);
    expect(new Set(MATRIX.map(([field]) => field))).toEqual(new Set(LAND_ROAD_FIELDS));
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
    const wrong = winnerWrong(field, own, winner, got);
    expect(wrong).toBeNull();
    expect({ value: got.value, source: got.source }).toEqual(want);
    expect(got.fromRow).toBe(winner === "row");
  });

  it("break: a row's value shown where it must not win is named in the eval's words", () => {
    const row = (field: Probe) => ({ value: VALUES[field].row, source: "Catalog", fromRow: true });
    expect(winnerWrong("openSides", "none", "none", row("openSides"))).toBe(
      "open sides took a building value",
    );
    expect(winnerWrong("roadWidth", "none", "unit", row("roadWidth"))).toBe(
      "building road shown over the unit's own: roadWidth",
    );
    const file = { value: VALUES.lotWidth.own, source: "File", fromRow: false };
    expect(winnerWrong("lotWidth", "Typed", "own", file)).toBe(
      "File value shown over Typed for lotWidth",
    );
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
  // The product writes a thousand with a dot («1.250 m²», the hint of this very input), so a dot before groups of three
  // digits is a thousand in an area, never 1,25 (S4 round 1). «72.5» and «90.25» stay decimals.
  ["lotSizeArea", "1.250", ["ok", 1250]],
  ["lotSizeArea", "1.250 m²", ["ok", 1250]],
  ["lotSizeArea", "1.250,5", ["ok", 1250.5]],
  ["lotSizeArea", "9.999", ["ok", 9999]],
  ["lotSizeArea", "10.000", ["no", "dot-unclear"]],
  ["lotSizeArea", "72.125", ["no", "dot-unclear"]],
  ["lotSizeArea", "12500", ["ok", 12500]],
  ["buildingAreaTotal", "9.999", ["ok", 9999]],
  ["buildingAreaTotal", "10.000", ["no", "dot-unclear"]],
  ["buildingAreaTotal", "72.125", ["no", "dot-unclear"]],
  ["buildingAreaTotal", "12500", ["ok", 12500]],
  ["lotSizeArea", "1.000.000", ["no", "dot-unclear"]],
  ["lotSizeArea", "72.5", ["ok", 72.5]],
  ["lotSizeArea", "90.25", ["ok", 90.25]],
  ["lotSizeArea", "1,250", ["no", "not-a-number"]],
  ["lotSizeArea", "0.250", ["no", "not-a-number"]],
  ["lotSizeArea", "1.25.0", ["no", "not-a-number"]],
  ["buildingAreaTotal", "2.400 m2", ["ok", 2400]],
  ["lotSizeArea", "-5", ["no", "not-positive"]],
  ["lotSizeArea", "0", ["no", "not-positive"]],
  ["lotSizeArea", "chín mươi", ["no", "not-a-number"]],
  ["lotSizeArea", "", ["no", "empty"]],
  ["buildingAreaTotal", "240,5 m²", ["ok", 240.5]],
  ["buildingAreaTotal", "-1", ["no", "not-positive"]],
  ["lotWidth", "5,5", ["ok", 5.5]],
  ["lotWidth", "5.5 m", ["ok", 5.5]],
  // In metres the same text may be a thousand or a millimetre: refused, never guessed.
  ["lotWidth", "1.250", ["no", "not-a-number"]],
  ["lotDepth", "12,500", ["no", "not-a-number"]],
  ["roadWidth", "12,25", ["ok", 12.25]],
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
