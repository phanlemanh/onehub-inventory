// The two doors of the call (row ZL-3, AC-12): whom they ask, what they refuse before a query, and that the card names units and no
// whole number. What a call does to the rows: tests/db/giao-xac-nhan.db.test.ts.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const OWNER = "33333333-3333-4333-8333-333333333333";
const readable = vi.hoisted(() => ({ owner: true }));
vi.mock("@/modules/contacts/server", () => ({
  readContactBriefs: async (_client: unknown, ids: string[]) =>
    readable.owner && ids[0] === OWNER ? [{ id: OWNER, name: "[Tên]", phones: 1 }] : [],
}));
vi.mock("@/modules/listings/server", () => ({
  readUnitsOfOwner: async (_client: unknown, id: string) =>
    id === OWNER ? [{ unitCode: "S1.01" }, { unitCode: "" }] : [],
}));

import { createUnlockHandlers, type UnlockHandlers } from "./unlock-http";
import { ANOTHER_OWNER, TAB_OWNER, tabOwner } from "./tab-owner";

const ID = "22222222-2222-4222-8222-222222222222";
type Headers = Record<string, string>;
const request = (body?: unknown, headers: Headers = {}) =>
  new Request("http://localhost/api/v1/messaging/conversations", {
    method: body === undefined ? "GET" : "POST",
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
const CALLED = { requestId: ID, number: ID };
const OPEN = { pool: {}, ctx: { userId: "u", companyId: "c" }, scope: "company" };
const CARD = {
  contact: OWNER,
  tail: "0xx",
  number: ID,
  wroteAt: "2026-12-24T02:12:00+00:00",
};

function harness(answer: unknown, door: unknown = OPEN) {
  const query = vi.fn(async (sql: string, values?: unknown[]) => {
    void sql;
    void values;
    return { rows: [{ card: answer, answer }], rowCount: 1 };
  });
  const asked = vi.fn(async () => door as never);
  const h = createUnlockHandlers({
    door: asked,
    withCompany: async (_pool, _ctx, fn) => fn({ query } as never),
  });
  return { h, asked, query };
}
const DOORS: [string, (h: UnlockHandlers, by?: Headers) => Promise<Response>][] = [
  ["card", (h, by) => h.card(request(undefined, by), ID)],
  ["confirm", (h, by) => h.confirm(request(CALLED, by), ID)],
];

describe.each(DOORS)("%s", (_name, call) => {
  it("asks for the right to unlock, and without it asks nothing else", async () => {
    const { h, asked, query } = harness(CARD, "forbidden");
    expect((await call(h)).status).toBe(403);
    expect(asked).toHaveBeenCalledExactlyOnceWith(expect.any(Request), "unlockConversation");
    expect(query).not.toHaveBeenCalled();
  });
  it("a tab drawn for another person, or for another company of theirs: refused, and no query", async () => {
    for (const drawn of [tabOwner("somebody", "c"), tabOwner("u", "another")]) {
      const { h, query } = harness({ why: "changed" });
      const res = await call(h, { [TAB_OWNER]: drawn });
      expect([res.status, await res.json()]).toEqual([
        409,
        { error: "conflict", why: ANOTHER_OWNER },
      ]);
      expect(query).not.toHaveBeenCalled();
    }
    const own = await call(harness({ why: "changed" }).h, { [TAB_OWNER]: tabOwner("u", "c") });
    expect(await own.json()).toEqual({ error: "conflict", why: "changed" });
  });
  it.each(["no-sure-number", "another-person", "look-first", "changed"])(
    "says that it is refused as «%s»",
    async (why) => {
      const res = await call(harness({ why }).h);
      expect([res.status, await res.json()]).toEqual([409, { error: "conflict", why }]);
    },
  );
  it.each([
    ["not-allowed", 403],
    ["not-found", 404],
  ])("%s: %i", async (why, status) => {
    expect((await call(harness({ why }).h)).status).toBe(status);
  });
});

it("the card has the units by their code, the last digits, and nothing more of the number", async () => {
  const res = await harness(CARD).h.card(request(), ID);
  expect(await res.json()).toEqual({
    name: "[Tên]",
    units: ["S1.01"],
    tail: "0xx",
    number: ID,
    wroteAt: "2026-12-24T02:12:00.000Z",
  });
});

it("no hour is known that they wrote at: refused, and never an hour nobody wrote at", async () => {
  const res = await harness({ ...CARD, wroteAt: null }).h.card(request(), ID);
  expect([res.status, await res.json()], "asks about an hour nobody wrote at").toEqual([
    409,
    { error: "conflict", why: "changed" },
  ]);
});

it("the id of the contact stays on the server, and a contact one may not read has no card", async () => {
  expect(await (await harness(CARD).h.card(request(), ID)).text()).not.toContain(OWNER);
  readable.owner = false;
  expect((await harness(CARD).h.card(request(), ID)).status).toBe(404);
  readable.owner = true;
});

it("a press names the number that was called and its own request", async () => {
  const { h, query } = harness({ confirmed: true });
  const res = await h.confirm(request(CALLED), ID);
  expect([res.status, await res.json()]).toEqual([200, { confirmed: true }]);
  expect(query.mock.calls[0]![1]).toEqual([ID, ID, ID]);
});

it.each([
  ["no number", { requestId: ID }],
  ["digits instead of a number's id", { ...CALLED, number: "0900000001" }],
  ["a list", { ...CALLED, number: [ID, ID] }],
  ["one more word", { ...CALLED, sure: true }],
])("refuses %s with 400, before a query", async (_name, body) => {
  const { h, query } = harness({ confirmed: true });
  expect((await h.confirm(request(body), ID)).status).toBe(400);
  expect(query).not.toHaveBeenCalled();
});
