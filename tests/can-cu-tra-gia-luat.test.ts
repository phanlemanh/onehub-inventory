// Row 14b (can-cu-tra-gia), the pure rules: which listings compare (AC-2), their band and the place of this unit (AC-3),
// the percent words, the tabs of the call mode (AC-1), and that nothing proposes a price. Matrices written before the
// code; case names and red messages are the ones evals.yaml pins (E2, E3, E11).
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import type { GridRow } from "@/components/candidate/data-region";
import type { ListingStandardStatus } from "@/generated/ontology";
import type { FeeScheduleVersion } from "@/modules/company-config";
import {
  bandOf,
  bandOfComparables,
  comparableNet,
  COMPARABLES_MAX,
  percentOff,
  pickComparables,
  type ComparableCandidate,
  type ComparableSubject,
} from "@/modules/listings";
import { NET_TO_SELLER_FIELD } from "@/modules/listings/ui";
import {
  callTabs,
  compareSide,
  COMPARE_SIDE_MIN,
} from "@/modules/listings/ui/record-parts/call-mode-rules";

import { withFees } from "@/app/(app)/inventory-fees";

const STATUSES: readonly ListingStandardStatus[] = [
  "Incomplete",
  "Active",
  "Pending",
  "Closed",
  "Hold",
  "Withdrawn",
];
const ON_OFFER = new Set<ListingStandardStatus>(["Active", "Pending"]);

let n = 0;
/** One listing of the building: for sale, priced, fees excluded, 2 bedrooms of its own, unless `over` says otherwise. */
function cand(over: Partial<ComparableCandidate> = {}): ComparableCandidate {
  n += 1;
  return {
    listingId: `l-${n}`,
    unitCode: `S1.${String(n).padStart(2, "0")}`,
    livingArea: 70,
    listPrice: 4_000_000_000,
    feeInclusion: "Excluded",
    transaction: "sale",
    status: "Active",
    ownBedrooms: 2,
    catalogBedrooms: 2,
    net: 4_000_000_000,
    ...over,
  };
}

const SUBJECT: ComparableSubject = { listingId: "goi", ownBedrooms: 2, catalogBedrooms: 2 };
const NO_BEDROOMS: ComparableSubject = {
  listingId: "goi",
  ownBedrooms: null,
  catalogBedrooms: null,
};
const picked = (subject: ComparableSubject, c: ComparableCandidate) =>
  pickComparables(subject, [c])
    .items.map((i) => i.listingId)
    .includes(c.listingId);

describe("chon-can-so-30-o", () => {
  // 6 statuses × same bedrooms · other bedrooms · subject without bedrooms = 18 cells.
  for (const status of STATUSES)
    for (const kind of ["bằng", "khác", "căn gọi chưa có"] as const)
      it(`${status} · phòng ngủ ${kind}`, () => {
        const c = cand({ status, ownBedrooms: kind === "khác" ? 3 : 2, catalogBedrooms: 2 });
        const subject = kind === "căn gọi chưa có" ? NO_BEDROOMS : SUBJECT;
        const want = ON_OFFER.has(status) && kind !== "khác";
        if (status === "Closed")
          expect(picked(subject, c), "chon-can-so-30-o: có căn Đã bán trong tập so").toBe(false);
        expect(picked(subject, c)).toBe(want);
      });

  // 12 cells of their own: sale · lease, priced · not, own value · catalog value, the subject itself, order, cap.
  it("a lease never compares", () => {
    expect(picked(SUBJECT, cand({ transaction: "lease" }))).toBe(false);
  });
  it("a sale compares", () => {
    expect(picked(SUBJECT, cand({ transaction: "sale" }))).toBe(true);
  });
  it("no list price: out", () => {
    expect(picked(SUBJECT, cand({ listPrice: null, net: null }))).toBe(false);
  });
  it("no fee inclusion: out", () => {
    expect(picked(SUBJECT, cand({ feeInclusion: null, net: null }))).toBe(false);
  });
  it("a fee schedule it cannot read: in, net empty", () => {
    expect(picked(SUBJECT, cand({ feeInclusion: "Included", net: null }))).toBe(true);
  });
  it("pha-thu-phong-ngu-danh-muc-truoc: the company's own bedrooms win over the catalog's", () => {
    const own3 = cand({ ownBedrooms: 3, catalogBedrooms: 2 });
    const own2 = cand({ ownBedrooms: 2, catalogBedrooms: 3 });
    const message = "chon-can-so-30-o: dùng số phòng ngủ danh mục khi sàn đã có giá trị riêng";
    expect(picked(SUBJECT, own3), message).toBe(false);
    expect(picked(SUBJECT, own2), message).toBe(true);
  });
  it("only the catalog's bedrooms: they count", () => {
    expect(picked(SUBJECT, cand({ ownBedrooms: null, catalogBedrooms: 2 }))).toBe(true);
    expect(picked(SUBJECT, cand({ ownBedrooms: null, catalogBedrooms: 1 }))).toBe(false);
  });
  it("the subject's own bedrooms win over its catalog's", () => {
    const subject = { listingId: "goi", ownBedrooms: 3, catalogBedrooms: 2 };
    expect(picked(subject, cand({ ownBedrooms: 3 }))).toBe(true);
    expect(picked(subject, cand({ ownBedrooms: 2 }))).toBe(false);
  });
  it("the subject never compares with itself", () => {
    expect(picked(SUBJECT, cand({ listingId: "goi" }))).toBe(false);
  });
  it("scope: same bedrooms, or the whole building when the subject has none", () => {
    expect(pickComparables(SUBJECT, []).scope).toBe("same-bedrooms");
    expect(pickComparables(NO_BEDROOMS, []).scope).toBe("whole-building");
  });
  it("lowest net first, those without a net last", () => {
    const [a, b, c] = [
      cand({ net: 4_300_000_000 }),
      cand({ feeInclusion: "Included", net: null }),
      cand({ net: 3_900_000_000 }),
    ];
    expect(pickComparables(SUBJECT, [a, b, c]).items.map((i) => i.listingId)).toEqual([
      c.listingId,
      a.listingId,
      b.listingId,
    ]);
  });
  it(`at most ${COMPARABLES_MAX}`, () => {
    const many = Array.from({ length: COMPARABLES_MAX + 5 }, () => cand());
    expect(pickComparables(SUBJECT, many).items).toHaveLength(COMPARABLES_MAX);
  });
});

/** Nets of the band cells, the subject at 4,0 tỷ. */
const BASE = 4_000_000_000;
describe("dai-12-o", () => {
  // 0 · 1 · 2 · 3 · 4 units × without · with one far off = 10 cells.
  const sets: Record<number, { even: number[]; far: number[] }> = {
    0: { even: [], far: [] },
    1: { even: [3_900_000_000], far: [9_000_000_000] },
    2: { even: [3_900_000_000, 4_100_000_000], far: [3_900_000_000, 9_000_000_000] },
    3: {
      even: [3_800_000_000, 4_000_000_000, 4_200_000_000],
      far: [3_800_000_000, 4_000_000_000, 12_000_000_000],
    },
    4: {
      even: [3_800_000_000, 3_900_000_000, 4_100_000_001, 4_300_000_000],
      far: [3_800_000_000, 3_900_000_000, 4_100_000_001, 20_000_000_000],
    },
  };
  // Expected middle per cell; with 2 units the median is their mean, from 3 on a far unit pulls the mean, not the median.
  const median: Record<string, number> = {
    "2-even": 4_000_000_000,
    "2-far": 6_450_000_000,
    "3-even": 4_000_000_000,
    "3-far": 4_000_000_000,
    "4-even": 4_000_000_000, // floor((3,9 tỷ + 4,100000001 tỷ) / 2)
    "4-far": 4_000_000_000,
  };
  for (const count of [0, 1, 2, 3, 4])
    for (const far of [false, true])
      it(`${count} căn · ${far ? "có" : "không"} căn lệch xa`, () => {
        const nets = sets[count]![far ? "far" : "even"];
        const band = bandOf(nets);
        if (count < 2) {
          expect(band).toBeNull();
          return;
        }
        const mean = nets.reduce((a, b) => a + b, 0) / nets.length;
        const want = median[`${count}-${far ? "far" : "even"}`];
        if (far && count > 2) expect(mean).not.toBe(want);
        expect(band!.mid, "dai-12-o: giữa không phải trung vị").toBe(want);
        expect(band!.low).toBe(Math.min(...nets));
        expect(band!.high).toBe(Math.max(...nets));
        expect(band!.count).toBe(count);
      });

  it("fees included and excluded together: the band is on the net to seller", () => {
    const items = [
      cand({ listPrice: 4_200_000_000, feeInclusion: "Included", net: 3_990_000_000 }),
      cand({ listPrice: 4_000_000_000, feeInclusion: "Excluded", net: 4_000_000_000 }),
      cand({ listPrice: 4_400_000_000, feeInclusion: "Included", net: 4_180_000_000 }),
    ];
    const band = bandOfComparables(items);
    expect([band?.low, band?.mid, band?.high], "dai-12-o: dải không tính trên về tay").toEqual([
      3_990_000_000, 4_000_000_000, 4_180_000_000,
    ]);
  });

  it("a unit whose fee schedule cannot be read stays out of the band", () => {
    const band = bandOfComparables([
      cand({ net: 3_900_000_000 }),
      cand({ feeInclusion: "Included", net: null }),
      cand({ net: 4_100_000_000 }),
    ]);
    expect(band).toEqual({ low: 3_900_000_000, mid: 4_000_000_000, high: 4_100_000_000, count: 2 });
  });

  it("dai-phang: every unit at one net — low, middle and high are one, nothing divides by zero", () => {
    const band = bandOf([BASE, BASE, BASE]);
    expect(band).toEqual({ low: BASE, mid: BASE, high: BASE, count: 3 });
    expect(percentOff(BASE, band!.mid)).toEqual({ direction: "equal", percent: "0,0" });
  });

  it("the place of this unit: below, equal, above the middle", () => {
    const mid = bandOf([3_900_000_000, 4_100_000_000])!.mid;
    expect(percentOff(3_700_000_000, mid)?.direction).toBe("below");
    expect(percentOff(4_000_000_000, mid)?.direction).toBe("equal");
    expect(percentOff(4_200_000_000, mid)?.direction).toBe("above");
  });
});

describe("phan-tram", () => {
  it("one decimal, comma, no sign; the direction apart", () => {
    expect(percentOff(4_200_000_000, 4_000_000_000)).toEqual({
      direction: "above",
      percent: "5,0",
    });
    expect(percentOff(3_700_000_000, 4_000_000_000)).toEqual({
      direction: "below",
      percent: "7,5",
    });
    expect(percentOff(4_000_000_000, 4_000_000_000)).toEqual({
      direction: "equal",
      percent: "0,0",
    });
  });

  it("goc-rong-khong-phan-tram: no base, or a base of 0, gives nothing", () => {
    expect(percentOff(4_000_000_000, null)).toBeNull();
    expect(percentOff(4_000_000_000, 0)).toBeNull();
    expect(percentOff(null, 4_000_000_000)).toBeNull();
  });
});

describe("ve-tay-nhu-bang-hang", () => {
  const version = (id: number, validFrom: string | null, rate: number): FeeScheduleVersion => ({
    id,
    validFrom,
    changedByName: null,
    items: [
      { code: "brokerage", kind: "Own", rateBasisPoints: rate, included: true },
      { code: "pit", kind: "Law", rateBasisPoints: 200, included: true },
    ],
  });
  // Newest first, as company-config reads them; the rate changed on 1 Nov.
  const versions = [version(2, "2026-11-01T00:00:00.000Z", 150), version(1, null, 100)];
  const listings = [
    {
      id: "a",
      listPrice: 4_200_000_000,
      feeInclusion: "Included" as const,
      priceSetAt: "2026-10-20T03:00:00.000Z",
    },
    {
      id: "b",
      listPrice: 4_200_000_000,
      feeInclusion: "Included" as const,
      priceSetAt: "2026-11-20T03:00:00.000Z",
    },
    { id: "c", listPrice: 4_000_000_000, feeInclusion: "Excluded" as const, priceSetAt: undefined },
    { id: "d", listPrice: undefined, feeInclusion: "Included" as const, priceSetAt: undefined },
  ];

  it("every net equals the inventory's «Về tay» cell, the rate change included", () => {
    const rows = withFees(
      listings.map((l) => ({ id: l.id }) as GridRow),
      listings,
      versions[0]!.items,
      versions,
    );
    for (const l of listings) {
      const cell = rows.find((r) => r.id === l.id)![NET_TO_SELLER_FIELD];
      expect(comparableNet(l, versions), `ve-tay-nhu-bang-hang: ${l.id}`).toBe(cell);
    }
    expect(comparableNet(listings[0]!, versions)).not.toBe(comparableNet(listings[1]!, versions));
  });
});

describe("hang-tab-8-o", () => {
  for (const width of [COMPARE_SIDE_MIN - 1, COMPARE_SIDE_MIN])
    for (const transaction of ["sale", "lease"] as const)
      for (const moment of ["trước", "sau"] as const)
        it(`${compareSide(width) ? "hai cột" : "một cột"} · ${transaction} · ${moment} khi đổi tab`, () => {
          const tabs = callTabs(transaction);
          expect(tabs.slice(0, 3)).toEqual(["price", "missing", "history"]);
          if (transaction === "lease") {
            expect(tabs).not.toContain("compare");
            return;
          }
          expect(tabs.at(-1), "hang-tab-8-o: So giá không đứng cuối").toBe("compare");
        });

  it("two blocks side by side from 640 px", () => {
    expect(compareSide(639)).toBe(false);
    expect(compareSide(640)).toBe(true);
  });
});

describe("khong-goi-y", () => {
  it("no rule returns a proposed price, no sentence proposes one", () => {
    const rules = readFileSync("src/modules/listings/comparables.ts", "utf8");
    const copy = readFileSync("src/modules/listings/ui/record-parts/compare-copy.ts", "utf8");
    const exported = [...rules.matchAll(/export (?:function|const) (\w+)/g)].map((m) => m[1]!);
    expect(
      exported.filter((name) => /suggest|recommend|propos|target|ask/i.test(name)),
      "khong-goi-y: có gợi ý mức giá",
    ).toEqual([]);
    for (const text of [rules, copy])
      expect(text, "khong-goi-y: có gợi ý mức giá").not.toMatch(
        /«[^»]*(đề xuất|Tính với giá giữa|nên chào)[^»]*»|"[^"]*(đề xuất|Tính với giá giữa|nên chào)[^"]*"/,
      );
  });
});
