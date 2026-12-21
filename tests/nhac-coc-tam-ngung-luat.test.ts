import { describe, expect, test } from "vitest";

import type { ConceptCode } from "@/generated/labels";
import type { Listing, ListingStandardStatus } from "@/generated/ontology";
import { label } from "@/modules/company-config";
import {
  PRICE_HELD_DAYS,
  REMINDER_DAYS,
  reminderMarksOf,
  todayQueue,
  todayReminders,
  type ReminderMarks,
} from "@/modules/listings";
import { afterReminderCall, afterReveal, afterSave } from "@/modules/workspace/ui/today-state";
import { waitingLine, waitingReason } from "@/modules/workspace/ui/today-copy";

// DT-3 (hom-nay-nhac-coc-va-tam-ngung), AC-1, AC-2, AC-3, AC-5, AC-6, AC-9: the reminder rule for units «Đang giao dịch»
// (Pending) and «Tạm ngừng» (Hold). The matrix is the one at the head of _acceptance/hom-nay-nhac-coc-va-tam-ngung/evals.yaml;
// its name is in the case name. Test data only.

const TODAY = "2026-12-19";
const ME = "agent-a";
const OTHER = "agent-b";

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
    standardStatus: "Pending",
    listPrice: 3_200_000_000,
    listAgentKey: ME,
    originalEntryTimestamp: daysAgo(400),
    version: 1,
    ...over,
  };
}

const marksOf = (l: Listing, m: ReminderMarks) => new Map([[l.id, m]]);

function due(l: Listing, m: ReminderMarks): boolean {
  const frame = todayReminders([l], new Set([ME]), TODAY, marksOf(l, m));
  return frame.items.some((i) => i.listing.id === l.id);
}

describe("the thresholds the owner chose (Hỏi-1)", () => {
  test("Pending after 7 days, Hold after 30 days, price-held list still 10", () => {
    expect(REMINDER_DAYS).toEqual({ Pending: 7, Hold: 30 });
    expect(PRICE_HELD_DAYS).toBe(10);
  });
});

for (const [status, cell] of [
  ["Pending", "coc-6-o"],
  ["Hold", "ngung-6-o"],
] as const) {
  const n = REMINDER_DAYS[status];
  describe(`${cell}: ${status} × (before, at, after N) × (status mark wins, answered call wins)`, () => {
    for (const [when, days, expected] of [
      ["before N", n - 1, false],
      ["at N", n, true],
      ["after N", n + 5, true],
    ] as const) {
      test(`${cell} · ${when} · the status mark is the later one`, () => {
        const l = listing({ standardStatus: status });
        expect(due(l, { statusSince: daysAgo(days), answeredAt: daysAgo(days + 20) })).toBe(
          expected,
        );
      });
      test(`${cell} · ${when} · the answered call is the later one`, () => {
        const l = listing({ standardStatus: status });
        expect(due(l, { statusSince: daysAgo(days + 60), answeredAt: daysAgo(days) })).toBe(
          expected,
        );
      });
    }
  });
}

describe("loai-3-o: what does not reset the clock, and what the number says", () => {
  test("loai-3-o · a newer no-answer call does not reset the clock (Hỏi-3)", () => {
    const l = listing({ standardStatus: "Pending" });
    const marks = reminderMarksOf(
      l,
      [{ to: "Pending", at: daysAgo(10) }],
      [
        { outcome: "PriceKept", at: daysAgo(9) },
        { outcome: "NoAnswer", at: daysAgo(1) },
      ],
    );
    expect(marks.answeredAt, "no-answer call reset the reminder clock").toBe(daysAgo(9));
    expect(due(l, marks)).toBe(true);
  });

  test("loai-3-o · a status event that only changed the closing price does not reset the clock", () => {
    const l = listing({ standardStatus: "Pending" });
    const marks = reminderMarksOf(
      l,
      [
        { to: "Pending", at: daysAgo(12) },
        { to: null, at: daysAgo(2) },
        { to: "Active", at: daysAgo(20) },
      ],
      [],
    );
    expect(marks.statusSince).toBe(daysAgo(12));
  });

  test("loai-3-o · the number on the reason counts from entering the status, not from the call", () => {
    const l = listing({ standardStatus: "Hold" });
    const frame = todayReminders(
      [l],
      new Set([ME]),
      TODAY,
      marksOf(l, { statusSince: daysAgo(70), answeredAt: daysAgo(31) }),
    );
    expect(frame.items).toHaveLength(1);
    expect(frame.items[0]).toMatchObject({ status: "Hold", days: 70 });
  });

  test("the latest entry into the current status wins over an older one", () => {
    const l = listing({ standardStatus: "Pending" });
    const marks = reminderMarksOf(
      l,
      [
        { to: "Pending", at: daysAgo(40) },
        { to: "Active", at: daysAgo(30) },
        { to: "Pending", at: daysAgo(3) },
      ],
      [],
    );
    expect(marks.statusSince).toBe(daysAgo(3));
  });
});

describe("thieu-moc: no event into the current status (Hỏi-2)", () => {
  test("thieu-moc · counts from the day the unit entered the inventory", () => {
    const l = listing({ standardStatus: "Pending", originalEntryTimestamp: daysAgo(9) });
    const marks = reminderMarksOf(l, [{ to: "Hold", at: daysAgo(50) }], []);
    expect(marks.statusSince, "pending listing without a status event dropped from Today").toBe(
      daysAgo(9),
    );
    expect(due(l, marks)).toBe(true);
  });

  test("thieu-moc · no event and no entry day: not counted, not reminded, not asked", () => {
    const l = listing({ standardStatus: "Hold", originalEntryTimestamp: undefined });
    const marks = reminderMarksOf(l, [], []);
    const frame = todayReminders([l], new Set([ME]), TODAY, marksOf(l, marks));
    expect(frame).toEqual({ items: [], kept: 1, asked: 0 });
  });
});

describe("who and which statuses", () => {
  test("only Pending and Hold of the holders; the four other statuses never enter", () => {
    const others: ListingStandardStatus[] = ["Incomplete", "Active", "Closed", "Withdrawn"];
    const mine = others.map((s) => listing({ standardStatus: s }));
    const theirs = listing({ standardStatus: "Pending", listAgentKey: OTHER });
    const all = [...mine, theirs];
    const marks = new Map(all.map((l) => [l.id, { statusSince: daysAgo(400) }] as const));
    expect(todayReminders(all, new Set([ME]), TODAY, marks)).toEqual({
      items: [],
      kept: 0,
      asked: 0,
    });
  });

  test("a unit whose status changed today is 0 days and not reminded", () => {
    const l = listing({ standardStatus: "Pending" });
    expect(due(l, { statusSince: daysAgo(0) })).toBe(false);
  });
});

describe("chi-so: the measure the frame pulls up (Hỏi-4)", () => {
  test("asked counts the units called in time; due units are not asked", () => {
    const a = listing({ standardStatus: "Pending" });
    const b = listing({ standardStatus: "Hold" });
    const c = listing({ standardStatus: "Hold" });
    const marks = new Map<string, ReminderMarks>([
      [a.id, { statusSince: daysAgo(20) }],
      [b.id, { statusSince: daysAgo(90), answeredAt: daysAgo(2) }],
      [c.id, { statusSince: daysAgo(5) }],
    ]);
    const frame = todayReminders([a, b, c], new Set([ME]), TODAY, marks);
    expect(frame.items.map((i) => i.listing.id)).toEqual([a.id]);
    expect(frame.kept).toBe(3);
    expect(frame.asked).toBe(2);
  });

  test("sort: not revealed today first, then the longest days, then id", () => {
    const a = listing({ standardStatus: "Pending" });
    const b = listing({ standardStatus: "Hold" });
    const c = listing({ standardStatus: "Pending" });
    const marks = new Map<string, ReminderMarks>([
      [a.id, { statusSince: daysAgo(8) }],
      [b.id, { statusSince: daysAgo(45) }],
      [c.id, { statusSince: daysAgo(100) }],
    ]);
    const reveals = new Map([[c.id, daysAgo(0)]]);
    const frame = todayReminders([a, b, c], new Set([ME]), TODAY, marks, reveals);
    expect(frame.items.map((i) => i.listing.id)).toEqual([b.id, a.id, c.id]);
    expect(frame.items[2]?.revealedAt).toBe(daysAgo(0));
  });
});

describe("AC-6: row 14 stays as it is", () => {
  test("without marks todayQueue gives exactly row 14's result, with no reminders key", () => {
    const active = listing({ standardStatus: "Active", priceSetAt: daysAgo(12) });
    const pending = listing({ standardStatus: "Pending" });
    const q = todayQueue([active, pending], new Set([ME]), TODAY);
    expect(q).toEqual({ items: q.items, held: 1, due: 1 });
    expect("reminders" in q).toBe(false);
  });

  test("with marks the items, held and due are the same as without", () => {
    const active = listing({ standardStatus: "Active", priceSetAt: daysAgo(12) });
    const pending = listing({ standardStatus: "Pending" });
    const marks = new Map([[pending.id, { statusSince: daysAgo(30) }]]);
    const without = todayQueue([active, pending], new Set([ME]), TODAY);
    const withMarks = todayQueue([active, pending], new Set([ME]), TODAY, { marks });
    expect({ items: withMarks.items, held: withMarks.held, due: withMarks.due }).toEqual(without);
    expect(withMarks.reminders?.items.map((i) => i.listing.id)).toEqual([pending.id]);
  });
});

describe("ghi: the frame after one result saved from it (AC-4, AC-5, AC-9)", () => {
  const base = () => {
    const a = listing({ standardStatus: "Pending", priceSetAt: daysAgo(40) });
    const b = listing({ standardStatus: "Hold" });
    const fresh = listing({ standardStatus: "Active", priceSetAt: daysAgo(12) });
    const marks = new Map<string, ReminderMarks>([
      [a.id, { statusSince: daysAgo(20) }],
      [b.id, { statusSince: daysAgo(60) }],
    ]);
    const queue = todayQueue([a, b, fresh], new Set([ME]), TODAY, { marks });
    return { a, b, fresh, queue };
  };

  test("ghi-3-o · deposit fell, back to Active: leaves the frame, enters «Gọi chỉnh giá», N and M move", () => {
    const { a, fresh, queue } = base();
    const saved: Listing = { ...a, standardStatus: "Active", version: a.version + 1 };
    const next = afterReminderCall(queue, saved, true, TODAY);
    expect(next.reminders?.items.map((i) => i.listing.id)).not.toContain(a.id);
    expect(next.items.map((i) => i.listing.id)).toEqual([a.id, fresh.id]);
    expect({ held: next.held, due: next.due }).toEqual({
      held: queue.held + 1,
      due: queue.due + 1,
    });
    expect(next.reminders).toMatchObject({ kept: 1, asked: 0 });
  });

  test("ghi-3-o · still paused or talked: leaves the frame, the measure moves", () => {
    const { b, queue } = base();
    const next = afterReminderCall(queue, { ...b, version: b.version + 1 }, true, TODAY);
    expect(next.reminders?.items.map((i) => i.listing.id)).not.toContain(b.id);
    expect(next.reminders).toMatchObject({ kept: 2, asked: 1 });
    expect({ items: next.items, held: next.held, due: next.due }).toEqual({
      items: queue.items,
      held: queue.held,
      due: queue.due,
    });
  });

  test("khong-nghe-2-o · no answer: the unit stays in the frame and the measure stays", () => {
    const { a, queue } = base();
    const next = afterReminderCall(queue, { ...a, version: a.version + 1 }, false, TODAY);
    expect(next.reminders?.items.map((i) => i.listing.id)).toContain(a.id);
    expect(next.reminders).toMatchObject({ kept: 2, asked: 0 });
  });

  test("a listing not in the frame leaves the queue as it is", () => {
    const { fresh, queue } = base();
    expect(afterReminderCall(queue, fresh, true, TODAY)).toBe(queue);
  });
});

describe("the frame across row 14's own updates", () => {
  test("a result saved from «Gọi chỉnh giá» keeps the frame; a deposit there adds one kept and asked unit", () => {
    const fresh = listing({ standardStatus: "Active", priceSetAt: daysAgo(12) });
    const p = listing({ standardStatus: "Pending" });
    const queue = todayQueue([fresh, p], new Set([ME]), TODAY, {
      marks: new Map([[p.id, { statusSince: daysAgo(9) }]]),
    });
    const next = afterSave(queue, { ...fresh, standardStatus: "Pending" }, TODAY);
    expect(next.reminders?.items.map((i) => i.listing.id)).toEqual([p.id]);
    expect(next.reminders).toMatchObject({ kept: 2, asked: 1 });
  });

  test("a number revealed from the frame marks the item and sorts it below the others; the price list stays", () => {
    const a = listing({ standardStatus: "Pending" });
    const b = listing({ standardStatus: "Pending" });
    const queue = todayQueue([a, b], new Set([ME]), TODAY, {
      marks: new Map([
        [a.id, { statusSince: daysAgo(30) }],
        [b.id, { statusSince: daysAgo(8) }],
      ]),
    });
    const at = daysAgo(0);
    const next = afterReveal(queue, a.id, at, TODAY);
    expect(next.reminders?.items.map((i) => [i.listing.id, i.revealedAt])).toEqual([
      [b.id, null],
      [a.id, at],
    ]);
    expect({ items: next.items, held: next.held, due: next.due }).toEqual({
      items: queue.items,
      held: queue.held,
      due: queue.due,
    });
  });
});

describe("the screen's words for the frame (Hỏi-4)", () => {
  const w = (code: ConceptCode) => label(code);
  test("the reason joins the status label and the days", () => {
    expect(waitingReason("Pending", 8, w)).toBe(`${label("StatusPending")} 8 ngày`);
    expect(waitingReason("Hold", 31, w)).toBe(`${label("StatusHold")} 31 ngày`);
  });
  test("the measure line counts asked of kept; no kept unit draws no line", () => {
    expect(waitingLine(3, 2, w)).toBe(
      `${label("Listing")} chờ đã hỏi 2/3 ${label("Unit").toLocaleLowerCase("vi")}`,
    );
    expect(waitingLine(0, 0, w)).toBeNull();
  });
});
