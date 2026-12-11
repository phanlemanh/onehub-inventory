// Row 19b (lich-su-muc-thue-phi), AC-4 at the inventory's join: Về tay of each listing under the version in force when
// its price was set. X set before the change keeps 2,88 tỷ; Y set after gets 2,91 tỷ; Không bao phí is the list price;
// no price stays empty. Written by hand before the code.
import { describe, expect, it } from "vitest";

import { withFees } from "@/app/(app)/inventory-fees";
import type { FeeItemValue, FeeScheduleVersion } from "@/modules/company-config";
import { NET_BASIS_FIELD, NET_TO_SELLER_FIELD } from "@/modules/listings/ui";

const items = (brokerage: number): FeeItemValue[] => [
  { code: "pit", kind: "Law", rateBasisPoints: 200, included: true },
  { code: "registration", kind: "Law", rateBasisPoints: 50, included: false },
  { code: "brokerage", kind: "Own", rateBasisPoints: brokerage, included: true },
];
const VERSIONS: FeeScheduleVersion[] = [
  { id: 2, validFrom: "2026-11-20T01:00:00.000Z", items: items(100), changedByName: "[Tên]" },
  { id: 1, validFrom: null, items: items(200), changedByName: null },
];
const PRICE = 3_000_000_000;
const LISTINGS = [
  {
    id: "X",
    listPrice: PRICE,
    feeInclusion: "Included" as const,
    priceSetAt: "2026-11-10T00:00:00.000Z",
  },
  {
    id: "Y",
    listPrice: PRICE,
    feeInclusion: "Included" as const,
    priceSetAt: "2026-11-21T00:00:00.000Z",
  },
  {
    id: "Z",
    listPrice: PRICE,
    feeInclusion: "Excluded" as const,
    priceSetAt: "2026-11-10T00:00:00.000Z",
  },
  { id: "W", feeInclusion: "Included" as const, priceSetAt: "2026-11-21T00:00:00.000Z" },
];
const ROWS = LISTINGS.map((l) => ({ id: l.id }));

describe("ve-tay-theo-muc-luc-dat-gia", () => {
  it("each listing under the version in force at its price-set time", () => {
    const rows = withFees(ROWS, LISTINGS, items(100), VERSIONS);
    const net = Object.fromEntries(rows.map((r) => [r.id, r[NET_TO_SELLER_FIELD]]));
    expect(net).toEqual({ X: 2_880_000_000, Y: 2_910_000_000, Z: PRICE, W: null });
  });
  it("without versions, the schedule in force for every listing (row 19)", () => {
    const rows = withFees(ROWS, LISTINGS, items(100));
    expect(rows.map((r) => r[NET_TO_SELLER_FIELD])).toEqual([
      2_910_000_000,
      2_910_000_000,
      PRICE,
      null,
    ]);
  });
  it("no readable schedule leaves Về tay empty even with versions", () => {
    const rows = withFees(ROWS, LISTINGS, null, VERSIONS);
    expect(rows.every((r) => r[NET_TO_SELLER_FIELD] === null)).toBe(true);
  });
});

// Out of contract, found by the grading round (round 1, t5): a lease row with a price and a fee inclusion has no line
// under the unit record's summary, as AC-5 and «Hàng cho thuê: Về tay vẫn trống» say.
describe("cho-thue-khong-co-dong", () => {
  it("a lease row gets no net-to-seller line; the same row as a sale gets one", () => {
    const lease = withFees([{ id: "X", transaction: "lease" }], LISTINGS, items(100), VERSIONS);
    expect(lease[0]![NET_BASIS_FIELD], "cho-thue-khong-co-dong: lease").toBeNull();
    const sale = withFees([{ id: "X" }], LISTINGS, items(100), VERSIONS);
    expect(sale[0]![NET_BASIS_FIELD]).not.toBeNull();
  });
});
