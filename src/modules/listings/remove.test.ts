// Row 18b (sua-go-xoa-du-lieu, E7, E8): removing a listing created by mistake, without a database — the body, the
// door, and the answer of each code of app.remove_listing. Against Postgres: tests/db/sua-go-xoa-du-lieu.db.test.ts.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { DbClient, OpenedDoor } from "@/modules/identity/server";

import { createRemoveListingHandler, removeListing } from "./remove";

const A = "00000000-0000-4000-8000-00000000000a";
const P = "00000000-0000-4000-8000-0000000000a2";
const X = "55555555-5555-4555-8555-555555555555";

let calls: { text: string; params: unknown[] }[];
let answer: { code: string; reason: string | null };
let current: number | null;

const client = {
  query: async (text: string, params: unknown[] = []) => {
    calls.push({ text: text.replace(/\s+/g, " ").trim(), params });
    if (/app\.remove_listing/.test(text)) return { rows: [answer], rowCount: 1 };
    if (/select version from listings/.test(text))
      return { rows: current === null ? [] : [{ version: current }], rowCount: 1 };
    return { rows: [], rowCount: 0 };
  },
} as unknown as DbClient;

function handler(refuse = false) {
  return createRemoveListingHandler({
    door: async () =>
      refuse
        ? "forbidden"
        : ({ pool: {}, ctx: { userId: P, companyId: A }, scope: "own" } as unknown as OpenedDoor),
    withCompany: async (_pool, _ctx, fn) => fn(client),
  });
}

const del = (body: unknown, id = X) =>
  handler()(
    new Request(`http://x/api/v1/listings/${id}`, { method: "DELETE", body: JSON.stringify(body) }),
    id,
  );

beforeEach(() => {
  calls = [];
  answer = { code: "ok", reason: null };
  current = 3;
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

describe("xoá căn", () => {
  it("xoá căn trả 204 và gửi đúng mã, lần sửa", async () => {
    const res = await del({ version: 2 });
    expect(res.status).toBe(204);
    expect(calls.find((c) => /app\.remove_listing/.test(c.text))?.params).toEqual([X, 2]);
  });

  it("căn nào xoá được: Closed → 409 blocked closed, đã gửi → 409 blocked shared", async () => {
    for (const reason of ["closed", "shared"]) {
      answer = { code: "blocked", reason };
      const res = await del({ version: 2 });
      expect(res.status).toBe(409);
      expect(await res.json()).toEqual({ error: "blocked", reason });
    }
  });

  it("xoá lần hai → 404; căn bị xoá khi người khác đang mở: lần sửa kế cũng 404", async () => {
    answer = { code: "not-found", reason: null };
    expect((await del({ version: 2 })).status).toBe(404);
  });

  it("lần sửa lệch → 409 conflict kèm lần sửa mới nhất", async () => {
    answer = { code: "conflict", reason: null };
    const res = await del({ version: 2 });
    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: "conflict", latest: { version: 3 } });
  });

  it("không được xoá → 403; cửa từ chối → 403 và không câu hỏi nào chạy", async () => {
    answer = { code: "forbidden", reason: null };
    expect((await del({ version: 2 })).status).toBe(403);
    calls = [];
    const res = await handler(true)(
      new Request(`http://x/api/v1/listings/${X}`, { method: "DELETE", body: '{"version":2}' }),
      X,
    );
    expect(res.status).toBe(403);
    expect(calls).toEqual([]);
  });

  it("thân sai khuôn hay mã sai → 400 / 404 trước mọi câu hỏi", async () => {
    expect((await del({})).status).toBe(400);
    expect((await del({ version: 0 })).status).toBe(400);
    expect((await del({ version: 2, extra: 1 })).status).toBe(400);
    expect((await del({ version: 2 }, "not-a-uuid")).status).toBe(404);
    expect(calls).toEqual([]);
  });

  it("removeListing trả đúng mã của hàm", async () => {
    answer = { code: "blocked", reason: "shared" };
    expect(await removeListing(client, { id: X, version: 1 })).toEqual({
      ok: false,
      code: "blocked",
      reason: "shared",
    });
    answer = { code: "ok", reason: null };
    expect(await removeListing(client, { id: X, version: 1 })).toEqual({ ok: true });
  });
});
