import { describe, expect, test } from "vitest";

import { markOf, type Ask, type Reply } from "./ask";

// Row ZL-5 (nhan-chu-nha-tu-hom-nay), AC-5 to AC-7: what became of the questions asked about one unit since its round began.

const T0 = Date.UTC(2026, 11, 28, 2, 0);
const at = (minute: number): string => new Date(T0 + minute * 60_000).toISOString();
const START = at(0);

const ask = (seq: number, minute: number, over: Partial<Ask> = {}): Ask => ({
  contactId: "a",
  name: "[Tên] A",
  seq,
  at: at(minute),
  delivery: "delivered",
  ...over,
});
const reply = (seq: number, minute: number, over: Partial<Reply> = {}): Reply => ({
  contactId: "a",
  seq,
  wroteAt: at(minute),
  body: "text",
  text: "Vẫn giá cũ em nhé.",
  ...over,
});
const B = { contactId: "b", name: "[Tên] B" };
const kindOf = (asks: Ask[], replies: Reply[] = [], start: string | null = START, owners = 1) =>
  markOf(asks, replies, start, owners)?.kind ?? null;

describe("the mark of a unit, state by state", () => {
  test("nothing was asked: no mark, whatever the owner wrote", () => {
    expect(markOf([], [reply(1, 5)], START, 1)).toBeNull();
  });

  test("one question: its own outcome, with the time it was sent", () => {
    for (const [delivery, kind] of [
      ["sending", "sending"],
      ["delivered", "waiting"],
      ["not-sent", "not-sent"],
      ["unclear", "unclear"],
    ] as const) {
      expect(markOf([ask(1, 5, { delivery })], [], START, 1), delivery).toEqual({
        kind,
        at: at(5),
      });
    }
  });

  // Row ZL-8a: whoever owns the unit buys as well, and what they wrote is on no side yet.
  test("something came that only the team lead reads: not a wait for the owner any more", () => {
    const held = new Set(["a"]);
    const of = (asks: Ask[], replies: Reply[] = []) => markOf(asks, replies, START, 1, held);
    for (const delivery of ["delivered", "unclear"] as const)
      expect(of([ask(1, 5, { delivery })]), delivery).toEqual({ kind: "held", at: at(5) });
    expect(of([ask(1, 5, { delivery: "not-sent" })])?.kind, "never asked").toBe("not-sent");
    expect(of([ask(1, 5), ask(2, 6, { delivery: "sending" })])?.kind).toBe("sending");
    expect(of([ask(1, 5)], [reply(2, 9)])?.kind, "an answer they read").toBe("replied");
    expect(of([ask(1, 5, B)])?.kind, "of somebody else").toBe("waiting");
  });

  test("the owner answers: the answer, and no name when the unit has one owner", () => {
    const answer = reply(2, 9);
    expect(markOf([ask(1, 5)], [answer], START, 1)).toEqual({
      kind: "replied",
      at: at(9),
      reply: answer,
      from: null,
    });
  });

  test("two answers: the newest one", () => {
    const newest = reply(3, 12, { text: "À, giảm 50 triệu." });
    expect(markOf([ask(1, 5)], [newest, reply(2, 9)], START, 1)).toMatchObject({
      at: at(12),
      reply: newest,
    });
  });

  test("asked again: waiting since the newest question that arrived", () => {
    expect(markOf([ask(3, 20), ask(1, 5)], [], START, 1)).toEqual({ kind: "waiting", at: at(20) });
    expect(
      markOf([ask(1, 5), ask(2, 8), ask(3, 20, { delivery: "not-sent" })], [], START, 1),
    ).toEqual({ kind: "waiting", at: at(8) });
  });

  test("a question on its way is said first, and an answer before it still stands", () => {
    const again = ask(4, 30, { delivery: "sending" });
    expect(kindOf([ask(1, 5), again])).toBe("sending");
    expect(kindOf([ask(1, 5), again], [reply(2, 9)])).toBe("replied");
  });
});

describe("a question still on its way is not forgotten", () => {
  // Today asks again only while a mark says that something is awaited: said as refused, the first outcome would never show.
  test("when a later one, to another owner, is refused or unclear at once", () => {
    const going = ask(1, 5, { delivery: "sending" });
    for (const delivery of ["not-sent", "unclear"] as const) {
      expect(markOf([going, ask(2, 6, { ...B, delivery })], [], START, 2), delivery).toEqual({
        kind: "sending",
        at: at(5),
      });
    }
  });
});

describe("whose answer counts", () => {
  test("two owners, and the first one asked answers after the second was asked: theirs, by name", () => {
    const mark = markOf([ask(1, 5), ask(2, 8, B)], [reply(3, 9)], START, 2);
    expect(mark, "earlier owner reply hidden").toMatchObject({
      kind: "replied",
      from: "[Tên] A",
    });
  });

  test("an answer stays when a later question is refused, for one owner and for another", () => {
    const refused = { delivery: "not-sent", why: "refused" } as const;
    expect(kindOf([ask(1, 5), ask(3, 20, refused)], [reply(2, 9)])).toBe("replied");
    expect(kindOf([ask(1, 5), ask(3, 20, { ...B, ...refused })], [reply(2, 9)], START, 2)).toBe(
      "replied",
    );
  });

  test("words from before the question are no answer, also when they arrive after it", () => {
    expect(kindOf([ask(2, 5)], [reply(1, 3)]), "old message counted as reply").toBe("waiting");
    expect(kindOf([ask(2, 5)], [reply(3, 3)]), "old message counted as reply").toBe("waiting");
  });

  test("words after a question that did not go, or is still going, are no answer; after an unclear one they are", () => {
    expect(kindOf([ask(1, 5, { delivery: "not-sent" })], [reply(2, 9)])).toBe("not-sent");
    expect(kindOf([ask(1, 5, { delivery: "sending" })], [reply(2, 9)])).toBe("sending");
    expect(kindOf([ask(1, 5, { delivery: "unclear" })], [reply(2, 9)])).toBe("replied");
  });

  test("an owner who was not asked about this unit has not answered", () => {
    expect(kindOf([ask(1, 5)], [reply(2, 9, { contactId: "b" })], START, 2)).toBe("waiting");
  });

  test("an owner who is on the unit no longer but was asked still counts", () => {
    expect(markOf([ask(1, 5, B)], [reply(2, 9, { contactId: "b" })], START, 1)).toMatchObject({
      kind: "replied",
    });
  });
});

describe("the round", () => {
  test("a question of an earlier round leaves no mark, answered or not", () => {
    expect(kindOf([ask(1, -5)]), "stale mark in a new round").toBeNull();
    expect(kindOf([ask(1, -5)], [reply(2, 9)]), "stale mark in a new round").toBeNull();
  });

  test("a question at the very moment the round began belongs to it", () => {
    expect(kindOf([ask(1, 0)])).toBe("waiting");
  });

  test("compares moments, not the letters they are written with", () => {
    expect(kindOf([ask(1, 5)], [], "2026-12-28T09:04:00+07:00")).toBe("waiting");
    expect(kindOf([ask(1, 5)], [], "2026-12-28T09:06:00+07:00")).toBeNull();
  });

  test("a unit with no recorded start counts every question", () => {
    expect(kindOf([ask(1, -9999)], [], null)).toBe("waiting");
  });
});

describe("what is not told as sent", () => {
  test("a question refused because the unit had changed hands was never asked, for whoever keeps it now", () => {
    const moved = { delivery: "not-sent", why: "unit-moved" } as const;
    expect(kindOf([ask(1, 5, moved)])).toBeNull();
    expect(kindOf([ask(1, 5), ask(2, 8, moved)])).toBe("waiting");
  });

  test("of an unclear question and a refused one the unclear one is said: it may have arrived", () => {
    const unclear = ask(1, 5, { delivery: "unclear" });
    expect(markOf([unclear, ask(2, 8, { ...B, delivery: "not-sent" })], [], START, 2)).toEqual({
      kind: "unclear",
      at: at(5),
    });
  });
});
