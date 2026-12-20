// Row DT-8 (dat-va-duong-thap-tang), E1 · AC-1 in units: the record the inventory page builds (recordsOf) carries the
// listing's own land and road values with their sources, and the road of the unit's row, so the record can show the
// effective value of each of the eight. A listing with none of the eight carries no own land entry.
import { describe, expect, it } from "vitest";

import { recordsOf } from "../src/app/(app)/inventory-view";
import { sampleInventoryData } from "../src/app/(app)/inventory-sample-data";

const NOW = new Date("2026-12-20T03:00:00Z");

const OWN_LAND = {
  lotSizeArea: 90,
  lotSizeAreaSource: "Typed",
  lotWidth: 5.5,
  lotWidthSource: "Typed",
  openSides: 2,
  openSidesSource: "File",
} as const;

const ROW_ROAD = { roadFrontageType: "Car Alley", roadWidth: 4 } as const;

/** The sample company with its first current listing and that listing's unit given these values. */
function withLand(listing: Record<string, unknown>, unit: Record<string, unknown>) {
  const data = sampleInventoryData();
  const first = data.current[0]!;
  const upi = data.listingUnits.find((x) => x.listingId === first.id)!.upi;
  return {
    id: first.id,
    data: {
      ...data,
      current: [{ ...first, ...listing }, ...data.current.slice(1)],
      units: data.units.map((u) => (u.upi === upi ? { ...u, ...unit } : u)),
    },
  };
}

describe("E1 · AC-1 · the record carries the own land values and the row's road", () => {
  it("a listing with own values carries them with their sources; its unit carries its row's road", () => {
    const { id, data } = withLand(OWN_LAND, { rowRoad: ROW_ROAD });
    const record = recordsOf(data, NOW)[id]!;
    const entry = record.listings.find((l) => l.id === id)!;
    expect(entry.ownLand, "own land values not carried").toEqual(OWN_LAND);
    expect(record.unit.rowRoad, "row road not carried").toEqual(ROW_ROAD);
  });

  it("a listing with none of the eight carries no own land entry, and a unit with no row road none", () => {
    const { id, data } = withLand({}, {});
    const record = recordsOf(data, NOW)[id]!;
    const entry = record.listings.find((l) => l.id === id)!;
    expect("ownLand" in entry).toBe(false);
    expect("rowRoad" in record.unit).toBe(false);
  });

  it("a value without its source is not carried: a source tells who said it", () => {
    const { id, data } = withLand({ lotDepth: 16 }, {});
    const entry = recordsOf(data, NOW)[id]!.listings.find((l) => l.id === id)!;
    expect(entry.ownLand?.lotDepth).toBeUndefined();
  });
});
