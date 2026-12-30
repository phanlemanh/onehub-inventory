// The doors that look an owner up and invite them (row ZL-4): what each asks the permission table, what it refuses before a
// query, and what it hands to the one function that places a task. One press is one person (SP-3): a list, a schedule or a
// second person never fits a body. What the rows become is measured on a database: tests/db/ket-ban-api.db.test.ts.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { DbClient } from "@/modules/identity/server";

import { createPeopleHandlers, type PeopleHandlers } from "./people-http";
import { LIMITS } from "./service-protocol";
import { ANOTHER_OWNER, TAB_OWNER, tabOwner } from "./tab-owner";

const ID = "22222222-2222-4222-8222-222222222222";
const OTHER = "33333333-3333-4333-8333-333333333333";
const TASK = "44444444-4444-4444-8444-444444444444";
const NUMBER = "0900000012";
const GREETING = "  Chào anh chị\nem xin kết bạn 🙂 ";
/** Whom the tab that asks was drawn for; none of its own unless a test says so. */
let drawnFor: string | undefined;
const request = (method: string, body?: unknown) =>
  new Request("http://localhost/api/v1/messaging/lookups", {
    method,
    ...(drawnFor === undefined ? {} : { headers: { [TAB_OWNER]: drawnFor } }),
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

const CONTACT = { requestId: ID, contactId: OTHER };
const TYPED = { requestId: ID, listingId: OTHER, phone: NUMBER };
const INVITE = { requestId: ID, conversationId: OTHER, greeting: GREETING };
const DOORS: [string, string, (h: PeopleHandlers) => Promise<Response>][] = [
  ["lookContact", "findOwnerOnZalo", (h) => h.lookContact(request("POST", CONTACT))],
  ["lookNumber", "findOwnerOnZalo", (h) => h.lookNumber(request("POST", TYPED))],
  ["result", "findOwnerOnZalo", (h) => h.result(request("GET"), TASK)],
  ["tie", "findOwnerOnZalo", (h) => h.tie(request("POST", { contactId: OTHER }), TASK)],
  ["invite", "sendFriendInvitation", (h) => h.invite(request("POST", INVITE))],
  ["relation", "findOwnerOnZalo", (h) => h.relation(request("GET"), OTHER)],
];

const OPEN = { pool: {}, ctx: { userId: "u", companyId: "c" }, scope: "own" };
/** The answers of the database, by a word of the query. */
type Answers = Record<string, unknown>;
const ROOM = { "find-user": true, "ask-friend": true };
const FINE: Answers = {
  messaging_state: { state: "connected", account: "acc", held: false, room: ROOM },
  contact_phones: [NUMBER, "0900000013"],
  list_agent_user_id: 1,
  messaging_place_task: { taskId: TASK },
  messaging_link_found: "linked",
};
function harness(answers: Answers = FINE, door: unknown = OPEN) {
  const queries: [string, unknown[]][] = [];
  const client = {
    async query(sql: string, values: unknown[] = []) {
      queries.push([sql, values]);
      const word = Object.keys(answers).find((w) => sql.includes(w));
      if (word === undefined) return { rows: [] };
      const answer = answers[word];
      if (answer instanceof Error) throw answer;
      if (Array.isArray(answer) && word === "conversations") return { rows: answer };
      return {
        rows:
          answer === undefined ? [] : [{ answer, phones: answer, scope: answer, lookup: "own" }],
      };
    },
  } as unknown as DbClient;
  const asked = vi.fn(async () => door as never);
  const withCompany = vi.fn((_pool: unknown, _ctx: unknown, fn: (c: DbClient) => unknown) =>
    Promise.resolve(fn(client)),
  );
  const h = createPeopleHandlers({ door: asked, withCompany: withCompany as never });
  const placed = () =>
    queries
      .filter(([sql]) => sql.includes("messaging_place_task"))
      .map(([, values]) => JSON.parse(values[0] as string) as unknown);
  return { h, asked, withCompany, queries, placed };
}

afterEach(() => {
  drawnFor = undefined;
  vi.restoreAllMocks();
});

describe.each(DOORS)("%s", (_name, action, call) => {
  it.each([
    ["forbidden", 403],
    ["unauthenticated", 401],
    ["server-error", 500],
  ])("a door that answers %s: %i, and no query", async (refusal, status) => {
    const { h, asked, withCompany } = harness(FINE, refusal);
    const res = await call(h);
    expect(res.status).toBe(status);
    expect(await res.json()).toEqual({ error: refusal });
    expect(asked).toHaveBeenCalledExactlyOnceWith(expect.any(Request), action);
    expect(withCompany).not.toHaveBeenCalled();
  });

  it("a page drawn for another person or another company: refused, and no query", async () => {
    for (const theirs of [tabOwner("v", "c"), tabOwner("u", "d"), ""]) {
      drawnFor = theirs;
      const { h, withCompany } = harness();
      const res = await call(h);
      expect(res.status, `answered a page of «${theirs}»`).toBe(409);
      expect(await res.json()).toEqual({ error: "conflict", why: ANOTHER_OWNER });
      expect(withCompany).not.toHaveBeenCalled();
    }
    drawnFor = tabOwner("u", "c");
    const { h, withCompany } = harness();
    await call(h);
    expect(withCompany).toHaveBeenCalledOnce();
  });

  it("a failure answers 500, and the log has its code and nothing else", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const broken = Object.assign(new Error(`[Tên] ${NUMBER}`), { code: "XX000" });
    const { h } = harness(
      Object.fromEntries(
        [...Object.keys(FINE), "messaging_read_task"].map((word) => [word, broken]),
      ),
    );
    expect((await call(h)).status).toBe(500);
    expect(log).toHaveBeenCalledOnce();
    expect(JSON.stringify(log.mock.calls)).toContain("XX000");
    expect(JSON.stringify(log.mock.calls)).not.toMatch(/\[Tên\]|0900000012/);
  });
});

const LATER = "2026-12-25T01:00:00Z";
describe("a body that is not one press for one person: 400, and nothing is asked", () => {
  const cases: [string, "lookContact" | "lookNumber" | "invite", unknown][] = [
    ["nothing", "lookContact", undefined],
    ["no request id", "lookContact", { contactId: OTHER }],
    ["a list of contacts", "lookContact", { requestId: ID, contactId: [OTHER, ID] }],
    ["contacts beside the contact", "lookContact", { ...CONTACT, contactIds: [ID] }],
    ["a time to look", "lookContact", { ...CONTACT, at: LATER }],
    ["a number beside the contact", "lookContact", { ...CONTACT, phone: NUMBER }],
    ["no request id", "lookNumber", { listingId: OTHER, phone: NUMBER }],
    ["no unit", "lookNumber", { requestId: ID, phone: NUMBER }],
    ["a list of numbers", "lookNumber", { ...TYPED, phone: [NUMBER, "0900000013"] }],
    ["numbers beside the number", "lookNumber", { ...TYPED, phones: ["0900000013"] }],
    ["two numbers in one", "lookNumber", { ...TYPED, phone: `${NUMBER}, 0900000013` }],
    ["seven digits", "lookNumber", { ...TYPED, phone: "0900000" }],
    ["a time to look", "lookNumber", { ...TYPED, sendAt: LATER }],
    ["no request id", "invite", { conversationId: OTHER, greeting: "a" }],
    ["a list of conversations", "invite", { ...INVITE, conversationId: [OTHER, ID] }],
    ["conversations beside the conversation", "invite", { ...INVITE, conversationIds: [ID] }],
    ["a receiver", "invite", { ...INVITE, to: "x" }],
    ["a time to send", "invite", { ...INVITE, sendAt: LATER }],
    ["no greeting", "invite", { requestId: ID, conversationId: OTHER }],
    ["an empty greeting", "invite", { ...INVITE, greeting: "" }],
    ["a greeting of spaces", "invite", { ...INVITE, greeting: " \n " }],
    ["151 characters", "invite", { ...INVITE, greeting: "a".repeat(151) }],
    ["a character the database cannot keep", "invite", { ...INVITE, greeting: "a\u0000b" }],
  ];
  it.each(cases)("%s (%s)", async (what, door, body) => {
    const { h, withCompany } = harness();
    const res = await h[door](request("POST", body));
    expect(res.status, `taken by the door: ${what}`).toBe(400);
    expect(await res.json()).toEqual({ error: "bad-request" });
    expect(withCompany).not.toHaveBeenCalled();
  });
  it.each([undefined, {}, { contactId: [OTHER] }, { contactId: OTHER, phone: NUMBER }])(
    "tie %j",
    async (body) => {
      const { h, withCompany } = harness();
      expect((await h.tie(request("POST", body), TASK)).status).toBe(400);
      expect(withCompany).not.toHaveBeenCalled();
    },
  );
  it("a task that is no id is not found", async () => {
    const { h, withCompany } = harness();
    expect((await h.result(request("GET"), NUMBER)).status).toBe(404);
    expect((await h.tie(request("POST", { contactId: OTHER }), "x")).status).toBe(404);
    expect(withCompany).not.toHaveBeenCalled();
  });
});

describe("one press places one task", () => {
  it("a contact: its first number, with a card, also when the person was found before", async () => {
    const { h, placed, queries } = harness({ ...FINE, conversations: [{ id: ID }] });
    const res = await h.lookContact(request("POST", CONTACT));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ taskId: TASK });
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(placed()).toEqual([
      { kind: "find-user", phone: NUMBER, contactId: OTHER, card: true, requestId: ID },
    ]);
    expect(
      queries.filter(([sql]) => sql.includes("phone_reveals")),
      "reveal mark written",
    ).toEqual([]);
  });

  it("a contact: the last three digits of the number the database took go with the answer", async () => {
    const { h } = harness({ ...FINE, messaging_place_task: { taskId: TASK, tail: "012" } });
    const res = await h.lookContact(request("POST", CONTACT));
    expect(await res.json()).toEqual({ taskId: TASK, tail: "012" });
  });

  it("a typed number of a unit one keeps: as the contact would keep it, and tied to nobody", async () => {
    const { h, placed, queries } = harness();
    const res = await h.lookNumber(request("POST", { ...TYPED, phone: "+84 900 000 012" }));
    expect(await res.json()).toEqual({ taskId: TASK });
    expect(placed()).toEqual([{ kind: "find-user", phone: NUMBER, card: true, requestId: ID }]);
    expect(queries.find(([sql]) => sql.includes("list_agent_user_id"))![1]).toEqual([OTHER]);
  });

  it("whoever looks up for the whole brokerage does it from a colleague's unit too (row ZL-3)", async () => {
    const { h, placed } = harness({
      ...FINE,
      list_agent_user_id: undefined,
      "app.allowed": "company",
    });
    expect(await (await h.lookNumber(request("POST", TYPED))).json()).toEqual({ taskId: TASK });
    expect(placed()).toEqual([{ kind: "find-user", phone: NUMBER, card: true, requestId: ID }]);
  });

  it("an invitation: the greeting as it was written, up to 150 characters", async () => {
    const { h, placed } = harness();
    expect(await (await h.invite(request("POST", INVITE))).json()).toEqual({ taskId: TASK });
    const longest = "a".repeat(LIMITS.greetingChars);
    expect((await h.invite(request("POST", { ...INVITE, greeting: longest }))).status).toBe(200);
    expect(placed(), "greeting changed").toEqual([
      { kind: "ask-friend", conversationId: OTHER, greeting: GREETING, requestId: ID },
      { kind: "ask-friend", conversationId: OTHER, greeting: longest, requestId: ID },
    ]);
  });

  it("half of a pair of characters, which cannot be stored, is replaced", async () => {
    const { h, placed } = harness();
    await h.invite(request("POST", { ...INVITE, greeting: "a\ud83d" }));
    expect(placed()).toEqual([expect.objectContaining({ greeting: "a\ufffd" })]);
  });
});

describe("who may not: 403, and no task", () => {
  it.each([
    [
      "a contact without a number, or whose numbers one may not see",
      "lookContact",
      "contact_phones",
      [],
    ],
    ["a unit somebody else keeps", "lookNumber", "list_agent_user_id", undefined],
    ["a role without an inbox", "lookContact", "messaging_state", null],
    ["a role without an inbox", "lookNumber", "messaging_state", null],
    ["a role without an inbox", "invite", "messaging_state", null],
  ] as const)("%s (%s)", async (_what, door, word, answer) => {
    const { h, placed } = harness({ ...FINE, [word]: answer });
    const res = await h[door](
      request("POST", { lookContact: CONTACT, lookNumber: TYPED, invite: INVITE }[door]),
    );
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "forbidden" });
    expect(placed()).toEqual([]);
  });
});

const BODIES = { lookContact: CONTACT, lookNumber: TYPED, invite: INVITE };
describe.each(["lookContact", "lookNumber", "invite"] as const)("%s refused", (door) => {
  it.each([
    ["never connected or disconnected", "not-connected"],
    ["the session is over", "expired"],
  ])("%s: 409, and no task", async (_what, state) => {
    const { h, placed } = harness({
      ...FINE,
      messaging_state: { state, held: false, room: ROOM },
    });
    const res = await h[door](request("POST", BODIES[door]));
    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: "conflict", why: state });
    expect(placed()).toEqual([]);
  });

  it("a connection that is only lost: the task is placed, and says so itself", async () => {
    const { h, placed } = harness({
      ...FINE,
      messaging_state: { state: "lost", account: "acc", held: false, room: ROOM },
    });
    expect((await h[door](request("POST", BODIES[door]))).status).toBe(200);
    expect(placed()).toHaveLength(1);
  });

  it.each(["day-full", "number-changed", "old-account", "asked", "look-first", "friend"])(
    "the database says %s: 409, and which",
    async (why) => {
      const { h } = harness({ ...FINE, messaging_place_task: { why } });
      const res = await h[door](request("POST", BODIES[door]));
      expect(res.status).toBe(409);
      expect(await res.json()).toEqual({ error: "conflict", why });
    },
  );

  it("the database says not-allowed: 403", async () => {
    const { h } = harness({ ...FINE, messaging_place_task: { why: "not-allowed" } });
    const res = await h[door](request("POST", BODIES[door]));
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "forbidden" });
  });
});

describe("how a lookup ended", () => {
  const found = (more: object = {}) => ({
    state: "done",
    at: "2026-12-24T07:00:00+00:00",
    result: {
      ...{ taskId: TASK, outcome: "done", kind: "find-user", found: true, user: "u-1" },
      relation: "none",
      ...more,
    },
  });
  it.each<[string, unknown, unknown]>([
    ["nobody may read it", null, { state: "missing" }],
    ["going", { state: "going" }, { state: "going" }],
    [
      "not done",
      { state: "not-done", why: "offline", at: "2026-12-24T07:00:00Z" },
      { state: "ended", why: "offline" },
    ],
    ["asked and never answered", { state: "unclear" }, { state: "ended", why: "unclear" }],
    [
      "answered, and the answer could not be kept",
      { state: "unclear", why: "unsupported" },
      { state: "ended" },
    ],
    [
      // The database says nothing to whoever lost the person while the lookup waited (row ZL-8a).
      "not done, and nobody says why",
      { state: "not-done" },
      { state: "ended", why: "forbidden" },
    ],
    [
      "nobody has the number",
      {
        state: "done",
        why: "not-found",
        result: { taskId: TASK, outcome: "done", kind: "find-user", found: false },
      },
      { state: "ended", why: "not-found" },
    ],
    ["of a colleague, who may know that it ended only", { state: "done" }, { state: "missing" }],
    [
      "another kind of task",
      {
        state: "done",
        result: { taskId: TASK, outcome: "done", kind: "ask-friend", now: "asked" },
      },
      { state: "missing" },
    ],
    ["found, tied to nobody yet", found(), { state: "found", relation: "none" }],
    [
      "found, with a card",
      found({ name: "[Tên]", avatarUrl: "https://s120.example.test/a.jpg" }),
      {
        state: "found",
        relation: "none",
        name: "[Tên]",
        avatarUrl: "https://s120.example.test/a.jpg",
        leftMs: 0,
      },
    ],
    [
      "found, held by another contact",
      { ...found({ relation: "friend" }), why: "attached" },
      { state: "found", relation: "friend", attached: true },
    ],
  ])("%s", async (_what, task, answer) => {
    const { h } = harness({ ...FINE, messaging_read_task: task });
    const res = await h.result(request("GET"), TASK);
    expect(res.status).toBe(200);
    expect(await res.json(), "an answer called a silence").toEqual(answer);
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it.each([
    ["a minute ago", 60_000, 60_000],
    ["more than two minutes ago, and still in the answer", 130_000, 0],
  ])(
    "a name and a picture come with what is left of their two minutes: ended %s",
    async (...of) => {
      const [, ago, leftMs] = of;
      vi.useFakeTimers({ now: new Date("2026-12-24T07:00:00Z"), toFake: ["Date"] });
      try {
        const at = new Date(Date.now() - ago).toISOString();
        const task = { ...found({ name: "[Tên]" }), at };
        const { h } = harness({ ...FINE, messaging_read_task: task });
        expect(await (await h.result(request("GET"), TASK)).json()).toMatchObject({ leftMs });
      } finally {
        vi.useRealTimers();
      }
    },
  );

  it("found and tied: the conversation to invite in, and never the id of the person", async () => {
    const { h, queries } = harness({
      ...FINE,
      messaging_read_task: found(),
      conversations: [{ id: OTHER }],
    });
    const text = await (await h.result(request("GET"), TASK)).text();
    expect(JSON.parse(text)).toEqual({ state: "found", relation: "none", conversationId: OTHER });
    expect(text).not.toContain("u-1");
    expect(queries.at(-1)![1]).toEqual(["u-1", "acc"]);
  });
});

// Row ZL-3 (AC-7, AC-6): somebody nobody knows wrote before, and the owner has a person already. Nothing the chat app says of them.
it("found, but somebody unknown who wrote before: that a call is needed, and not who they are", async () => {
  const { h } = harness({
    ...FINE,
    messaging_read_task: {
      ...{ state: "done", why: "held", at: "2026-12-25T01:00:00.000Z" },
      result: {
        ...{ taskId: TASK, outcome: "done", kind: "find-user", found: true, user: "u-1" },
        ...{ relation: "friend", name: "[Tên]", avatarUrl: "https://s120.example.test/a.jpg" },
      },
    },
    conversations: [{ id: OTHER }],
  });
  expect(await (await h.result(request("GET"), TASK)).json()).toEqual({
    ...{ state: "ended", why: "held" },
  });
});

it("found, held by another contact one also keeps: no conversation to invite in", async () => {
  const { h } = harness({
    ...FINE,
    messaging_read_task: {
      state: "done",
      why: "attached",
      result: {
        ...{ taskId: TASK, outcome: "done", kind: "find-user", found: true, user: "u-1" },
        relation: "none",
      },
    },
    conversations: [{ id: OTHER }],
  });
  expect(await (await h.result(request("GET"), TASK)).json()).toEqual({
    ...{ state: "found", relation: "none", attached: true },
  });
});

describe("a contact saved after the lookup", () => {
  it.each(["linked", "missed", "attached"])("%s", async (linked) => {
    const { h, queries } = harness({ messaging_link_found: linked });
    const res = await h.tie(request("POST", { contactId: OTHER }), TASK);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ linked });
    expect(queries.at(-1)![1]).toEqual([TASK, OTHER]);
  });
  it("too late, another number, or somebody else's lookup: 404", async () => {
    const { h } = harness({ messaging_link_found: "not-found" });
    const res = await h.tie(request("POST", { contactId: OTHER }), TASK);
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "not-found" });
  });
});
