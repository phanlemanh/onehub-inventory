// The doors of row ZL-5: what each asks the permission table, and what it refuses before a query. What they read and write is
// measured on a database: tests/db/nhan-chu-nha-cua.db.test.ts.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { createAskHandlers, type AskHandlers } from "./ask-http";
import { LIMITS } from "./service-protocol";

const ID = "22222222-2222-4222-8222-222222222222";
const request = (method: string, body?: unknown, search = "") =>
  new Request(`http://localhost/api/v1/messaging/asks${search}`, {
    method,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
const ASK = { requestId: ID, contactId: ID, conversationId: ID, text: "Còn bán không ạ?" };
const DOORS: [string, string, (h: AskHandlers) => Promise<Response>][] = [
  ["list", "viewConversations", (h) => h.list(request("GET"))],
  ["open", "viewConversations", (h) => h.open(request("GET", undefined, `?owner=${ID}`), ID)],
  ["send", "sendMessage", (h) => h.send(request("POST", ASK), ID)],
  ["tasks", "viewConversations", (h) => h.tasks(request("GET"))],
  ["talks", "viewConversations", (h) => h.talks(request("GET", undefined, `?listing=${ID}`))],
];
function harness(door: unknown, withCompany = vi.fn()) {
  const asked = vi.fn(async () => door as never);
  return { h: createAskHandlers({ door: asked, withCompany }), asked, withCompany };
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
    expect(asked).toHaveBeenCalledExactlyOnceWith(expect.any(Request), action);
    expect(withCompany).not.toHaveBeenCalled();
  });

  it("answers once, in one transaction, and is never cached", async () => {
    const { h, withCompany } = harness(OPEN, vi.fn().mockResolvedValue({ ok: true }));
    const res = await call(h);
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(withCompany).toHaveBeenCalledOnce();
  });
});

describe("one message, one owner, one unit", () => {
  const BAD: [string, unknown][] = [
    ["nothing", undefined],
    ["no owner", { requestId: ID, conversationId: ID, text: "x" }],
    ["no conversation", { requestId: ID, contactId: ID, text: "x" }],
    ["two conversations", { ...ASK, conversationId: [ID, ID] }],
    ["two owners", { ...ASK, contactId: [ID, ID] }],
    ["a list of owners beside the one", { ...ASK, contactIds: [ID] }],
    ["a second unit", { ...ASK, listingId: ID }],
    ["a message to repeat", { ...ASK, again: ID }],
    ["only spaces and line breaks", { ...ASK, text: " \n\n " }],
    ["one character too many", { ...ASK, text: "a".repeat(LIMITS.sendChars + 1) }],
  ];
  it.each(BAD)("%s: 400, and no query", async (_what, body) => {
    const { h, withCompany } = harness(OPEN);
    expect((await h.send(request("POST", body), ID)).status).toBe(400);
    expect(withCompany).not.toHaveBeenCalled();
  });

  it("an address that is no unit: 404, and no query", async () => {
    const { h, withCompany } = harness(OPEN);
    expect((await h.send(request("POST", ASK), "x")).status).toBe(404);
    expect((await h.open(request("GET"), "x")).status).toBe(404);
    expect(withCompany).not.toHaveBeenCalled();
  });

  it("what the rules refuse is said by its name", async () => {
    const { h } = harness(OPEN, vi.fn().mockResolvedValue({ refused: "unit-moved" }));
    const res = await h.send(request("POST", ASK), ID);
    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: "conflict", why: "unit-moved" });
  });
});

describe("what a reading names", () => {
  it.each(["", `?listing=${ID}&contact=${ID}`, "?listing=x", `?owner=${ID}`])(
    "talks%s: 400, and no query",
    async (search) => {
      const { h, withCompany } = harness(OPEN);
      expect((await h.talks(request("GET", undefined, search))).status).toBe(400);
      expect(withCompany).not.toHaveBeenCalled();
    },
  );
  it.each([
    ["no id", "?press=x"],
    ["one of them no id", `?press=${ID},x`],
    ["more than one reading may ask about", `?press=${Array(9).fill(ID).join(",")}`],
  ])("presses, %s: 400, and no query", async (_what, search) => {
    const { h, withCompany } = harness(OPEN);
    expect((await h.open(request("GET", undefined, search), ID)).status).toBe(400);
    expect((await h.list(request("GET", undefined, search))).status).toBe(400);
    expect(withCompany).not.toHaveBeenCalled();
  });
  it("an owner that is no contact id: 400, and no query", async () => {
    const { h, withCompany } = harness(OPEN);
    expect((await h.open(request("GET", undefined, "?owner=x"), ID)).status).toBe(400);
    expect(withCompany).not.toHaveBeenCalled();
  });
});
