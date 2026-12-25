// @vitest-environment jsdom
// Row ZL-7: a press whose answer was lost stays the same message when the page that made it is gone, for everything the inbox sends.
// `new Drafts` is the page loaded again. The other way round counts as much: an id kept for too long swallows a message somebody
// means to send a second time.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { EntryView } from "../../conversation";
import { Drafts } from "./drafts";

const MINUTE = 60_000;
const A = "person-a company-a";
const card = { listingId: "unit-1", code: "S1.01-0901", text: "[Thẻ]", digest: "digest-1" };
const PRESSES: Record<string, (drafts: Drafts) => ReturnType<Drafts["press"]>> = {
  "an answer": (d) => d.press("t", "reply", "Vâng ạ"),
  "an answer with a card": (d) => d.press("t", "reply", "Vâng ạ", undefined, card),
  "a card alone": (d) => d.press("t", "reply", "", undefined, card),
  "a note": (d) => d.press("t", "note", "Vâng ạ"),
  "«Gửi lại»": (d) => d.press("t", "reply", "Vâng ạ", "entry-1"),
  "the greeting of an invitation": (d) => d.press("t", "greeting", "Vâng ạ"),
};
const there = (press: string) =>
  [{ id: "e", seq: 2, kind: "out", text: "", author: "", at: "", press }] as unknown as EntryView[];

beforeEach(() => void vi.useFakeTimers({ now: new Date("2026-12-26T01:00:00Z") }));
afterEach(() => {
  vi.restoreAllMocks();
  sessionStorage.clear();
  vi.useRealTimers();
});

describe.each(Object.entries(PRESSES))("%s whose answer was lost", (_, press) => {
  it("is the same message after the page was loaded again, and may be there already", () => {
    const first = press(new Drafts(A));
    first.lost();
    expect(press(new Drafts(A)), "one press made two messages").toMatchObject({
      id: first.id,
      again: true,
    });
  });
  it("is the same message when the page went before any answer came", () => {
    const first = press(new Drafts(A));
    expect(press(new Drafts(A)).id, "one press made two messages").toBe(first.id);
  });
  it("is nobody else's: not another person's, not of another company, and waits for the one who pressed", () => {
    const first = press(new Drafts(A));
    first.lost();
    for (const owner of ["person-b company-a", "person-a company-b"])
      expect(press(new Drafts(owner)), "another person holds the id").toMatchObject({
        again: false,
      });
    expect(press(new Drafts(A)).id, "one press made two messages").toBe(first.id);
  });
  it("is over once it is known what became of it, also for the next page", () => {
    const first = press(new Drafts(A));
    first.over();
    const second = press(new Drafts(A));
    expect(second, "a message sent on purpose was swallowed").toMatchObject({ again: false });
    expect(second.id).not.toBe(first.id);
  });
  it("is over once it was seen in the conversation, by its id and nothing less", () => {
    press(new Drafts(A)).lost();
    const page = new Drafts(A);
    page.seen(there("another-press"));
    const { id } = press(new Drafts(A));
    page.seen(there(id));
    expect(press(new Drafts(A)).id, "a message sent on purpose was swallowed").not.toBe(id);
  });
  it("is held for half an hour after the last press, and no longer", () => {
    const first = press(new Drafts(A));
    first.lost();
    vi.advanceTimersByTime(25 * MINUTE);
    press(new Drafts(A)).lost();
    vi.advanceTimersByTime(25 * MINUTE);
    expect(press(new Drafts(A)).id, "one press made two messages").toBe(first.id);
    vi.advanceTimersByTime(31 * MINUTE);
    expect(press(new Drafts(A)).id, "a message sent on purpose was swallowed").not.toBe(first.id);
  });
  it("two presses at once are one", () => {
    const drafts = new Drafts(A);
    expect(press(drafts).id).toBe(press(drafts).id);
  });
  it("leaves its id and a digest in this tab, and nothing of what was said or of whom", () => {
    const { id } = press(new Drafts(A));
    const kept = JSON.stringify([{ ...sessionStorage }, { ...localStorage }]);
    expect(kept).toContain(id);
    const said = ["Vâng", "Thẻ", "S1.01", "unit-1", "digest-1", "entry-1", "person-a", "company-a"];
    const where = ["reply", "note", "greeting"];
    expect(
      [...said, ...where].filter((one) => kept.includes(one)),
      "what was said is kept on the device",
    ).toEqual([]);
  });
  it.each(["getItem", "setItem", "removeItem"] as const)(
    "a browser that refuses %s does not stop it",
    (call) => {
      vi.spyOn(Storage.prototype, call).mockImplementation(() => {
        throw new DOMException("full", "QuotaExceededError");
      });
      const drafts = new Drafts(A);
      expect(() => press(drafts), "the message was stopped").not.toThrow();
      const first = press(drafts);
      first.lost();
      expect(press(drafts).id, "the page forgot it as well").toBe(first.id);
      drafts.seen(there("x"));
      press(drafts).over();
      expect(press(drafts).id).not.toBe(first.id);
    },
  );
});

it("a browser without a store at all still sends", () => {
  vi.spyOn(window, "sessionStorage", "get").mockImplementation(() => {
    throw new DOMException("denied", "SecurityError");
  });
  expect(new Drafts(A).press("t", "reply", "Vâng ạ").id).toMatch(/^[0-9a-f-]{36}$/);
});

it("something else in its place is not an id", () => {
  new Drafts(A).press("t", "reply", "Vâng ạ");
  const [key] = Object.keys({ ...sessionStorage });
  for (const odd of ["{", "null", "[1]", '[{"of":1}]', '{"a":1}']) {
    sessionStorage.setItem(key!, odd);
    expect(new Drafts(A).press("t", "reply", "Vâng ạ")).toMatchObject({ again: false });
  }
});

it("anything else that is sent is another message: other words, a unit that changed, another conversation or pane", () => {
  const first = new Drafts(A).press("t", "reply", "Vâng ạ", undefined, card);
  const page = new Drafts(A);
  const ids = [
    page.press("t", "reply", "Vâng", undefined, card),
    page.press("t", "reply", "Vâng ạ", undefined, { ...card, digest: "digest-2" }),
    page.press("t", "reply", "Vâng ạ", undefined, { ...card, listingId: "unit-2" }),
    page.press("t", "reply", "Vâng ạ"),
    page.press("u", "reply", "Vâng ạ", undefined, card),
    page.press("t", "note", "Vâng ạ"),
  ].map(({ id }) => id);
  expect(new Set([first.id, ...ids]).size).toBe(7);
});

it("words the person took out of the box begin another message, also for the next page (row ZL-2)", () => {
  const drafts = new Drafts(A);
  drafts.write("reply t", "Vâng ạ");
  const first = drafts.press("t", "reply", "Vâng ạ");
  first.lost();
  drafts.write("reply t", "");
  expect(new Drafts(A).press("t", "reply", "Vâng ạ").id).not.toBe(first.id);
});

it("seen while the box still holds it, pressing again stays the same message; once the box is empty it is another", () => {
  const drafts = new Drafts(A);
  drafts.write("reply t", "Vâng ạ");
  const first = drafts.press("t", "reply", "Vâng ạ");
  first.lost();
  drafts.seen(there(first.id));
  const second = drafts.press("t", "reply", "Vâng ạ");
  expect(second.id, "the words on the box went twice").toBe(first.id);
  second.over();
  drafts.write("reply t", "");
  expect(drafts.press("t", "reply", "Vâng ạ").id).not.toBe(first.id);
});
