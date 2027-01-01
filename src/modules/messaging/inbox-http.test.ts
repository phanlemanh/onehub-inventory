// The doors of a person on the inbox (row ZL-2): what each asks the permission table, and what it refuses before a
// query. What they do to the rows is measured on a database: tests/db/hop-thu-api.db.test.ts.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { createInboxHandlers, type InboxHandlers } from "./inbox-http";

const ID = "22222222-2222-4222-8222-222222222222";
let headers: Record<string, string> = {};
const request = (method: string, body?: unknown) =>
  new Request("http://localhost/api/v1/messaging/inbox", {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
const MESSAGE = { requestId: ID, text: "Chào anh" };
const DOORS: [string, string, (h: InboxHandlers) => Promise<Response>][] = [
  ["list", "viewConversations", (h) => h.list(request("GET"))],
  ["open", "viewConversations", (h) => h.open(request("GET"), ID)],
  ["send", "sendMessage", (h) => h.send(request("POST", MESSAGE), ID)],
  ["card", "attachUnitCard", (h) => h.card(request("GET"), ID, ID, {} as never)],
  ["note", "addInternalNote", (h) => h.note(request("POST", MESSAGE), ID)],
  [
    "mark",
    "changeConversationStatus",
    (h) => h.mark(request("PATCH", { status: "done", seenSeq: 1 }), ID),
  ],
  [
    "find",
    "findOwnerOnZalo",
    (h) => h.find(request("POST", { requestId: ID, contactId: ID, phone: 0 })),
  ],
  ["task", "findOwnerOnZalo", (h) => h.task(request("GET"), ID)],
];
function harness(door: unknown, withCompany = vi.fn()) {
  const asked = vi.fn(async () => door as never);
  return { h: createInboxHandlers({ door: asked, withCompany }), asked, withCompany };
}
const OPEN = { pool: {}, ctx: { userId: "u", companyId: "c" }, scope: "own" };

afterEach(() => vi.restoreAllMocks());

describe.each(DOORS)("%s", (_name, action, call) => {
  it.each([
    ["forbidden", 403],
    ["unauthenticated", 401],
    ["server-error", 500],
  ])("a door that answers %s: %i, and no query", async (refusal, status) => {
    const { h, asked, withCompany } = harness(refusal);
    const res = await call(h);
    expect(res.status).toBe(status);
    expect(await res.json()).toEqual({ error: refusal });
    expect(asked).toHaveBeenCalledExactlyOnceWith(expect.any(Request), action);
    expect(withCompany).not.toHaveBeenCalled();
  });

  it("a tab that was drawn for another person or another company: refused, and no query", async () => {
    for (const [owner, status] of [
      ["u c", 200],
      ["v c", 409],
      ["u d", 409],
      ["", 409],
    ] as const) {
      const { h, withCompany } = harness(OPEN, vi.fn().mockResolvedValue({ ok: true }));
      headers = { "x-tab-owner": owner };
      const res = await call(h);
      headers = {};
      expect([owner, res.status]).toEqual([owner, status]);
      if (status === 200) continue;
      expect(await res.json()).toEqual({ error: "conflict", why: "another-owner" });
      expect(withCompany).not.toHaveBeenCalled();
    }
  });

  it("a failure answers 500 and logs its code alone; the answer is never cached", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const failing = vi
      .fn()
      .mockRejectedValue(Object.assign(new Error("[Tên] row"), { code: "XX000" }));
    expect((await call(harness(OPEN, failing).h)).status).toBe(500);
    expect(JSON.stringify(log.mock.calls)).toContain("XX000");
    expect(JSON.stringify(log.mock.calls)).not.toContain("[Tên] row");
    const good = await call(harness(OPEN, vi.fn().mockResolvedValue({ ok: true })).h);
    expect(good.headers.get("cache-control")).toBe("no-store");
  });
});

const BAD_TEXT: [string, unknown][] = [
  ["nothing", undefined],
  ["no text", { requestId: ID }],
  ["no request id", { text: "Chào" }],
  ["an empty text", { requestId: ID, text: "" }],
  ["spaces and new lines", { requestId: ID, text: " \n\t " }],
  ["2 001 characters", { requestId: ID, text: "a".repeat(2_001) }],
  ["a character the database cannot keep", { requestId: ID, text: "a\u0000b" }],
  ["another receiver", { ...MESSAGE, to: "x" }],
  ["a list of receivers", { ...MESSAGE, recipients: ["x", "y"] }],
  ["a group", { ...MESSAGE, groupId: "g" }],
];
describe.each(["send", "note"] as const)("%s refuses with 400", (door) => {
  it.each(BAD_TEXT)("%s", async (_name, body) => {
    const { h, withCompany } = harness(OPEN);
    expect((await h[door](request("POST", body), ID)).status).toBe(400);
    expect(withCompany).not.toHaveBeenCalled();
  });
  it("and takes 2 000 characters", async () => {
    const { h, withCompany } = harness(OPEN, vi.fn().mockResolvedValue({}));
    const body = { requestId: ID, text: "a".repeat(2_000) };
    expect((await h[door](request("POST", body), ID)).status).toBe(200);
    expect(withCompany).toHaveBeenCalledOnce();
  });
});

// Row ZL-7: a card is named by its unit and by what the person saw of it; the text is never the browser's.
describe("send with the card of a unit", () => {
  const CARD = { listingId: ID, digest: "a".repeat(64) };
  const WITH = { requestId: ID, text: "", card: CARD };
  it.each([
    ["the text of the card", { ...WITH, card: { ...CARD, text: "Giá 1 tỷ" } }],
    ["two cards", { ...WITH, card: [CARD, CARD] }],
    ["a second card", { ...WITH, cards: [CARD] }],
    ["the tab of a photo", { ...WITH, tab: "Public" }],
    ["no digest", { ...WITH, card: { listingId: ID } }],
    ["a digest that is none", { ...WITH, card: { ...CARD, digest: "x" } }],
    ["a message to repeat too", { ...WITH, again: ID }],
    ["words that cannot be kept", { ...WITH, text: "a\u0000b" }],
  ])("refuses %s", async (_what, body) => {
    const { h, withCompany } = harness(OPEN);
    expect((await h.send(request("POST", body), ID)).status).toBe(400);
    expect(withCompany).not.toHaveBeenCalled();
  });
  it("needs no words beside it", async () => {
    const { h, withCompany } = harness(OPEN, vi.fn().mockResolvedValue({}));
    expect((await h.send(request("POST", WITH), ID)).status).toBe(200);
    expect(withCompany).toHaveBeenCalledOnce();
  });
  it("what refuses it comes with the card of now", async () => {
    const card = { listingId: ID, code: "S1-01", text: "[Thẻ]", digest: "b" };
    const said = vi.fn().mockResolvedValue({ refused: "unit-changed", card });
    const res = await harness(OPEN, said).h.send(request("POST", WITH), ID);
    expect([res.status, await res.json()]).toEqual([
      409,
      { error: "conflict", why: "unit-changed", card },
    ]);
  });
});

it.each([
  ["a list of contacts", { requestId: ID, contactId: [ID], phone: 0 }],
  ["a number instead of its place", { requestId: ID, contactId: ID, phone: "0900000001" }],
  ["a place before the first", { requestId: ID, contactId: ID, phone: -1 }],
  ["a card nobody asked for", { requestId: ID, contactId: ID, phone: 0, card: true }],
])("find with %s: 400", async (_name, body) => {
  const { h, withCompany } = harness(OPEN);
  expect((await h.find(request("POST", body))).status).toBe(400);
  expect(withCompany).not.toHaveBeenCalled();
});

it.each([
  {},
  { status: "closed", seenSeq: 1 },
  { status: "done" },
  { status: "done", seenSeq: -1 },
])("mark with %j: 400", async (body) => {
  const { h, withCompany } = harness(OPEN);
  expect((await h.mark(request("PATCH", body), ID)).status).toBe(400);
  expect(withCompany).not.toHaveBeenCalled();
});

// With a reason the screen takes a press before this one, whose answer was lost, for one that sent nothing.
it.each(["send", "note"] as const)("%s: a body refused unread gives no reason", async (door) => {
  const res = await harness(OPEN).h[door](request("POST", {}), ID);
  expect([res.status, await res.json()]).toEqual([400, { error: "bad-request" }]);
});

it("an address that is no id is not found, like any other unknown one", async () => {
  const { h, withCompany } = harness(OPEN);
  expect((await h.open(request("GET"), "0900000001")).status).toBe(404);
  expect((await h.send(request("POST", MESSAGE), "x")).status).toBe(404);
  expect((await h.note(request("POST", MESSAGE), "x")).status).toBe(404);
  expect((await h.mark(request("PATCH", { status: "done", seenSeq: 1 }), "x")).status).toBe(404);
  expect((await h.task(request("GET"), "x")).status).toBe(404);
  // The conversation is half of the same address: one cut short in a pasted link is as unknown as any other.
  const cut = new Request(`http://localhost/x?conversation=${ID.slice(0, 20)}`);
  expect((await h.open(cut, ID)).status).toBe(404);
  const bad = new Request(`http://localhost/x?conversation=${ID}&before=no`);
  expect((await h.open(bad, ID)).status).toBe(400);
  expect(withCompany).not.toHaveBeenCalled();
});

it.each([
  ["conflict", 409],
  ["not-found", 404],
  ["forbidden", 403],
])("a store that answers %s: %i", async (problem, status) => {
  const { h } = harness(OPEN, vi.fn().mockResolvedValue(problem));
  const res = await h.send(request("POST", MESSAGE), ID);
  expect(res.status).toBe(status);
  expect(await res.json()).toEqual({ error: problem });
});

it("a message a rule of the conversation refuses: 409, and which rule", async () => {
  const { h } = harness(OPEN, vi.fn().mockResolvedValue({ refused: "number-changed" }));
  const res = await h.send(request("POST", MESSAGE), ID);
  expect(res.status).toBe(409);
  expect(await res.json()).toEqual({ error: "conflict", why: "number-changed" });
});

describe("a lookup from the inbox", () => {
  /** The database answers each query by a word of it. */
  const answering = (answers: Record<string, unknown>) => {
    const queries: [string, unknown[]][] = [];
    const client = {
      async query(sql: string, values: unknown[] = []) {
        queries.push([sql, values]);
        const word = Object.keys(answers).find((w) => sql.includes(w));
        return { rows: word ? [{ answer: answers[word], phones: answers[word] }] : [] };
      },
    };
    const run = vi.fn((_pool: unknown, _who: unknown, fn: (c: never) => unknown) =>
      Promise.resolve(fn(client as never)),
    );
    return { queries, ...harness(OPEN, run as never) };
  };

  it("asks for no name and no picture", async () => {
    const { h, queries } = answering({
      messaging_state: { state: "connected", account: "acc", held: false, room: {} },
      contact_phones: ["0900000012", "0900000013"],
      messaging_place_task: { taskId: ID },
    });
    const res = await h.find(request("POST", { requestId: ID, contactId: ID, phone: 1 }));
    expect(await res.json()).toEqual({ taskId: ID });
    const placed = queries.filter(([sql]) => sql.includes("messaging_place_task"));
    expect(
      placed.map(([, [task]]) => JSON.parse(task as string) as unknown),
      "asked for a name of the chat app",
    ).toEqual([
      { kind: "find-user", phone: "0900000013", contactId: ID, card: false, requestId: ID },
    ]);
  });

  it("tells how it ended, and neither a name nor a picture", async () => {
    const { h } = answering({
      messaging_read_task: {
        ...{ state: "done", kind: "find-user", found: true, relation: "none" },
        ...{
          name: "[Tên] X",
          avatarUrl: "https://pictures.test/x.jpg",
          at: "2026-12-25T01:00:00Z",
        },
      },
    });
    const body = await (await h.task(request("GET"), ID)).text();
    expect(JSON.parse(body)).toMatchObject({ state: "done" });
    expect(body, "a name or a picture in the inbox").not.toMatch(/\[Tên\]|pictures|avatar|name/);
  });
});
