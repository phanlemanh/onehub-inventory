// Row 19b (lich-su-muc-thue-phi), E5 / AC-5 at the page's join: the words of the line under the unit record's summary,
// written by hand before the code for X (an old version), Y (the version in force), Y' (a version that differs only by
// an item's name), V (set under the «from before» version), Z (fees excluded) and W (no price).
import { describe, expect, it } from "vitest";

import { netBasisOf } from "@/app/(app)/inventory-fees";
import type { FeeItemValue, FeeScheduleVersion } from "@/modules/company-config";

const items = (brokerage: number, registration: boolean, name?: string): FeeItemValue[] => [
  { code: "pit", kind: "Law", rateBasisPoints: 200, included: true },
  { code: "registration", kind: "Law", rateBasisPoints: 50, included: registration },
  {
    code: "brokerage",
    kind: "Own",
    rateBasisPoints: brokerage,
    included: true,
    ...(name ? { name } : {}),
  },
];
// Newest first. 20/11 renames Phí môi giới only; 18/11 is 1%; 14/11 is 2% with Lệ phí trước bạ off.
const VERSIONS: FeeScheduleVersion[] = [
  {
    id: 4,
    validFrom: "2026-11-20T03:00:00.000Z",
    items: items(100, false, "[Hoa hồng]"),
    changedByName: "[Tên]",
  },
  {
    id: 3,
    validFrom: "2026-11-18T03:00:00.000Z",
    items: items(100, false),
    changedByName: "[Tên]",
  },
  {
    id: 2,
    validFrom: "2026-11-14T03:00:00.000Z",
    items: items(200, false),
    changedByName: "[Tên]",
  },
  { id: 1, validFrom: null, items: items(100, true), changedByName: null },
];
const PRICE = 3_000_000_000;
const sale = (
  priceSetAt: string,
  feeInclusion: "Included" | "Excluded" = "Included",
  listPrice: number | null = PRICE,
) => ({
  ...(listPrice === null ? {} : { listPrice }),
  feeInclusion,
  priceSetAt,
});

describe("dong-ve-tay-5-tin (E5, AC-5)", () => {
  it("each listing's line, word for word", () => {
    const cases: [
      string,
      ReturnType<typeof sale>,
      { text: string; old: boolean; oldWord: string | null } | null,
    ][] = [
      [
        "X",
        sale("2026-11-15T00:00:00.000Z"),
        {
          text: "Về tay 2,88 tỷ · theo mức từ 14/11/2026: Thuế thu nhập cá nhân 2% · Phí môi giới 2%",
          old: true,
          oldWord: "mức cũ",
        },
      ],
      [
        "Y",
        sale("2026-11-19T00:00:00.000Z"),
        {
          text: "Về tay 2,91 tỷ · theo mức từ 18/11/2026: Thuế thu nhập cá nhân 2% · Phí môi giới 1%",
          old: false,
          oldWord: null,
        },
      ],
      [
        "Y'",
        sale("2026-11-21T00:00:00.000Z"),
        {
          text: "Về tay 2,91 tỷ · theo mức từ 20/11/2026: Thuế thu nhập cá nhân 2% · [Hoa hồng] 1%",
          old: false,
          oldWord: null,
        },
      ],
      [
        "V",
        sale("2026-11-01T00:00:00.000Z"),
        {
          text: "Về tay 2,9 tỷ · theo mức từ trước: Thuế thu nhập cá nhân 2% · Lệ phí trước bạ 0,5% · Phí môi giới 1%",
          old: true,
          oldWord: "mức cũ",
        },
      ],
      [
        "Z",
        sale("2026-11-19T00:00:00.000Z", "Excluded"),
        { text: "Về tay bằng Giá chào (Không bao phí)", old: false, oldWord: null },
      ],
      ["W", sale("2026-11-19T00:00:00.000Z", "Included", null), null],
    ];
    for (const [name, listing, want] of cases) {
      expect(netBasisOf(listing, VERSIONS), `dong-ve-tay-5-tin: ${name}`).toEqual(want);
    }
  });

  it("only the switched-on items are listed: Lệ phí trước bạ is off from 14/11", () => {
    const line = netBasisOf(sale("2026-11-15T00:00:00.000Z"), VERSIONS)!.text;
    expect(line, "dong-ve-tay-5-tin: Lệ phí trước bạ").not.toContain("Lệ phí trước bạ");
  });

  it("a lease has no line", () => {
    expect(netBasisOf(sale("2026-11-19T00:00:00.000Z"), VERSIONS, "lease")).toBeNull();
  });
});

// G-3011-4: a version that starts at 00:00 Vietnam time on day D is 17:00 UTC on day D−1. A price set at 00:30 Vietnam
// time on day D falls under that version and the line reads «từ D», whatever zone the test machine runs in.
describe("mui-gio-ngay-doi-muc", () => {
  it("00:00–07:00 Vietnam time on the day of the change belongs to the new version, dated that day", () => {
    const versions: FeeScheduleVersion[] = [
      {
        id: 2,
        validFrom: "2026-11-13T17:00:00.000Z",
        items: items(200, false),
        changedByName: "[Tên]",
      },
      { id: 1, validFrom: null, items: items(100, true), changedByName: null },
    ];
    const line = netBasisOf(sale("2026-11-13T17:30:00.000Z"), versions);
    expect(line?.text, `mui-gio-ngay-doi-muc: TZ=${process.env["TZ"] ?? "máy"}`).toBe(
      "Về tay 2,88 tỷ · theo mức từ 14/11/2026: Thuế thu nhập cá nhân 2% · Phí môi giới 2%",
    );
    // One minute before the change, still the old one.
    expect(netBasisOf(sale("2026-11-13T16:59:00.000Z"), versions)?.text).toContain(
      "theo mức từ trước",
    );
  });
});
