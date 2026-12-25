import { describe, expect, test } from "vitest";

import type { Listing } from "@/generated/ontology";
import { todayQueue, type ReminderMarks } from "@/modules/listings";
import type { AskMark } from "@/modules/messaging";

import { byAsk } from "./ask-order";

// Row ZL-5, AC-5 and AC-6: an answer goes to the head of its frame, a question that waits goes to its end. Nothing else moves,
// and no count changes.

const TODAY = "2026-12-28";
const day = (n: number): string => new Date(Date.UTC(2026, 11, 28 - n, 5)).toISOString();
const unit = (id: string, over: Partial<Listing>): Listing => ({
  id,
  companyId: "co-a",
  buildingName: "[Tên]",
  unitNumber: id,
  standardStatus: "Active",
  listAgentKey: "d",
  version: 1,
  ...over,
});
const mark = (kind: "sending" | "waiting" | "unclear" | "not-sent"): AskMark => ({
  kind,
  at: day(0),
});
const REPLIED: AskMark = {
  kind: "replied",
  at: day(0),
  reply: { contactId: "a", seq: 9, wroteAt: day(0), body: "text", text: "Vẫn giá cũ." },
  from: null,
};

const active = [60, 50, 40, 30, 20, 11].map((held) => unit(`g${held}`, { priceSetAt: day(held) }));
const paused = [90, 80, 70].map((d) =>
  unit(`h${d}`, { standardStatus: "Hold", priceSetAt: day(200) }),
);
const marks = new Map<string, ReminderMarks>(
  paused.map((l) => [l.id, { statusSince: day(Number(l.id.slice(1))) }]),
);
const queue = todayQueue([...active, ...paused], new Set(["d"]), TODAY, { marks });
const ids = (items: readonly { listing: Listing }[]) => items.map((i) => i.listing.id);

describe("the order of a frame", () => {
  test("no mark: today's own order, in a list of its own", () => {
    const ordered = byAsk(queue.items, {});
    expect(ids(ordered)).toEqual(["g60", "g50", "g40", "g30", "g20", "g11"]);
    expect(ordered).not.toBe(queue.items);
  });

  test("answered first, waiting last, the rest where it was; inside each part today's order", () => {
    const ordered = byAsk(queue.items, {
      g60: mark("waiting"),
      g50: mark("not-sent"),
      g30: REPLIED,
      g20: mark("waiting"),
      g11: REPLIED,
    });
    expect(ids(ordered)).toEqual(["g30", "g11", "g50", "g40", "g60", "g20"]);
  });

  test("a question on its way, unclear or refused does not move", () => {
    for (const kind of ["sending", "unclear", "not-sent"] as const) {
      expect(ids(byAsk(queue.items, { g40: mark(kind) })), kind).toEqual(ids(queue.items));
    }
  });

  test("the reminder frame follows the same rule", () => {
    const frame = queue.reminders!;
    expect(ids(byAsk(frame.items, { h90: mark("waiting"), h70: REPLIED }))).toEqual([
      "h70",
      "h80",
      "h90",
    ]);
  });

  test("loses no row and moves no count", () => {
    const before = structuredClone(queue);
    const every = Object.fromEntries(ids(queue.items).map((id) => [id, mark("waiting")]));
    expect(byAsk(queue.items, every)).toHaveLength(queue.due);
    expect(queue).toEqual(before);
  });
});
