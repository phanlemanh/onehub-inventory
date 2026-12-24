import { describe, expect, test } from "vitest";

import type { Listing } from "@/generated/ontology";
import { reminderMarksOf, roundStart, type CallMark } from "@/modules/listings";

// Row ZL-5 (nhan-chu-nha-tu-hom-nay), AC-5: when the present round of asking about a unit began. A question sent before
// it belongs to an earlier round and leaves no mark on the row.

const at = (day: number, hour = 5): string => new Date(Date.UTC(2026, 11, day, hour)).toISOString();

const unit = (over: Partial<Listing> = {}): Listing => ({
  id: "l-001",
  companyId: "co-a",
  buildingName: "[Toà]",
  unitNumber: "A-1",
  standardStatus: "Active",
  version: 1,
  ...over,
});

describe("the start of a round", () => {
  test("is the latest of price set, owner confirmed, status entered and call answered, whichever it is", () => {
    const days = { priceSetAt: 1, lastConfirmedAt: 2, statusSince: 3, answeredAt: 4 };
    for (const latest of Object.keys(days) as (keyof typeof days)[]) {
      const d = { ...days, [latest]: 9 };
      const start = roundStart(
        unit({ priceSetAt: at(d.priceSetAt), lastConfirmedAt: at(d.lastConfirmedAt) }),
        { statusSince: at(d.statusSince), answeredAt: at(d.answeredAt) },
      );
      expect(start, latest).toBe(at(9));
    }
  });

  test("is null for a unit with none of the four", () => {
    expect(roundStart(unit())).toBeNull();
    expect(roundStart(unit(), {})).toBeNull();
  });

  test("needs no reminder marks", () => {
    expect(roundStart(unit({ priceSetAt: at(3), lastConfirmedAt: at(2) }))).toBe(at(3));
  });

  test("compares moments, not the letters they are written with", () => {
    const later = "2026-12-05T06:00:00+07:00"; // 23:00 UTC of the day before
    expect(roundStart(unit({ priceSetAt: later, lastConfirmedAt: "2026-12-05T00:30:00Z" }))).toBe(
      "2026-12-05T00:30:00Z",
    );
  });

  test("does not move when nobody answered the call, and moves when somebody did", () => {
    const listing = unit({ standardStatus: "Hold", priceSetAt: at(1) });
    const events = [{ to: "Hold", at: at(2) }] as const;
    const call = (outcome: CallMark["outcome"]): CallMark[] => [{ outcome, at: at(8) }];
    expect(roundStart(listing, reminderMarksOf(listing, events, call("NoAnswer")))).toBe(at(2));
    expect(roundStart(listing, reminderMarksOf(listing, events, call("StillPaused")))).toBe(at(8));
  });
});
