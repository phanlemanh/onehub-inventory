// Row ZL-8 (gui-can-qua-zalo-cua-san, E2, E3 and E6): one press on «Gửi» for the units ticked, and every end it can have. The id of a press
// is let go only once it is known what became of the message, so a lost answer never makes a second one.
import { forgetPresses } from "@/modules/messaging/ui/inbox/kept-press";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ANOTHER_OWNER } from "@/modules/messaging/tab-owner";
import type { Answer } from "@/modules/messaging/ui/inbox/inbox-api";
import type { Ask } from "@/modules/messaging/ui/inbox/press";
import { UnitPresses } from "@/modules/messaging/ui/send/presses";
import { sendUnits, type UnitsToSend } from "@/modules/messaging/ui/send/send";
import { messageDigest } from "@/modules/sharing";

import { tabStorage } from "./support/tab-storage";
import { digestsMade } from "./support/gui-can-zalo-ma-bam";

const WHAT: UnitsToSend = {
  conversationId: "c",
  contactId: "m",
  listingIds: ["1", "3", "2"],
  words: "Em gửi chị ạ",
  text: "Em gửi chị ạ\n\n1. Căn hộ",
};
type Sent = { path: string; method?: string; body?: object };
let presses: UnitPresses;
let sent: Sent[];
let tab: Map<string, string>;
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "Date"], now: new Date("2026-12-25T05:00:00Z") });
  tab = tabStorage();
  presses = new UnitPresses("k");
  sent = [];
});

/** The door answers in this order; the last answer stays. */
function door(...answers: Answer<unknown>[]): Ask {
  let n = 0;
  return (async (path: string, method?: string, body?: object) => {
    sent.push({ path, method, body });
    return answers[Math.min(n++, answers.length - 1)];
  }) as Ask;
}
const PLACED: Answer<unknown> = { ok: true, body: { taskId: "t", entryId: "e" } };
const LOST: Answer<unknown> = { ok: false, why: "offline" };
const state = (body: object): Answer<unknown> => ({ ok: true, body });
const no = (rule: string, said: object = {}): Answer<unknown> => ({
  ok: false,
  why: "conflict",
  rule,
  said: { why: rule, ...said },
});
async function press(ask: Ask, what = WHAT) {
  let over = false;
  const end = sendUnits(ask, presses, what).finally(() => (over = true));
  while (!over) {
    // The digest is made outside the clock of the test.
    await digestsMade();
    await vi.advanceTimersByTimeAsync(1_000);
  }
  return end;
}
const ids = () =>
  sent
    .filter(({ method }) => method === "POST")
    .map(({ body }) => (body as { requestId: string }).requestId);

describe("one press on «Gửi»", () => {
  it("sends the ids in the order ticked, the words and the digest of the text shown, and no text of a unit", async () => {
    expect(await press(door(PLACED, state({ state: "going" }), state({ state: "done" })))).toEqual({
      is: "sent",
    });
    expect(sent[0], "not what was ticked, in that order").toEqual({
      path: "/conversations/c/listings",
      method: "POST",
      body: {
        requestId: expect.any(String),
        listingIds: ["1", "3", "2"],
        words: "Em gửi chị ạ",
        digest: await messageDigest(WHAT.text),
      },
    });
    expect(sent.slice(1).map(({ path }) => path)).toEqual(["/tasks/t", "/tasks/t"]);
  });

  it.each([
    ["it went", { state: "done" }, { is: "sent" }],
    [
      "it did not",
      { state: "not-done", why: "refused" },
      { is: "not-sent", entryId: "e", why: "refused" },
    ],
    ["it did not, without a reason", { state: "not-done" }, { is: "not-sent", entryId: "e" }],
    ["the network cannot tell", { state: "unclear" }, { is: "unclear" }],
  ])("once it is known that %s, the same press is another message", async (_, end, told) => {
    const ask = door(PLACED, state(end), PLACED, state(end));
    expect(await press(ask)).toEqual(told);
    await press(ask);
    const [first, second] = ids();
    expect(second).not.toBe(first);
  });

  it.each([
    ["the answer to the press", [LOST]],
    ["the answer about its end", [PLACED, LOST]],
    ["the end, which never came", [PLACED, state({ state: "going" })]],
  ])("with %s lost it says so, and the same press stays the same message", async (_, answers) => {
    expect(await press(door(...answers))).toEqual({ is: "unsure" });
    expect(presses.unsure("m"), "the press was forgotten").toMatchObject({
      listingIds: ["1", "3", "2"],
    });
    expect(await press(door(PLACED, state({ state: "done" })))).toEqual({ is: "sent" });
    expect(new Set(ids()).size).toBe(1);
    expect(presses.unsure("m")).toBeUndefined();
  });

  it("signed out after the press is unsure too, and says why", async () => {
    const out: Answer<unknown> = { ok: false, why: "signed-out" };
    expect(await press(door(PLACED, out))).toEqual({ is: "unsure", signedOut: true });
    expect(presses.unsure("m")).toBeDefined();
  });
  // The page in memory is not all there is of a press: a message whose end nobody knows must stay one message through whatever
  // takes the page away.
  describe("a press whose answer was lost stays the same message", () => {
    const OUT: Answer<unknown> = { ok: false, why: "signed-out" };
    const FORBIDDEN: Answer<unknown> = { ok: false, why: "forbidden" };
    const ANOTHER: Answer<unknown> = no(ANOTHER_OWNER);
    const reload = () => void (presses = new UnitPresses("k"));
    it.each([
      ["the page is loaded again", LOST, reload],
      ["the session ends, and signing in loads the page again", OUT, reload],
      ["the page is loaded again while its end is waited for", state({ state: "going" }), reload],
      ["the role is taken away and given back", LOST, () => press(door(FORBIDDEN))],
      [
        "the buyer is with somebody else for a while",
        LOST,
        () => press(door({ ok: false, why: "not-found" })),
      ],
      [
        "somebody else signs in on this machine, and they come back",
        LOST,
        async () => {
          await press(door(ANOTHER));
          presses.clear();
          presses = new UnitPresses("k2");
          await press(door(no("expired")));
          reload();
        },
      ],
    ] as [string, Answer<unknown>, () => unknown][])("when %s", async (_, answer, between) => {
      await press(door(PLACED, answer));
      const first = ids()[0];
      await between();
      sent = [];
      await press(door(PLACED, state({ state: "done" })));
      expect(ids(), "one press made two messages").toEqual([first]);
    });

    it("once its end is told it is over, also after the page was loaded again", async () => {
      await press(door(PLACED, LOST));
      reload();
      await press(door(PLACED, state({ state: "done" })));
      reload();
      await press(door(PLACED, state({ state: "done" })));
      const [first, second, third] = ids();
      expect([second === first, third === first]).toEqual([true, false]);
    });

    // The other way round: an id kept for too long swallows a message somebody means to send again.
    const MINUTE = 60_000;
    it.each([
      ["the page stays open", () => {}],
      ["the page was loaded again", reload],
    ])(
      "once the message was seen where it is listed, the same press is another one: %s",
      async (_, then) => {
        await press(door(PLACED, LOST));
        const [first] = ids();
        then();
        forgetPresses(new Set(["another-press"]));
        await press(door(LOST));
        expect(ids().at(-1), "a press nobody saw was forgotten").toBe(first);
        forgetPresses(new Set([first!]));
        expect(presses.unsure("m"), "still said to be unknown").toBeUndefined();
        await press(door(PLACED, state({ state: "done" })));
        expect(ids().at(-1), "a message sent on purpose was swallowed").not.toBe(first);
      },
    );
    it.each([
      ["the page stays open", () => {}],
      ["the page was loaded again", reload],
    ])("it is held for half an hour after the last press, and no longer: %s", async (_, then) => {
      await press(door(PLACED, LOST));
      const [first] = ids();
      const lostAt = Date.now();
      then();
      vi.setSystemTime(lostAt + 25 * MINUTE);
      await press(door(LOST));
      expect(ids().at(-1), "one press made two messages").toBe(first);
      vi.setSystemTime(lostAt + (25 + 31) * MINUTE);
      expect(presses.unsure("m"), "still said to be unknown").toBeUndefined();
      await press(door(PLACED, state({ state: "done" })));
      expect(ids().at(-1), "a message sent on purpose was swallowed").not.toBe(first);
    });

    it("what is kept for the next page names no buyer, no unit and no words", async () => {
      await press(door(PLACED, LOST));
      const kept = JSON.stringify([...tab]);
      expect(kept).toContain(ids()[0]!);
      for (const theirs of ["Em gửi", '"m"', "listingIds", '"1"'])
        expect(kept, `${theirs} is kept on the device`).not.toContain(theirs);
    });
  });

  it("signed out before it, nothing went", async () => {
    const out: Answer<unknown> = { ok: false, why: "signed-out" };
    expect(await press(door(out))).toEqual({ is: "refused", why: "signed-out" });
    expect(presses.unsure("m")).toBeUndefined();
  });

  it("units that changed come back with their new text, nothing went, and the next press is another one", async () => {
    const units = [
      { listingId: "3", copyText: "Căn hộ mới" },
      { listingId: "2", gone: "not-active" },
    ];
    const ask = door(no("units-moved", { units }), PLACED, state({ state: "done" }));
    expect(await press(ask), "a unit that moved was not told").toEqual({ is: "moved", units });
    expect(sent).toHaveLength(1);
    await press(ask);
    const [first, second] = ids();
    expect(second).not.toBe(first);
  });

  it.each([
    ["not found", { ok: false, why: "not-found" }],
    ["forbidden", { ok: false, why: "forbidden", rule: "forbidden" }],
  ] as [string, Answer<unknown>][])("a buyer who is not theirs any more: %s", async (_, answer) => {
    expect(await press(door(answer))).toEqual({ is: "customer-moved" });
  });

  it("a reason of the conversation is handed on as it is", async () => {
    expect(await press(door(no("expired")))).toEqual({ is: "refused", why: "expired" });
    expect(presses.unsure("m")).toBeUndefined();
  });
});
