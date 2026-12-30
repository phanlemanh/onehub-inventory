// Two company admins change the roles of one person (_acceptance/doi-vai-khong-de-len-nhau): the later save, made from
// roles that are no longer the person's, is refused and nothing is written. Every case goes through the real sign-in and
// members handlers, the real door and the real database functions on this lane's Postgres.
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import type { Role } from "@/generated/ontology";
import { createAuthHandlers } from "@/modules/identity/http";
import { captureInviteSender } from "@/modules/identity/invite-mail";
import type { LoginDeps } from "@/modules/identity/login";
import type { MembersDeps } from "@/modules/identity/members";
import { createMembersHandlers, type MembersHandlers } from "@/modules/identity/members-http";
import { captureSender } from "@/modules/identity/sender";
import { createPool, type DbPool } from "@/modules/identity/with-company";

import { scratchDb, type ScratchDb } from "./helpers";

const ORIGIN = "http://127.0.0.1:3485";
const AUTH = `${ORIGIN}/api/v1/auth`;
const MEMBERS = `${ORIGIN}/api/v1/members`;

/** P, Q: company admins of A · R, LA, BA, TL: members of A · GONE: removed from A · X: a member of B only. */
const PEOPLE = {
  P: ["A", ["CompanyAdmin"]],
  Q: ["A", ["CompanyAdmin"]],
  R: ["A", ["ListAgent", "TeamLead"]],
  LA: ["A", ["ListAgent"]],
  BA: ["A", ["BuyerAgent"]],
  TL: ["A", ["TeamLead"]],
  GONE: ["A", ["ListAgent"]],
  X: ["B", ["ListAgent"]],
} as const satisfies Record<string, readonly ["A" | "B", readonly Role[]]>;
type Who = keyof typeof PEOPLE;

interface World {
  company: string;
  id: Record<Who, string>;
  cookie: Record<"P" | "Q" | "LA" | "BA" | "TL", string>;
  members: MembersHandlers;
  /** The same product on a pool whose transaction of the next change of roles stops just before it commits. */
  held: { members: MembersHandlers; reached: Promise<void>; release: () => void };
}

// One scratch database for the file; every case makes its own two companies and people in it.
let db: ScratchDb;
let pool: DbPool & { end?: () => Promise<void> };
beforeAll(async () => {
  db = await scratchDb("mot", undefined, { prefix: "doi_vai" });
  pool = createPool(db.appUrl);
});
afterAll(async () => {
  await pool?.end?.();
  await db?.drop();
});

function req(url: string, method: string, body?: unknown, cookie?: string): Request {
  return new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

/** Stops the first transaction that calls app.member_set_roles before its commit, while it still holds the lock. */
function holdBeforeCommit(pool: DbPool) {
  let reach = () => {};
  let release = () => {};
  const reached = new Promise<void>((r) => (reach = r));
  const gate = new Promise<void>((r) => (release = r));
  const held: DbPool = {
    async connect() {
      const client = await pool.connect();
      let saving = false;
      return {
        async query(text, params) {
          if (text.includes("app.member_set_roles")) saving = true;
          if (saving && text === "commit") {
            reach();
            await gate;
          }
          return client.query(text, params);
        },
        release: () => client.release(),
      };
    },
  };
  return { pool: held, reached, release: () => release() };
}

async function world(name: string): Promise<World> {
  const company = {} as Record<"A" | "B", string>;
  for (const c of ["A", "B"] as const)
    company[c] = (
      await db.owner.query<{ id: string }>(
        "insert into companies (name) values ($1) returning id",
        [`[Sàn ${c}] ${name}`],
      )
    ).rows[0]!.id;
  const id = {} as World["id"];
  const email = (who: Who) => `${who.toLowerCase()}.${name}@example.test`;
  for (const who of Object.keys(PEOPLE) as Who[]) {
    const [at, roles] = PEOPLE[who];
    id[who] = (
      await db.owner.query<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [email(who), `[Tên] ${who}`],
      )
    ).rows[0]!.id;
    await db.owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [company[at], id[who], `[Tên] ${who}`, roles],
    );
  }
  await db.owner.query(
    "update company_members set locked_at = now(), locked_by = $2, removed_at = now(), removed_by = $2 where user_id = $1",
    [id.GONE, id.P],
  );

  const code = captureSender();
  const deps: LoginDeps & MembersDeps = {
    pool,
    secret: "test-secret-doi-vai",
    sender: code.sender,
    invite: captureInviteSender().sender,
  };
  const auth = createAuthHandlers(() => deps);
  const cookie = {} as World["cookie"];
  for (const who of ["P", "Q", "LA", "BA", "TL"] as const) {
    await auth.requestCode(req(`${AUTH}/code`, "POST", { email: email(who) }));
    const mail = [...code.sent].reverse().find((m) => m.email === email(who))!;
    const res = await auth.verifyCode(
      req(`${AUTH}/session`, "POST", {
        email: email(who),
        code: mail.text.match(/\b\d{6}\b/)![0],
      }),
    );
    expect(res.status, `đăng nhập ${who}`).toBe(200);
    cookie[who] = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
  }
  const hold = holdBeforeCommit(pool);
  return {
    company: company.A,
    id,
    cookie,
    members: createMembersHandlers(() => deps),
    held: {
      members: createMembersHandlers(() => ({ ...deps, pool: hold.pool })),
      reached: hold.reached,
      release: hold.release,
    },
  };
}

interface Answer {
  status: number;
  body: { ok?: boolean; error?: string; roles?: Role[] };
}
async function send(
  w: World,
  by: keyof World["cookie"],
  who: Who,
  body: unknown,
  members: MembersHandlers = w.members,
): Promise<Answer> {
  const res = await members.setRoles(
    req(`${MEMBERS}/${w.id[who]}/roles`, "PUT", body, w.cookie[by]),
    w.id[who],
  );
  return { status: res.status, body: (await res.json()) as Answer["body"] };
}

/** What the database holds: every member's roles, and how many lines the admin log has. */
async function stored(w: World): Promise<{ roles: Record<string, Role[]>; log: number }> {
  const { rows } = await db.owner.query<{ user_id: string; roles: Role[] }>(
    "select user_id, roles from company_members where user_id = any ($1)",
    [Object.values(w.id)],
  );
  const log = await db.owner.query("select 1 from admin_events where company_id = $1", [w.company]);
  const name = (u: string) => (Object.keys(w.id) as Who[]).find((k) => w.id[k] === u)!;
  return {
    roles: Object.fromEntries(rows.map((r) => [name(r.user_id), r.roles])),
    log: log.rowCount!,
  };
}

/** Waits until a second connection is seen waiting for an advisory lock; the case is worth nothing without it. */
async function someoneWaits(): Promise<void> {
  for (let i = 0; i < 200; i++) {
    const { rowCount } = await db.owner.query(
      "select 1 from pg_locks l join pg_database d on d.oid = l.database where d.datname = $1 and l.locktype = 'advisory' and not l.granted",
      [db.name],
    );
    if (rowCount) return;
    await new Promise((r) => setTimeout(r, 25));
  }
  throw new Error("KHÔNG ĐO ĐƯỢC: không thấy kết nối thứ hai chờ khoá");
}

const OLD: Role[] = ["ListAgent", "TeamLead"];

describe("doi-vai-khong-de-len-nhau trên Postgres", () => {
  it("doi-vai-cu: a save made from old roles is refused, with the roles held now, and writes nothing", async () => {
    const w = await world("cu");
    expect((await send(w, "P", "R", { seen: OLD, roles: ["ListAgent"] })).status).toBe(200);
    const before = await stored(w);
    expect(before.roles["R"]).toEqual(["ListAgent"]);

    const late = await send(w, "Q", "R", {
      seen: OLD,
      roles: ["ListAgent", "BuyerAgent", "TeamLead"],
    });
    const after = await stored(w);
    expect(after.roles["R"], "doi-vai-cu: vai vừa bỏ đã quay lại").toEqual(["ListAgent"]);
    expect(late).toEqual({ status: 409, body: { error: "conflict", roles: ["ListAgent"] } });
    expect(after).toEqual(before);

    const again = await send(w, "Q", "R", {
      seen: late.body.roles,
      roles: ["ListAgent", "BuyerAgent"],
    });
    expect(again).toEqual({ status: 200, body: { ok: true } });
    expect((await stored(w)).roles["R"]).toEqual(["ListAgent", "BuyerAgent"]);
  });

  it("doi-vai-cung-luc: of two saves at the same moment, one is taken and the other is refused", async () => {
    const w = await world("cung_luc");
    const first = send(w, "P", "R", { seen: OLD, roles: ["ListAgent"] }, w.held.members);
    await w.held.reached;
    const second = send(w, "Q", "R", { seen: OLD, roles: ["BuyerAgent", "TeamLead"] });
    try {
      await someoneWaits();
    } finally {
      w.held.release();
    }
    const [a, b] = await Promise.all([first, second]);
    expect([a.status, b.status], "doi-vai-cung-luc: hai lần đều được nhận").toEqual([200, 409]);
    expect(b.body).toEqual({ error: "conflict", roles: ["ListAgent"] });
    expect((await stored(w)).roles["R"]).toEqual(["ListAgent"]);
  });

  it("doi-vai-thieu-bo-cu: without the roles the person saw, or with a wrong set, nothing is written", async () => {
    const w = await world("thieu");
    const before = await stored(w);
    const wrong: [string, unknown][] = [
      ["thiếu trường", { roles: ["ListAgent"] }],
      ["mảng rỗng", { seen: [], roles: ["ListAgent"] }],
      ["vai lạ", { seen: ["ListAgent", "Owner"], roles: ["ListAgent"] }],
      ["vai lặp", { seen: ["ListAgent", "ListAgent"], roles: ["ListAgent"] }],
      ["chữ thay mảng", { seen: "ListAgent", roles: ["ListAgent"] }],
    ];
    for (const [name, body] of wrong) {
      const answer = await send(w, "P", "R", body);
      expect(await stored(w), `doi-vai-thieu-bo-cu: thiếu bộ vai cũ mà vẫn ghi (${name})`).toEqual(
        before,
      );
      expect(answer, name).toEqual({ status: 400, body: { error: "bad-request" } });
    }
  });

  it("bam-lai: the same request sent twice, when the first answer was lost, is not blamed on another person", async () => {
    const w = await world("bam_lai");
    const body = { seen: ["TeamLead", "ListAgent"], roles: ["BuyerAgent", "ListAgent"] };
    expect(await send(w, "P", "R", body)).toEqual({ status: 200, body: { ok: true } });
    const once = await stored(w);
    expect(await send(w, "P", "R", body), "bam-lai: bị báo về chính mình").toEqual({
      status: 200,
      body: { ok: true },
    });
    expect(await stored(w)).toEqual(once);
  });

  it("quan-tri-cuoi: the last company admin keeps the role; from old roles the answer is that they changed", async () => {
    const w = await world("quan_tri");
    expect((await send(w, "P", "Q", { seen: ["CompanyAdmin"], roles: ["TeamLead"] })).status).toBe(
      200,
    );
    const before = await stored(w);
    expect(await send(w, "P", "P", { seen: ["CompanyAdmin"], roles: ["TeamLead"] })).toEqual({
      status: 409,
      body: { error: "last-admin" },
    });
    expect(await send(w, "P", "P", { seen: ["ListAgent"], roles: ["TeamLead"] })).toEqual({
      status: 409,
      body: { error: "conflict", roles: ["CompanyAdmin"] },
    });
    expect(await stored(w)).toEqual(before);
  });

  it("san-khac-va-da-go: a person of another company, a removed one and the other three roles are refused as before", async () => {
    const w = await world("san_khac");
    const before = await stored(w);
    for (const who of ["X", "GONE"] as const)
      for (const seen of [["ListAgent"], ["BuyerAgent"]])
        expect(
          await send(w, "P", who, { seen, roles: ["TeamLead"] }),
          `người ngoài sàn bị lộ là đã đổi vai (${who})`,
        ).toEqual({ status: 404, body: { error: "not-member" } });
    for (const by of ["LA", "BA", "TL"] as const)
      expect(await send(w, by, "R", { seen: OLD, roles: ["ListAgent"] }), by).toEqual({
        status: 403,
        body: { error: "forbidden" },
      });
    expect(await stored(w)).toEqual(before);
  });

  it("mat-quyen-truoc-khoa: an admin who loses the right while waiting is told so and sees nobody's roles", async () => {
    const w = await world("mat_quyen");
    const first = send(
      w,
      "P",
      "Q",
      { seen: ["CompanyAdmin"], roles: ["BuyerAgent"] },
      w.held.members,
    );
    await w.held.reached;
    const second = send(w, "Q", "R", { seen: ["ListAgent"], roles: ["BuyerAgent"] });
    try {
      await someoneWaits();
    } finally {
      w.held.release();
    }
    expect((await first).status).toBe(200);
    expect(await second).toEqual({ status: 403, body: { error: "forbidden" } });
    expect((await stored(w)).roles["R"]).toEqual(OLD);
  });
});
