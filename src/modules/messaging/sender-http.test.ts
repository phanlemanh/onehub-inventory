// The two doors on somebody unknown (row ZL-3, AC-7): whom they ask, and what they refuse before a query. What saving does to the
// rows, and what a number turns out to be: tests/db/giao-cua.db.test.ts.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { createSenderHandlers, type SenderHandlers } from "./sender-http";

const ID = "22222222-2222-4222-8222-222222222222";
const request = (method: "POST" | "PATCH", body: unknown) =>
  new Request("http://localhost/api/v1/messaging/conversations", {
    method,
    body: JSON.stringify(body),
  });
const TYPED = { requestId: ID, name: "[Tên]", phone: "0900 000 041", contactType: "Seller" };
const OPEN = { pool: {}, ctx: { userId: "u", companyId: "c" }, scope: "own" };

function harness(door: unknown = OPEN) {
  const query = vi.fn(async () => ({ rows: [], rowCount: 0 }));
  const asked = vi.fn(async () => door as never);
  const h = createSenderHandlers({
    door: asked,
    withCompany: async (_pool, _ctx, fn) => fn({ query } as never),
  });
  return { h, asked, query };
}
const save = (h: SenderHandlers, body: unknown) => h.save(request("POST", body), ID);
const correct = (h: SenderHandlers, body: unknown) => h.correct(request("PATCH", body), ID);

describe.each([
  ["save", (h: SenderHandlers) => save(h, TYPED)],
  ["correct", (h: SenderHandlers) => correct(h, { phone: "0900000041" })],
])("%s", (_name, call) => {
  it("asks for the right to save a sender, and without it asks nothing else", async () => {
    const { h, asked, query } = harness("forbidden");
    expect((await call(h)).status).toBe(403);
    expect(asked).toHaveBeenCalledExactlyOnceWith(expect.any(Request), "saveSenderAsContact");
    expect(query).not.toHaveBeenCalled();
  });
  it("a conversation this person cannot read is not there", async () => {
    expect((await call(harness().h)).status).toBe(404);
  });
});

it.each([
  ["a blank name", { ...TYPED, name: "  " }],
  ["a name of 121 characters", { ...TYPED, name: "a".repeat(121) }],
  ["letters for a number", { ...TYPED, phone: "chín trăm" }],
  ["a number too short", { ...TYPED, phone: "09000" }],
  ["a kind nobody has", { ...TYPED, contactType: "Friend" }],
  ["a list of numbers", { ...TYPED, phone: ["0900000041"] }],
  ["no request id", { ...TYPED, requestId: undefined }],
  ["whose contact it should be", { ...TYPED, ownerMember: ID }],
])("saving refuses %s with 400, before a query", async (_name, body) => {
  const { h, query } = harness();
  expect((await save(h, body)).status).toBe(400);
  expect(query).not.toHaveBeenCalled();
});

it.each([
  ["letters", { phone: "chín trăm" }],
  ["nothing", {}],
  ["a contact beside it", { phone: "0900000041", contactId: ID }],
])("correcting refuses %s with 400, before a query", async (_name, body) => {
  const { h, query } = harness();
  expect((await correct(h, body)).status).toBe(400);
  expect(query).not.toHaveBeenCalled();
});
