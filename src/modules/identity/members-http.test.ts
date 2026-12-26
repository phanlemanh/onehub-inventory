// Members over HTTP against a fake pool (row 9): the handler, the door and the module run for real; the database is a
// script that answers each statement by its text. The real database functions are tested on Postgres in
// tests/db/moi-nguoi.db.test.ts.
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { captureInviteSender, devInviteSender } from "./invite-mail";
import { memberRoles, type MembersDeps } from "./members";
import { createMembersHandlers } from "./members-http";
import { canonicalRoles, isRole } from "./roles";
import { CHECK_LOGIN_ROLE_SQL, type DbClient, type DbPool } from "./with-company";

const A = "00000000-0000-4000-8000-00000000000a";
const P = "00000000-0000-4000-8000-0000000000a1";
const R = "00000000-0000-4000-8000-0000000000a2";
const URL = "http://127.0.0.1:3485/api/v1/members";

type Answer = (params: unknown[] | undefined) => unknown[] | Promise<unknown[]>;

/** A pool whose client answers by the first statement text that starts with a scripted prefix. */
function fakePool(script: Record<string, Answer>): DbPool & { seen: string[] } {
  const seen: string[] = [];
  const client: DbClient = {
    async query(text, params) {
      // The door's login-role check (row 7c): this fake connects as the login role.
      if (text === CHECK_LOGIN_ROLE_SQL)
        return { rows: [{ vai: "quy_hang_login", loi: null }], rowCount: 1 };
      seen.push(text);
      const key = Object.keys(script).find((k) => text.startsWith(k));
      const rows = key ? await script[key]!(params) : [];
      return { rows, rowCount: rows.length };
    },
    release() {},
  };
  return { seen, connect: async () => client };
}

const session = (company: string | null) => () => [
  {
    user_id: P,
    email: "p@example.test",
    name: "[Tên] P",
    company_id: company,
    company_name: company ? "[Công ty A]" : null,
    company_count: 1,
    expires_at: new Date(Date.now() + 60_000),
  },
];

function world(script: Record<string, Answer>, company: string | null = A) {
  // The session's person is a company admin unless a test scripts other roles (row 9a: the handlers ask the
  // permission table first; the database refusal below stays the second lock).
  const pool = fakePool({
    "select * from app.session_read": session(company),
    "select app.member_roles": () => [{ roles: ["CompanyAdmin"] }],
    ...script,
  });
  const invite = captureInviteSender();
  const deps: MembersDeps = { pool, invite: invite.sender };
  return { pool, invite, h: createMembersHandlers(() => deps) };
}

/** The two reads a change of roles makes under the lock: the caller's right, then the roles held now. */
const HELD = (roles: string[]): Record<string, Answer> => ({
  "select app.allowed('changeMemberRoles')": () => [{ scope: "company" }],
  "select roles from app.member_list()": () => [{ roles }],
});

/** Every order of a set. */
function orders(set: string[]): string[][] {
  return set.length < 2
    ? [set]
    : set.flatMap((x) => orders(set.filter((y) => y !== x)).map((rest) => [x, ...rest]));
}

const req = (method: string, body?: unknown, path = "") =>
  new Request(`${URL}${path}`, {
    method,
    headers: { "content-type": "application/json", cookie: "ohi_session=t" },
    ...(body === undefined ? {} : { body: typeof body === "string" ? body : JSON.stringify(body) }),
  });

afterEach(() => vi.restoreAllMocks());

describe("members over HTTP", () => {
  it("lists members for an admin and maps the rows", async () => {
    const { h } = world({
      "select user_id, name, email": () => [
        {
          user_id: R,
          name: "[Tên] R",
          email: "r@example.test",
          roles: ["TeamLead", "ListAgent", "Owner"],
          invited_by_name: "[Tên] P",
          invited_at: "2026-11-11T09:00:00Z",
          locked_at: "2026-12-13T09:00:00Z",
        },
        {
          user_id: P,
          name: "[Tên] P",
          email: "p@example.test",
          roles: null,
          invited_by_name: null,
          invited_at: null,
          locked_at: null,
        },
      ],
    });
    const res = await h.list(req("GET"));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      members: [
        {
          userId: R,
          name: "[Tên] R",
          email: "r@example.test",
          roles: ["ListAgent", "TeamLead"],
          invitedByName: "[Tên] P",
          invitedAt: "2026-11-11T09:00:00.000Z",
          locked: true,
        },
        {
          userId: P,
          name: "[Tên] P",
          email: "p@example.test",
          roles: [],
          invitedByName: null,
          invitedAt: null,
          locked: false,
        },
      ],
    });
  });

  it("answers forbidden when the database refuses a non-admin, and names nobody", async () => {
    const { h } = world({
      "select user_id, name, email": () => {
        throw Object.assign(new Error("forbidden"), { code: "42501" });
      },
    });
    const res = await h.list(req("GET"));
    expect(res.status).toBe(403);
    expect(await res.text()).toBe('{"error":"forbidden"}');
  });

  it("refuses a role without a cell before touching any data, with the same body for every action", async () => {
    for (const roles of [["ListAgent"], ["BuyerAgent"], ["TeamLead"], []]) {
      const { h, pool } = world({ "select app.member_roles": () => [{ roles }] });
      const answers = [
        await h.list(req("GET")),
        await h.invite(req("POST", { email: "x@example.test", name: "x", roles: ["ListAgent"] })),
        await h.setRoles(
          req("PUT", { seen: ["TeamLead"], roles: ["ListAgent"] }, `/${R}/roles`),
          R,
        ),
        await h.lock(req("POST", undefined, `/${R}/lock`), R),
        await h.unlock(req("POST", undefined, `/${R}/unlock`), R),
        await h.remove(req("POST", undefined, `/${R}/remove`), R),
      ];
      for (const res of answers) {
        expect(res.status, `${roles.join("+") || "không vai"}`).toBe(403);
        expect(await res.text()).toBe('{"error":"forbidden"}');
      }
      expect(
        pool.seen.filter((t) => /member_(list|invite|set_roles|lock|unlock|remove)/.test(t)),
      ).toEqual([]);
    }
  });

  it("is unauthenticated without a session, or before a company is chosen", async () => {
    const none = world({ "select * from app.session_read": () => [] });
    expect((await none.h.list(req("GET"))).status).toBe(401);
    const noCompany = world({}, null);
    expect(
      (
        await noCompany.h.invite(
          req("POST", { email: "x@example.test", name: "x", roles: ["ListAgent"] }),
        )
      ).status,
    ).toBe(401);
  });

  it("invites, sends one mail with the company and inviter, and returns the id", async () => {
    const { h, invite, pool } = world({
      "select status, user_id from app.member_invite": () => [{ status: "ok", user_id: R }],
      "select c.name as company": () => [{ company: "[Công ty A]", inviter: "[Tên] P" }],
    });
    const res = await h.invite(
      req("POST", {
        email: " R@Example.test ",
        name: " [Tên] R ",
        roles: ["TeamLead", "ListAgent"],
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ member: { id: R } });
    expect(invite.sent).toHaveLength(1);
    expect(invite.sent[0]!.email).toBe("r@example.test");
    expect(invite.sent[0]!.text).toContain("[Công ty A]");
    expect(invite.sent[0]!.text).toContain("http://127.0.0.1:3485/login");
    expect(pool.seen).toContain("commit");
  });

  it("rolls back and answers server-error when the mail fails", async () => {
    const { h, invite, pool } = world({
      "select status, user_id from app.member_invite": () => [{ status: "ok", user_id: R }],
      "select c.name as company": () => [{ company: "[Công ty A]", inviter: "[Tên] P" }],
    });
    invite.fail.on = true;
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await h.invite(
      req("POST", { email: "r@example.test", name: "[Tên] R", roles: ["ListAgent"] }),
    );
    expect(res.status).toBe(500);
    // The invite transaction ends in a rollback (the session read before it committed on its own).
    expect(pool.seen.at(-1)).toBe("rollback");
  });

  it("maps refused invitations and bad bodies", async () => {
    for (const [status, code] of [
      ["already-member", 409],
      ["forbidden", 403],
    ] as const) {
      const { h, invite } = world({
        "select status, user_id from app.member_invite": () => [{ status, user_id: null }],
      });
      const res = await h.invite(
        req("POST", { email: "r@example.test", name: "[Tên] R", roles: ["ListAgent"] }),
      );
      expect(res.status, status).toBe(code);
      expect(invite.sent).toHaveLength(0);
    }
    const { h } = world({});
    for (const body of [
      { email: "x", name: "a", roles: ["ListAgent"] },
      { email: "a@b.vn", name: "  ", roles: ["ListAgent"] },
      { email: "a@b.vn", name: "a", roles: [] },
      { email: "a@b.vn", name: "a", roles: ["Owner"] },
      { email: "a@b.vn", name: "a", roles: ["ListAgent", "ListAgent"] },
      "{không phải json",
    ])
      expect((await h.invite(req("POST", body))).status).toBe(400);
  });

  it("changes roles and maps each refusal", async () => {
    for (const [status, code] of [
      ["ok", 200],
      ["not-member", 404],
      ["last-admin", 409],
      ["forbidden", 403],
    ] as const) {
      const { h } = world({
        ...HELD(["ListAgent"]),
        "select app.member_set_roles": () => [{ status }],
      });
      const res = await h.setRoles(
        req("PUT", { seen: ["ListAgent"], roles: ["BuyerAgent"] }, `/${R}/roles`),
        R,
      );
      expect(res.status, status).toBe(code);
    }
    const { h } = world({});
    expect(
      (
        await h.setRoles(
          req("PUT", { seen: ["ListAgent"], roles: ["BuyerAgent"] }),
          "khong-phai-uuid",
        )
      ).status,
    ).toBe(404);
    expect((await h.setRoles(req("PUT", { seen: ["ListAgent"], roles: [] }), R)).status).toBe(400);
  });

  it("takes the roles seen and held in any order, and sends the new set as before", async () => {
    for (const set of [
      ["ListAgent", "CompanyAdmin"],
      ["ListAgent", "BuyerAgent", "TeamLead"],
    ])
      for (const [seen, held] of orders(set).flatMap((a) =>
        orders(set).map((b) => [a, b] as const),
      ))
        for (const wanted of orders(set.slice(1))) {
          const sent: unknown[] = [];
          const { h } = world({
            ...HELD(held),
            "select app.member_set_roles": (params) => {
              sent.push(params);
              return [{ status: "ok" }];
            },
          });
          const res = await h.setRoles(req("PUT", { seen, roles: wanted }, `/${R}/roles`), R);
          expect(
            res.status,
            `cùng bộ vai khác thứ tự bị từ chối: ${seen.join()} · ${held.join()}`,
          ).toBe(200);
          expect(sent).toEqual([[R, set.slice(1)]]);
        }
  });

  it("answers a change made from old roles with the roles held now, and calls no write", async () => {
    const { h, pool } = world(HELD(["TeamLead", "ListAgent"]));
    const res = await h.setRoles(
      req("PUT", { seen: ["ListAgent"], roles: ["BuyerAgent"] }, `/${R}/roles`),
      R,
    );
    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: "conflict", roles: ["ListAgent", "TeamLead"] });
    expect(pool.seen.filter((t) => /member_set_roles/.test(t))).toEqual([]);
  });

  it("refuses a body without the roles seen, or with a wrong set, before the company's lock", async () => {
    for (const seen of [undefined, [], ["Owner"], ["ListAgent", "ListAgent"], "ListAgent"]) {
      const { h, pool } = world(HELD(["ListAgent"]));
      const res = await h.setRoles(req("PUT", { seen, roles: ["BuyerAgent"] }, `/${R}/roles`), R);
      expect(res.status, JSON.stringify(seen)).toBe(400);
      expect(pool.seen.filter((t) => /advisory|member_set_roles/.test(t))).toEqual([]);
    }
  });

  it("locks and unlocks, and maps each answer of the database to one code (row 18a)", async () => {
    const lockCodes: [string, number, string | null][] = [
      ["ok", 200, null],
      ["self", 409, "self"],
      ["last-admin", 409, "last-admin"],
      ["already-locked", 409, "already-locked"],
      ["not-member", 404, "not-member"],
      ["forbidden", 403, "forbidden"],
    ];
    for (const [status, http, code] of lockCodes) {
      const { h, pool } = world({ "select app.member_lock": () => [{ status }] });
      const res = await h.lock(req("POST", undefined, `/${R}/lock`), R);
      expect(res.status, status).toBe(http);
      expect(await res.json()).toEqual(code ? { error: code } : { ok: true });
      expect(pool.seen.find((t) => t.startsWith("select app.member_lock"))).toBeDefined();
    }
    const unlockCodes: [string, number, string | null][] = [
      ["ok", 200, null],
      ["not-locked", 409, "not-locked"],
      ["not-member", 404, "not-member"],
      ["forbidden", 403, "forbidden"],
    ];
    for (const [status, http, code] of unlockCodes) {
      const { h } = world({ "select app.member_unlock": () => [{ status }] });
      const res = await h.unlock(req("POST", undefined, `/${R}/unlock`), R);
      expect(res.status, status).toBe(http);
      expect(await res.json()).toEqual(code ? { error: code } : { ok: true });
    }
  });

  it("removes a locked member who holds nothing, through app.member_remove (row 18c)", async () => {
    const { h, pool } = world({ "select app.member_remove": () => [{ status: "ok" }] });
    const res = await h.remove(req("POST", undefined, `/${R}/remove`), R);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(pool.seen.filter((t) => t.startsWith("select app.member_remove"))).toHaveLength(1);
  });

  it("remove refused: maps each refusal of the database to one named code, never the raw answer (row 18c)", async () => {
    const codes: [string, number][] = [
      ["self", 409],
      ["not-locked", 409],
      ["still-holds", 409],
      ["not-member", 404],
      ["forbidden", 403],
    ];
    for (const [status, http] of codes) {
      const { h } = world({ "select app.member_remove": () => [{ status }] });
      const res = await h.remove(req("POST", undefined, `/${R}/remove`), R);
      expect(res.status, status).toBe(http);
      expect(await res.json()).toEqual({ error: status });
    }
    const { h, pool } = world({});
    const res = await h.remove(req("POST", undefined, "/x/remove"), "x");
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "not-member" });
    expect(pool.seen.filter((t) => /member_remove/.test(t))).toEqual([]);
  });

  it("answers not-member for an id that is not a uuid, without asking the database", async () => {
    const { h, pool } = world({});
    for (const res of [
      await h.lock(req("POST", undefined, "/x/lock"), "x"),
      await h.unlock(req("POST", undefined, "/x/unlock"), "x"),
    ]) {
      expect(res.status).toBe(404);
      expect(await res.json()).toEqual({ error: "not-member" });
    }
    expect(pool.seen.filter((t) => /member_(lock|unlock)/.test(t))).toEqual([]);
  });

  it("is a server error when members are not configured", async () => {
    const h = createMembersHandlers(() => null);
    expect((await h.list(req("GET"))).status).toBe(500);
  });

  it("reads the roles of the session's company only", async () => {
    const pool = fakePool({ "select app.member_roles": () => [{ roles: ["CompanyAdmin", "x"] }] });
    expect(await memberRoles({ pool }, { userId: P, companyId: A })).toEqual(["CompanyAdmin"]);
    expect(await memberRoles({ pool }, { userId: P, companyId: null })).toEqual([]);
  });
});

describe("roles and the development invite sender", () => {
  it("keeps register order and knows the four roles", () => {
    expect(canonicalRoles(["CompanyAdmin", "ListAgent", "ListAgent"])).toEqual([
      "ListAgent",
      "CompanyAdmin",
    ]);
    expect(isRole("TeamLead")).toBe(true);
    expect(isRole("Owner")).toBe(false);
    expect(isRole(3)).toBe(false);
  });

  it("prints the invitation and appends it to the outbox", async () => {
    const dir = mkdtempSync(join(tmpdir(), "thu-moi-"));
    const outbox = join(dir, "outbox.jsonl");
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    await devInviteSender(outbox)({
      email: "r@example.test",
      companyName: "[Công ty A]",
      inviterName: "[Tên] P",
      roles: ["ListAgent"],
      origin: "http://127.0.0.1:3485",
    });
    await devInviteSender()({
      email: "q@example.test",
      companyName: "x",
      inviterName: "y",
      roles: [],
      origin: "z",
    });
    expect(log).toHaveBeenCalledTimes(2);
    const line = JSON.parse(readFileSync(outbox, "utf8").trim()) as { kind: string; email: string };
    expect(line).toMatchObject({ kind: "invite", email: "r@example.test" });
    rmSync(dir, { recursive: true, force: true });
  });
});
