// Row 12 (them-can), AC-1: the draft's summary reads «project · kind of property» of the chosen catalog unit and the
// typed price, as the read record does; a pending unit has neither project nor kind yet.
import { describe, expect, it } from "vitest";

import type { FoundUnit } from "../../unit-search-types";

import { placeOf, priceOf } from "./draft-summary";

const KINDS = { Condominium: "Loại A" };
const catalog = {
  kind: "unit",
  unitKey: "k-1",
  upi: "UPI-1",
  unitNumber: "S1.05-1260",
  buildingName: "S1.05",
  subdivisionName: "Khu mẫu",
  propertySubType: "Condominium",
} as FoundUnit;

describe("draft summary (them-can AC-1)", () => {
  it("a chosen catalog unit: its project and its kind, joined as the read record joins them", () => {
    expect(placeOf(catalog, KINDS)).toBe("Khu mẫu · Loại A");
  });

  it("nothing chosen, or a pending unit: no place line", () => {
    expect(placeOf(null, KINDS)).toBeNull();
    expect(placeOf({ kind: "pending", pendingId: "p-1", rawCode: "ZZ-12.08" }, KINDS)).toBeNull();
  });

  it("the typed price by row 4's rule; empty or not understood is no price", () => {
    expect(priceOf("4,65 tỷ")).toBe(4_650_000_000);
    expect(priceOf("")).toBeNull();
    expect(priceOf("abc")).toBeNull();
  });
});
