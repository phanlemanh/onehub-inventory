// Handovers over HTTP against a fake pool (row 18a): the handler, the door and the module run for real; the database is
// a script that answers each statement by its text. The real database functions are tested on Postgres in
// tests/db/khoa-ban-giao.db.test.ts.
import { describe, expect, it } from "vitest";

import type { HandoverDeps } from "./handover";
import { createHandoverHandlers } from "./handover-http";
import { CHECK_LOGIN_ROLE_SQL, type DbClient, type DbPool } from "./with-company";

const A = "00000000-0000-4000-8000-00000000000a";
const P = "00000000-0000-4000-8000-0000000000a1";
const LEFT = "00000000-0000-4000-8000-0000000000a2";
const TO = "00000000-0000-4000-8000-0000000000a3";
const H = "00000000-0000-4000-8000-0000000018a1";
const URL = "http://127.0.0.1:3485/api/v1/handovers";

type Answer = (params: unknown[] | undefined) => unknown[];

function fakePool(script: Record<string, Answer>): DbPool & { seen: string[] } {
  const seen: string[] = [];
  const client: DbClient = {
    async query(text, params) {
      if (text === CHECK_LOGIN_ROLE_SQL)
        return { rows: [{ vai: "quy_hang_login", loi: null }], rowCount: 1 };
      seen.push(text);
      const key = Object.keys(script).find((k) => text.startsWith(k));
      const rows = key ? script[key]!(params) : [];
      return { rows, rowCount: rows.length };
    },
    release() {},
  };
  return { seen, connect: async () => client };
}

/** The session's person is a team lead of A unless a test scripts other roles. */
function world(script: Record<string, Answer>, roles: string[] = ["TeamLead"]) {
  const pool = fakePool({
    "select * from app.session_read": () => [
      {
        user_id: P,
        email: "p@example.test",
        name: "[Tên] P",
        company_id: A,
        company_name: "[Công ty A]",
        company_count: 1,
        expires_at: new Date(Date.now() + 60_000),
      },
    ],
    "select app.member_roles": () => [{ roles }],
    ...script,
  });
  const deps: HandoverDeps = { pool };
  return { pool, h: createHandoverHandlers(() => deps) };
}

const req = (method: string, body?: unknown, path = "") =>
  new Request(`${URL}${path}`, {
    method,
    headers: { "content-type": "application/json", cookie: "ohi_session=t" },
    ...(body === undefined ? {} : { body: typeof body === "string" ? body : JSON.stringify(body) }),
  });

const handOver = (status: string) => () => [
  { status, handover_id: status === "ok" ? H : null, listings: 3, contacts: 4 },
];

describe("handovers over HTTP", () => {
  it("lists the locked members with their last handover, and the members who can receive", async () => {
    const { h } = world({
      "select user_id, name, listings": () => [
        {
          user_id: LEFT,
          name: "[Tên] A",
          listings: 3,
          contacts: 4,
          handover_id: H,
          handed_over_at: "2026-12-13T09:00:00Z",
          listings_to_name: "[Tên] B",
          contacts_to_name: null,
          undone_at: null,
        },
      ],
      "select user_id, name, is_list_agent": () => [
        { user_id: TO, name: "[Tên] B", is_list_agent: true },
      ],
    });
    const res = await h.list(req("GET"));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      rows: [
        {
          userId: LEFT,
          name: "[Tên] A",
          listings: 3,
          contacts: 4,
          last: {
            id: H,
            at: "2026-12-13T09:00:00.000Z",
            listingsTo: "[Tên] B",
            contactsTo: null,
            undone: false,
          },
        },
      ],
      recipients: [{ userId: TO, name: "[Tên] B", listAgent: true }],
    });
  });

  it("hands over and maps each refusal of the database to one code", async () => {
    const cases: [string, number, unknown][] = [
      ["ok", 200, { handover: { id: H, listings: 3, contacts: 4 } }],
      ["not-locked", 409, { error: "not-locked" }],
      ["recipient-locked", 409, { error: "recipient-locked" }],
      ["recipient-not-list-agent", 409, { error: "recipient-not-list-agent" }],
      ["nothing-to-hand-over", 409, { error: "nothing-to-hand-over" }],
      ["not-member", 404, { error: "not-member" }],
      ["forbidden", 403, { error: "forbidden" }],
    ];
    for (const [status, http, json] of cases) {
      const { h } = world({ "select status, handover_id": handOver(status) });
      const res = await h.create(req("POST", { from: LEFT, listingsTo: TO, contactsTo: TO }));
      expect(res.status, status).toBe(http);
      expect(await res.json()).toEqual(json);
    }
  });

  it("refuses a body without a locked member or without any receiver, before the database", async () => {
    for (const bad of [
      { from: "x", listingsTo: TO, contactsTo: TO },
      { from: LEFT, listingsTo: null, contactsTo: null },
      { from: LEFT },
      "không phải json",
    ]) {
      const { h, pool } = world({ "select status, handover_id": handOver("ok") });
      const res = await h.create(req("POST", bad));
      expect(res.status, JSON.stringify(bad)).toBe(400);
      expect(await res.json()).toEqual({ error: "bad-request" });
      expect(pool.seen.filter((t) => /member_hand_over/.test(t))).toEqual([]);
    }
  });

  it("undoes, says what came back and what stayed, and maps its refusals", async () => {
    const ok = world({
      "select status, restored_listings": () => [
        { status: "ok", restored_listings: 2, restored_contacts: 4, kept: 1 },
      ],
    });
    const res = await ok.h.undo(req("POST", undefined, `/${H}/undo`), H);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ restored: { listings: 2, contacts: 4 }, kept: 1 });
    for (const [status, http] of [
      ["not-handed-over", 404],
      ["forbidden", 403],
    ] as const) {
      const { h } = world({
        "select status, restored_listings": () => [
          { status, restored_listings: 0, restored_contacts: 0, kept: 0 },
        ],
      });
      const r = await h.undo(req("POST", undefined, `/${H}/undo`), H);
      expect(r.status, status).toBe(http);
      expect(await r.json()).toEqual({ error: status });
    }
    // Row 18c: a giver removed from the company since answers 'removed' in the database: a named 404, never a 200.
    const gone = world({
      "select status, restored_listings": () => [
        { status: "removed", restored_listings: 0, restored_contacts: 0, kept: 0 },
      ],
    });
    const left = await gone.h.undo(req("POST", undefined, `/${H}/undo`), H);
    expect(left.status).toBe(404);
    expect(await left.json()).toEqual({ error: "not-member" });
    const bad = world({});
    const r = await bad.h.undo(req("POST", undefined, "/x/undo"), "x");
    expect(r.status).toBe(404);
    expect(bad.pool.seen.filter((t) => /hand_over_undo/.test(t))).toEqual([]);
  });

  it("refuses a role without a cell before touching any data, with the same body for every action", async () => {
    for (const roles of [["ListAgent"], ["BuyerAgent"], ["CompanyAdmin"], []]) {
      const { h, pool } = world({}, roles);
      for (const res of [
        await h.list(req("GET")),
        await h.create(req("POST", { from: LEFT, listingsTo: TO, contactsTo: TO })),
        await h.undo(req("POST", undefined, `/${H}/undo`), H),
      ]) {
        expect(res.status, roles.join("+") || "không vai").toBe(403);
        expect(await res.text()).toBe('{"error":"forbidden"}');
      }
      expect(pool.seen.filter((t) => /handover|hand_over/.test(t))).toEqual([]);
    }
  });

  it("is unauthenticated without a session, and a server error when not configured", async () => {
    const none = world({ "select * from app.session_read": () => [] });
    expect((await none.h.list(req("GET"))).status).toBe(401);
    const off = createHandoverHandlers(() => null);
    expect((await off.list(req("GET"))).status).toBe(500);
  });
});
