// Row ZL-8 (gui-can-qua-zalo-cua-san, E6): the id of a press on «Gửi» for the units ticked. While nobody knows what became of a press, the
// same buyer, units and words are the same message; once it is known, they are another one.
import { beforeEach, describe, expect, it, vi } from "vitest";

import { UnitPresses, type UnitsFor } from "@/modules/messaging/ui/send/presses";

import { tabStorage } from "./support/tab-storage";

beforeEach(() => void tabStorage());

const M: UnitsFor = { contactId: "m", listingIds: ["1", "3", "2"], words: "Em gửi chị ạ" };
const M2: UnitsFor = { ...M, contactId: "m2" };

describe("the id of a press", () => {
  it("stays while the answer is lost, whoever was chosen in between", async () => {
    const presses = new UnitPresses("k");
    const first = presses.press(M);
    expect(first.again).toBe(false);
    first.lost();
    const other = presses.press(M2);
    other.over();
    const second = presses.press({ ...M, listingIds: [...M.listingIds] });
    expect(second, "one press made two messages").toMatchObject({ id: first.id, again: true });
    expect(other.id).not.toBe(first.id);
  });

  it("is another one once it is known what became of the message", async () => {
    const presses = new UnitPresses("k");
    const first = presses.press(M);
    first.over();
    const second = presses.press(M);
    expect(second.again).toBe(false);
    expect(second.id).not.toBe(first.id);
  });

  it.each([
    ["the buyer", { contactId: "m2" }],
    ["one unit less", { listingIds: ["1", "3"] }],
    ["the order of the units", { listingIds: ["1", "2", "3"] }],
    ["the words", { words: "Em gửi chị ạ." }],
  ] as [string, Partial<UnitsFor>][])("is another one with %s changed", async (_, change) => {
    const presses = new UnitPresses("k");
    const first = presses.press(M);
    first.lost();
    expect(presses.press({ ...M, ...change }).id).not.toBe(first.id);
    expect(presses.press(M).id).toBe(first.id);
  });

  it("two presses at once are one message", async () => {
    const presses = new UnitPresses("k");
    const [one, two] = [presses.press(M), presses.press(M)];
    expect(one.id).toBe(two.id);
  });
});

describe("a tab that may not keep anything", () => {
  const blocked = () => {
    throw new DOMException("denied", "SecurityError");
  };
  it.each([
    [
      "asking for its storage is refused",
      () =>
        Object.defineProperty(globalThis, "sessionStorage", { configurable: true, get: blocked }),
    ],
    [
      "writing to it is refused",
      () =>
        vi.stubGlobal("sessionStorage", {
          getItem: () => null,
          setItem: blocked,
          removeItem: () => {},
        }),
    ],
  ])("sends all the same, by the memory of the page: %s", async (_, block) => {
    block();
    const presses = new UnitPresses("k");
    const first = presses.press(M);
    first.lost();
    expect(presses.press(M)).toMatchObject({ id: first.id, again: true });
    Reflect.deleteProperty(globalThis, "sessionStorage");
  });
});

describe("what is shown when the drawer opens again", () => {
  it("is the last message of that buyer nobody knows the end of", async () => {
    const presses = new UnitPresses("k");
    expect(presses.unsure("m")).toBeUndefined();
    const first = presses.press(M);
    // Still waited for: nobody has lost anything yet.
    expect(presses.unsure("m")).toBeUndefined();
    first.lost();
    const later = { ...M, words: "Chị xem giúp em" };
    presses.press(later).lost();
    expect(presses.unsure("m")).toEqual(later);
    expect(presses.unsure("m2")).toBeUndefined();
    presses.press(later).over();
    expect(presses.unsure("m")).toEqual(M);
    presses.press(M).over();
    expect(presses.unsure("m")).toBeUndefined();
  });

  it("is told to whoever listens", async () => {
    const presses = new UnitPresses("k");
    let told = 0;
    const stop = presses.subscribe(() => (told += 1));
    const press = presses.press(M);
    const before = presses.version();
    press.lost();
    expect(told).toBe(1);
    expect(presses.version()).not.toBe(before);
    stop();
    press.over();
    expect(told).toBe(1);
  });

  it("is nothing for the next person: an answer that comes late changes nothing", async () => {
    const presses = new UnitPresses("k");
    const press = presses.press(M);
    presses.clear();
    press.lost();
    expect(presses.unsure("m")).toBeUndefined();
    expect((await new UnitPresses("k2").press(M)).id).not.toBe(press.id);
    // Whoever pressed it comes back: it is still that message.
    expect((await new UnitPresses("k").press(M)).id).toBe(press.id);
  });
});
