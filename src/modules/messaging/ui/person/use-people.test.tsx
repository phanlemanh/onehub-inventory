// @vitest-environment jsdom
// Row ZL-4: what one press becomes when the network is slow, broken or asks again, and what is kept of an owner.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LABELS } from "@/generated/labels";
import { NAME_MS, standing, type RelationView } from "../../relation";
import { Drafts } from "../inbox/drafts";
import { notFoundSentence } from "./copy";
import {
  doors,
  GREETING,
  invited,
  NEVER,
  NOW,
  OFFER,
  refusal,
  view,
  type Answer,
  type Answers,
} from "./fixture";
import { People } from "./use-people";

vi.mock("@/components/templates/notify", () => ({ notifyResult: vi.fn() }));

const FOUND = { state: "found", relation: "none", name: "[Tên] Z", avatarUrl: "https://a.test/z" };
let answers: Answers;
let door: ReturnType<typeof doors>;
let people: People;
let drafts: Drafts;
const pass = (ms: number) => vi.advanceTimersByTimeAsync(ms);
const relation = (v: object) => ({ offer: OFFER, relation: v });
const spot = (id = "a") => people.snapshot().spots[id] ?? {};
const known = (id = "a") => people.snapshot().relations?.[id];

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(NOW) });
  answers = {
    "POST /lookups/contact": { taskId: "t1" },
    "POST /lookups/number": { taskId: "t1" },
    "GET /lookups/t1": { ...FOUND, conversationId: "talk-x" },
    "GET /relations/a": relation(view()),
    "POST /invitations": { taskId: "t2" },
    "GET /tasks/t2": { state: "done", now: "asked", at: NOW },
  };
  door = doors(answers);
  drafts = new Drafts("me c");
  people = new People({ offer: OFFER, relations: { a: NEVER } }, drafts);
  people.watch("a");
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("looking an owner up", () => {
  it("asks for the task once a second, then reads the truth from our own server", async () => {
    let n = 0;
    answers["GET /lookups/t1"] = () =>
      ++n < 3 ? { state: "going" } : { ...FOUND, conversationId: "talk-x" };
    void people.look("a");
    void people.look("a");
    await pass(1_000);
    expect(spot()).toEqual({ looking: true });
    expect(door.to("GET /lookups/t1")).toHaveLength(2);
    await pass(1_000);
    expect(door.to("POST /lookups/contact")).toHaveLength(1);
    expect(door.to("GET /relations/a")).toHaveLength(1);
    expect(known()).toEqual(view());
    expect(spot().card).toEqual({
      name: "[Tên] Z",
      avatarUrl: "https://a.test/z",
      conversationId: "talk-x",
    });
  });

  it.each([500, "broken"])("%s while waiting for the outcome: goes on asking", async (broken) => {
    let n = 0;
    answers["GET /lookups/t1"] = () =>
      ++n === 1 ? broken : { ...FOUND, conversationId: "talk-x" };
    void people.look("a");
    await pass(1_000);
    expect(spot().card?.name).toBe("[Tên] Z");
  });

  it("repeats a call nobody answered with the same id", async () => {
    let n = 0;
    answers["POST /lookups/contact"] = () => (++n < 3 ? "broken" : { taskId: "t1" });
    void people.look("a");
    await pass(2_000);
    const ids = door.to("POST /lookups/contact").map((c) => c.body?.requestId);
    expect(ids).toHaveLength(3);
    expect(new Set(ids).size).toBe(1);
    expect(spot().card).toBeDefined();
  });

  it("a task that ends after its full minute is still waited for", async () => {
    const from = Date.now();
    answers["GET /lookups/t1"] = () =>
      Date.now() - from < 65_000 ? { state: "going" } : { state: "ended", why: "offline" };
    void people.look("a");
    await pass(64_000);
    expect(spot(), "screen gave up before the task").toEqual({ looking: true });
    await pass(3_000);
    expect(spot()).toMatchObject({ failed: true });
  });

  it("signed out: says so and stops asking", async () => {
    answers["GET /lookups/t1"] = 401;
    void people.look("a");
    await pass(5_000);
    expect(spot().said).toMatch(/đăng nhập/i);
    expect(door.to("GET /lookups/t1")).toHaveLength(1);
    expect(door.to("GET /relations/a")).toHaveLength(0);
  });

  it("the day is full, or the session over: the offer says it, not a sentence of one's own", async () => {
    answers["POST /lookups/contact"] = refusal("day-full");
    answers["GET /relations/a"] = { offer: { ...OFFER, lookRoom: false }, relation: NEVER };
    void people.look("a");
    await pass(0);
    expect(people.snapshot().offer).toMatchObject({ lookRoom: false });
    expect(spot()).toEqual({});
  });

  it.each([
    ["the session with the chat app is over", "expired", { state: "expired" }],
    ["the brokerage left the chat app", "not-connected", null],
  ])("%s, and our own server does not say: the page knows", async (_what, why, offer) => {
    answers["POST /lookups/contact"] = refusal(why);
    answers["GET /relations/a"] = 500;
    void people.look("a");
    await pass(0);
    if (offer) expect(people.snapshot().offer).toMatchObject(offer);
    else expect(people.snapshot().offer).toBeNull();
    expect(spot()).toEqual({});
  });

  it("left while it is looked up: still being looked up, and never a second time", async () => {
    answers["GET /lookups/t1"] = { state: "going" };
    const leave = people.watch("a");
    void people.look("a");
    await pass(0);
    leave();
    leave();
    await pass(1);
    expect(spot()).toEqual({ looking: true });
    void people.look("a");
    await pass(0);
    expect(door.to("POST /lookups/contact")).toHaveLength(1);
  });

  it("keeps what the lookup brought when the server does not say", async () => {
    answers["GET /relations/a"] = 500;
    void people.look("a");
    await pass(0);
    expect(standing(known()!).offers).toBe("invite");
    answers["GET /lookups/t1"] = { state: "ended", why: "not-found" };
    void people.look("a");
    await pass(0);
    expect(known()?.known).toBe("person");
    expect(spot().said).toMatch(/không có/);
  });

  it.each([
    ["not a friend", view()],
    ["invited", invited()],
    ["being invited", invited({ state: "going" })],
    ["nobody knows whether it went", invited({ state: "unclear" })],
  ])(
    "one tied to another contact, the owner's other person is %s, and the server does not say: that stays, beside why",
    async (_, before) => {
      people = new People({ offer: OFFER, relations: { a: before } }, drafts);
      people.watch("a");
      answers["GET /lookups/t1"] = { ...FOUND, attached: true };
      answers["GET /relations/a"] = 500;
      void people.look("a");
      await pass(0);
      expect(known(), "what was known of the owner is lost").toEqual(before);
      expect(spot().said).toMatch(/đang gắn với một liên hệ khác/);
    },
  );

  it("one tied to another contact, nobody known before, and the server does not say: that is known", async () => {
    answers["GET /lookups/t1"] = { ...FOUND, attached: true };
    answers["GET /relations/a"] = 500;
    void people.look("a");
    await pass(0);
    expect(known()?.known).toBe("attached");
    expect(spot().said).toBeUndefined();
  });

  it.each([
    ["an invitation that went", invited(), "none", "asked", null],
    ["one on its way", invited({ state: "going" }), "none", "going", null],
    ["one that went, past day 30", invited({ held: false }), "none", "none", "invite"],
    ["one nobody knows of", invited({ state: "unclear" }), "none", "none", "invite"],
    ["one nobody knows of, and it did go", invited({ state: "unclear" }), "asked", "asked", null],
    ["one that went, and they are friends now", invited(), "friend", "friend", null],
  ] as const)(
    "found again after %s, and the server does not say: the invitation is not forgotten",
    async (_, before, relation, says, offers) => {
      people = new People({ offer: OFFER, relations: { a: before } }, drafts);
      people.watch("a");
      answers["GET /lookups/t1"] = { ...FOUND, relation, conversationId: "talk-x" };
      answers["GET /relations/a"] = 500;
      void people.look("a");
      await pass(0);
      expect(standing(known()!)).toMatchObject({ says, offers });
    },
  );

  it.each([
    ["one that went", invited()],
    ["one on its way", invited({ state: "going" })],
  ])(
    "another person found after %s, and the server does not say: the one who was invited is kept whole",
    async (_, before) => {
      people = new People({ offer: OFFER, relations: { a: before } }, drafts);
      people.watch("a");
      answers["GET /lookups/t1"] = { ...FOUND, conversationId: "talk-y" };
      answers["GET /relations/a"] = 500;
      void people.look("a");
      await pass(0);
      expect(known(), "the invitation of one person is told of another").toEqual(before);
      expect(spot().card).toMatchObject({ name: "[Tên] Z", conversationId: "talk-y" });
    },
  );

  it.each([
    ["one past day 30", invited({ held: false })],
    ["one nobody knows of", invited({ state: "unclear" })],
    ["none", view()],
  ])(
    "another person found after %s, and the server does not say: the new one, without an invitation",
    async (_, before) => {
      people = new People({ offer: OFFER, relations: { a: before } }, drafts);
      people.watch("a");
      answers["GET /lookups/t1"] = { ...FOUND, conversationId: "talk-y" };
      answers["GET /relations/a"] = 500;
      void people.look("a");
      await pass(0);
      expect(known()).toEqual(view({ conversationId: "talk-y" }));
    },
  );

  it("the name and the picture go when nobody looks at the owner any more", async () => {
    people = new People({ offer: OFFER, relations: { a: NEVER } }, drafts);
    const leave = people.watch("a");
    void people.look("a");
    await pass(0);
    expect(spot().card).toBeDefined();
    leave();
    const again = people.watch("a");
    await pass(0);
    expect(spot().card).toBeDefined();
    again();
    await pass(0);
    expect(spot()).toEqual({});
  });

  it("an answer that comes after the record was left brings no name", async () => {
    people = new People({ offer: OFFER, relations: { a: NEVER } }, drafts);
    const leave = people.watch("a");
    answers["GET /lookups/t1"] = () => new Promise((done) => setTimeout(() => done(FOUND), 500));
    void people.look("a");
    leave();
    await pass(1_000);
    expect(spot()).toEqual({});
    expect(known()).toEqual(view());
  });
});

describe("a lookup that came to nothing while the block was off the screen", () => {
  beforeEach(async () => {
    people = new People({ offer: OFFER, relations: { a: NEVER } }, drafts);
    const leave = people.watch("a");
    answers["GET /lookups/t1"] = () =>
      new Promise((done) => setTimeout(() => done({ state: "ended", why: "refused" }), 500));
    void people.look("a");
    leave();
    await pass(1_000);
  });

  it("is said when the block is drawn again, with the button to look again", async () => {
    people.watch("a");
    await pass(NAME_MS + 6_000);
    expect(spot(), "a failed press was never told").toEqual({
      said: notFoundSentence("refused"),
      failed: true,
    });
  });

  it("is forgotten when nobody comes back within two minutes", async () => {
    await pass(NAME_MS + 6_000);
    expect(spot()).toEqual({});
  });
});

describe("a name and a picture stay two minutes", () => {
  const TWO = 120_000;

  it("in a record left open: then only how things stand", async () => {
    void people.look("a");
    await pass(0);
    await pass(TWO - 1);
    expect(spot().card?.name).toBe("[Tên] Z");
    await pass(1);
    expect(spot().card, "a name after two minutes").toBeUndefined();
    expect(known()).toEqual(view());
  });

  it("the computer slept meanwhile: gone soon after it wakes, not two minutes later", async () => {
    void people.look("a");
    await pass(0);
    vi.setSystemTime(Date.now() + TWO);
    await pass(5_000);
    expect(spot().card, "a name after two minutes").toBeUndefined();
  });

  it("looked up again: the new answer has its own two minutes", async () => {
    void people.look("a");
    await pass(0);
    await pass(TWO - 1_000);
    void people.look("a");
    await pass(0);
    await pass(2_000);
    expect(spot().card?.name).toBe("[Tên] Z");
    await pass(TWO);
    expect(spot().card).toBeUndefined();
  });

  it("the answer was a while on its way: what is left of the server's two minutes, no more", async () => {
    answers["GET /lookups/t1"] = { ...FOUND, conversationId: "talk-x", leftMs: 70_000 };
    void people.look("a");
    await pass(0);
    await pass(69_999);
    expect(spot().card?.name).toBe("[Tên] Z");
    await pass(1);
    expect(spot().card).toBeUndefined();
  });

  it("found while the number was typed: the same two minutes, saved or not", async () => {
    void people.lookNumber("unit", "0900000001");
    await pass(0);
    await pass(TWO - 1_000);
    expect(people.snapshot().typed.unit?.end?.found?.name).toBe("[Tên] Z");
    answers["POST /lookups/t1"] = { linked: "linked" };
    answers["GET /lookups/t1"] = { ...FOUND, conversationId: "talk-x", leftMs: 1_000 };
    people.saved("unit", "a");
    await pass(0);
    expect(spot().card?.name).toBe("[Tên] Z");
    await pass(1_000);
    expect(spot().card, "two more minutes for having been saved").toBeUndefined();
  });

  it("not saved: the sentence stays under the number, without the name", async () => {
    void people.lookNumber("unit", "0900000001");
    await pass(TWO);
    const { found } = people.snapshot().typed.unit!.end!;
    expect(found).toMatchObject({ state: "found", relation: "none" });
    expect(found).not.toHaveProperty("name");
    expect(found).not.toHaveProperty("avatarUrl");
  });
});

describe("the contact was edited", () => {
  const found = async () => {
    void people.look("a");
    await pass(0);
    expect(spot().card).toBeDefined();
    door.calls.length = 0;
  };

  it("another number: who the old one belonged to goes at once, then our own server says what is known", async () => {
    await found();
    people.open("a");
    let answer = (_: object) => {};
    answers["GET /relations/a"] = () => new Promise<object>((done) => (answer = done));
    people.edited("a", true);
    expect(known()).toEqual(NEVER);
    expect(spot()).toEqual({});
    expect(people.snapshot().boxes.a, "a greeting to the old number").toBeUndefined();
    answer(relation({ ...NEVER, known: "not-found" }));
    await pass(0);
    expect(known()?.known).toBe("not-found");
    expect(
      door.calls.map((c) => `${c.method} ${c.path}`),
      "asked the network",
    ).toEqual(["GET /relations/a"]);
  });

  it("only the name, as far as the page can tell: the card stays when the server says the same person", async () => {
    await found();
    people.edited("a", false);
    expect(spot().card).toBeDefined();
    await pass(0);
    expect(spot().card?.name).toBe("[Tên] Z");
    expect(known()).toEqual(view());
  });

  it("and the server does not answer: nothing that may be of an old number stays", async () => {
    await found();
    answers["GET /relations/a"] = 500;
    people.edited("a", false);
    await pass(0);
    expect(known()).toEqual(NEVER);
    expect(spot()).toEqual({});
  });

  it("a lookup of the old number that ends after it says nothing of the new one", async () => {
    let answer = (_: object) => {};
    answers["GET /lookups/t1"] = () => new Promise<object>((done) => (answer = done));
    void people.look("a");
    await pass(0);
    answers["GET /relations/a"] = 500;
    people.edited("a", true);
    await pass(0);
    answer({ ...FOUND, conversationId: "talk-x" });
    await pass(0);
    expect(known()).toEqual(NEVER);
    expect(spot()).toEqual({});
  });

  it("an answer read before the edit, come after it, is of the old number", async () => {
    const late: ((v: object) => void)[] = [];
    answers["GET /relations/a"] = () => new Promise<object>((done) => late.push(done));
    void people.read("a");
    people.edited("a", true);
    late[1]!(relation({ ...NEVER, known: "not-found" }));
    await pass(0);
    late[0]!(relation(view()));
    await pass(0);
    expect(known()?.known).toBe("not-found");
  });

  it("an invitation on its way goes on: its box stays until it is over", async () => {
    answers["GET /tasks/t2"] = { state: "going" };
    await found();
    people.open("a");
    void people.invite("a", "[Tên] A", GREETING);
    await pass(0);
    people.edited("a", true);
    expect(people.snapshot().boxes.a?.sending).toBe(true);
  });

  const as = (version: number, number = "001") => ({ id: "a", version, number });

  it("drawn as another version than last, wherever it was drawn: edited", async () => {
    people.list({ offer: OFFER, relations: { a: view() } });
    people.drawn([as(1)], true);
    await pass(0);
    expect(door.calls, "read with the page").toEqual([]);
    expect(known()).toEqual(view());
    people.drawn([as(1)], false);
    await pass(0);
    expect(door.calls, "the same as before").toEqual([]);
    answers["GET /relations/a"] = 500;
    people.drawn([as(2, "099")], false);
    expect(known(), "at once").toEqual(NEVER);
  });

  it("drawn first after the page was read: what came with the page is not said, what our own server said is", async () => {
    people.list({ offer: OFFER, relations: { a: view() } });
    people.drawn([as(1)], false);
    expect(known(), "came with the page").toEqual(NEVER);
    await pass(0);
    expect(known()).toEqual(view());
    people.drawn([as(1)], false);
    await pass(0);
    expect(known()).toEqual(view());
    expect(door.calls.map((c) => `${c.method} ${c.path}`)).toEqual(["GET /relations/a"]);
  });

  it.each<[string, Record<string, RelationView>]>([
    ["came with the page", { a: view() }],
    ["is not on the page yet", {}],
  ])(
    "edited while our own server is asked of somebody who %s: its answer is of the number before",
    async (_what, relations) => {
      const late: ((v: object) => void)[] = [];
      people.list({ offer: OFFER, relations });
      answers["GET /relations/a"] = () => new Promise<object>((done) => late.push(done));
      people.drawn([as(1)], false);
      // The block asks by itself for somebody the page says nothing of.
      if (!relations.a) void people.read("a");
      people.drawn([as(2, "099")], false);
      late[0]!(relation(view()));
      await pass(0);
      expect(known()?.known, "the old number's person").not.toBe("person");
      late[1]!(relation({ ...NEVER, known: "not-found" }));
      await pass(0);
      expect(known()?.known).toBe("not-found");
    },
  );

  it("the list is read again and nobody is known behind the number any more: the name and the words go too", async () => {
    await found();
    people.list({ offer: OFFER, relations: { a: view({ relation: "friend" }) } });
    expect(spot().card, "the same person").toBeDefined();
    people.list({ offer: OFFER, relations: { a: NEVER } });
    expect(spot().card, "the old number's person").toBeUndefined();
  });

  it("a list is read again and three hundred of them changed: it brought what is known, and nobody is asked about", async () => {
    const ids = ["a", ...Array.from({ length: 299 }, (_, i) => `c${i}`)];
    const all = (version: number, number: string) => ids.map((id) => ({ id, version, number }));
    const of = (v: RelationView) => Object.fromEntries(ids.map((id) => [id, v]));
    people.list({ offer: OFFER, relations: of(view()) });
    people.drawn(all(1, "001"), true);
    await found();
    // The new number belongs to the same person on the network: only what this person's own press brought goes.
    people.list({ offer: OFFER, relations: of(view()) });
    people.drawn(all(2, "099"), true);
    await pass(0);
    expect(door.calls, "asked one by one").toEqual([]);
    expect(spot().card, "the old number's person").toBeUndefined();
    people.list({ offer: OFFER, relations: of(NEVER) });
    people.drawn(all(2, "099"), true);
    await pass(0);
    expect(door.calls, "asked one by one").toEqual([]);
    // One's own edit brings no list: that one is asked about.
    people.drawn([{ id: "a", version: 3, number: "098" }], true);
    expect(door.calls.map((c) => c.path)).toEqual(["/relations/a"]);
  });

  it("a list read before an edit, come after it, brings nobody back", async () => {
    let answer = (_: object) => {};
    people.list({ offer: OFFER, relations: { a: view() } });
    people.drawn([as(1)], false);
    answers["GET /relations/a"] = relation(NEVER);
    people.drawn([as(2, "099")], false);
    await pass(0);
    answers["GET /relations/a"] = () => new Promise<object>((done) => (answer = done));
    people.list({ offer: OFFER, relations: { a: view() } });
    expect(known(), "the old number's person").toEqual(NEVER);
    answer(relation({ ...NEVER, known: "not-found" }));
    await pass(0);
    expect(known()?.known).toBe("not-found");
  });

  it("somebody this page knows nothing of: nothing is asked", async () => {
    people.edited("stranger", true);
    await pass(0);
    expect(door.calls).toEqual([]);
  });
});

describe("the number being typed", () => {
  const typed = () => people.snapshot().typed.unit;

  it("an answer for the old number never shows", async () => {
    let answer = (_: object) => {};
    answers["GET /lookups/t1"] = () => new Promise<object>((done) => (answer = done));
    const old = people.typing("unit", "0900000001");
    void people.lookNumber("unit", "0900000001");
    await pass(0);
    old();
    people.typing("unit", "0900000002");
    answer(FOUND);
    await pass(0);
    expect(typed(), "stale result shown").toBeUndefined();
  });

  it("the field closed and opened again with nothing in it: the answer is about nobody on the screen", async () => {
    let answer = (_: object) => {};
    answers["GET /lookups/t1"] = () => new Promise<object>((done) => (answer = done));
    const close = people.typing("unit", "0900000001");
    void people.lookNumber("unit", "0900000001");
    await pass(0);
    close();
    await pass(0);
    people.typing("unit", "");
    expect(typed()).toBeUndefined();
    people.typing("unit", "0900000001");
    answer(FOUND);
    await pass(0);
    expect(typed(), "stale result shown").toBeUndefined();
  });

  it("drawn again with the same number while looking: the answer is shown, from one lookup", async () => {
    let answer = (_: object) => {};
    answers["GET /lookups/t1"] = () => new Promise<object>((done) => (answer = done));
    const gone = people.typing("unit", "0900000001");
    void people.lookNumber("unit", "0900000001");
    await pass(0);
    gone();
    await pass(500);
    people.typing("unit", "0900000001");
    expect(typed()?.looking, "a press was swallowed").toBe(true);
    answer(FOUND);
    await pass(0);
    expect(typed()?.end?.found?.name, "a press was swallowed").toBe("[Tên] Z");
    expect(door.to("POST /lookups/number")).toHaveLength(1);
  });

  it.each(["answered while it was away", "answered before"])(
    "drawn again, %s: what became of the press is said, without the name",
    async (when) => {
      let answer = (_: object) => {};
      answers["GET /lookups/t1"] = () => new Promise<object>((done) => (answer = done));
      const gone = people.typing("unit", "0900000001");
      void people.lookNumber("unit", "0900000001");
      await pass(0);
      const before = when === "answered before";
      if (before) answer(FOUND);
      await pass(0);
      gone();
      await pass(0);
      if (!before) answer(FOUND);
      await pass(0);
      // Nobody has the record on the screen: the name and the picture are not kept (AC-8).
      expect(typed()?.end?.found, "a press was swallowed").toBeDefined();
      expect(typed()!.end!.found, "a name kept off the screen").not.toHaveProperty("name");
      expect(typed()!.end!.found).not.toHaveProperty("avatarUrl");
      people.typing("unit", "0900000001");
      expect(typed()?.end?.found?.relation).toBe(FOUND.relation);
    },
  );

  it("away again when the first two minutes are over: the second time away has two minutes of its own", async () => {
    answers["GET /lookups/t1"] = FOUND;
    const first = people.typing("unit", "0900000001");
    void people.lookNumber("unit", "0900000001");
    await pass(0);
    first();
    await pass(NAME_MS - 10_000);
    const second = people.typing("unit", "0900000001");
    await pass(5_000);
    second();
    await pass(15_000);
    expect(typed()?.end?.found, "cleared by the time away before").toBeDefined();
    await pass(NAME_MS);
    expect(typed()).toBeUndefined();
  });

  it("away for a moment, then on the screen for longer than two minutes: what was found stays", async () => {
    answers["GET /lookups/t1"] = FOUND;
    const gone = people.typing("unit", "0900000001");
    void people.lookNumber("unit", "0900000001");
    await pass(0);
    gone();
    await pass(5_000);
    people.typing("unit", "0900000001");
    await pass(NAME_MS + 6_000);
    expect(typed()?.end?.found, "cleared under the reader's eyes").toBeDefined();
  });

  it("never drawn again: nothing of the number is kept after two minutes", async () => {
    answers["GET /lookups/t1"] = FOUND;
    const gone = people.typing("unit", "0900000001");
    void people.lookNumber("unit", "0900000001");
    await pass(0);
    gone();
    await pass(NAME_MS + 6_000);
    expect(typed()).toBeUndefined();
  });

  it("pressed twice, it is looked up once; what a number left behind takes nothing from the next", async () => {
    void people.lookNumber("unit", "0900000002");
    void people.lookNumber("unit", "0900000002");
    await pass(0);
    expect(door.to("POST /lookups/number")).toHaveLength(1);
    const old = people.typing("unit", "0900000002");
    people.typing("unit", "0900000002");
    old();
    await pass(0);
    expect(typed()?.end?.found?.name).toBeDefined();
    people.typing("unit", "0900000003");
    expect(typed()).toBeUndefined();
  });

  it("saved while looking: tied when the task ends, without a second lookup", async () => {
    let n = 0;
    answers["GET /lookups/t1"] = () => (++n < 3 ? { state: "going" } : FOUND);
    answers["POST /lookups/t1"] = { linked: "linked" };
    void people.lookNumber("unit", "0900000001");
    await pass(0);
    people.saved("unit", "a");
    expect(typed()).toBeUndefined();
    expect(spot()).toEqual({ looking: true });
    await pass(3_000);
    expect(
      door.to("POST /lookups/t1").map((c) => c.body),
      "result lost on save",
    ).toEqual([{ contactId: "a" }]);
    expect(door.to("POST /lookups/number")).toHaveLength(1);
    expect(door.to("POST /lookups/contact")).toHaveLength(0);
    expect(spot().card?.name).toBe("[Tên] Z");
    expect(known()).toEqual(view());
  });

  it("tied: the card names the conversation an invitation would go to", async () => {
    answers["GET /lookups/t1"] = FOUND;
    answers["POST /lookups/t1"] = { linked: "linked" };
    void people.lookNumber("unit", "0900000001");
    await pass(0);
    answers["GET /lookups/t1"] = { ...FOUND, conversationId: "talk-x" };
    people.saved("unit", "a");
    await pass(0);
    expect(spot().card?.conversationId).toBe("talk-x");
  });

  it.each([
    ["missed", { state: "ended", why: "not-found" }, { ...NEVER, known: "not-found" }],
    ["attached", { ...FOUND, attached: true }, { ...NEVER, known: "attached" }],
  ])("saved after it was found: tied as %s", async (linked, end, then) => {
    answers["GET /lookups/t1"] = end;
    answers["POST /lookups/t1"] = { linked };
    answers["GET /relations/a"] = relation(then);
    void people.lookNumber("unit", "0900000001");
    await pass(0);
    expect(typed()?.end).toBeDefined();
    people.saved("unit", "a");
    await pass(0);
    expect(door.to("POST /lookups/t1")).toHaveLength(1);
    expect(known()).toEqual(then);
  });

  it("saved too late: nothing is tied and nobody is looked up", async () => {
    answers["POST /lookups/t1"] = 404;
    answers["GET /relations/a"] = relation(NEVER);
    void people.lookNumber("unit", "0900000001");
    await pass(0);
    people.saved("unit", "a");
    await pass(0);
    expect(spot()).toEqual({});
    expect(known()).toEqual(NEVER);
    expect(door.calls.filter((c) => /^\/lookups\/(contact|number)/.test(c.path))).toHaveLength(1);
  });

  it("saved without a lookup: our own server is read, the network is not asked", async () => {
    people.saved("unit", "a");
    await pass(0);
    expect(door.calls.map((c) => `${c.method} ${c.path}`)).toEqual(["GET /relations/a"]);
  });
});

describe("no longer theirs, or nobody signed in", () => {
  const gone = () => {
    const { boxes, talks } = people.snapshot();
    return { known: known(), card: spot().card, box: boxes.a, talk: talks.a };
  };
  const NOTHING = { known: undefined, card: undefined, box: undefined, talk: undefined };
  const found = async () => {
    void people.look("a");
    await pass(0);
    expect(spot().card).toBeDefined();
  };

  it("read as not theirs: the person, the card and the greeting go, and a broken server brings none back", async () => {
    answers["GET /relations/a"] = { ...relation(view()), talk: "t-1" };
    await people.read("a");
    // The way to the inbox at this owner stands on it (row ZL-5).
    expect(people.snapshot().talks.a).toBe("t-1");
    await found();
    people.open("a");
    answers["GET /relations/a"] = 403;
    await people.read("a");
    expect(gone(), "still there after 403").toEqual(NOTHING);
    // Refused, or let through and found: either way the page may not work out by itself that they are theirs again.
    for (const placed of [403, { taskId: "t1" }] as const)
      for (const broken of [500, "broken"] as const) {
        answers["POST /lookups/contact"] = placed;
        answers["GET /relations/a"] = broken;
        await people.read("a");
        void people.look("a");
        await pass(0);
        expect(gone(), "came back after 403").toEqual(NOTHING);
      }
    answers["GET /relations/a"] = relation(view());
    await people.read("a");
    expect(gone()).toEqual({ ...NOTHING, known: view() });
  });

  it("found, and not theirs any more a moment later: no name and no picture", async () => {
    answers["GET /relations/a"] = 403;
    void people.look("a");
    await pass(0);
    expect(gone(), "a card after 403").toEqual(NOTHING);
  });

  it.each(["POST /lookups/contact", "GET /lookups/t1"])(
    "a lookup refused at %s, then a broken server: what was known goes",
    async (at) => {
      people = new People({ offer: OFFER, relations: { a: view(), b: view() } }, drafts);
      answers[at] = 403;
      answers["GET /relations/a"] = 500;
      void people.look("a");
      await pass(0);
      expect(known(), "still there after 403").toBeUndefined();
      expect(known("b"), "another owner went too").toEqual(view());
    },
  );

  it("a lookup the service ended because the unit went to somebody else: what was known goes", async () => {
    people = new People({ offer: OFFER, relations: { a: view() } }, drafts);
    answers["GET /lookups/t1"] = { state: "ended", why: "not-allowed" };
    answers["GET /relations/a"] = 500;
    void people.look("a");
    await pass(0);
    expect(known(), "still there after 403").toBeUndefined();
  });

  it("an invitation the service ended for the same reason: only the words and the reason stay", async () => {
    people = new People({ offer: OFFER, relations: { a: view() } }, drafts);
    people.open("a");
    answers["GET /tasks/t2"] = { state: "not-done", why: "not-allowed" };
    void people.invite("a", "[Tên] A", GREETING);
    await pass(0);
    expect(known(), "still there after 403").toBeUndefined();
    expect(people.snapshot().boxes.a?.problem).toMatch(/không còn giữ căn/);
  });

  it.each(["POST /invitations", "GET /tasks/t2"])(
    "signed out at %s: the words stay, and no name of anybody does",
    async (at) => {
      await found();
      people.open("a");
      answers[at] = 401;
      void people.invite("a", "[Tên] A", GREETING);
      await pass(0);
      expect(spot().card, "a name stays after 401").toBeUndefined();
      expect(people.snapshot().boxes.a?.problem).toBeDefined();
      expect(drafts.read("greeting talk-x")).toBe(GREETING);
    },
  );

  it("refused while an invitation is on its way, then a broken server: nothing of the owner stays", async () => {
    people = new People({ offer: OFFER, relations: { a: view() } }, drafts);
    people.open("a");
    answers["GET /tasks/t2"] = 403;
    answers["GET /relations/a"] = 500;
    void people.invite("a", "[Tên] A", GREETING);
    await pass(0);
    expect(gone(), "still there after 403").toEqual(NOTHING);
  });

  it("the invitation itself refused: the words stay with the reason, and nothing else does", async () => {
    await found();
    people.open("a");
    answers["POST /invitations"] = 403;
    void people.invite("a", "[Tên] A", GREETING);
    await pass(0);
    expect(gone()).toMatchObject({
      ...{ known: undefined, card: undefined },
      box: { problem: "Chưa đi: Bạn không còn giữ căn của chủ nhà này." },
    });
    expect(drafts.read("greeting talk-x")).toBe(GREETING);
    people.close("a");
    expect(gone(), "came back after 403").toEqual(NOTHING);
  });

  it("signed out: no name and no picture of anybody stays", async () => {
    await found();
    void people.lookNumber("unit", "0900000001");
    await pass(0);
    expect(people.snapshot().typed.unit?.end?.found).toBeDefined();
    answers["GET /relations/b"] = 401;
    await people.read("b");
    expect(JSON.stringify(people.snapshot()), "a name stays after 401").not.toMatch(
      /\[Tên\] Z|a\.test/,
    );
  });
});

describe("one who may read it again", () => {
  const refused = async () => {
    answers["GET /relations/a"] = 403;
    await people.read("a");
    expect(known()).toBeUndefined();
  };
  const lookWhileBroken = async () => {
    answers["GET /relations/a"] = 500;
    void people.look("a");
    await pass(0);
  };

  it("the page read again gives the owner back, and what is found shows again", async () => {
    await refused();
    people.list({ offer: OFFER, relations: { a: NEVER } });
    await lookWhileBroken();
    expect(known()?.known).toBe("person");
    expect(spot().card?.name).toBe("[Tên] Z");
  });
  it("read again and theirs: what is found shows again", async () => {
    await refused();
    answers["GET /relations/a"] = relation(NEVER);
    await people.read("a");
    await lookWhileBroken();
    expect(spot().card?.name).toBe("[Tên] Z");
  });
  it("signed in again: what is found shows again", async () => {
    answers["GET /relations/a"] = 401;
    void people.look("a");
    await pass(0);
    expect(spot().card, "a name shown after 401").toBeUndefined();
    answers["GET /relations/a"] = relation(view());
    await people.read("a");
    void people.look("a");
    await pass(0);
    expect(spot().card?.name).toBe("[Tên] Z");
  });
});

describe("one press, one invitation", () => {
  beforeEach(() => {
    people = new People({ offer: OFFER, relations: { a: view() } }, drafts);
    people.watch("a");
    people.open("a");
  });
  const send = (words = GREETING) => people.invite("a", "[Tên] A", words);
  const sent = () => door.to("POST /invitations").map((c) => c.body);
  const box = () => people.snapshot().boxes.a;

  it("no conversation to send to: nothing opens", () => {
    people = new People({ offer: OFFER, relations: { a: NEVER } }, drafts);
    people.open("a");
    expect(box()).toBeUndefined();
  });

  it("sent, and our own server does not say what is known: it is told as one's own", async () => {
    answers["GET /relations/a"] = 500;
    void send();
    await pass(0);
    expect(known()?.invitation).toMatchObject({ state: "asked", mine: true, held: true });
  });

  it("the number was changed on the way: that is known, even when our own server does not say", async () => {
    answers["GET /tasks/t2"] = { state: "not-done", why: "number-changed" };
    answers["GET /relations/a"] = 500;
    void send();
    await pass(0);
    expect(known()?.known).toBe("number-changed");
  });

  it("lost, then signed out: told that nobody knows, and what to do after signing in", async () => {
    const { notGoneSentence } = await import("./copy");
    let n = 0;
    answers["POST /invitations"] = () => (++n === 1 ? "broken" : 401);
    void send();
    await pass(1_000);
    expect(box()?.problem).toBe(notGoneSentence("signed-out-unsure"));
  });

  it("sends once for a double press, and closes on the outcome", async () => {
    void send();
    void send();
    expect(box()?.sending).toBe(true);
    await pass(0);
    expect(sent()).toEqual([
      { requestId: expect.any(String) as string, conversationId: "talk-x", greeting: GREETING },
    ]);
    expect(box()).toBeUndefined();
    expect(drafts.read("greeting talk-x")).toBe("");
  });

  it.each([401, 403, 404])("lost, then %i: nobody knows, and the same id again", async (status) => {
    let n = 0;
    answers["POST /invitations"] = () => (++n === 1 ? "broken" : status);
    void send();
    await pass(1_000);
    expect(box()?.problem).toMatch(/^Chưa rõ lời mời/);
    // Away and back: the box opens again on the same words.
    people.close("a");
    people.open("a");
    answers["POST /invitations"] = { taskId: "t2" };
    void send();
    await pass(0);
    expect(new Set(sent().map((b) => b?.requestId)).size, "two invitations").toBe(1);
    expect(box()).toBeUndefined();
  });

  it("another id after an outcome, and after the words changed", async () => {
    answers["GET /tasks/t2"] = { state: "not-done", why: "refused" };
    void send();
    await pass(0);
    expect(box()?.problem).toMatch(/^Chưa đi: /);
    void send();
    await pass(0);
    answers["POST /invitations"] = "broken";
    void send();
    await pass(2_000);
    drafts.write("greeting talk-x", "Chữ khác");
    void send("Chữ khác");
    await pass(2_000);
    const ids = sent().map((b) => b?.requestId);
    expect(ids).toHaveLength(8);
    expect(new Set(ids).size).toBe(4);
  });

  it("lost, a letter typed and taken away again: the same words are the same press", async () => {
    answers["POST /invitations"] = "broken";
    void send();
    await pass(2_000);
    drafts.write("greeting talk-x", `${GREETING}!`);
    drafts.write("greeting talk-x", GREETING);
    answers["POST /invitations"] = { taskId: "t2" };
    void send();
    await pass(0);
    expect(new Set(sent().map((b) => b?.requestId)).size, "two invitations").toBe(1);
  });

  it("lost, the box emptied and written again: another id, and the one that went is told as it is", async () => {
    const { notifyResult } = await import("@/components/templates/notify");
    vi.mocked(notifyResult).mockClear();
    answers["POST /invitations"] = "broken";
    void send();
    await pass(2_000);
    drafts.write("greeting talk-x", "");
    drafts.write("greeting talk-x", GREETING);
    // The first one was stored after all: the server holds the owner for whoever presses, with any id.
    answers["POST /invitations"] = refusal("asked");
    answers["GET /relations/a"] = relation(invited({ mine: true }));
    void send();
    await pass(0);
    expect(new Set(sent().map((b) => b?.requestId)).size).toBe(2);
    expect(box()).toBeUndefined();
    expect(standing(known()!)).toMatchObject({ says: "asked", offers: null });
    expect(notifyResult, "told as sent now").not.toHaveBeenCalled();
  });

  it("stays with the person it was opened for, whatever is read again", async () => {
    const other = view({ conversationId: "talk-y" });
    people.list({ offer: OFFER, relations: { a: other } });
    answers["GET /relations/a"] = relation(other);
    await people.read("a");
    expect(box()?.view.conversationId).toBe("talk-x");
    void send();
    await pass(0);
    expect(sent()[0]?.conversationId, "sent to the other person").toBe("talk-x");
    people.open("a");
    expect(box()?.conversationId).toBe("talk-y");
  });

  it.each(["asked", "friend", "look-first", "never-wrote", "number-changed", "old-account"])(
    "refused as %s: the box closes and the truth is read",
    async (why) => {
      answers["POST /invitations"] = refusal(why);
      void send();
      await pass(0);
      expect(box()).toBeUndefined();
      expect(door.to("GET /relations/a")).toHaveLength(1);
    },
  );

  // Row ZL-3: two contacts merged since, or a call named somebody else. What was open before still speaks of that person.
  it.each([
    ["at the press", () => (answers["POST /invitations"] = refusal("locked"))],
    [
      "while it waited",
      () => (answers["GET /tasks/t2"] = { state: "not-done", why: "locked" } as Answer),
    ],
  ])(
    "not surely the owner any more, %s: read again, the block speaks of the owner, and it is said",
    async (_when, lock) => {
      lock();
      answers["GET /relations/a"] = relation(view({ conversationId: "talk-owner" }));
      void send();
      await pass(0);
      expect(known()?.conversationId, "the block still speaks of whoever was set aside").toBe(
        "talk-owner",
      );
      expect(box()).toBeUndefined();
      expect(spot().said).toBe(
        `Chưa đi: chưa chắc người ${LABELS.LeadSourceSocialZalo.pref} vừa rồi là chủ nhà. Gọi chủ nhà nếu chưa rõ.`,
      );
      expect(drafts.read("greeting talk-x"), "the words went").toBe(GREETING);
      expect(drafts.read("greeting talk-owner"), "written to one, offered to another").toBe("");
    },
  );
  it("every reason the database refuses an invitation for is said in its own words", async () => {
    const { notGoneSentence } = await import("./copy");
    const { readdirSync, readFileSync } = await import("node:fs");
    // The last body of a function in the migrations is the one that runs.
    const bodyOf = (name: string) =>
      readdirSync("db/migrations")
        .sort()
        .flatMap((file) => [
          ...readFileSync(`db/migrations/${file}`, "utf8").matchAll(
            new RegExp(`function app\\.${name}\\([^]*?\\$f\\$;`, "g"),
          ),
        ])
        .at(-1)![0];
    const reasons = ["messaging_refusal", "messaging_invite_refusal"].flatMap((name) =>
      [...bodyOf(name).matchAll(/return '([a-z-]+)'/g)].map((m) => m[1]!),
    );
    expect(reasons).toEqual(expect.arrayContaining(["not-allowed", "locked", "asked"]));
    // These close the box and are read off the state of the person; `old-account` is said as `wrong-account`, and only a message
    // asks about a unit (row ZL-5).
    const elsewhere = ["asked", "friend", "look-first", "never-wrote", "old-account", "unit-moved"];
    for (const why of reasons.filter((r) => !elsewhere.includes(r)))
      expect(notGoneSentence(why), why).not.toBe(notGoneSentence("nobody said why"));
  });

  it("the last place of the day was taken: the box stays, and so do the words", async () => {
    answers["POST /invitations"] = refusal("day-full");
    void send();
    await pass(0);
    expect(people.snapshot().offer?.inviteRoom).toBe(false);
    expect(box()).toMatchObject({ conversationId: "talk-x" });
    expect(drafts.read("greeting talk-x")).toBe(GREETING);
  });

  it.each<[string, Answer]>([
    ["the chat app never said", { state: "unclear" }],
    ["it is given up", { state: "going" }],
    ["our own server fails", 500],
  ])("nobody says how it ended, %s: unclear, and one must look first", async (_what, answer) => {
    answers["GET /tasks/t2"] = answer;
    answers["GET /relations/a"] = 500;
    void send();
    await pass(100_000);
    expect(box(), "unclear reported as not sent").toBeUndefined();
    expect(standing(known()!)).toMatchObject({ says: "unclear", offers: "look" });
  });

  it.each([
    ["still theirs", true],
    ["another person's or another company's", false],
  ])("sent, and the page is %s by then: the owner is named to nobody else", async (_, theirs) => {
    const { notifyResult } = await import("@/components/templates/notify");
    vi.mocked(notifyResult).mockClear();
    const leave = drafts.hold();
    answers["GET /tasks/t2"] = { state: "going" };
    void send();
    await pass(1_000);
    if (!theirs) leave();
    answers["GET /tasks/t2"] = { state: "done", now: "asked", at: NOW };
    await pass(2_000);
    expect(
      notifyResult,
      theirs ? "sent without a word" : "the owner is named to somebody else",
    ).toHaveBeenCalledTimes(theirs ? 1 : 0);
  });

  it("friends already: nothing says an invitation went", async () => {
    const { notifyResult } = await import("@/components/templates/notify");
    vi.mocked(notifyResult).mockClear();
    answers["GET /tasks/t2"] = { state: "done", now: "friend" };
    answers["GET /relations/a"] = relation(view({ relation: "friend" }));
    void send();
    await pass(0);
    expect(known()?.relation).toBe("friend");
    expect(notifyResult).not.toHaveBeenCalled();
  });
});

it("asks nobody and keeps nothing in the browser when a list is read", async () => {
  const kept = vi.spyOn(Storage.prototype, "setItem");
  people.list({ offer: OFFER, relations: { a: view() } });
  people.open("a");
  await pass(5_000);
  expect(door.calls).toEqual([]);
  void people.look("a");
  await pass(0);
  expect(kept).not.toHaveBeenCalled();
});
