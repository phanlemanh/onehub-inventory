// The four doors of a person on the brokerage's channel (row ZL-1): what each asks the permission table, and what it
// answers before and after it. What they do to the rows is measured on a database: tests/db/zalo-cua-san-api.db.test.ts.
import { afterEach, describe, expect, it, vi } from "vitest";

import { createChannelHandlers, type ChannelHandlers } from "./channel-http";
import { codeView } from "./channel-store";

const ATTEMPT = "22222222-2222-4222-8222-222222222222";
const post = (body?: unknown) =>
  new Request("http://localhost/api/v1/messaging/channel", {
    method: "POST",
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

const DOORS: [string, string, (h: ChannelHandlers) => Promise<Response>][] = [
  ["read", "viewMessagingChannel", (h) => h.read(new Request("http://localhost"))],
  ["code", "connectMessagingChannel", (h) => h.code(post({ fresh: false }))],
  ["watch", "connectMessagingChannel", (h) => h.watch(post({ attemptId: ATTEMPT }))],
  ["disconnect", "disconnectMessagingChannel", (h) => h.disconnect(post({}))],
];

function harness(door: unknown, withCompany = vi.fn()) {
  const asked = vi.fn(async () => door as never);
  return { h: createChannelHandlers({ door: asked, withCompany }), asked, withCompany };
}
const OPEN = { pool: {}, ctx: { userId: "u", companyId: "c" }, scope: "company" };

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

  it("a failure answers 500 and logs its code alone", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const { h } = harness(
      OPEN,
      vi.fn().mockRejectedValue(Object.assign(new Error("[Tên] row"), { code: "XX000" })),
    );
    expect((await call(h)).status).toBe(500);
    expect(JSON.stringify(log.mock.calls)).toContain("XX000");
    expect(JSON.stringify(log.mock.calls)).not.toContain("[Tên] row");
  });

  it("the answer is never kept by a cache", async () => {
    const { h } = harness(OPEN, vi.fn().mockResolvedValue({ state: "new", notice: null }));
    expect((await call(h)).headers.get("cache-control")).toBe("no-store");
  });
});

it.each([undefined, {}, { fresh: "yes" }])("code with the body %j: 400", async (body) => {
  const { h, withCompany } = harness(OPEN);
  expect((await h.code(post(body))).status).toBe(400);
  expect(withCompany).not.toHaveBeenCalled();
});

it.each([undefined, {}, { attemptId: "1" }])("watch with the body %j: 400", async (body) => {
  const { h, withCompany } = harness(OPEN);
  expect((await h.watch(post(body))).status).toBe(400);
  expect(withCompany).not.toHaveBeenCalled();
});

it.each([
  ["conflict", 409],
  ["not-found", 404],
])("a scan the store answers with %s: %i", async (problem, status) => {
  const { h } = harness(OPEN, vi.fn().mockResolvedValue(problem));
  const res = await h.code(post({ fresh: true }));
  expect(res.status).toBe(status);
  expect(await res.json()).toEqual({ error: problem });
});

describe("codeView", () => {
  const row = {
    id: ATTEMPT,
    step: "waiting" as const,
    image: "iVBORw0KGgo=",
    name: null,
    expiresAt: new Date("2026-12-22T03:01:40Z"),
  };

  it("gives the image while it can be scanned", () => {
    expect(codeView(row, new Date("2026-12-22T03:01:39Z"))).toEqual({
      attemptId: ATTEMPT,
      step: "waiting",
      image: row.image,
      expiresAt: "2026-12-22T03:01:40.000Z",
    });
  });

  it("never gives an expired one, whatever the row says", () => {
    expect(codeView(row, new Date("2026-12-22T03:01:40Z"))).toEqual({
      attemptId: ATTEMPT,
      step: "expired",
    });
  });

  it("gives the name of who scanned, and no time once nothing is left to scan", () => {
    expect(
      codeView(
        { ...row, step: "scanned", image: null, name: "[Tên]" },
        new Date("2026-12-22T03:01:00Z"),
      ),
    ).toEqual({ attemptId: ATTEMPT, step: "scanned", name: "[Tên]" });
  });
});
