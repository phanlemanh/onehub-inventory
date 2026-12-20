// Row 20a (cwv-nguoi-dung-that), AC-2 and AC-3 at unit level: the door opens first, a bad batch is refused whole and
// writes nothing, unknown fields never reach the insert. The same cases run on a real database in
// tests/db/cwv-nguoi-dung-that.db.test.ts.
import { describe, expect, it, vi } from "vitest";

import type { DbClient, DbPool, DoorError, OpenedDoor } from "@/modules/identity/server";

import { createWebVitalsHandlers } from "./web-vitals-http";

const A = "00000000-0000-4000-8000-00000000000a";
const opened: OpenedDoor = {
  pool: {} as DbPool,
  ctx: { userId: "u", companyId: A },
  scope: "company",
};

function setup(door: OpenedDoor | DoorError = opened) {
  const query = vi.fn(async (_sql: string, _params?: unknown[]) => ({ rows: [], rowCount: 0 }));
  const client = { query } as unknown as DbClient;
  const h = createWebVitalsHandlers({
    door: async () => door,
    withCompany: async (_pool, _ctx, fn) => fn(client),
  });
  const post = (body: string) =>
    h.record(new Request("http://x/api/v1/web-vitals", { method: "POST", body }));
  return { post, query };
}

const ok = { metric: "LCP", value: 1200, screen: "inventory", formFactor: "desktop" };

describe("POST /api/v1/web-vitals", () => {
  it("a valid batch is written for the company of the session in one statement and answers 204", async () => {
    const { post, query } = setup();
    const r = await post(JSON.stringify({ samples: [ok, { ...ok, metric: "CLS", value: 0.04 }] }));
    expect(r.status).toBe(204);
    expect(query).toHaveBeenCalledTimes(1);
    expect(query.mock.calls[0]![1]).toEqual([
      A,
      "LCP",
      1200,
      "inventory",
      "desktop",
      "CLS",
      0.04,
      "inventory",
      "desktop",
    ]);
  });

  it("unknown fields are dropped, never written", async () => {
    const { post, query } = setup();
    const extra = {
      name: "[Tên]",
      phone: "0900 000 011",
      email: "ten@example.test",
      path: "/inventory/x?q=x",
    };
    const r = await post(JSON.stringify({ ...extra, samples: [{ ...ok, ...extra }] }));
    expect(r.status).toBe(204);
    expect(JSON.stringify(query.mock.calls)).not.toMatch(/0900|\[Tên\]|example\.test|\?q=/);
  });

  it.each([
    ["unauthenticated", 401],
    ["forbidden", 403],
  ] as const)("door %s → %i, body not read, nothing written", async (code, status) => {
    const { post, query } = setup(code);
    expect((await post("{")).status).toBe(status);
    expect(query).not.toHaveBeenCalled();
  });

  // Written before the code: every bad batch answers 400 and writes nothing, even after a valid sample.
  const bad: [string, string][] = [
    ["tên chỉ số lạ", JSON.stringify({ samples: [{ ...ok, metric: "TTFB" }] })],
    ["giá trị âm", JSON.stringify({ samples: [ok, { ...ok, value: -1 }] })],
    ["giá trị không phải số", JSON.stringify({ samples: [ok, { ...ok, value: "NaN" }] })],
    ["LCP 60001", JSON.stringify({ samples: [ok, { ...ok, value: 60_001 }] })],
    ["INP 60001", JSON.stringify({ samples: [ok, { ...ok, metric: "INP", value: 60_001 }] })],
    ["CLS 10.01", JSON.stringify({ samples: [ok, { ...ok, metric: "CLS", value: 10.01 }] })],
    ["mã màn lạ", JSON.stringify({ samples: [ok, { ...ok, screen: "[Tên] 0900 000 011" }] })],
    ["khổ máy lạ", JSON.stringify({ samples: [ok, { ...ok, formFactor: "[Tên] 0900 000 011" }] })],
    ["lô 11 số", JSON.stringify({ samples: Array.from({ length: 11 }, () => ok) })],
    ["lô rỗng", JSON.stringify({ samples: [] })],
    ["thân không phải JSON", "metric=LCP"],
  ];
  it.each(bad)("%s → 400, nothing written", async (_name, body) => {
    const { post, query } = setup();
    expect((await post(body)).status).toBe(400);
    expect(query).not.toHaveBeenCalled();
  });

  it("a database error answers 500 with a fixed code", async () => {
    const h = createWebVitalsHandlers({
      door: async () => opened,
      withCompany: async () => {
        throw new Error("down");
      },
    });
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const r = await h.record(
      new Request("http://x", { method: "POST", body: JSON.stringify({ samples: [ok] }) }),
    );
    expect(r.status).toBe(500);
    expect(await r.json()).toEqual({ error: "server-error" });
    spy.mockRestore();
  });
});
