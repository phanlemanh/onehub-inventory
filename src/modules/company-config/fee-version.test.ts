// Row 19b (lich-su-muc-thue-phi), AC-1 / E1: the core picks the fee schedule version in force when a price was set, and
// Về tay of 3 tỷ Bao phí under it. Every cell is written by hand before the code.
import { describe, expect, it } from "vitest";

import {
  defaultFeeSchedule,
  feeVersionAt,
  netToSeller,
  type FeeItemValue,
  type FeeScheduleVersion,
} from "./fee-schedule";

const PRICE = 3_000_000_000;

const schedule = (brokerage: number, registration = true): FeeItemValue[] => [
  { code: "pit", kind: "Law", rateBasisPoints: 200, included: true },
  { code: "registration", kind: "Law", rateBasisPoints: 50, included: registration },
  { code: "brokerage", kind: "Own", rateBasisPoints: brokerage, included: true },
];

const version = (
  id: number,
  validFrom: string | null,
  items: FeeItemValue[],
): FeeScheduleVersion => ({ id, validFrom, items, changedByName: validFrom ? "[Tên]" : null });

const FROM_BEFORE = version(1, null, schedule(100)); // 3,5% → 2.895.000.000
const NOV_14 = version(2, "2026-11-14T03:00:00.000Z", schedule(200, false)); // 4% → 2.880.000.000
const NOV_20 = version(3, "2026-11-20T01:00:00.000Z", schedule(100, false)); // 3% → 2.910.000.000

const at = (v: FeeScheduleVersion) => netToSeller(PRICE, "Included", v.items);

describe("feeVersionAt — bảng ca AC-1 (bang-ca)", () => {
  it("không có mức nào: mức mặc định của lõi, Về tay 2.895.000.000", () => {
    const v = feeVersionAt([], "2026-11-15T00:00:00.000Z");
    expect(v.id).toBeNull();
    expect(v.items).toEqual(defaultFeeSchedule());
    expect(at(v)).toBe(2_895_000_000);
  });

  it("một mức «từ trước»: mọi lúc đặt giá, kể cả rỗng, theo mức ấy", () => {
    for (const when of [null, "2020-01-01T00:00:00.000Z", "2026-12-31T00:00:00.000Z"]) {
      expect(feeVersionAt([FROM_BEFORE], when)).toBe(FROM_BEFORE);
    }
  });

  // [lúc đặt giá, mức đúng, Về tay đúng]
  const CASES: [string, string | null, FeeScheduleVersion, number][] = [
    ["lúc rỗng → mức cũ nhất", null, FROM_BEFORE, 2_895_000_000],
    ["trước mức thứ hai", "2026-11-14T02:59:59.999Z", FROM_BEFORE, 2_895_000_000],
    ["đúng lúc bắt đầu mức thứ hai → mức mới", "2026-11-14T03:00:00.000Z", NOV_14, 2_880_000_000],
    ["giữa hai mức sau", "2026-11-17T00:00:00.000Z", NOV_14, 2_880_000_000],
    ["đúng lúc bắt đầu mức cuối → mức cuối", "2026-11-20T01:00:00.000Z", NOV_20, 2_910_000_000],
    ["sau mức cuối", "2026-11-29T00:00:00.000Z", NOV_20, 2_910_000_000],
  ];
  for (const [name, when, want, net] of CASES) {
    it(`ba mức: ${name}`, () => {
      // Order of the list given does not matter.
      const v = feeVersionAt([NOV_20, FROM_BEFORE, NOV_14], when);
      expect(v).toBe(want);
      expect(at(v)).toBe(net);
    });
  }

  it("lúc đặt giá dạng Date đọc như chuỗi ISO", () => {
    expect(feeVersionAt([FROM_BEFORE, NOV_14], new Date("2026-11-14T03:00:00.000Z"))).toBe(NOV_14);
  });
});
