// Row ZL-2 (E10): when an owner is waiting for an answer, and what stands in the place of the send button.
import { describe, expect, it } from "vitest";

import { closedFor, isWaiting, sendBlock } from "./conversation";

describe("isWaiting", () => {
  it.each([
    ["open, the owner wrote last", "open", 5, null, true],
    ["open, the owner wrote after the last answer that arrived", "open", 7, 5, true],
    ["done, the owner wrote last", "done", 5, null, false],
    // A note moves neither place, so the message before it decides.
    ["open, a note follows the owner's message", "open", 5, 3, true],
    // An answer that is not sent, or unclear, has no delivered place.
    ["open, the last answer is not sent", "open", 5, 2, true],
    ["open, the last answer is unclear", "open", 5, 2, true],
    ["open, the last answer arrived", "open", 5, 6, false],
    ["open, nobody has written", "open", null, null, false],
  ] as const)("%s", (_name, status, lastInSeq, lastDeliveredSeq, want) => {
    expect(isWaiting({ status, lastInSeq, lastDeliveredSeq })).toBe(want);
  });
});

describe("sendBlock", () => {
  const free = {
    channel: "connected",
    wrote: true,
    numberChanged: false,
    sameAccount: true,
    foundOnAccount: true,
  } as const;
  it.each([
    [{}, null],
    [{ channel: "lost" }, "lost"],
    [{ channel: "expired" }, "expired"],
    [{ channel: "not-connected" }, "not-connected"],
    [{ numberChanged: true, foundOnAccount: false }, "number-changed"],
    // The new number is someone else on the chat app, found in a conversation of its own that has no message yet.
    [{ numberChanged: true, foundOnAccount: true }, "never-wrote"],
    [{ sameAccount: false, foundOnAccount: false }, "old-account"],
    // Found again with the new number of the brokerage: looking them up once more would find nothing new.
    [{ sameAccount: false, foundOnAccount: true }, "never-wrote"],
    [{ wrote: false }, "never-wrote"],
    // What keeps a lookup from running is said first.
    [{ channel: "lost", numberChanged: true }, "lost"],
  ] as const)("%j: %s", (change, want) => {
    expect(sendBlock({ ...free, ...change })).toBe(want);
  });
});

it.each([
  [{ sameAccount: true, numberChanged: false }, null],
  [{ sameAccount: false, numberChanged: false }, "old-account"],
  [{ sameAccount: true, numberChanged: true }, "number-changed"],
  [{ sameAccount: false, numberChanged: true }, "old-account"],
] as const)("what closed a conversation for good, %j: %s", (of, want) => {
  expect(closedFor(of)).toBe(want);
});
