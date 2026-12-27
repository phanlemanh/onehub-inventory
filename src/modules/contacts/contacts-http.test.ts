// Row 13a (lien-he-tren-luoi), the contact commands without a database: what the HTTP layer owns before any query —
// the door's refusal, the shape of a body, the number check, the lookup limit — and that no log line carries a number.
// The same commands against Postgres: tests/db/lien-he.db.test.ts.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { DbClient, OpenedDoor } from "@/modules/identity/server";

import { createContactsHandlers } from "./contacts-http";
import type { ContactList } from "./contacts";
import { createLookupLimit } from "./lookup-limit";

const A = "00000000-0000-4000-8000-00000000000a";
const P = "00000000-0000-4000-8000-0000000000a1";
const C = "33333333-3333-4333-8333-333333333333";

let queries: string[];
let logs: string[];

const client: DbClient = {
  query: async (text: string) => {
    queries.push(text.replace(/\s+/g, " ").trim());
    if (/app\.contact_for_phone/.test(text)) return { rows: [{ id: C }], rowCount: 1 };
    return { rows: [], rowCount: 0 };
  },
} as unknown as DbClient;

function handlers(refuse = false, now = () => 0) {
  return createContactsHandlers({
    door: async () =>
      refuse
        ? "forbidden"
        : ({ pool: {}, ctx: { userId: P, companyId: A }, scope: "own" } as unknown as OpenedDoor),
    withCompany: async (_pool, _ctx, fn) => fn(client),
    now,
  });
}

const post = (body: unknown) =>
  new Request("http://x/api/v1/contacts", { method: "POST", body: JSON.stringify(body) });

beforeEach(() => {
  queries = [];
  logs = [];
  vi.spyOn(console, "info").mockImplementation((...a: unknown[]) => void logs.push(a.join(" ")));
  vi.spyOn(console, "error").mockImplementation((...a: unknown[]) => void logs.push(a.join(" ")));
});
afterEach(() => vi.restoreAllMocks());

describe("contacts over HTTP", () => {
  it("ai làm được gì: the door refuses → 403 and no query runs", async () => {
    const res = await handlers(true).list(new Request("http://x/api/v1/contacts"));
    expect(res.status).toBe(403);
    expect(await res.text()).toBe('{"error":"forbidden"}');
    expect(queries).toEqual([]);
  });

  it("the list carries what the page reads beside it, on the same connection, and nothing when it reads none", async () => {
    const get = () => new Request("http://x/api/v1/contacts");
    const plain = (await (await handlers().list(get())).json()) as object;
    expect(plain).not.toHaveProperty("beside");
    const beside = vi.fn(async (db: DbClient) => (db === client ? { a: 1 } : null));
    expect(await (await handlers().list(get(), beside)).json()).toEqual({
      ...plain,
      beside: { a: 1 },
    });
    expect(await (await handlers().list(get(), async () => null)).json()).toEqual({
      ...plain,
      beside: null,
    });
    const refused = vi.fn();
    await handlers(true).list(get(), refused);
    expect(refused).not.toHaveBeenCalled();
  });

  it("thêm: an unknown field or a missing one → 400 bad-request before any query", async () => {
    expect((await handlers().create(post({ fullName: "[Tên]", phones: [] }))).status).toBe(400);
    expect(
      (
        await handlers().create(
          post({ fullName: "[Tên]", contactTypes: ["Buyer"], phones: [], extra: 1 }),
        )
      ).status,
    ).toBe(400);
    expect(queries).toEqual([]);
  });

  it("thêm: a refused input never opens the company's door (withCompany is not called)", async () => {
    const withCompany = vi.fn(
      async (_pool: unknown, _ctx: unknown, fn: (db: DbClient) => unknown) => fn(client),
    );
    const h = createContactsHandlers({
      door: async () =>
        ({ pool: {}, ctx: { userId: P, companyId: A }, scope: "own" }) as unknown as OpenedDoor,
      withCompany: withCompany as never,
    });
    for (const body of [
      { fullName: "[Tên]", phones: [] },
      { fullName: "", contactTypes: ["Buyer"], phones: ["0900000012"] },
      { fullName: "[Tên] Khách", contactTypes: ["Buyer"], phones: ["0900 000 01"] },
    ])
      expect((await h.create(post(body))).status, JSON.stringify(body)).toBe(400);
    expect(withCompany).not.toHaveBeenCalled();
    // Đối chứng: a valid input does open it.
    await h.create(
      post({ fullName: "[Tên] Khách", contactTypes: ["Buyer"], phones: ["0900000012"] }),
    );
    expect(withCompany).toHaveBeenCalled();
  });

  it("thêm: a number that is not one → 400 invalid naming which, before any query", async () => {
    const res = await handlers().create(
      post({ fullName: "[Tên] Khách", contactTypes: ["Buyer"], phones: ["0900 000 01"] }),
    );
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({
      error: "invalid",
      problems: [{ field: "phones", why: "invalid", index: 0 }],
    });
    expect(queries).toEqual([]);
  });

  it("tra số: 9 digits → 400 bad-request; the answer is an id only", async () => {
    expect((await handlers().lookup(post({ phone: "090000001" }))).status).toBe(400);
    const res = await handlers().lookup(post({ phone: "0900 000 012" }));
    const text = await res.text();
    expect(JSON.parse(text)).toEqual({ id: C });
    // Ids masked first: a random id may hold ten digits in a row.
    expect(text.replace(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/g, "‹id›")).not.toMatch(
      /\d{10}/,
    );
  });

  it("tra số: a number no contact keeps → {id: null}; without viewContacts → 403 and no query", async () => {
    const none = createContactsHandlers({
      door: async () =>
        ({ pool: {}, ctx: { userId: P, companyId: A }, scope: "company" }) as unknown as OpenedDoor,
      withCompany: async (_pool, _ctx, fn) =>
        fn({ query: async () => ({ rows: [{ id: null }], rowCount: 1 }) } as unknown as DbClient),
      now: () => 0,
    });
    expect(await (await none.lookup(post({ phone: "0900000019" }))).json()).toEqual({ id: null });
    const refused = await handlers(true).lookup(post({ phone: "0900000012" }));
    expect(refused.status).toBe(403);
    expect(queries).toEqual([]);
  });

  // Row 18b, Hỏi-10 and Hỏi-12 (owner, 14/12): a team lead finds a removed contact by its whole number, to erase it.
  function removedWorld(erase: string | null) {
    const R = "44444444-4444-4444-8444-444444444444";
    const seen: string[] = [];
    const h = createContactsHandlers({
      door: async () =>
        ({ pool: {}, ctx: { userId: P, companyId: A }, scope: "company" }) as unknown as OpenedDoor,
      withCompany: async (_pool, _ctx, fn) =>
        fn({
          query: async (text: string) => {
            const q = text.replace(/\s+/g, " ").trim();
            seen.push(q);
            if (/app\.contact_for_phone/.test(q)) return { rows: [{ id: null }], rowCount: 1 };
            if (/app\.allowed\('eraseContactPersonalData'\)/.test(q))
              return { rows: [{ erase }], rowCount: 1 };
            if (/app\.removed_contacts_for_phone/.test(q))
              return { rows: [{ id: R }], rowCount: 1 };
            if (/app\.contact_members/.test(q)) return { rows: [], rowCount: 0 };
            if (/from contacts c/.test(q) && /c\.removed_at is not null/.test(q))
              return {
                rows: [
                  {
                    id: R,
                    full_name: "[Tên] Chủ 02",
                    contact_types: ["Seller"],
                    phone_tail: "012",
                    phone_count: 1,
                    created_by: P,
                    created_at: "2026-12-01T00:00:00Z",
                    owner_member: P,
                    email: null,
                    lead_source: null,
                    notes: null,
                    version: 4,
                    updated_by: null,
                    can_reveal: false,
                    owner_listings: [],
                  },
                ],
                rowCount: 1,
              };
            return { rows: [{ upd: "company", rem: "company", mrg: "company" }], rowCount: 1 };
          },
        } as unknown as DbClient),
      now: () => 0,
    });
    return { h, seen, R };
  }

  it("tra số đã gỡ: a team lead's lookup of a removed contact answers its row beside a null id", async () => {
    const { h, R } = removedWorld("company");
    const body = (await (await h.lookup(post({ phone: "0900000012" }))).json()) as {
      id: string | null;
      removed?: { id: string; fullName: string; phoneTail: string; version: number }[];
    };
    expect(body.id).toBeNull();
    expect(body.removed).toHaveLength(1);
    expect(body.removed![0]).toMatchObject({
      id: R,
      fullName: "[Tên] Chủ 02",
      phoneTail: "012",
      version: 4,
    });
    // Ids masked first, as for the plain lookup: a made-up id may hold ten digits in a row.
    expect(
      JSON.stringify(body).replace(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/g, "‹id›"),
    ).not.toMatch(/\d{10}/);
  });

  it("tra số đã gỡ: without the company erase cell the removed lookup is never asked", async () => {
    for (const erase of [null, "own"]) {
      const { h, seen } = removedWorld(erase);
      expect(await (await h.lookup(post({ phone: "0900000012" }))).json()).toEqual({ id: null });
      expect(
        seen.some((q) => /removed_contacts?_for_phone/.test(q)),
        String(erase),
      ).toBe(false);
    }
  });

  it("tra số: the 31st call in a minute → 429", async () => {
    const h = handlers();
    for (let i = 0; i < 30; i += 1)
      expect((await h.lookup(post({ phone: "0900000012" }))).status).toBe(200);
    expect((await h.lookup(post({ phone: "0900000012" }))).status).toBe(429);
  });

  it("sửa: an id that is not one → 404 before any query", async () => {
    const req = new Request("http://x/api/v1/contacts/abc", {
      method: "PATCH",
      body: JSON.stringify({ version: 1 }),
    });
    expect((await handlers().update(req, "abc")).status).toBe(404);
    expect(queries).toEqual([]);
  });

  it("tra số, thêm: no log line carries the number or a name", async () => {
    await handlers().lookup(post({ phone: "0900000012" }));
    await handlers().create(
      post({ fullName: "[Tên] Khách", contactTypes: ["Buyer"], phones: ["0900000012"] }),
    );
    expect(logs.length).toBeGreaterThan(0);
    for (const line of logs) {
      expect(line).not.toMatch(/900000012/);
      expect(line).not.toMatch(/\[Tên\]/);
    }
  });
});

describe("lookup limit", () => {
  it("tra số: a sliding minute per person", () => {
    let t = 0;
    const ok = createLookupLimit(2, () => t);
    expect([ok("p"), ok("p"), ok("p"), ok("q")]).toEqual([true, true, false, true]);
    t = 59_999;
    expect(ok("p")).toBe(false);
    t = 60_001;
    expect(ok("p")).toBe(true);
  });
});

// A stand-in database for the handlers' own steps: each query is answered by the first rule whose pattern it matches.
// The SQL itself, the row rules and the change guard are tests/db/lien-he.db.test.ts.
const L = "44444444-4444-4444-8444-444444444444";
const M = "55555555-5555-4555-8555-555555555555";
const TL = "00000000-0000-4000-8000-0000000000a2";

type Rule = [RegExp, (params: unknown[]) => { rows: unknown[]; rowCount?: number }];

const row = (id: string, over: Record<string, unknown> = {}) => ({
  id,
  full_name: `[Tên] ${id.slice(0, 2)}`,
  contact_types: ["Seller", "Agent"],
  phone_tail: "012",
  phone_count: 2,
  created_by: P,
  created_at: "2026-12-07T00:00:00Z",
  owner_member: P,
  email: null,
  lead_source: "Referral",
  notes: null,
  version: 3,
  updated_by: TL,
  can_reveal: true,
  owner_listings: [],
  ...over,
});

/** `ends`: the end of a transaction, once everything in it was asked; what it throws is thrown by the database there. */
function world(rules: Rule[], scope: "own" | "company" = "own", ends: () => void = () => {}) {
  const seen: { text: string; params: unknown[] }[] = [];
  const db: DbClient = {
    query: async (text: string, params: unknown[] = []) => {
      const flat = text.replace(/\s+/g, " ").trim();
      seen.push({ text: flat, params });
      const base: Rule[] = [
        [
          /app\.allowed\('updateContact'\)/,
          () => ({
            rows: [{ upd: scope, rem: scope, mrg: scope === "company" ? "company" : null }],
          }),
        ],
        [/app\.allowed\('createContact'\)/, () => ({ rows: [{ add: "company" }] })],
        [
          /app\.contact_members/,
          () => ({
            rows: [
              { user_id: P, name: "[Tên] P" },
              { user_id: TL, name: "[Tên] TL" },
            ],
          }),
        ],
      ];
      for (const [re, answer] of [...rules, ...base])
        if (re.test(flat)) {
          const a = answer(params);
          return { rows: a.rows, rowCount: a.rowCount ?? a.rows.length };
        }
      return { rows: [], rowCount: 1 };
    },
  } as unknown as DbClient;
  const h = createContactsHandlers({
    door: async () =>
      ({ pool: {}, ctx: { userId: P, companyId: A }, scope }) as unknown as OpenedDoor,
    withCompany: async (_pool, _ctx, fn) => {
      const result = await fn(db);
      ends();
      return result;
    },
  });
  return { h, seen, writes: () => seen.filter((s) => /^(insert|update|delete)/.test(s.text)) };
}

const send = (method: string, body?: unknown) =>
  new Request("http://x/api/v1/contacts/x", {
    method,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
/** Ten digits in a row that are not part of an id: a full number. */
const TEN_DIGITS = /(?<![\da-f-])\d{10}(?![\da-f-])/;

describe("contacts over HTTP, the handlers' steps", () => {
  it("danh sách: GET gives the rows with names, never a number; the team only for the company scope", async () => {
    const own = world([
      [
        /from contacts c where c\.removed_at is null order by/,
        () => ({ rows: [row(L), row(M, { owner_member: TL })] }),
      ],
    ]);
    const res = await own.h.list(new Request("http://x/api/v1/contacts"));
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).not.toMatch(TEN_DIGITS);
    const list = JSON.parse(text) as ContactList;
    expect(list.contacts.map((c) => [c.id, c.mine, c.canEdit, c.ownerMember, c.createdBy])).toEqual(
      [
        [L, true, true, "[Tên] P", "[Tên] P"],
        [M, false, false, "[Tên] TL", "[Tên] P"],
      ],
    );
    expect(list.contacts[0]!.contactTypes).toEqual(["Seller"]);
    // One row whole, written before: every field of a list item and nothing else (no number, no phone key).
    expect(list.contacts[0]).toEqual({
      id: L,
      fullName: "[Tên] 44",
      contactTypes: ["Seller"],
      phoneTail: "012",
      phoneCount: 2,
      ownerListings: [],
      createdBy: "[Tên] P",
      createdAt: "2026-12-07T00:00:00.000Z",
      ownerMember: "[Tên] P",
      ownerMemberId: P,
      email: "",
      leadSource: "Referral",
      notes: "",
      mine: true,
      canReveal: true,
      canEdit: true,
      version: 3,
    });
    expect(list.team).toBeUndefined();
    expect(list.may).toEqual({ add: true, edit: "own", remove: "own", merge: false });
    const lead = world(
      [[/order by c\.created_at/, () => ({ rows: [row(M, { owner_member: TL })] })]],
      "company",
    );
    const led = (await (
      await lead.h.list(new Request("http://x/api/v1/contacts"))
    ).json()) as ContactList;
    expect(led.team?.map((m) => m.id)).toEqual([P, TL]);
    expect(led.contacts[0]!.canEdit).toBe(true);
    expect(led.may.merge).toBe(true);
  });

  it("hiện số: the numbers with their mark in the same run; none readable → 403 and no mark", async () => {
    const ok = world([
      [/and c\.id = \$1/, () => ({ rows: [row(L)] })],
      [/app\.contact_phones/, () => ({ rows: [{ phones: ["0900000012", "0900000013"] }] })],
    ]);
    const res = await ok.h.reveal(send("POST"), L);
    expect(await res.json()).toEqual({ phones: ["0900000012", "0900000013"] });
    expect(ok.writes().map((w) => w.text)).toEqual([
      expect.stringMatching(/^insert into contact_phone_reveals/),
    ]);
    expect(ok.writes()[0]!.params.slice(1)).toEqual([A, L, P]);
    const none = world([
      [/and c\.id = \$1/, () => ({ rows: [row(L)] })],
      [/app\.contact_phones/, () => ({ rows: [{ phones: null }] })],
    ]);
    expect((await none.h.reveal(send("POST"), L)).status).toBe(403);
    expect(none.writes()).toEqual([]);
    const gone = world([]);
    expect((await gone.h.reveal(send("POST"), L)).status).toBe(404);
    // The usage lines were written (one per command): the check below reads real lines, not an empty log.
    expect(logs.filter((l) => l.includes("updateContact")).length).toBeGreaterThanOrEqual(3);
    for (const line of logs) expect(line).not.toMatch(/900000012|\[Tên\]/);
  });

  it("hiện số: a mark that cannot be written gives no number", async () => {
    const broken = world([
      [/and c\.id = \$1/, () => ({ rows: [row(L)] })],
      [/app\.contact_phones/, () => ({ rows: [{ phones: ["0900000012"] }] })],
      [
        /^insert into contact_phone_reveals/,
        () => {
          throw Object.assign(new Error("x"), { code: "42501" });
        },
      ],
    ]);
    const res = await broken.h.reveal(send("POST"), L);
    expect(res.status).toBe(403);
    expect(await res.text()).not.toMatch(TEN_DIGITS);
  });

  it("sửa: the version it started from saves one more; a stale one → 409 with the latest and who saved it", async () => {
    const ok = world([[/and c\.id = \$1/, () => ({ rows: [row(L)] })]]);
    const saved = await ok.h.update(
      send("PATCH", { version: 3, fullName: " [Tên] Đổi ", notes: "" }),
      L,
    );
    expect(saved.status).toBe(200);
    const [w] = ok.writes();
    expect(w!.text).toMatch(
      /^update contacts set full_name = \$2, notes = \$3, version = \$4, updated_by = \$5 where id = \$1/,
    );
    expect(w!.params).toEqual([L, "[Tên] Đổi", null, 4, P]);
    const stale = await ok.h.update(send("PATCH", { version: 2, fullName: "[Tên] Cũ" }), L);
    expect(stale.status).toBe(409);
    expect(await stale.json()).toMatchObject({
      error: "conflict",
      by: "[Tên] TL",
      latest: { id: L, version: 3 },
    });
    expect(ok.writes()).toHaveLength(1);
  });

  it("sửa: a number another contact has → 409 naming it; numbers sent are written whole", async () => {
    const taken = world([
      [/and c\.id = \$1/, (p) => ({ rows: [row(p[0] as string)] })],
      [/app\.contact_for_phone/, (p) => ({ rows: [{ id: p[0] === "0900000014" ? M : null }] })],
    ]);
    const res = await taken.h.update(
      send("PATCH", { version: 3, phones: ["0900 000 013", "0900 000 014"] }),
      L,
    );
    expect(res.status).toBe(409);
    expect(await res.json()).toMatchObject({ error: "number-taken", taken: { id: M, index: 1 } });
    expect(taken.writes()).toEqual([]);
    const free = world([[/and c\.id = \$1/, () => ({ rows: [row(L)] })]]);
    expect(
      (await free.h.update(send("PATCH", { version: 3, phones: ["+84 900 000 013"] }), L)).status,
    ).toBe(200);
    expect(free.writes()[0]!.params.slice(1, 3)).toEqual(["0900000013", "0900000013"]);
  });

  it("sửa: someone else's contact, or a new person in charge, needs the company scope", async () => {
    const own = world([[/and c\.id = \$1/, () => ({ rows: [row(M, { owner_member: TL })] })]]);
    expect((await own.h.update(send("PATCH", { version: 3, fullName: "[Tên]" }), M)).status).toBe(
      403,
    );
    expect((await own.h.update(send("PATCH", { version: 3, ownerMember: TL }), L)).status).toBe(
      403,
    );
    expect((await own.h.update(send("PATCH", { version: 3, fullName: "" }), L)).status).toBe(403);
    const lead = world(
      [[/and c\.id = \$1/, () => ({ rows: [row(M, { owner_member: TL })] })]],
      "company",
    );
    expect((await lead.h.update(send("PATCH", { version: 3, ownerMember: P }), M)).status).toBe(
      200,
    );
    expect(lead.writes()[0]!.text).toMatch(/owner_member = \$2/);
    expect((await lead.h.update(send("PATCH", { version: 3, fullName: " " }), M)).status).toBe(400);
    expect(own.writes()).toEqual([]);
  });

  it("đã xoá: a save, a reveal, a removal and a merge on an erased contact → 409 erased, nothing written", async () => {
    const gone = world(
      [
        [/and c\.id = \$1/, () => ({ rows: [] })],
        [/full_name is null/, () => ({ rows: [{ id: L }] })],
      ],
      "company",
    );
    const answers = [
      await gone.h.update(send("PATCH", { version: 3, fullName: "[Tên] Đổi" }), L),
      await gone.h.reveal(send("POST"), L),
      await gone.h.remove(send("DELETE"), L),
      await gone.h.merge(send("POST", { from: L, version: 3 }), M),
    ];
    for (const res of answers) {
      expect(res.status).toBe(409);
      expect(await res.json()).toEqual({ error: "erased" });
    }
    expect(gone.writes()).toEqual([]);
    // Control: a contact that is simply not there is not found.
    const none = world([[/and c\.id = \$1/, () => ({ rows: [] })]], "company");
    expect((await none.h.reveal(send("POST"), L)).status).toBe(404);
  });

  it("xoá: 204 marks the row removed; an owner of listings → 409 with how many; gone → 404", async () => {
    const ok = world([[/and c\.id = \$1/, () => ({ rows: [row(L)] })]]);
    expect((await ok.h.remove(send("DELETE"), L)).status).toBe(204);
    expect(ok.writes()[0]!.text).toMatch(
      /^update contacts set removed_at = now\(\), removed_by = \$2/,
    );
    const owner = world([
      [/and c\.id = \$1/, () => ({ rows: [row(L, { owner_listings: ["x", "y"] })] })],
    ]);
    const held = await owner.h.remove(send("DELETE"), L);
    expect(held.status).toBe(409);
    expect(await held.json()).toEqual({ error: "still-owner", units: 2 });
    const hidden = world([[/and c\.id = \$1/, () => ({ rows: [row(L, { can_reveal: false })] })]]);
    expect(await (await hidden.h.remove(send("DELETE"), L)).json()).toEqual({
      error: "still-owner",
      units: 1,
    });
    expect((await world([]).h.remove(send("DELETE"), L)).status).toBe(404);
    const others = world([[/and c\.id = \$1/, () => ({ rows: [row(M, { owner_member: TL })] })]]);
    expect((await others.h.remove(send("DELETE"), M)).status).toBe(403);
    expect([...owner.writes(), ...hidden.writes(), ...others.writes()]).toEqual([]);
  });

  it("gộp: with itself → 400; a contact not there → 404; a stale version → 409", async () => {
    const w = world([], "company");
    expect((await w.h.merge(send("POST", { from: L, version: 3 }), L)).status).toBe(400);
    expect((await w.h.merge(send("POST", { from: M, version: 3 }), L)).status).toBe(404);
    const stale = world(
      [
        [/for update/, () => ({ rows: [{ id: L }, { id: M }] })],
        [/and c\.id = \$1/, (p) => ({ rows: [row(p[0] as string)] })],
      ],
      "company",
    );
    expect((await stale.h.merge(send("POST", { from: M, version: 2 }), L)).status).toBe(409);
    expect(stale.writes()).toEqual([]);
  });

  it("gộp: B points at A, A takes B's new numbers, types and the listings A does not own yet", async () => {
    const w = world(
      [
        [/for update/, () => ({ rows: [{ id: L }, { id: M }] })],
        [
          /and c\.id = \$1/,
          (p) => ({
            rows: [
              p[0] === L
                ? row(L, { contact_types: ["Seller"], owner_listings: ["y1"], notes: "a" })
                : row(M, { contact_types: ["Buyer"], email: "b@example.com", notes: "b" }),
            ],
          }),
        ],
        [
          /app\.contact_phones/,
          (p) => ({
            rows: [{ phones: p[0] === L ? ["0900000041"] : ["0900000041", "0900000042"] }],
          }),
        ],
        [
          /^select lo\.listing_id, lo\.contact_type from listing_owners lo join listings l/,
          () => ({
            rows: [
              { listing_id: "y1", contact_type: "Seller" },
              { listing_id: "y2", contact_type: "Landlord" },
            ],
          }),
        ],
      ],
      "company",
    );
    const res = await w.h.merge(send("POST", { from: M, version: 3 }), L);
    expect(res.status).toBe(200);
    const [leave, take, close, open, ...rest] = w.writes();
    expect(leave!.text).toMatch(/^update contacts set merged_into = \$2, removed_at = now\(\)/);
    expect(leave!.params).toEqual([M, L, P]);
    expect(take!.params).toEqual([
      L,
      "0900000041, 0900000042",
      "0900000041",
      ["Seller", "Buyer"],
      "b@example.com",
      "Referral",
      "a\nb",
      P,
      4,
    ]);
    expect(close!.text).toMatch(/^update listing_owners set removed_at = now\(\)/);
    // Only the links read through listings close: a removed listing's link stays (row 18b, Hỏi-9).
    expect(close!.params).toEqual([M, P, ["y1", "y2"]]);
    expect(open!.text).toMatch(/^insert into listing_owners/);
    expect(open!.params.slice(1)).toEqual([A, L, "y2", "Landlord", P]);
    expect(rest).toEqual([]);
    const blind = world(
      [
        [/for update/, () => ({ rows: [{ id: L }, { id: M }] })],
        [/and c\.id = \$1/, (p) => ({ rows: [row(p[0] as string)] })],
        [/app\.contact_phones/, () => ({ rows: [{ phones: [] }] })],
      ],
      "company",
    );
    expect((await blind.h.merge(send("POST", { from: M, version: 3 }), L)).status).toBe(403);
    expect(blind.writes()).toEqual([]);
  });

  it("thêm: a valid contact → 201, written with the one who added it in charge; a number taken → 409", async () => {
    const ok = world([
      [/and c\.id = \$1/, () => ({ rows: [row(L)] })],
      [/app\.contact_for_phone/, () => ({ rows: [{ id: null }] })],
    ]);
    const res = await ok.h.create(
      post({
        fullName: " [Tên] Khách 01 ",
        contactTypes: ["Buyer", "Buyer"],
        phones: ["0900 000 031", "+84 900 000 032"],
        email: "khach01@example.com",
        leadSource: "Referral",
        notes: "",
      }),
    );
    expect(res.status).toBe(201);
    expect(ok.writes()[0]!.params.slice(2)).toEqual([
      "[Tên] Khách 01",
      ["Buyer"],
      "0900000031, 0900000032",
      "0900000031",
      P,
      "khach01@example.com",
      "Referral",
      null,
    ]);
    const taken = world([
      [/and c\.id = \$1/, () => ({ rows: [row(M)] })],
      [/app\.contact_for_phone/, () => ({ rows: [{ id: M }] })],
    ]);
    const t = await taken.h.create(
      post({ fullName: "[Tên]", contactTypes: ["Buyer"], phones: ["0900000031"] }),
    );
    expect(t.status).toBe(409);
    expect(await t.json()).toMatchObject({ error: "number-taken", taken: { id: M, index: 0 } });
    expect(taken.writes()).toEqual([]);
  });

  it("a database refusal maps to its answer, never a number in the body", async () => {
    const fail = (code: string, constraint?: string) =>
      world([
        [/and c\.id = \$1/, () => ({ rows: [row(L)] })],
        [
          /^update contacts/,
          () => {
            throw Object.assign(new Error("x"), { code, constraint });
          },
        ],
      ]);
    const status = async (code: string, constraint?: string) =>
      (await fail(code, constraint).h.update(send("PATCH", { version: 3, fullName: "[Tên]" }), L))
        .status;
    expect(await status("23505", "contacts_one_number_one_contact")).toBe(409);
    expect(await status("40001")).toBe(409);
    expect(await status("23514")).toBe(400);
    expect(await status("XX000")).toBe(500);
  });
});

// Row 18e (xoa-du-lieu-khong-sot, E1, E2, E4, E5, E8): the erase marks the removed contacts of the same number in the
// database before it empties the person, inside a savepoint that a refused erase rolls back; the erase answer and
// GET /api/v1/contacts read the same «due rows» (dueOf), for the company erase cell only; the lookup answers every
// removed contact of a number. Against Postgres: tests/db/xoa-du-lieu-khong-sot.db.test.ts.
describe("contacts over HTTP, the due rows of an erase", () => {
  const R1 = "66666666-6666-4666-8666-666666666661";
  const R4 = "66666666-6666-4666-8666-666666666664";
  const due = (id: string, on: string) =>
    row(id, { full_name: `[Tên] Chủ ${id.slice(-2)}`, erase_due_on: on, can_reveal: false });

  /** A team lead's (or `cell`'s) world: due rows `rows`, `count` of them in all, the earliest `since`. */
  function dueWorld(
    cell: string | null,
    rows: Record<string, unknown>[],
    count = rows.length,
    since = "2026-12-10",
    extra: Rule[] = [],
  ) {
    // Who is due, earliest first, as the database orders them; past `rows`, ids alone make up the count.
    const names = [...rows.map((r) => r["id"]), ...Array(Math.max(0, count - rows.length))];
    const everyone = names.map((id, i) => ({
      id: id ?? `77777777-7777-4777-8777-${String(i).padStart(12, "0")}`,
      due: i === 0 ? since : (rows[i]?.["erase_due_on"] ?? since),
    }));
    return world(
      [
        ...extra,
        [/app\.allowed\('eraseContactPersonalData'\)/, () => ({ rows: [{ erase: cell }] })],
        [
          /c\.erase_due_on is not null[^;]*order by min\(up\.due\), c\.removed_at desc, up\.id$/,
          () => ({ rows: everyone }),
        ],
        [/where c\.id = any \(\$1::uuid\[\]\)$/, () => ({ rows })],
      ],
      cell === "company" ? "company" : "own",
    );
  }

  it("dòng đến hạn: a team lead's GET carries due rows, earliest day, 50 then more", async () => {
    const two = dueWorld("company", [due(R4, "2026-12-10"), due(R1, "2026-12-12")]);
    const list = (await (
      await two.h.list(new Request("http://x/api/v1/contacts"))
    ).json()) as ContactList;
    expect(list.due).toEqual({
      rows: [
        expect.objectContaining({ id: R4, eraseDueOn: "2026-12-10", fullName: "[Tên] Chủ 64" }),
        expect.objectContaining({ id: R1, eraseDueOn: "2026-12-12" }),
      ],
      more: false,
      since: "2026-12-10",
    });
    // A row with no mark carries no eraseDueOn field at all.
    expect(list.contacts).toEqual([]);
    const fifty = Array.from({ length: 50 }, (_, i) =>
      due(`66666666-6666-4666-8666-${String(i).padStart(12, "0")}`, "2026-12-11"),
    );
    const many = dueWorld("company", fifty, 51, "2026-12-09");
    const got = (await (
      await many.h.list(new Request("http://x/api/v1/contacts"))
    ).json()) as ContactList;
    expect(got.due?.rows).toHaveLength(50);
    expect(got.due?.more, "51 due rows → more").toBe(true);
    expect(got.due?.since).toBe("2026-12-09");
    const none = dueWorld("company", [], 0);
    expect(
      ((await (await none.h.list(new Request("http://x/api/v1/contacts"))).json()) as ContactList)
        .due,
      "no due row, no due field",
    ).toBeUndefined();
  });

  /** An erase whose transaction ends with `code`, `times` times, and then goes through. */
  async function sentBack(times: number, code: string) {
    let ended = 0;
    const w = world(
      [
        [/app\.allowed\('eraseContactPersonalData'\)/, () => ({ rows: [{ erase: "company" }] })],
        [/app\.mark_same_number_for_erase/, () => ({ rows: [{ id: R4 }] })],
        [/app\.erase_contact/, () => ({ rows: [{ code: "ok", version: 4 }] })],
      ],
      "company",
      () => {
        if (++ended <= times) throw Object.assign(new Error("x"), { code });
      },
    );
    const res = await w.h.erase(eraseReq({ version: 3, requestedOn: "2026-12-13" }), L);
    const asked = (what: RegExp) => w.seen.filter((q) => what.test(q.text)).length;
    return {
      status: res.status,
      body: await res.json(),
      ended,
      turns: asked(/pg_advisory_xact_lock/),
      marks: asked(/app\.mark_same_number_for_erase/),
      erases: asked(/app\.erase_contact/),
    };
  }
  it("row ZL-4: sent back whole when it ends, the erase is tried again from the start, marks and all", async () => {
    for (const times of [1, 2])
      expect(await sentBack(times, "40001"), "one press, one erase").toEqual({
        status: 200,
        body: { version: 4 },
        ...{ ended: times + 1, turns: times + 1, marks: times + 1, erases: times + 1 },
      });
  });
  it("row ZL-4: sent back three times, it says not erased, never that somebody saved the contact", async () => {
    expect(await sentBack(9, "40001")).toMatchObject({
      status: 409,
      body: { error: "not-erased" },
      ended: 3,
    });
  });
  it("row ZL-4: any other end is not tried again", async () => {
    expect(await sentBack(9, "40P01")).toMatchObject({ status: 500, ended: 1 });
    expect(await sentBack(9, "42501")).toMatchObject({ status: 403, ended: 1 });
  });

  it("row ZL-4: a due contact in use says so; a removed one does not; the list itself never carries its day", async () => {
    const w = dueWorld("company", [
      { ...due(R4, "2026-12-10"), in_use: true },
      { ...due(R1, "2026-12-12"), in_use: false },
    ]);
    const list = (await (
      await w.h.list(new Request("http://x/api/v1/contacts"))
    ).json()) as ContactList;
    expect(list.due?.rows.map((r) => [r.id, r.inUse])).toEqual([
      [R4, true],
      [R1, undefined],
    ]);
    expect(list.due?.rows[0]).toMatchObject({ eraseDueOn: "2026-12-10" });
    // In the list itself, which the agent in charge reads too, the contact in use carries no day.
    const agent = world([
      [
        /where c\.removed_at is null order by/,
        () => ({ rows: [row(R4, { erase_due_on: "2026-12-10", in_use: true })] }),
      ],
    ]);
    const own = (await (
      await agent.h.list(new Request("http://x/api/v1/contacts"))
    ).json()) as ContactList;
    expect(own.contacts.map((c) => c.id)).toEqual([R4]);
    expect(own.contacts[0]).not.toHaveProperty("eraseDueOn");
  });

  it("ai thấy dòng đến hạn: without the company erase cell the due query is never asked and no due field", async () => {
    for (const cell of [null, "own"]) {
      const w = dueWorld(cell, [due(R1, "2026-12-12")]);
      const text = await (await w.h.list(new Request("http://x/api/v1/contacts"))).text();
      const list = JSON.parse(text) as ContactList;
      expect(list.due, `ListAgent sees due rows (${String(cell)})`).toBeUndefined();
      expect(text, `ListAgent sees due rows (${String(cell)})`).not.toContain(R1);
      expect(
        w.seen.some((q) => /erase_due_on is not null/.test(q.text)),
        `ListAgent sees due rows: the due query was asked (${String(cell)})`,
      ).toBe(false);
    }
  });

  const eraseReq = (body: unknown) =>
    new Request(`http://x/api/v1/contacts/${L}/erase`, {
      method: "POST",
      body: JSON.stringify(body),
    });
  const answering = (code: string, version: number | null): Rule => [
    /app\.erase_contact/,
    () => ({ rows: [{ code, version }] }),
  ];

  it("trùng ba số cuối: the erase answer has no unchecked field, left is what the due read returned", async () => {
    const w = dueWorld("company", [due(R4, "2026-12-13"), due(R1, "2026-12-13")], 2, "2026-12-13", [
      answering("ok", 4),
    ]);
    const res = await w.h.erase(eraseReq({ version: 3, requestedOn: "2026-12-13" }), L);
    expect(res.status).toBe(200);
    const body = (await res.json()) as Record<string, unknown>;
    expect(body).not.toHaveProperty("unchecked");
    expect(body.version).toBe(4);
    expect(
      (body.left as { id: string; eraseDueOn: string }[]).map((r) => [r.id, r.eraseDueOn]),
    ).toEqual([
      [R4, "2026-12-13"],
      [R1, "2026-12-13"],
    ]);
    expect(body).not.toHaveProperty("more");
    // The server never holds the person's numbers: the database compares them inside the mark.
    expect(w.seen.some((q) => /select app\.contact_phones\(\$1\)/.test(q.text))).toBe(false);
    const all = dueWorld("company", [due(R1, "2026-12-13")], 51, "2026-12-13", [
      answering("ok", 4),
    ]);
    expect(
      await (await all.h.erase(eraseReq({ version: 3, requestedOn: "2026-12-13" }), L)).json(),
    ).toMatchObject({ version: 4, left: [{ id: R1 }], more: true });
  });

  it("row ZL-4: the answer says who waits from another request, and those this erase marked come first", async () => {
    const early = Array.from({ length: 50 }, (_, i) =>
      due(`66666666-6666-4666-8666-${String(i).padStart(12, "0")}`, "2026-12-10"),
    );
    const w = dueWorld("company", [...early, due(R1, "2026-12-13")], 51, "2026-12-10", [
      [/app\.mark_same_number_for_erase/, () => ({ rows: [{ id: R1 }] })],
      answering("ok", 4),
    ]);
    const res = await w.h.erase(eraseReq({ version: 3, requestedOn: "2026-12-13" }), L);
    const body = (await res.json()) as { left: { id: string }[]; others: string[]; more: boolean };
    expect(body.left[0]!.id).toBe(R1);
    expect(body.left).toHaveLength(50);
    expect(body.others).toEqual(early.slice(0, 49).map((r) => r["id"]));
    expect(body.more).toBe(true);
    const all = dueWorld("company", [due(R1, "2026-12-13")], 1, "2026-12-13", [
      [/app\.mark_same_number_for_erase/, () => ({ rows: [{ id: R1 }] })],
      answering("ok", 4),
    ]);
    expect(
      await (await all.h.erase(eraseReq({ version: 3, requestedOn: "2026-12-13" }), L)).json(),
    ).not.toHaveProperty("others");
  });

  it("trùng ba số cuối: mark_same_number_for_erase runs before app.erase_contact, inside savepoint erase_marks", async () => {
    for (const [phone, sent] of [
      [undefined, null],
      ["0900 000 011", "0900000011"],
    ] as const) {
      const w = dueWorld("company", [], 0, "", [answering("ok", 4)]);
      const body = { version: 3, requestedOn: "2026-12-13", ...(phone ? { phone } : {}) };
      expect((await w.h.erase(eraseReq(body), L)).status).toBe(200);
      const at = (re: RegExp) => w.seen.findIndex((q) => re.test(q.text));
      const savepoint = at(/^savepoint erase_marks$/);
      const marked = at(/app\.mark_same_number_for_erase\(\$1, \$2, \$3\)/);
      const erased = at(/app\.erase_contact/);
      expect(savepoint, "savepoint erase_marks").toBeGreaterThan(-1);
      expect(marked, "mark after the savepoint").toBeGreaterThan(savepoint);
      expect(erased, "R3 not marked: the mark runs before app.erase_contact").toBeGreaterThan(
        marked,
      );
      expect(w.seen[marked]!.params).toEqual([L, sent, "2026-12-13"]);
      expect(at(/rollback to savepoint/), "an erase that went through keeps its marks").toBe(-1);
    }
  });

  it("dấu lùi khi xoá bị từ chối: a conflict rolls back to savepoint erase_marks", async () => {
    for (const code of ["conflict", "erased", "not-found", "invalid"]) {
      const w = dueWorld("company", [due(R1, "2026-12-13")], 1, "2026-12-13", [
        answering(code, null),
      ]);
      const res = await w.h.erase(eraseReq({ version: 3, requestedOn: "2026-12-13" }), L);
      expect(res.status, code).toBeGreaterThanOrEqual(400);
      const at = (re: RegExp) => w.seen.findIndex((q) => re.test(q.text));
      expect(
        at(/^rollback to savepoint erase_marks$/),
        `${code}: marks of a refused erase are rolled back`,
      ).toBeGreaterThan(at(/app\.erase_contact/));
      expect(
        w.seen.some((q) => /erase_due_on is not null/.test(q.text)),
        `${code}: a refused erase reads no due rows`,
      ).toBe(false);
      expect(await res.text(), code).not.toContain(R1);
    }
  });

  it("tra số đã gỡ: lookup returns every removed contact of the number", async () => {
    const w = world(
      [
        [/app\.contact_for_phone/, () => ({ rows: [{ id: null }] })],
        [/app\.allowed\('eraseContactPersonalData'\)/, () => ({ rows: [{ erase: "company" }] })],
        [/app\.removed_contacts_for_phone/, () => ({ rows: [{ id: R1 }, { id: R4 }] })],
        [
          /c\.id = any \(\$1::uuid\[\]\) and c\.removed_at is not null/,
          // The database answers in its own order; the lookup keeps the function's (newest removed first).
          () => ({ rows: [due(R4, "2026-12-13"), row(R1, { can_reveal: false })] }),
        ],
      ],
      "company",
    );
    const body = (await (await w.h.lookup(post({ phone: "0900 000 011" }))).json()) as {
      id: string | null;
      removed?: { id: string }[];
      more?: boolean;
    };
    expect(body.id).toBeNull();
    expect(
      body.removed?.map((r) => r.id),
      "lookup returns every removed contact",
    ).toEqual([R1, R4]);
    expect(body).not.toHaveProperty("more");
    const call = w.seen.find((q) => /app\.removed_contacts_for_phone/.test(q.text));
    expect(call?.params).toEqual(["0900000011"]);
  });
});

// Row 18f (dong-hop-xoa-ca-lop, AC-6, E6): GET …/erase asks, read-only, whether a contact was erased. Same door and the
// same company erase cell as the erase itself; the answer is exactly {erased}, never a name, a number or who erased it.
describe("contacts over HTTP, hỏi đã xoá chưa", () => {
  const ask = () => new Request(`http://x/api/v1/contacts/${L}/erase`);
  const checked = (cell: string | null, found: { erased: boolean } | null) =>
    world([
      [/app\.allowed\('eraseContactPersonalData'\)/, () => ({ rows: [{ erase: cell }] })],
      [
        /select \(full_name is null\) as erased from contacts where id = \$1/,
        () => ({ rows: found ? [found] : [] }),
      ],
    ]);

  it("hỏi đã xoá chưa: erased → {erased:true}, kept or removed → {erased:false}, exactly one key", async () => {
    for (const erased of [true, false]) {
      const w = checked("company", { erased });
      const res = await w.h.erased(ask(), L);
      expect(res.status).toBe(200);
      const text = await res.text();
      expect(JSON.parse(text)).toEqual({ erased });
      expect(Object.keys(JSON.parse(text) as object)).toEqual(["erased"]);
      expect(w.writes(), "a check writes nothing").toEqual([]);
      expect(
        w.seen.some((q) => /savepoint|app\.erase_contact|mark_same_number/.test(q.text)),
        "a check never runs an erase step",
      ).toBe(false);
    }
  });

  it("hỏi đã xoá chưa: no such contact here (gone, or another company's) → 404 not-found", async () => {
    const res = await checked("company", null).h.erased(ask(), L);
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "not-found" });
    const bad = await checked("company", { erased: true }).h.erased(ask(), "not-an-id");
    expect(bad.status).toBe(404);
  });

  it("hỏi đã xoá chưa: without the company erase cell → 403, the contact is never read", async () => {
    for (const cell of [null, "own"]) {
      const w = checked(cell, { erased: true });
      const res = await w.h.erased(ask(), L);
      expect(res.status, String(cell)).toBe(403);
      expect(w.seen.some((q) => /full_name is null\) as erased/.test(q.text))).toBe(false);
    }
  });

  it("hỏi đã xoá chưa: the door refuses → its code, no query", async () => {
    const res = await handlers(true).erased(ask(), L);
    expect(res.status).toBe(403);
    expect(queries).toEqual([]);
  });
});
