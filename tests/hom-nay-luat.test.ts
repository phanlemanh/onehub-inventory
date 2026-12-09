import { describe, expect, test } from "vitest";

import type { Listing, ListingStandardStatus } from "@/generated/ontology";
import { PRICE_HELD_DAYS, todayQueue, vnDay } from "@/modules/listings";

// Row 14 (hom-nay), AC-1, AC-2, AC-12: the rule of the «Gọi chỉnh giá» list and the two counts of the fresh-stock line.
// The matrix is the one written down at the head of _acceptance/hom-nay/evals.yaml; its constant is in the case name.

const TODAY = "2026-12-09";
const ME = "agent-a";
const OTHER = "agent-b";
const STATUSES: readonly ListingStandardStatus[] = [
  "Incomplete",
  "Active",
  "Pending",
  "Closed",
  "Hold",
  "Withdrawn",
];

/** Noon in Vietnam, `days` calendar days before TODAY, as an ISO instant. */
function daysAgo(days: number): string {
  const at = new Date(`${TODAY}T05:00:00Z`);
  at.setUTCDate(at.getUTCDate() - days);
  return at.toISOString();
}

let seq = 0;
function listing(over: Partial<Listing>): Listing {
  seq += 1;
  return {
    id: `l-${String(seq).padStart(3, "0")}`,
    companyId: "co-a",
    buildingName: "[Toà]",
    unitNumber: `A-${seq}`,
    standardStatus: "Active",
    listPrice: 3_200_000_000,
    listAgentKey: ME,
    version: 1,
    ...over,
  };
}

interface Cell {
  name: string;
  listing: Listing;
  expected: boolean;
  /** The pinned message when this cell is wrong. */
  why: string;
}

function matrix(): Cell[] {
  const cells: Cell[] = [];
  for (const status of STATUSES) {
    for (const days of [9, 10, 11]) {
      const expected = status === "Active" && days >= PRICE_HELD_DAYS;
      cells.push({
        name: `${status} · đặt giá muộn hơn · ${days} ngày`,
        listing: listing({
          standardStatus: status,
          priceSetAt: daysAgo(days),
          lastConfirmedAt: daysAgo(days + 5),
        }),
        expected,
        why: "ô sai",
      });
      cells.push({
        name: `${status} · xác nhận muộn hơn · ${days} ngày`,
        listing: listing({
          standardStatus: status,
          priceSetAt: daysAgo(days + 5),
          lastConfirmedAt: daysAgo(days),
        }),
        expected,
        why: "giữ giá vẫn trong danh sách",
      });
    }
  }
  for (const days of [9, 10, 11]) {
    cells.push({
      name: `chỉ đặt giá · ${days} ngày`,
      listing: listing({ priceSetAt: daysAgo(days) }),
      expected: days >= PRICE_HELD_DAYS,
      why: "một mốc rỗng",
    });
    cells.push({
      name: `chỉ xác nhận · ${days} ngày`,
      listing: listing({ lastConfirmedAt: daysAgo(days) }),
      expected: days >= PRICE_HELD_DAYS,
      why: "một mốc rỗng",
    });
  }
  cells.push({ name: "rỗng cả hai mốc", listing: listing({}), expected: true, why: "ô sai" });
  cells.push({
    name: "người giữ khác",
    listing: listing({ listAgentKey: OTHER, priceSetAt: daysAgo(30) }),
    expected: false,
    why: "ô sai",
  });
  // 2026-11-29 16:59 UTC is 23:59 on the 29th in Vietnam (10 days before TODAY); 17:00 UTC is already the 30th (9 days).
  cells.push({
    name: "16:59 UTC",
    listing: listing({ priceSetAt: "2026-11-29T16:59:00.000Z" }),
    expected: true,
    why: "ranh giới lịch VN",
  });
  cells.push({
    name: "17:00 UTC",
    listing: listing({ priceSetAt: "2026-11-29T17:00:00.000Z" }),
    expected: false,
    why: "ranh giới lịch VN",
  });
  return cells;
}

describe("today queue rule (row 14)", () => {
  test("luat-vao-46-o", () => {
    const cells = matrix();
    expect(cells).toHaveLength(46);
    const queue = todayQueue(
      cells.map((c) => c.listing),
      new Set([ME]),
      TODAY,
    );
    const inQueue = new Set(queue.items.map((i) => i.listing.id));
    for (const cell of cells) {
      expect(inQueue.has(cell.listing.id), `luat-vao-46-o: ${cell.why} · ${cell.name}`).toBe(
        cell.expected,
      );
    }
  });

  test("ly-do-tung-dong", () => {
    const held = listing({ priceSetAt: daysAgo(12) });
    const never = listing({});
    const queue = todayQueue([held, never], new Set([ME]), TODAY);
    const byId = new Map(queue.items.map((i) => [i.listing.id, i]));
    expect(byId.get(held.id)).toMatchObject({
      reason: "price-held",
      heldDays: 12,
      revealedAt: null,
    });
    expect(byId.get(never.id)).toMatchObject({
      reason: "never-confirmed",
      heldDays: null,
      revealedAt: null,
    });
  });

  test("thu-tu-giu-lau-truoc", () => {
    const d30 = listing({ priceSetAt: daysAgo(30) });
    const d12 = listing({ priceSetAt: daysAgo(12) });
    const d20 = listing({ priceSetAt: daysAgo(20) });
    const tieB = listing({ id: "tie-b", priceSetAt: daysAgo(15) });
    const tieA = listing({ id: "tie-a", priceSetAt: daysAgo(15) });
    const never = listing({});
    const queue = todayQueue([d12, tieB, d30, never, tieA, d20], new Set([ME]), TODAY);
    expect(queue.items.map((i) => i.listing.id)).toEqual([
      never.id,
      d30.id,
      d20.id,
      "tie-a",
      "tie-b",
      d12.id,
    ]);
  });

  test("thu-tu-chua-mo-so-truoc", () => {
    const d30 = listing({ priceSetAt: daysAgo(30) });
    const d20 = listing({ priceSetAt: daysAgo(20) });
    const d12 = listing({ priceSetAt: daysAgo(12) });
    const reveals = new Map([[d30.id, "2026-12-09T02:15:00.000Z"]]);
    const queue = todayQueue([d30, d20, d12], new Set([ME]), TODAY, { reveals });
    expect(queue.items.map((i) => i.listing.id)).toEqual([d20.id, d12.id, d30.id]);
    expect(queue.items[2]?.revealedAt).toBe("2026-12-09T02:15:00.000Z");
  });

  test("pham-vi-tap-nguoi-giu", () => {
    const mine = listing({ priceSetAt: daysAgo(15) });
    const theirs = listing({ listAgentKey: OTHER, priceSetAt: daysAgo(15) });
    const nobody = listing({ listAgentKey: undefined, priceSetAt: daysAgo(15) });
    const one = todayQueue([mine, theirs, nobody], new Set([ME]), TODAY);
    expect(one.items.map((i) => i.listing.id)).toEqual([mine.id]);
    const both = todayQueue([mine, theirs, nobody], new Set([ME, OTHER]), TODAY);
    expect(both.items.map((i) => i.listing.id).sort()).toEqual([mine.id, theirs.id].sort());
  });

  test("hang-tuoi-so-tu-luat", () => {
    const fresh = () => listing({ priceSetAt: daysAgo(2) });
    const stale = () => listing({ priceSetAt: daysAgo(20) });
    const closed = listing({ standardStatus: "Closed", priceSetAt: daysAgo(20) });
    const cases: [string, Listing[], number, number][] = [
      ["N = 0", [closed], 0, 0],
      ["M = 0", [fresh(), fresh(), closed], 2, 0],
      ["M = N", [stale(), stale()], 2, 2],
      ["ở giữa", [fresh(), stale(), fresh(), stale(), fresh(), closed], 5, 2],
    ];
    expect(cases).toHaveLength(4);
    for (const [name, listings, held, due] of cases) {
      const queue = todayQueue(listings, new Set([ME]), TODAY);
      expect({ held: queue.held, due: queue.due }, `hang-tuoi-so-tu-luat: ${name}`).toEqual({
        held,
        due,
      });
      expect(queue.due, `hang-tuoi-so-tu-luat: ${name} · M khác số dòng`).toBe(queue.items.length);
    }
  });

  test("nguong-la-tham-so", () => {
    const d6 = listing({ priceSetAt: daysAgo(6) });
    const d7 = listing({ priceSetAt: daysAgo(7) });
    const d13 = listing({ priceSetAt: daysAgo(13) });
    const d14 = listing({ priceSetAt: daysAgo(14) });
    const all = [d6, d7, d13, d14];
    const ids = (heldDays?: number) =>
      todayQueue(all, new Set([ME]), TODAY, heldDays === undefined ? {} : { heldDays })
        .items.map((i) => i.listing.id)
        .sort();
    expect(ids(7)).toEqual([d7.id, d13.id, d14.id].sort());
    expect(ids(14)).toEqual([d14.id]);
    expect(ids()).toEqual([d13.id, d14.id].sort());
    expect(() => todayQueue(all, new Set([ME]), TODAY, { heldDays: 0 })).toThrow(RangeError);
    expect(() => todayQueue(all, new Set([ME]), TODAY, { heldDays: 1.5 })).toThrow(RangeError);
  });

  test("vn-day", () => {
    expect(vnDay("2026-12-08T16:59:59.000Z")).toBe("2026-12-08");
    expect(vnDay("2026-12-08T17:00:00.000Z")).toBe("2026-12-09");
    expect(vnDay(new Date("2026-12-31T20:00:00.000Z"))).toBe("2027-01-01");
  });
});
