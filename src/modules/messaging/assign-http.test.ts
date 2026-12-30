// The three doors of row ZL-3 on who looks after a conversation: what each asks the permission table, what it refuses before a query,
// and how it says that somebody else was faster. What they do to the rows: tests/db/giao-cho-ai.db.test.ts.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { DbClient } from "@/modules/identity/server";

import { createAssignHandlers, type AssignHandlers } from "./assign-http";
import { assignConversation } from "./assign-store";
import { ANOTHER_OWNER, TAB_OWNER, tabOwner } from "./tab-owner";

const ID = "22222222-2222-4222-8222-222222222222";
type Headers = Record<string, string>;
const request = (method: string, body?: unknown, headers: Headers = {}) =>
  new Request("http://localhost/api/v1/messaging/conversations", {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
const GIVEN = { requestId: ID, to: ID, seen: null };
const OPEN = { pool: {}, ctx: { userId: "u", companyId: "c" }, scope: "company" };

/** `answer` is what the one function of the database returns. */
function harness(answer: unknown, door: unknown = OPEN) {
  const query = vi.fn(async (sql: string, values?: unknown[]) => {
    void values;
    return { rows: sql.includes("assignees") ? (answer as unknown[]) : [{ answer }], rowCount: 1 };
  });
  const asked = vi.fn(async () => door as never);
  const h = createAssignHandlers({
    door: asked,
    withCompany: async (_pool, _ctx, fn) => fn({ query } as never),
  });
  return { h, asked, query };
}
const DOORS: [string, string, unknown, (h: AssignHandlers, by?: Headers) => Promise<Response>][] = [
  [
    "assign",
    "assignConversation",
    { assignment: ID },
    (h, by) => h.assign(request("POST", GIVEN, by), ID),
  ],
  ["assignees", "assignConversation", [], (h, by) => h.assignees(request("GET", undefined, by))],
  ["here", "viewConversations", [], (h, by) => h.here(request("POST", {}, by), ID)],
];
afterEach(() => vi.restoreAllMocks());

describe.each(DOORS)("%s", (_name, action, answer, call) => {
  it.each([
    ["forbidden", 403],
    ["unauthenticated", 401],
  ])("a door that answers %s: %i, and no query", async (refusal, status) => {
    const { h, asked, query } = harness(answer, refusal);
    const res = await call(h);
    expect([res.status, await res.json()]).toEqual([status, { error: refusal }]);
    expect(asked).toHaveBeenCalledExactlyOnceWith(expect.any(Request), action);
    expect(query).not.toHaveBeenCalled();
  });
  it("a tab drawn for another person, or for another company of theirs: refused, and no query", async () => {
    for (const drawn of [tabOwner("somebody", "c"), tabOwner("u", "another")]) {
      const { h, query } = harness(answer);
      const res = await call(h, { [TAB_OWNER]: drawn });
      expect([res.status, await res.json()]).toEqual([
        409,
        { error: "conflict", why: ANOTHER_OWNER },
      ]);
      expect(query).not.toHaveBeenCalled();
    }
    expect((await call(harness(answer).h, { [TAB_OWNER]: tabOwner("u", "c") })).status).toBe(200);
  });
  it("answers 200 and is never cached", async () => {
    const res = await call(harness(answer).h);
    expect([res.status, res.headers.get("cache-control")]).toEqual([200, "no-store"]);
  });
});

describe("assign", () => {
  it.each([
    ["nothing", undefined],
    ["no request id", { to: ID, seen: null }],
    ["no version seen", { requestId: ID, to: ID }],
    ["nobody named, without saying so", { requestId: ID, seen: null }],
    ["a list of people", { ...GIVEN, to: [ID, ID] }],
    ["one more word", { ...GIVEN, force: true }],
  ])("refuses %s with 400, before a query", async (_name, body) => {
    const { h, query } = harness({ assignment: ID });
    expect((await h.assign(request("POST", body), ID)).status).toBe(400);
    expect(query).not.toHaveBeenCalled();
  });

  it("passes the person, the version seen and the request, and null to take it back", async () => {
    const { h, query } = harness({ assignment: ID });
    const res = await h.assign(request("POST", { requestId: ID, to: null, seen: ID }), ID);
    expect(await res.json()).toEqual({ assignment: ID });
    expect(query.mock.calls[0]![1]).toEqual([ID, null, ID, ID]);
  });

  it("somebody was faster: 409 with who gave it, and to whom", async () => {
    const { h } = harness({ why: "changed", by: "[Tên] G", to: "[Tên] F" });
    const res = await h.assign(request("POST", GIVEN), ID);
    expect([res.status, await res.json()]).toEqual([
      409,
      { error: "conflict", why: "changed", by: "[Tên] G", to: "[Tên] F" },
    ]);
  });

  it.each([
    ["not-a-member", 409, { error: "conflict", why: "not-a-member" }],
    ["not-allowed", 403, { error: "forbidden" }],
    ["not-found", 404, { error: "not-found" }],
  ])("%s: %i", async (why, status, body) => {
    const res = await harness({ why }).h.assign(request("POST", GIVEN), ID);
    expect([res.status, await res.json()]).toEqual([status, body]);
  });
});

it("a buyer is given to nobody by hand: 409 with the reason, and taking it back is refused as before", async () => {
  const query = vi.fn(async (sql: string) => ({
    rows: [
      sql.includes("conversation_given") ? { isBuyer: true } : { answer: { why: "not-allowed" } },
    ],
  }));
  const client = { query } as unknown as DbClient;
  const put = (to: string | null) =>
    assignConversation(client, ID, { requestId: ID, to, seen: null });
  expect(await put(ID)).toEqual({ refused: "buyer" });
  expect(await put(null)).toBe("forbidden");
});

describe("here", () => {
  it("says who else is here, and tells the database when the page goes", async () => {
    const { h, query } = harness(["[Tên] D"]);
    expect(await (await h.here(request("POST", {}), ID)).json()).toEqual({ others: ["[Tên] D"] });
    await h.here(request("POST", { leaving: true }), ID);
    expect(query.mock.calls.map((c) => c[1])).toEqual([
      [ID, false],
      [ID, true],
    ]);
  });
  it("a conversation one may not read is not found", async () => {
    expect((await harness(null).h.here(request("POST", {}), ID)).status).toBe(404);
  });
});

it("assignees: only an id and a name go out", async () => {
  const { h } = harness([{ userId: ID, name: "[Tên] F" }]);
  expect(await (await h.assignees(request("GET"))).json()).toEqual({
    people: [{ userId: ID, name: "[Tên] F" }],
  });
});
