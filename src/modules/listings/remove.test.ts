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

  // S4-r1 t9: which listing may go is the database's answer (app.remove_listing); the table of eight states over real
  // commands is in tests/db/sua-go-xoa-du-lieu.db.test.ts «căn nào xoá được». Here, the table of every answer of that
  // function × what DELETE says, written before the code.
  it("căn nào xoá được: mỗi câu trả lời của app.remove_listing → đúng mã và thân của DELETE", async () => {
    const TABLE: [{ code: string; reason: string | null }, number, unknown][] = [
      [{ code: "ok", reason: null }, 204, null],
      [{ code: "blocked", reason: "closed" }, 409, { error: "blocked", reason: "closed" }],
      [{ code: "blocked", reason: "shared" }, 409, { error: "blocked", reason: "shared" }],
      // Row ZL-8 (migration 086): in a message to a buyer that is going, went or may have gone.
      [{ code: "blocked", reason: "sent" }, 409, { error: "blocked", reason: "sent" }],
      [{ code: "conflict", reason: null }, 409, { error: "conflict", latest: { version: 3 } }],
      [{ code: "not-found", reason: null }, 404, { error: "not-found" }],
      [{ code: "forbidden", reason: null }, 403, { error: "forbidden" }],
    ];
    for (const [given, status, body] of TABLE) {
      answer = given;
      const res = await del({ version: 2 });
      expect(res.status, given.code).toBe(status);
      if (body !== null) expect(await res.json(), given.code).toEqual(body);
    }
  });

  // The save of someone who had the record open is measured on the database (S4-r9 t9).
  it("xoá lần hai → 404", async () => {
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

  // S4-r1 t2: the door opens first, as `guarded` of contacts does — a caller without a session or a right hears 401 or
  // 403 whatever the id and body, and each refusal leaves its usage line.
  it("cửa mở trước: không phiên → 401, không quyền → 403, kể cả khi thân hay mã sai; mỗi lần từ chối một dòng nhật ký", async () => {
    const info = vi.mocked(console.info);
    for (const [door, status] of [
      ["unauthenticated", 401],
      ["forbidden", 403],
    ] as const) {
      const shut = createRemoveListingHandler({
        door: async () => door,
        withCompany: async (_pool, _ctx, fn) => fn(client),
      });
      for (const [id, body] of [
        [X, "not json"],
        [X, "{}"],
        ["not-a-uuid", '{"version":2}'],
      ] as const) {
        info.mockClear();
        const res = await shut(
          new Request(`http://x/api/v1/listings/${id}`, { method: "DELETE", body }),
          id,
        );
        expect(res.status, `${door} ${id} ${body}`).toBe(status);
        expect(info.mock.calls.map((c) => String(c[0]))).toEqual([
          `[bang-hang] removeListing user=- listing=${id} result=${door}`,
        ]);
      }
    }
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
