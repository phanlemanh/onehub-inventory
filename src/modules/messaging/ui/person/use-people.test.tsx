// @vitest-environment jsdom
// Row ZL-4: what one press becomes when the network is slow, broken or asks again, and what is kept of an owner.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { standing } from "../../relation";
import { Drafts } from "../inbox/drafts";
import {
  doors,
  GREETING,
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
  people = new People({ offer: OFFER, relations: { a: NEVER } });
  drafts = new Drafts();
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

  it("the name and the picture go when nobody looks at the owner any more", async () => {
    people = new People({ offer: OFFER, relations: { a: NEVER } });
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
    people = new People({ offer: OFFER, relations: { a: NEVER } });
    const leave = people.watch("a");
    answers["GET /lookups/t1"] = () => new Promise((done) => setTimeout(() => done(FOUND), 500));
    void people.look("a");
    leave();
    await pass(1_000);
    expect(spot()).toEqual({});
    expect(known()).toEqual(view());
  });
});

describe("the number being typed", () => {
  const typed = () => people.snapshot().typed.unit;

  it("an answer for the old number never shows", async () => {
    let answer = (_: object) => {};
    answers["GET /lookups/t1"] = () => new Promise<object>((done) => (answer = done));
    void people.lookNumber("unit", "0900000001");
    await pass(0);
    people.retype("unit", "0900000001");
    answer(FOUND);
    await pass(0);
    expect(typed(), "stale result shown").toBeUndefined();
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

describe("one press, one invitation", () => {
  beforeEach(() => {
    people = new People({ offer: OFFER, relations: { a: view() } });
    people.watch("a");
    people.open("a", drafts);
  });
  const send = (words = GREETING) => people.invite("a", "[Tên] A", words, drafts);
  const sent = () => door.to("POST /invitations").map((c) => c.body);
  const box = () => people.snapshot().boxes.a;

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
    people.open("a", drafts);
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

  it("stays with the person it was opened for, whatever is read again", async () => {
    const other = view({ conversationId: "talk-y" });
    people.list({ offer: OFFER, relations: { a: other } });
    answers["GET /relations/a"] = relation(other);
    await people.read("a");
    expect(box()?.view.conversationId).toBe("talk-x");
    void send();
    await pass(0);
    expect(sent()[0]?.conversationId, "sent to the other person").toBe("talk-x");
    people.open("a", drafts);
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
  people.open("a", drafts);
  await pass(5_000);
  expect(door.calls).toEqual([]);
  void people.look("a");
  await pass(0);
  expect(kept).not.toHaveBeenCalled();
});
