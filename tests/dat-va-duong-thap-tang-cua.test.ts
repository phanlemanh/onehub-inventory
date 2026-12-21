// Row DT-8 (dat-va-duong-thap-tang), the rules of the two doors for the eight land and road values, in units: the save
// door's change of a listing (AC-3, AC-7, AC-9) and the add door's typed draft values (AC-2, AC-7). The database cases
// are tests/db/dat-va-duong-thap-tang.db.test.ts.
import { describe, expect, it } from "vitest";

import type { Listing } from "../src/generated/ontology";
import { AddListingBodySchema } from "../src/modules/listings/add-listing-body";
import { typedAttributesFor } from "../src/modules/listings/add-listing-attributes";
import { applyChange, undoRecord, type RecordChange } from "../src/modules/listings/save-door";

const AT = "2026-12-20T03:00:00.000Z";
const TOWNHOUSE: Listing = {
  id: "00000000-0000-4000-8000-000000000001",
  companyId: "00000000-0000-4000-8000-0000000000aa",
  standardStatus: "Active",
  version: 3,
  originalEntryTimestamp: "2026-12-01T03:00:00.000Z",
  propertySubType: "Townhouse",
  propertySubTypeSource: "Typed",
} as Listing;

describe("E7 · AC-3, AC-7 · the save door takes the land and road values", () => {
  it("a typed lot width and road type become own values with the source Typed", () => {
    const out = applyChange(
      TOWNHOUSE,
      { field: "unitAttributes", lotWidth: 5.5, roadFrontageType: "Car Alley", openSides: 2 },
      AT,
    );
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    expect(out.listing).toMatchObject({
      lotWidth: 5.5,
      lotWidthSource: "Typed",
      roadFrontageType: "Car Alley",
      roadFrontageTypeSource: "Typed",
      openSides: 2,
      openSidesSource: "Typed",
    });
  });

  const WRONG: readonly [string, Record<string, unknown>][] = [
    ["open sides 4", { openSides: 4 }],
    ["open sides 0", { openSides: 0 }],
    ["a negative lot width", { lotWidth: -1 }],
    ["a road width of no number", { roadWidth: Number.NaN }],
    ["an unknown lot shape", { lotShape: "Round" }],
    ["an unknown road type", { roadFrontageType: "Highway" }],
  ];
  it.each(WRONG)("%s is refused and nothing is written", (name, values) => {
    const out = applyChange(TOWNHOUSE, { field: "unitAttributes", ...values }, AT);
    if (out.ok)
      throw new Error(name === "open sides 4" ? "open sides 4 accepted" : `${name} accepted`);
    expect(out.why).toEqual({ rule: "attributes" });
  });

  it("null takes the catalog's value again: the own value and its source go together", () => {
    const own: Listing = { ...TOWNHOUSE, lotShape: "Irregular", lotShapeSource: "Typed" };
    const out = applyChange(own, { field: "unitAttributes", lotShape: null }, AT);
    expect(out.ok && [out.listing.lotShape, out.listing.lotShapeSource]).toEqual([
      undefined,
      undefined,
    ]);
  });

  it("«Hoàn tác» of a record save puts back a land value with the source it had", () => {
    const before: Listing = { ...TOWNHOUSE, roadWidth: 4, roadWidthSource: "File" };
    const change: RecordChange = {
      field: "record",
      unitAttributes: { roadWidth: 6, lotDepth: 18 },
    };
    expect(undoRecord(before, change).unitAttributes).toEqual({
      roadWidth: 4,
      lotDepth: null,
      sources: { roadWidth: "File" },
    });
  });
});

describe("E7 · AC-2, AC-7, AC-9 · the add door keeps the land values of the unit's kind", () => {
  it("the body takes the eight values beside the five", () => {
    const parsed = AddListingBodySchema.safeParse({
      unit: { code: "[Mã] 1" },
      unitAttributes: {
        propertySubType: "Townhouse",
        lotSizeArea: 90,
        buildingAreaTotal: 240.5,
        lotWidth: 5.5,
        lotDepth: 16,
        lotShape: "Regular",
        roadFrontageType: "City Street",
        roadWidth: 12,
        openSides: 1,
      },
    });
    expect(parsed.success).toBe(true);
  });

  it("a townhouse keeps them; a condominium drops them, never refuses (Hỏi-2 a of DT-7)", () => {
    const typed = { lotWidth: 5.5, openSides: 2, livingArea: 72.5 };
    expect(typedAttributesFor({ ...typed, propertySubType: "Townhouse" }, null)).toEqual({
      ok: true,
      values: { lotWidth: 5.5, openSides: 2, livingArea: 72.5, propertySubType: "Townhouse" },
    });
    expect(typedAttributesFor(typed, "Condominium")).toEqual({
      ok: true,
      values: { livingArea: 72.5 },
    });
  });

  it("a wrong land value is refused before anything is written", () => {
    const read = typedAttributesFor({ propertySubType: "Townhouse", openSides: 4 }, null);
    if (read.ok) throw new Error("open sides 4 accepted");
    expect(read).toEqual({ ok: false });
  });
});
