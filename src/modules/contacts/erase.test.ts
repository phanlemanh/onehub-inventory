// Row 18b (sua-go-xoa-du-lieu, E1, E5): erasing a contact's name and number at that person's request, without a
// database — the body, the Vietnamese «today», the answer of each code of app.erase_contact, and that no answer or log
// line carries a name or a number. Against Postgres: tests/db/sua-go-xoa-du-lieu.db.test.ts.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { DbClient, OpenedDoor } from "@/modules/identity/server";

import { createContactsHandlers } from "./contacts-http";
import { eraseContact, vnToday } from "./erase";

const A = "00000000-0000-4000-8000-00000000000a";
const T = "00000000-0000-4000-8000-0000000000a7";
const L = "33333333-3333-4333-8333-333333333333";
const M = "00000000-0000-4000-8000-0000000000b2";
// 23:30 in Vietnam on 14/12 (16:30 UTC): «today» is the 14th there, still the 14th in UTC too but the 15th is refused.
const NOW = Date.parse("2026-12-14T16:30:00Z");

let calls: { text: string; params: unknown[] }[];
let answer: { code: string; version: number | null };
let logs: string[];
let now = NOW;
/** How many company transactions were opened: a refusal of the body opens none. */
let opened = 0;

const client = {
  query: async (text: string, params: unknown[] = []) => {
    calls.push({ text: text.replace(/\s+/g, " ").trim(), params });
    if (/app\.erase_contact/.test(text)) return { rows: [answer], rowCount: 1 };
    // A conflict names who saved meanwhile: the contact as it is now, and the company's members.
    if (/app\.contact_members/.test(text))
      return { rows: [{ user_id: M, name: "[Tên] Đồng nghiệp 02" }], rowCount: 1 };
    if (/from contacts c/.test(text) && params[0] === L)
      return { rows: [{ id: L, version: 5, updated_by: M, created_by: T }], rowCount: 1 };
    return { rows: [], rowCount: 0 };
  },
} as unknown as DbClient;

function handlers() {
  return createContactsHandlers({
    door: async () =>
      ({ pool: {}, ctx: { userId: T, companyId: A }, scope: "company" }) as unknown as OpenedDoor,
    withCompany: async (_pool, _ctx, fn) => {
      opened += 1;
      return fn(client);
    },
    now: () => now,
  });
}

const erase = (body: unknown, id = L) =>
  handlers().erase(
    new Request(`http://x/api/v1/contacts/${id}/erase`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
    id,
  );

beforeEach(() => {
  calls = [];
  logs = [];
  now = NOW;
  opened = 0;
  answer = { code: "ok", version: 4 };
  for (const k of ["info", "error", "warn", "log"] as const)
    vi.spyOn(console, k).mockImplementation((...a: unknown[]) => void logs.push(a.join(" ")));
});
afterEach(() => vi.restoreAllMocks());

describe("xoá tên và số", () => {
  it("xoá tên và số gửi đúng tham số và trả version mới", async () => {
    const res = await erase({ version: 3, requestedOn: "2026-12-13" });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ version: 4 });
    const call = calls.find((c) => /app\.erase_contact/.test(c.text));
    expect(call?.params).toEqual([L, 3, "2026-12-13"]);
  });

  it("eraseContact trả đúng mã của hàm", async () => {
    for (const code of ["not-found", "conflict", "erased", "forbidden", "invalid"]) {
      answer = { code, version: null };
      expect(await eraseContact(client, { id: L, version: 1, requestedOn: "2026-12-13" })).toEqual({
        ok: false,
        code,
      });
    }
    answer = { code: "ok", version: 2 };
    expect(await eraseContact(client, { id: L, version: 1, requestedOn: "2026-12-13" })).toEqual({
      ok: true,
      version: 2,
    });
  });

  it("mỗi mã thành đúng trạng thái HTTP", async () => {
    const want: Record<string, number> = {
      "not-found": 404,
      conflict: 409,
      erased: 409,
      forbidden: 403,
      invalid: 400,
    };
    for (const [code, status] of Object.entries(want)) {
      answer = { code, version: null };
      const res = await erase({ version: 1, requestedOn: "2026-12-13" });
      expect(res.status, code).toBe(status);
      expect(await res.json(), code).toEqual(
        code === "conflict"
          ? { error: code, by: "[Tên] Đồng nghiệp 02", latest: { version: 5 } }
          : { error: code },
      );
    }
  });

  it("ngày sau hôm nay trả invalid mà không gọi cơ sở dữ liệu", async () => {
    expect(vnToday(new Date(NOW))).toBe("2026-12-14");
    expect(vnToday(new Date("2026-12-14T17:00:00Z"))).toBe("2026-12-15");
    expect((await erase({ version: 1, requestedOn: "2026-12-14" })).status).toBe(200);
    expect(opened).toBe(1);
    calls = [];
    const res = await erase({ version: 1, requestedOn: "2026-12-15" });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "invalid" });
    expect(calls).toEqual([]);
    expect(opened, "không mở giao dịch").toBe(1);
  });

  // Sweep A12: 17:30Z on the 14th is 00:30 on the 15th in Vietnam, where the company took the request.
  it("«hôm nay» là ngày ở Việt Nam: 17:30Z ngày 14 nhận ngày 15, từ chối ngày 16", async () => {
    now = Date.parse("2026-12-14T17:30:00Z");
    expect((await erase({ version: 1, requestedOn: "2026-12-15" })).status).toBe(200);
    const res = await erase({ version: 1, requestedOn: "2026-12-16" });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "invalid" });
  });

  it("thân sai khuôn → 400 bad-request trước mọi câu hỏi", async () => {
    for (const body of [
      {},
      { version: 1, requestedOn: "" },
      { version: 1 },
      { version: 0, requestedOn: "2026-12-13" },
      { version: 1, requestedOn: "13/12/2026" },
      { version: 1, requestedOn: "2026-02-30" },
      { version: 1, requestedOn: "2026-13-01" },
      { version: 1, requestedOn: "2026-12-13", fullName: "x" },
    ]) {
      const res = await erase(body);
      expect(res.status, JSON.stringify(body)).toBe(400);
      expect(await res.json(), JSON.stringify(body)).toEqual({ error: "bad-request" });
    }
    expect(calls).toEqual([]);
    expect(opened, "không mở giao dịch").toBe(0);
  });

  // S4-r1 t15: the stand-in database holds the person's name and numbers on every read of their row, so a log or an
  // answer that carried them would be seen; the control shows the same scan sees a planted line. S4-r10 t5: the whole
  // numbers come from app.contact_phones alone, so that read answers them too. Row 18e: the command no longer asks it —
  // the database compares the numbers inside app.mark_same_number_for_erase — so the server never holds them at all.
  it("dấu vết: câu trả lời và nhật ký không mang tên, số — kể cả khi mọi lần đọc dòng của người ấy trả tên, số", async () => {
    const PERSON = {
      id: L,
      full_name: "[Tên] Chủ 01",
      phones: "0900000011, 0900000012",
      phone_key: "0900000011",
      phone_tail: "011",
      email: "chu01@example.test",
      notes: "[Tên] Chủ 01 0900 000 011",
      version: 5,
      updated_by: M,
      created_by: T,
    };
    const NUMBERS = ["0900000011", "0900000012"];
    let numbersRead = 0;
    const marks: unknown[][] = [];
    const holding = {
      query: async (text: string, params: unknown[] = []) => {
        if (/app\.mark_same_number_for_erase/.test(text)) marks.push(params);
        if (/app\.erase_contact/.test(text)) return { rows: [answer], rowCount: 1 };
        if (/select app\.contact_phones\(\$1\)/.test(text) && params[0] === L) {
          numbersRead += 1;
          return { rows: [{ phones: NUMBERS }], rowCount: 1 };
        }
        if (/app\.contact_members/.test(text))
          return { rows: [{ user_id: M, name: "[Tên] Đồng nghiệp 02" }], rowCount: 1 };
        if (/from contacts/.test(text) && params.includes(L))
          return { rows: [PERSON], rowCount: 1 };
        return { rows: [], rowCount: 0 };
      },
    } as unknown as DbClient;
    const h = createContactsHandlers({
      door: async () =>
        ({ pool: {}, ctx: { userId: T, companyId: A }, scope: "company" }) as unknown as OpenedDoor,
      withCompany: async (_pool, _ctx, fn) => fn(holding),
      now: () => NOW,
    });
    const carries = (s: string) =>
      /\[Tên\] Chủ 01|chu01@/.test(s) ||
      NUMBERS.some((number) => s.replace(/\D/g, "").includes(number));
    const texts: string[] = [];
    for (const given of [
      { code: "ok", version: 6 },
      { code: "conflict", version: null },
    ]) {
      answer = given;
      const res = await h.erase(
        new Request(`http://x/api/v1/contacts/${L}/erase`, {
          method: "POST",
          body: JSON.stringify({ version: 3, requestedOn: "2026-12-13" }),
        }),
        L,
      );
      texts.push(await res.text());
    }
    expect(numbersRead, "lệnh xoá không cầm số đầy đủ ở lượt nào").toBe(0);
    expect(marks, "the mark is asked twice, with no number when none was typed").toEqual([
      [L, null, "2026-12-13"],
      [L, null, "2026-12-13"],
    ]);
    expect(logs.join("\n")).toMatch(/eraseContactPersonalData/);
    for (const s of [...texts, logs.join("\n")]) expect(carries(s), s).toBe(false);
    // The control: a line that carries either number, written the way a log would, is seen by the same scan.
    for (const phones of ["0900 000 011", "0900 000 012"]) {
      logs = [];
      console.info("[lien-he] erase", JSON.stringify({ phones }));
      expect(carries(logs.join("\n")), phones).toBe(true);
    }
  });
});

describe("đã xoá", () => {
  it("đã xoá: PATCH, reveal, merge, gỡ trả 409 erased; liên hệ không có trả 404", async () => {
    let erasedIds: string[] = [L];
    const db = {
      query: async (text: string, params: unknown[] = []) => {
        calls.push({ text, params });
        // An erased contact is not among the active ones; its empty name is the mark.
        if (/full_name is null/.test(text)) {
          const ids = params[0] as string[];
          return {
            rows: ids.filter((i) => erasedIds.includes(i)).map((id) => ({ id })),
            rowCount: 0,
          };
        }
        return { rows: [], rowCount: 0 };
      },
    } as unknown as DbClient;
    const h = createContactsHandlers({
      door: async () =>
        ({ pool: {}, ctx: { userId: T, companyId: A }, scope: "company" }) as unknown as OpenedDoor,
      withCompany: async (_pool, _ctx, fn) => fn(db),
      now: () => NOW,
    });
    const req = (method: string, body?: unknown) =>
      new Request(`http://x/api/v1/contacts/${L}`, {
        method,
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
    const other = "44444444-4444-4444-8444-444444444444";
    const answers = [
      await h.update(req("PATCH", { version: 2, notes: "x" }), L),
      await h.reveal(req("POST"), L),
      await h.merge(req("POST", { from: other, version: 2 }), L),
      await h.merge(req("POST", { from: L, version: 2 }), other),
      await h.remove(req("DELETE"), L),
    ];
    for (const res of answers) {
      expect(res.status).toBe(409);
      expect(await res.json()).toEqual({ error: "erased" });
    }
    erasedIds = [];
    expect((await h.update(req("PATCH", { version: 2, notes: "x" }), L)).status).toBe(404);
  });
});
