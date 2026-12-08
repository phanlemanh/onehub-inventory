// Row 19b (lich-su-muc-thue-phi), AC-1 / E1: the core picks the fee schedule version in force when a price was set, and
// the net to seller of a 3 tỷ fees-included price under it. 18 cells — three setups × six moments — each written by hand before the code.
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
const DEFAULT = "default";

const MOMENTS: [string, string | null][] = [
  ["rong", null],
  ["truoc-muc-2", "2026-11-14T02:59:59.999Z"],
  ["dung-luc-muc-2", "2026-11-14T03:00:00.000Z"],
  ["giua", "2026-11-17T00:00:00.000Z"],
  ["dung-luc-muc-cuoi", "2026-11-20T01:00:00.000Z"],
  ["sau-muc-cuoi", "2026-11-29T00:00:00.000Z"],
];

// [setup, versions given (out of order on purpose), the version each moment must pick, net to seller of each moment]
const SETUPS: [string, FeeScheduleVersion[], (FeeScheduleVersion | typeof DEFAULT)[], number[]][] =
  [
    ["khong-muc-", [], Array(6).fill(DEFAULT), Array(6).fill(2_895_000_000)],
    ["mot-muc-", [FROM_BEFORE], Array(6).fill(FROM_BEFORE), Array(6).fill(2_895_000_000)],
    [
      "",
      [NOV_20, FROM_BEFORE, NOV_14],
      [FROM_BEFORE, FROM_BEFORE, NOV_14, NOV_14, NOV_20, NOV_20],
      [2_895_000_000, 2_895_000_000, 2_880_000_000, 2_880_000_000, 2_910_000_000, 2_910_000_000],
    ],
  ];

describe("feeVersionAt — AC-1", () => {
  it("chon-muc-18-o: mỗi ô chọn đúng mức viết tay", () => {
    let cells = 0;
    for (const [setup, versions, picks] of SETUPS) {
      MOMENTS.forEach(([key, at], i) => {
        const v = feeVersionAt(versions, at);
        const want = picks[i]!;
        if (want === DEFAULT) {
          expect(v.id, `chon-muc-18-o: ${setup}${key}`).toBeNull();
          expect(v.items, `chon-muc-18-o: ${setup}${key}`).toEqual(defaultFeeSchedule());
        } else {
          expect(v, `chon-muc-18-o: ${setup}${key}`).toBe(want);
        }
        cells += 1;
      });
    }
    expect(cells).toBe(18);
    console.log(`chon-muc-18-o: ${cells} ô`);
  });

  it("ve-tay-18-o: net to seller of 3 tỷ fees-included, the hand-written đồng of each cell (default 2.895.000.000)", () => {
    let cells = 0;
    for (const [setup, versions, , nets] of SETUPS) {
      MOMENTS.forEach(([key, at], i) => {
        const net = netToSeller(PRICE, "Included", feeVersionAt(versions, at).items);
        expect(net, `ve-tay-18-o: ${setup}${key}`).toBe(nets[i]);
        cells += 1;
      });
    }
    expect(cells).toBe(18);
    console.log(`ve-tay-18-o: ${cells} ô`);
  });

  it("lúc đặt giá dạng Date đọc như chuỗi ISO", () => {
    expect(feeVersionAt([FROM_BEFORE, NOV_14], new Date("2026-11-14T03:00:00.000Z"))).toBe(NOV_14);
  });
});
