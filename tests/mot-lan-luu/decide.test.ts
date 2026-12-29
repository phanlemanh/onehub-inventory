// Row mot-lan-luu-mot-dong (E3, the table of design.md): what the page sends when «Lưu» is pressed, by what it still does
// not know of the unit. «Unsure»: a call that was sent and never answered, or is still on its way.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { CallChange } from "@/modules/listings/save-door";
import {
  newLostCall,
  type CallTurn,
  type LostCall,
  type Press,
} from "@/modules/listings/ui/record-parts/call-lost";

const UNIT = "unit-1";
const NO_ANSWER: CallChange = { field: "call", outcome: "NoAnswer", note: "gọi lại sau" };
const LOWERED: CallChange = { field: "call", outcome: "PriceLowered", listPrice: 3_900_000_000 };
const DEPOSITED: CallChange = { field: "call", outcome: "Deposited" };
const OTHER: CallChange = { ...NO_ANSWER, note: "máy bận" };

let lost: LostCall;
beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-29T07:05:00Z") });
  lost = newLostCall();
});
afterEach(() => void vi.useRealTimers());
const later = (ms: number) => vi.setSystemTime(Date.now() + ms);
const MINUTE = 60_000;

/** A press that leaves the device; what it carries. */
function leaves(turn: CallTurn, online = true): Press {
  const out = turn.leaves(1, online);
  if ("look" in out) throw new Error(`not sent: told to look first, ${out.look}`);
  return out.press;
}
/** One call pressed in `opening` and gone; its turn and what it carried. */
function sent(call: CallChange, opening: object, id = UNIT) {
  const turn = lost.call(id, call, opening);
  return { turn, press: leaves(turn) };
}
/** One call whose answer never came. */
function gone(call: CallChange, opening: object) {
  const { turn, press } = sent(call, opening);
  const told = turn.failed("offline");
  turn.over();
  return { press, told };
}

describe("1 · nothing unsure", () => {
  it("a code of its own; asks while the page has seen no such call saved", () => {
    const one = sent(NO_ANSWER, {});
    expect(one.press.key).toMatch(/^[0-9a-f-]{36}$/);
    expect(one.press.ask, "a page read anew sends without asking").toBe("another");
    one.turn.saved();
    one.turn.over();
    const two = sent(NO_ANSWER, {});
    expect(two.press.key, "a second real call was taken for the first").not.toBe(one.press.key);
    expect(two.press.ask, "asked about a call the page told of itself").toBe(false);
  });
  it("a saved call of another unit, or with other words, says nothing of this one", () => {
    const one = sent(NO_ANSWER, {}, "unit-2");
    one.turn.saved();
    const first = sent(NO_ANSWER, {});
    expect(first.press.ask).toBe("another");
    first.turn.failed("refused");
    first.turn.over();
    const other = sent(OTHER, {});
    other.turn.saved();
    other.turn.over();
    expect(sent(NO_ANSWER, {}).press.ask).toBe("another");
  });
  it("only a change of the listing that Today sent is unsure: still asks about a call like it", () => {
    const today = lost.going(UNIT);
    lost.failed(UNIT, "offline", 1);
    today.over();
    expect(sent(NO_ANSWER, {}).press.ask, "a lost change switched the question off").toBe(
      "another",
    );
  });
  it("two prices with the same note, one after the other, are two calls and no question", () => {
    const one = sent(LOWERED, {});
    one.turn.saved();
    one.turn.over();
    expect(sent({ ...LOWERED, listPrice: 3_800_000_000 }, {}).press.ask).toBe(false);
  });
});

describe("2 · the call still open", () => {
  it.each([
    ["at once", 0],
    ["9:59", 10 * MINUTE - 1000],
  ])("%s, the same words: the same press", (at, ms) => {
    const opening = {};
    const one = gone(NO_ANSWER, opening);
    expect(one.told).toEqual({ why: "offline", again: true, look: false });
    later(ms);
    const two = sent({ ...NO_ANSWER }, opening);
    expect(two.press.key, "sent again as another call").toBe(one.press.key);
    // The first one asked about any other call: so does this one, never about itself.
    expect(two.press.ask, `${at}: wrong side of ten minutes`).toBe("another");
  });
  it("after a call the page saw saved: no question at all", () => {
    const before = sent(NO_ANSWER, {}).turn;
    before.saved();
    before.over();
    const opening = {};
    const one = gone(NO_ANSWER, opening);
    expect(one.press.ask).toBe(false);
    expect(sent(NO_ANSWER, opening).press).toMatchObject({ key: one.press.key, ask: false });
  });
  it("changed and put back: the same press, before or after it was told to look", () => {
    const opening = {};
    const one = gone(NO_ANSWER, opening);
    expect(lost.lookFirst(UNIT, OTHER, 1)).toBe("offline");
    expect(sent(NO_ANSWER, opening).press.key).toBe(one.press.key);
  });
  it("offline before it leaves again: the first is still unsure", () => {
    const opening = {};
    const one = gone(NO_ANSWER, opening);
    const turn = lost.call(UNIT, NO_ANSWER, opening);
    leaves(turn, false);
    expect(turn.failed("offline")).toMatchObject({ again: true });
    turn.over();
    expect(sent(NO_ANSWER, opening).press.key).toBe(one.press.key);
  });
});

describe("3 · left and opened again, on its way, or past ten minutes", () => {
  it("left and opened again: the same press, and it asks", () => {
    const one = gone(NO_ANSWER, {});
    expect(sent(NO_ANSWER, {}).press, "a later call was taken for the lost one").toMatchObject({
      key: one.press.key,
      ask: "yes",
    });
  });
  it("one like it was told as saved before: asks about this press alone", () => {
    const first = sent(NO_ANSWER, {});
    first.turn.saved();
    first.turn.over();
    const one = gone(NO_ANSWER, {});
    const again = sent(NO_ANSWER, {}).press;
    expect(again.key).toBe(one.press.key);
    expect(again.ask, "asks about the call it told as saved").toBe("own");
  });
  it("one more agreed to, never answered, then opened again: asks about that one alone", () => {
    gone(NO_ANSWER, {});
    const more = lost.call(UNIT, NO_ANSWER, {}, true);
    const press = leaves(more);
    more.failed("offline");
    more.over();
    expect(sent(NO_ANSWER, {}).press).toMatchObject({ key: press.key, ask: "own" });
  });
  it("10:01: the same press, and it asks", () => {
    const opening = {};
    const one = gone(NO_ANSWER, opening);
    later(10 * MINUTE + 1000);
    expect(sent(NO_ANSWER, opening).press, "10:01: wrong side of ten minutes").toMatchObject({
      key: one.press.key,
      ask: "yes",
    });
  });
  it("sent again from there and lost again: still asks", () => {
    const one = gone(NO_ANSWER, {});
    const second = {};
    gone(NO_ANSWER, second);
    expect(sent(NO_ANSWER, second).press).toMatchObject({ key: one.press.key, ask: "yes" });
  });

  const fates: [string, (t: CallTurn) => void][] = [
    ["lost", (t) => void t.failed("offline")],
    ["saved", (t) => t.saved()],
    ["refused", (t) => void t.failed("invalid")],
  ];
  it.each(fates)(
    "pressed while the first is on its way, which is then %s: asks",
    async (fate, end) => {
      const one = sent(NO_ANSWER, {});
      const two = lost.call(UNIT, NO_ANSWER, {});
      let free = false;
      void two.ahead!.then(() => (free = true));
      await vi.advanceTimersByTimeAsync(1);
      expect(free, "sent beside the one still on its way").toBe(false);
      end(one.turn);
      one.turn.over();
      await two.ahead;
      // What the person had seen at the press counts, not what came since.
      expect(leaves(two)).toMatchObject({
        key: one.press.key,
        ask: fate === "saved" ? "own" : "yes",
      });
    },
  );
  it("the first never left the device: nothing to ask about it", () => {
    const one = lost.call(UNIT, NO_ANSWER, {});
    const two = lost.call(UNIT, NO_ANSWER, {});
    leaves(one, false);
    one.failed("offline");
    one.over();
    expect(leaves(two).ask).toBe("another");
  });
});

describe("4 · other words", () => {
  it.each([
    ["the call still open", true],
    ["left and opened again", false],
  ])("%s: told to look once, then a press of its own that does not ask", (_, open) => {
    const opening = {};
    const one = gone(NO_ANSWER, opening);
    const now = open ? opening : {};
    expect(lost.lookFirst(UNIT, OTHER, 1)).toBe("offline");
    expect(lost.lookFirst(UNIT, OTHER, 1), "told twice").toBeNull();
    const two = sent(OTHER, now);
    expect(two.press.key, "changed words sent under the old press").not.toBe(one.press.key);
    expect(two.press.ask, "asked again after it was told").toBe(false);
  });
  it("pressed while the first was on its way, which is then lost: not sent, told to look", () => {
    const one = sent(NO_ANSWER, {});
    const two = lost.call(UNIT, OTHER, {});
    one.turn.failed("fault");
    one.turn.over();
    expect(two.leaves(1, true)).toEqual({ look: "fault" });
  });
  it("saved, then the words of the lost one again: asks", () => {
    const one = gone(NO_ANSWER, {});
    lost.lookFirst(UNIT, OTHER, 1);
    sent(OTHER, {}).turn.saved();
    expect(sent(NO_ANSWER, {}).press).toMatchObject({ key: one.press.key, ask: "yes" });
  });
});

describe("5 · the old result is there no more", () => {
  const active = (o: string) => o !== "Deposited";
  it("tells it once, and only of an unsure call that no longer fits", () => {
    expect(lost.unsure(UNIT, active)).toBeNull();
    gone(NO_ANSWER, {});
    expect(lost.unsure(UNIT, active)).toBeNull();
    lost.lookFirst(UNIT, DEPOSITED, 1);
    gone(DEPOSITED, {});
    expect(lost.unsure(UNIT, active)).toBe("offline");
    expect(lost.unsure(UNIT, active), "told twice").toBeNull();
  });
  it("not while a call of the unit is on its way", () => {
    gone(DEPOSITED, {});
    const { turn } = sent(DEPOSITED, {});
    expect(lost.unsure(UNIT, active)).toBeNull();
    turn.failed("offline");
    turn.over();
    expect(lost.unsure(UNIT, active)).toBe("offline");
  });
});

describe("what an answer settles", () => {
  it.each(["conflict", "invalid"] as const)("%s to the same press: it was never kept", (why) => {
    const opening = {};
    const one = gone(LOWERED, opening);
    const two = sent(LOWERED, opening);
    expect(two.turn.failed(why)).toEqual({ why, again: false, look: false });
    two.turn.over();
    expect(sent(LOWERED, opening).press.key).not.toBe(one.press.key);
  });
  it.each(["refused", "expired"] as const)("%s: says nothing of the lost one", (why) => {
    const opening = {};
    const one = gone(LOWERED, opening);
    const two = sent(LOWERED, opening);
    expect(two.turn.failed(why)).toEqual({ why, again: false, look: false });
    two.turn.over();
    expect(sent(LOWERED, opening).press.key).toBe(one.press.key);
  });
  it("kept from being sent because the unit changed: the lost one is still unsure", () => {
    const opening = {};
    gone(LOWERED, opening);
    const turn = lost.call(UNIT, LOWERED, opening);
    expect(turn.failed("conflict")).toEqual({ why: "offline", again: true, look: false });
  });
  it("offline from the start: nothing is unsure", () => {
    const turn = lost.call(UNIT, NO_ANSWER, {});
    leaves(turn, false);
    expect(turn.failed("offline")).toEqual({ why: "offline", again: false, look: false });
    turn.over();
    expect(lost.lookFirst(UNIT, OTHER, 1)).toBeNull();
  });
  it("agreed to keep one more: a new press, no question; lost, it is that one that goes again", () => {
    const opening = {};
    const one = gone(NO_ANSWER, {});
    const asked = sent(NO_ANSWER, opening);
    asked.turn.asked();
    asked.turn.over();
    const more = lost.call(UNIT, NO_ANSWER, opening, true);
    const press = leaves(more);
    expect(press.ask).toBe(false);
    expect(press.key).not.toBe(one.press.key);
    more.failed("offline");
    more.over();
    expect(sent(NO_ANSWER, opening).press).toMatchObject({ key: press.key, ask: false });
  });
  it("asked, and answered with other words: nothing left to look at", () => {
    const { turn } = sent(NO_ANSWER, {});
    turn.asked();
    turn.over();
    expect(lost.lookFirst(UNIT, OTHER, 1)).toBeNull();
  });
});

describe("how many calls the server may have kept unheard", () => {
  const over = (version: number, change = OTHER, agreed = true) => {
    const out = lost.call(UNIT, change, {}, agreed).leaves(version, true);
    if ("look" in out) throw new Error("told to look first");
    return out.press.unheard;
  };
  it("none, a call only noted, or the press itself again: zero", () => {
    expect(over(1)).toBe(0);
    gone(NO_ANSWER, {});
    expect(over(1), "a noted call moves no unit").toBe(0);
  });
  it("each one that moves the unit counts, until the page stands past it", () => {
    const opening = {};
    gone(DEPOSITED, opening);
    expect(sent(DEPOSITED, opening).press.unheard, "counted itself").toBe(0);
    expect(over(1)).toBe(1);
    expect(over(2), "the page has read the unit since").toBe(0);
  });
  it("after a saved call and nothing unsure: zero", () => {
    const one = sent(DEPOSITED, {});
    one.turn.saved();
    one.turn.over();
    expect(over(1, DEPOSITED, false)).toBe(0);
  });
});
