// Row 16 (gui-link) AC-1, AC-3, AC-7: the pick on Inventory before «Gửi cho khách». The order of ticking is the order
// of the link; a unit no longer offered or not ready is counted and named but left out; a repeated tick counts once; a
// unit gone from the company is dropped; more than 30 sendable units lock the button; the header box ticks and unticks
// only the rows on screen, so a ticked row hidden by a filter stays ticked (Review Focus 1).
import { describe, expect, it } from "vitest";

import type { Listing } from "../src/generated/ontology";
import {
  SEND_MAX_LISTINGS,
  dropFromPick,
  notSendableWhy,
  readPick,
  togglePick,
  togglePickVisible,
  type NotSendableWhy,
  type SendPick,
} from "../src/modules/sharing";

const READY = {
  standardStatus: "Active",
  unitNumber: "0905",
  listPrice: 3_250_000_000,
  legalStatus: "PinkBook",
  occupantType: "Vacant",
} as unknown as Listing;

describe("which ticked unit may be sent", () => {
  it("an offered, ready unit may; one no longer offered or missing a ready field may not, with why", () => {
    expect(notSendableWhy(READY)).toBeNull();
    expect(notSendableWhy({ ...READY, standardStatus: "Closed" } as Listing)).toBe("not-active");
    expect(notSendableWhy({ ...READY, listPrice: undefined } as unknown as Listing)).toBe(
      "not-ready",
    );
    expect(notSendableWhy({ ...READY, unitNumber: "  " } as Listing)).toBe("not-ready");
  });
});

type Read = (
  order: readonly string[],
  why: (id: string) => NotSendableWhy | null | undefined,
) => SendPick;

const WHY: Record<string, NotSendableWhy | null> = {
  a: null,
  b: null,
  c: "not-ready",
  d: "not-active",
};

/** What is wrong with a reading of picks; empty when it keeps every rule. */
function pickProblems(read: Read): string[] {
  const problems: string[] = [];
  const p = read(["b", "c", "a", "b", "gone", "d"], (id) => WHY[id]);
  if (p.sendable.join() !== "b,a") problems.push("sendable units out of ticked order");
  if (p.excluded.map((x) => `${x.id}:${x.why}`).join() !== "c:not-ready,d:not-active")
    problems.push("not-sendable units not named with why");
  if (p.picked !== 4) problems.push("a repeated or gone unit was counted");
  if (!p.canSend) problems.push("a pick with sendable units could not be sent");
  const ids = Array.from({ length: SEND_MAX_LISTINGS + 1 }, (_, i) => `x${i}`);
  const big = read(ids, () => null);
  if (big.canSend || big.over !== 1) problems.push("link accepted more than 30 units");
  const thirty = read(ids.slice(0, SEND_MAX_LISTINGS), () => null);
  if (!thirty.canSend || thirty.over !== 0) problems.push("30 units could not be sent");
  const none = read(["c", "d"], (id) => WHY[id]);
  if (none.canSend) problems.push("a pick with no sendable unit could be sent");
  if (read([], () => null).canSend) problems.push("an empty pick could be sent");
  return problems;
}

describe("reading a pick (E7)", () => {
  it("keeps the ticked order, names what cannot go, counts once, and locks over 30", () => {
    expect(pickProblems(readPick)).toEqual([]);
  });

  it("break: a reading without the limit is named", () => {
    expect(pickProblems((order, why) => readPick(order, why, Infinity))).toEqual([
      "link accepted more than 30 units",
    ]);
  });

  it("break: a reading that sorts the pick is named", () => {
    const sorted: Read = (order, why) => readPick([...order].sort(), why);
    expect(pickProblems(sorted)).toContain("sendable units out of ticked order");
  });
});

describe("ticking", () => {
  it("a tick goes to the end; a second tick takes it out where it was", () => {
    expect(togglePick(["a", "b"], "c")).toEqual(["a", "b", "c"]);
    expect(togglePick(["a", "b", "c"], "b")).toEqual(["a", "c"]);
  });

  it("the header box ticks the shown rows not yet ticked, in shown order, and keeps hidden ticks", () => {
    expect(togglePickVisible(["z"], ["b", "a"])).toEqual(["z", "b", "a"]);
    expect(togglePickVisible(["a", "z"], ["b", "a"])).toEqual(["a", "z", "b"]);
  });

  it("keeps hidden selected rows: when every shown row is ticked, the box unticks only those", () => {
    expect(togglePickVisible(["z", "b", "a"], ["b", "a"])).toEqual(["z"]);
    expect(togglePickVisible(["z"], [])).toEqual(["z"]);
  });

  it("the panel and the server take units out without moving the others", () => {
    expect(dropFromPick(["c", "a", "b"], ["a"])).toEqual(["c", "b"]);
    expect(dropFromPick(["c", "a", "b"], new Set(["c", "b"]))).toEqual(["a"]);
  });
});
