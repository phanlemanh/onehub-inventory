// Sign-in on this lane's Postgres (row 8, _acceptance/dang-nhap-ma-email/evals.yaml). Every case goes through the real
// route handlers, the real door and the real database functions; only the mail sender is captured in memory.
// Case names are the matrix written before the code: 16 cases on a clean database, 4 break files that must turn
// their case red with a pinned message.
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import {
  CODE_MAX_ATTEMPTS,
  CODE_REQUEST_LIMIT,
  SESSION_COOKIE,
  SESSION_TTL_SEC,
} from "@/modules/identity/constants";
import { createAuthHandlers, type AuthHandlers } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import { readSession, sessionContext } from "@/modules/identity/login";
import { readAuthConfig } from "@/modules/identity/config";
import { captureSender, type SentMail } from "@/modules/identity/sender";
import { createPool, withCompany, type DbPool } from "@/modules/identity/with-company";

import { count, scratchDb, seed, type Fixture, type ScratchDb } from "./helpers";

const BASE = "http://127.0.0.1:3485/api/v1/auth";
const INVALID_BODY = '{"error":"code-invalid"}';

interface World {
  db: ScratchDb;
  pool: DbPool & { end?: () => Promise<void> };
  fx: Fixture;
  mail: SentMail[];
  h: AuthHandlers;
  deps: LoginDeps;
}

async function world(suffix: string, breakFile?: string): Promise<World> {
  const db = await scratchDb(suffix, breakFile);
  const fx = await seed(db.owner);
  const pool = createPool(db.appUrl) as World["pool"];
  const { sender, sent } = captureSender();
  const deps: LoginDeps = { pool, secret: "test-secret-dang-nhap", sender };
  return { db, pool, fx, mail: sent, deps, h: createAuthHandlers(() => deps) };
}

async function close(w: World) {
  await w.pool.end?.();
  await w.db.drop();
}

function post(path: string, body: unknown, cookie?: string, method = "POST"): Request {
  return new Request(`${BASE}${path}`, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  });
}

function get(path: string, cookie?: string, method = "GET"): Request {
  return new Request(`${BASE}${path}`, { method, headers: cookie ? { cookie } : {} });
}

/** The code inside the last mail to `email`, read from the mail's own text — never from a fixture or argument. */
function codeFromMail(w: World, email: string): string {
  const mail = [...w.mail].reverse().find((m) => m.email === email);
  if (!mail) throw new Error(`không có thư nào tới ${email}`);
  const found = mail.text.match(/\b\d{6}\b/g) ?? [];
  if (found.length !== 1 || !mail.subject.includes(found[0]!)) {
    throw new Error(`thư tới ${email} không mang đúng một mã 6 số trong thân và tiêu đề`);
  }
  return found[0]!;
}

function cookieOf(res: Response): string {
  const set = res.headers.get("set-cookie") ?? "";
  const token = set.split(";")[0]!;
  if (!token.startsWith(`${SESSION_COOKIE}=`)) throw new Error("không có cookie phiên");
  return token;
}

async function signIn(
  w: World,
  email: string,
): Promise<{ res: Response; cookie: string; json: unknown }> {
  await w.h.requestCode(post("/code", { email }));
  const res = await w.h.verifyCode(post("/session", { email, code: codeFromMail(w, email) }));
  const json = await res.clone().json();
  return { res, cookie: res.ok ? cookieOf(res) : "", json };
}

const sessions = (w: World) => count(w.db.owner, "select count(*) as n from identity.sessions");

// ——— checks shared by the clean run and the break files (each throws its pinned message) ———

async function checkCompaniesOnlyOwn(w: World): Promise<void> {
  const { cookie } = await signIn(w, w.fx.emails.two);
  const res = await w.h.getSession(get("/session", cookie));
  const json = (await res.json()) as { companies: { id: string }[]; user: { email: string } };
  const ids = json.companies.map((c) => c.id).sort();
  if (JSON.stringify(ids) !== JSON.stringify([w.fx.companies.A, w.fx.companies.B].sort())) {
    throw new Error("ham-hep-khong-lo: lộ sàn không thuộc người");
  }
  if (json.user.email !== w.fx.emails.two)
    throw new Error("ham-hep-khong-lo: trả email của người khác");
}

async function checkThirdWrongKills(w: World): Promise<void> {
  const email = w.fx.emails.one;
  await w.h.requestCode(post("/code", { email }));
  const good = codeFromMail(w, email);
  const wrong = good === "000000" ? "111111" : "000000";
  for (let i = 0; i < CODE_MAX_ATTEMPTS; i++) {
    const res = await w.h.verifyCode(post("/session", { email, code: wrong }));
    if (
      res.status !== 400 ||
      (await res.text()) !== INVALID_BODY ||
      res.headers.get("set-cookie")
    ) {
      throw new Error(`ma-hong-cung-mot-loi: lần sai ${i + 1} không trả code-invalid`);
    }
  }
  const after = await w.h.verifyCode(post("/session", { email, code: good }));
  if (after.ok) throw new Error("ma-hong-cung-mot-loi: sai lần ba vẫn dùng được mã");
  if (
    after.status !== 400 ||
    (await after.text()) !== INVALID_BODY ||
    after.headers.get("set-cookie")
  ) {
    throw new Error("ma-hong-cung-mot-loi: mã đã chết không trả code-invalid");
  }
}

/** Every table of the identity schema × select, insert, update, delete — 16 cells, each must be denied. */
async function checkApiCannotTouchIdentity(w: World): Promise<{ tables: number; cells: number }> {
  const tables = (
    await w.db.owner.query<{ t: string }>(
      "select c.relname as t from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'identity' and c.relkind = 'r' order by 1",
    )
  ).rows.map((r) => r.t);
  const column = (t: string) => (t === "sessions" ? "token_hash" : t === "users" ? "id" : "email");
  let cells = 0;
  for (const t of tables) {
    for (const sql of [
      `select * from identity.${t} limit 1`,
      `insert into identity.${t} default values`,
      `update identity.${t} set ${column(t)} = ${column(t)} where false`,
      `delete from identity.${t} where false`,
    ]) {
      let denied = false;
      try {
        await withCompany(w.pool, { userId: "", companyId: null }, (c) => c.query(sql));
      } catch (err) {
        denied = /permission denied/.test(String((err as Error).message));
      }
      if (!denied)
        throw new Error(`vai-api-khong-cham-danh-tinh: identity.${t} (${sql.split(" ")[0]})`);
      cells += 1;
    }
  }
  return { tables: tables.length, cells };
}

/**
 * The only functions with raised rights that another role than the identity role may own. Row ZL-1 (migration 064, the
 * plan the owner approved at Gate 1.5, _acceptance/noi-zalo-cua-san/decisions.jsonl d-20261222T034708Z-34): the two
 * functions of the Zalo service. What their role reads and changes is held by tests/db/zalo-cua-san.db.test.ts. Row ZL-2
 * (migration 072, the plan the owner approved at Gate 1.5, _acceptance/hop-thu-doc-va-tra-loi/decisions.jsonl
 * d-20261224T044759Z-29): the four functions of the inbox and the trigger that follows a contact, held by
 * tests/db/hop-thu.db.test.ts.
 */
const OWNED_BY_ANOTHER_ROLE: Record<string, string> = {
  messaging_follow_contact: "quy_hang_messaging",
  messaging_link_found: "quy_hang_messaging",
  messaging_place_task: "quy_hang_messaging",
  messaging_read_task: "quy_hang_messaging",
  messaging_service_report: "quy_hang_messaging",
  messaging_service_work: "quy_hang_messaging",
  messaging_state: "quy_hang_messaging",
  // Row ZL-3 (migration 075).
  messaging_assign: "quy_hang_messaging",
  messaging_here: "quy_hang_messaging",
  write_assignment_ended: "quy_hang_messaging",
  // Row ZL-3 (migration 076).
  conversation_lock: "quy_hang_messaging",
  messaging_call_card: "quy_hang_messaging",
  messaging_claim: "quy_hang_messaging",
  messaging_confirm: "quy_hang_messaging",
  // Row ZL-5 (migration 078).
  messaging_may_send: "quy_hang_messaging",
  // Row ZL-8a (migration 083, the owner's word of 25/12: ket-ban-va-nhan-tin-khach d-20261225T135315Z-71).
  messaging_inviters: "quy_hang_messaging",
  // Row ZL-5 (a file 079 of its own): what became of one's own presses.
  messaging_stored: "quy_hang_messaging",
};

async function checkIdentityRoleNarrow(w: World): Promise<number> {
  const role = (
    await w.db.owner.query<{ rolcanlogin: boolean; rolsuper: boolean; api_member: boolean }>(
      "select rolcanlogin, rolsuper, pg_has_role('quy_hang_app', oid, 'MEMBER') as api_member from pg_roles where rolname = 'quy_hang_identity'",
    )
  ).rows[0];
  if (!role || role.rolcanlogin || role.rolsuper || role.api_member) {
    throw new Error(
      "vai-ham-danh-tinh-hep: vai đăng nhập được, là siêu người dùng, hoặc vai API là thành viên",
    );
  }
  const funcs = (
    await w.db.owner.query<{
      name: string;
      owner: string;
      config: string[] | null;
      public_exec: boolean;
    }>(
      `select p.proname as name, pg_get_userbyid(p.proowner) as owner, p.proconfig as config,
              has_function_privilege('public', p.oid, 'EXECUTE') as public_exec
         from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'app' and p.prosecdef order by 1`,
    )
  ).rows;
  for (const f of funcs) {
    if (f.owner !== (OWNED_BY_ANOTHER_ROLE[f.name] ?? "quy_hang_identity"))
      throw new Error(`vai-ham-danh-tinh-hep: hàm ${f.name} thuộc ${f.owner}`);
    if (!(f.config ?? []).some((c) => c.startsWith("search_path=")))
      throw new Error(`vai-ham-danh-tinh-hep: hàm ${f.name} không ghim search_path`);
    if (f.public_exec) throw new Error(`vai-ham-danh-tinh-hep: hàm ${f.name} mở cho public`);
  }
  const grants = (
    await w.db.owner.query<{ t: string; p: string }>(
      `select table_name as t, privilege_type as p from information_schema.role_table_grants
        where grantee = 'quy_hang_identity' and table_schema = 'public' order by 1, 2`,
    )
  ).rows;
  // Row 9 (migration 003, owner's choice at its scope gate, Hỏi-4): the identity role also inserts and updates
  // company_members through the four member functions. Row 19a (migration 032, Hỏi-8; owner's choice again at the
  // scope gate of sua-sau-gop-19a, Hỏi-1): it reads and adds rows to admin_events through the two log functions.
  // Row 18a (migration 038, the plan the owner approved at Gate 1.5, khoa-nguoi-ban-giao d-20261213T220250Z-25): it
  // reads, adds and changes the handover rows, through the handover functions; what it reads and changes of listings
  // and contacts are column grants only (migration 039 took back the whole-table read 038 gave), not listed here.
  // Row ZL-3 (migration 074, the plan the owner approved at Gate 1.5, hop-thu-giao-va-quyen d-20261224T142617Z-108): it writes
  // where each number of a contact comes from, and deletes those rows when a contact is erased.
  // Row ZL-8a (migrations 082 and 083, the owner's word of 25/12: ket-ban-va-nhan-tin-khach d-20261225T084954Z-53): it keeps what each
  // side of a conversation has and deletes a side with no line left; it notes which tasks are about a buyer, and deletes none.
  // Nothing else, and no other DELETE.
  const allowedByTable: Record<string, string[]> = {
    admin_events: ["INSERT", "SELECT"],
    companies: ["SELECT"],
    company_members: ["INSERT", "SELECT", "UPDATE"],
    contact_numbers: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    conversation_sides: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    member_handover_items: ["INSERT", "SELECT", "UPDATE"],
    member_handovers: ["INSERT", "SELECT", "UPDATE"],
    messaging_buyer_tasks: ["INSERT", "SELECT", "UPDATE"],
  };
  for (const g of grants) {
    if (!allowedByTable[g.t]?.includes(g.p)) {
      throw new Error(`vai-ham-danh-tinh-hep: ${g.t}`);
    }
  }
  if (
    JSON.stringify([...new Set(grants.map((g) => g.t))]) !==
    JSON.stringify(Object.keys(allowedByTable))
  ) {
    throw new Error(
      "vai-ham-danh-tinh-hep: thiếu quyền của vai danh tính trên bảng sàn hoặc sổ nhật ký",
    );
  }
  const owned = await count(
    w.db.owner,
    "select count(*) as n from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and pg_get_userbyid(c.relowner) = 'quy_hang_identity'",
  );
  if (owned > 0) throw new Error("vai-ham-danh-tinh-hep: vai sở hữu bảng của public");
  return funcs.filter((f) => f.owner === "quy_hang_identity").length;
}

// ——— clean database ———

describe("dang-nhap (Postgres của dãy)", () => {
  let w: World;
  beforeAll(async () => {
    w = await world("lanh");
  });
  afterAll(async () => {
    if (w) await close(w);
  });
  // Every case starts with a clean request counter, so the rate limit of one case never leaks into the next.
  beforeEach(async () => {
    await w.db.owner.query("delete from identity.code_requests");
  });

  it("xin-ma-ba-email-cung-cau", async () => {
    const answers: { status: number; body: string }[] = [];
    for (const email of [w.fx.emails.one, w.fx.emails.none, w.fx.emails.unknown]) {
      const res = await w.h.requestCode(post("/code", { email }));
      answers.push({ status: res.status, body: await res.text() });
    }
    expect(answers.map((a) => a.status)).toEqual([200, 200, 200]);
    expect(new Set(answers.map((a) => a.body)).size).toBe(1);
    // Positive control: the sender was called, exactly once, for the only email that should get a code.
    expect(w.mail.length, "email lạ nhận thư").toBe(1);
    expect(w.mail[0]!.email).toBe(w.fx.emails.one);
    expect(codeFromMail(w, w.fx.emails.one)).toMatch(/^\d{6}$/);
  });

  it("ban-that-loi-may-chu", async () => {
    const log = vi.spyOn(console, "log");
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const { sender, sent } = captureSender();
    const env = {
      NODE_ENV: "production",
      DATABASE_URL: w.db.appUrl,
      AUTH_SECRET: "x".repeat(40),
      MAIL_FROM: "a@b.test",
      APP_URL: "https://app.example.test",
    };
    const broken = createAuthHandlers(() => {
      const config = readAuthConfig(env);
      return { pool: w.pool, secret: config.secret, sender };
    });
    const res = await broken.requestCode(post("/code", { email: w.fx.emails.one }));
    expect(res.status).toBe(500);
    expect(sent).toHaveLength(0);
    expect([...log.mock.calls, ...err.mock.calls].flat().join(" ")).not.toMatch(/\b\d{6}\b/);
    // Positive control: the same request with full production configuration (fake fetch) succeeds.
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    const ok = createAuthHandlers(() => {
      const config = readAuthConfig(
        { ...env, RESEND_API_KEY: "re_test" },
        fetchMock as unknown as typeof fetch,
      );
      return { pool: w.pool, secret: config.secret, sender: config.sender };
    });
    expect((await ok.requestCode(post("/code", { email: w.fx.emails.other }))).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    log.mockRestore();
    err.mockRestore();
  });

  it("doi-ma-mot-san", async () => {
    const email = w.fx.emails.one;
    await w.h.requestCode(post("/code", { email }));
    const code = codeFromMail(w, email);
    const other = code === "999999" ? "999998" : "999999";
    const wrong = await w.h.verifyCode(post("/session", { email, code: other }));
    expect(wrong.status).toBe(400);
    const res = await w.h.verifyCode(post("/session", { email, code, next: "/inventory" }));
    expect(res.status).toBe(200);
    const body = (await res.json()) as { company: { id: string; name: string }; next: string };
    expect(body.company.id).toBe(w.fx.companies.A);
    expect(body.next).toBe("/inventory");
    const set = res.headers.get("set-cookie") ?? "";
    expect(set, "cookie phiên đọc được từ trình duyệt").toContain("HttpOnly");
    expect(set).toContain("SameSite=Lax");
    expect(set).toContain("Path=/");
    // The cookie outlives the 30-day session, so a sliding session is never cut by the browser.
    expect(Number(/Max-Age=(\d+)/.exec(set)?.[1]), "cookie hết trước phiên trượt").toBeGreaterThan(
      SESSION_TTL_SEC,
    );
    const me = await w.h.getSession(get("/session", cookieOf(res)));
    const meBody = (await me.json()) as { user: { email: string }; company: { name: string } };
    expect(meBody.user.email).toBe(email);
    expect(meBody.company.name).toBe("[Sàn A]");
  });

  it("ma-hong-cung-mot-loi", async () => {
    const email = w.fx.emails.one;
    const before = await sessions(w);
    const bodies: string[] = [];
    const expectInvalid = async (res: Response) => {
      expect(res.status).toBe(400);
      expect(res.headers.get("set-cookie")).toBeNull();
      bodies.push(await res.text());
    };
    // wrong
    await w.h.requestCode(post("/code", { email }));
    let good = codeFromMail(w, email);
    const bad = good === "000000" ? "111111" : "000000";
    await expectInvalid(await w.h.verifyCode(post("/session", { email, code: bad })));
    // third wrong, then right
    await checkThirdWrongKills(w);
    // expired
    await w.h.requestCode(post("/code", { email }));
    good = codeFromMail(w, email);
    await w.db.owner.query(
      "update identity.login_codes set expires_at = now() - interval '1 second' where email = $1",
      [email],
    );
    await expectInvalid(await w.h.verifyCode(post("/session", { email, code: good })));
    // used
    const used = await signIn(w, email);
    expect(used.res.status).toBe(200);
    const usedCode = codeFromMail(w, email);
    const sessionsAfterUse = await sessions(w);
    await expectInvalid(await w.h.verifyCode(post("/session", { email, code: usedCode })));
    // replaced by a newer code
    await w.h.requestCode(post("/code", { email }));
    const old = codeFromMail(w, email);
    await w.h.requestCode(post("/code", { email: w.fx.emails.other })); // a different mailbox in between
    await w.db.owner.query("delete from identity.code_requests");
    await w.h.requestCode(post("/code", { email }));
    const fresh = codeFromMail(w, email);
    if (old !== fresh)
      await expectInvalid(await w.h.verifyCode(post("/session", { email, code: old })));
    // unknown email, malformed code
    await expectInvalid(
      await w.h.verifyCode(post("/session", { email: w.fx.emails.unknown, code: "123456" })),
    );
    await expectInvalid(await w.h.verifyCode(post("/session", { email, code: "12ab" })));
    expect(new Set(bodies)).toEqual(new Set(['{"error":"code-invalid"}']));
    expect(await sessions(w)).toBe(sessionsAfterUse);
    expect(sessionsAfterUse).toBe(before + 1);
    await w.db.owner.query("delete from identity.code_requests");
  });

  it("ma-moi-van-dung", async () => {
    const email = w.fx.emails.one;
    await w.h.requestCode(post("/code", { email }));
    await w.h.requestCode(post("/code", { email }));
    const res = await w.h.verifyCode(post("/session", { email, code: codeFromMail(w, email) }));
    expect(res.status).toBe(200);
    await w.db.owner.query("delete from identity.code_requests");
  });

  it("gioi-han-xin-ma", async () => {
    for (const email of [w.fx.emails.other, w.fx.emails.unknown]) {
      const mailsBefore = w.mail.filter((m) => m.email === email).length;
      const statuses: number[] = [];
      for (let i = 0; i <= CODE_REQUEST_LIMIT; i++)
        statuses.push((await w.h.requestCode(post("/code", { email }))).status);
      expect(statuses, "xin mã lần sáu vẫn được").toEqual([200, 200, 200, 200, 200, 429]);
      const sixth = await w.h.requestCode(post("/code", { email }));
      expect(await sixth.json()).toEqual({ error: "rate-limited" });
      const mails = w.mail.filter((m) => m.email === email).length - mailsBefore;
      expect(mails).toBe(email === w.fx.emails.other ? CODE_REQUEST_LIMIT : 0);
      expect(
        await count(
          w.db.owner,
          "select count(*) as n from identity.code_requests where email = $1",
          [email],
        ),
      ).toBe(CODE_REQUEST_LIMIT);
      await w.db.owner.query(
        "update identity.code_requests set at = at - interval '16 minutes' where email = $1",
        [email],
      );
      expect((await w.h.requestCode(post("/code", { email }))).status).toBe(200);
    }
    await w.db.owner.query("delete from identity.code_requests");
  });

  it("nhieu-san-chon-dung-san", async () => {
    const { res, cookie } = await signIn(w, w.fx.emails.two);
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      company: unknown;
      companies: { id: string; name: string }[];
    };
    expect(body.company).toBeNull();
    expect(body.companies.map((c) => c.id).sort()).toEqual(
      [w.fx.companies.A, w.fx.companies.B].sort(),
    );
    expect(body.companies.map((c) => c.name).sort()).toEqual(["[Sàn A]", "[Sàn B]"]);
    const pick = (id: string) =>
      w.h.chooseCompany(post("/session/company", { companyId: id }, cookie, "PUT"));
    expect((await pick(w.fx.companies.A)).status).toBe(200);
    const notMember = await pick(w.fx.companies.C);
    expect(notMember.status).toBe(403);
    expect(await notMember.json()).toEqual({ error: "not-member" });
    let me = (await (await w.h.getSession(get("/session", cookie))).json()) as {
      company: { id: string };
    };
    expect(me.company.id).toBe(w.fx.companies.A);
    expect((await pick(w.fx.companies.B)).status).toBe(200);
    me = (await (await w.h.getSession(get("/session", cookie))).json()) as {
      company: { id: string };
    };
    expect(me.company.id).toBe(w.fx.companies.B);
    await w.db.owner.query("delete from identity.code_requests");
  });

  it("go-truoc-khi-doi-ma", async () => {
    const email = w.fx.emails.one;
    // Positive control: still a member, a code works.
    expect((await signIn(w, email)).res.status).toBe(200);
    await w.h.requestCode(post("/code", { email }));
    const code = codeFromMail(w, email);
    await w.db.owner.query("delete from company_members where user_id = $1", [w.fx.users.one]);
    const before = await sessions(w);
    const res = await w.h.verifyCode(post("/session", { email, code }));
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "no-company" });
    expect(res.headers.get("set-cookie")).toBeNull();
    expect(await sessions(w)).toBe(before);
    await w.db.owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{CompanyAdmin}')",
      [w.fx.companies.A, w.fx.users.one],
    );
    await w.db.owner.query("delete from identity.code_requests");
  });

  it("phien-dua-sang-qua-cua", async () => {
    const { cookie } = await signIn(w, w.fx.emails.one);
    const session = await readSession(w.deps, cookie.split("=").slice(1).join("="));
    expect(session).not.toBeNull();
    const ctx = sessionContext(session!);
    expect(ctx).toEqual({ userId: w.fx.users.one, companyId: w.fx.companies.A });
    // Each company has an agreement of its own; the session's door must show only A's.
    const agreement = (company: string) =>
      w.db.owner.query<{ id: string }>(
        "insert into agreements (company_id, kind, direction, counterparty, data_classes, valid_from, approved_by) values ($1, 'catalog_source', 'inbound', '[Đối tác]', array['catalog'], now(), '[Tên]') returning id",
        [company],
      );
    const ownAgreement = (await agreement(w.fx.companies.A)).rows[0]!.id;
    await agreement(w.fx.companies.B);
    await agreement(w.fx.companies.C);
    const seen = await withCompany(w.pool, ctx, async (c) => ({
      agreements: (await c.query("select id from agreements")).rows as { id: string }[],
      companies: (await c.query("select id from companies")).rows as { id: string }[],
      members: (await c.query("select company_id from company_members")).rows as {
        company_id: string;
      }[],
    }));
    expect(seen.companies.map((r) => r.id)).toEqual([w.fx.companies.A]);
    expect(seen.agreements.map((r) => r.id)).toEqual([ownAgreement]);
    expect(new Set(seen.members.map((r) => r.company_id))).toEqual(new Set([w.fx.companies.A]));
    // Company A cannot read the members of B or C either.
    expect(seen.members).toHaveLength(2);
    await w.db.owner.query("delete from identity.code_requests");
  });

  it("go-khoi-san-mat-san", async () => {
    const { cookie } = await signIn(w, w.fx.emails.one);
    const token = cookie.split("=").slice(1).join("=");
    expect((await readSession(w.deps, token))!.company?.id).toBe(w.fx.companies.A);
    await w.db.owner.query("delete from company_members where user_id = $1", [w.fx.users.one]);
    const after = await readSession(w.deps, token);
    expect(after?.company ?? null, "phiên giữ sàn đã bị gỡ").toBeNull();
    const me = (await (await w.h.getSession(get("/session", cookie))).json()) as {
      company: unknown;
    };
    expect(me.company).toBeNull();
    await w.db.owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{CompanyAdmin}')",
      [w.fx.companies.A, w.fx.users.one],
    );
    await w.db.owner.query("delete from identity.code_requests");
  });

  it("phien-truot-va-het-han", async () => {
    const { cookie } = await signIn(w, w.fx.emails.one);
    const hash = (
      await w.db.owner.query<{ h: string }>(
        "select token_hash as h from identity.sessions order by created_at desc limit 1",
      )
    ).rows[0]!.h;
    const expiresOf = async () =>
      (
        await w.db.owner.query<{ e: Date }>(
          "select expires_at as e from identity.sessions where token_hash = $1",
          [hash],
        )
      ).rows[0]!.e.getTime();
    // Same day: unchanged.
    const first = await expiresOf();
    await w.h.getSession(get("/session", cookie));
    expect(await expiresOf()).toBe(first);
    // Used again after 25 hours: now + 30 days.
    await w.db.owner.query(
      "update identity.sessions set refreshed_at = now() - interval '25 hours', expires_at = now() + interval '29 days' where token_hash = $1",
      [hash],
    );
    const t0 = Date.now();
    await w.h.getSession(get("/session", cookie));
    const slid = await expiresOf();
    expect(Math.abs(slid - (t0 + 30 * 24 * 3600 * 1000)), "hạn phiên không trượt").toBeLessThan(
      5000,
    );
    // Expired, and a made-up cookie.
    await w.db.owner.query(
      "update identity.sessions set expires_at = now() - interval '1 second' where token_hash = $1",
      [hash],
    );
    const expired = await w.h.getSession(get("/session", cookie));
    expect(expired.status).toBe(401);
    expect(await expired.json()).toEqual({ error: "unauthenticated" });
    const fake = await w.h.getSession(get("/session", `${SESSION_COOKIE}=${"A".repeat(43)}`));
    expect(fake.status).toBe(401);
    await w.db.owner.query("delete from identity.code_requests");
  });

  it("dang-xuat-xoa-phien", async () => {
    const { cookie } = await signIn(w, w.fx.emails.one);
    const before = await sessions(w);
    const res = await w.h.signOut(get("/session", cookie, "DELETE"));
    expect(res.status).toBe(200);
    expect(res.headers.get("set-cookie")).toContain("Max-Age=0");
    expect(await sessions(w), "phiên còn sống sau đăng xuất").toBe(before - 1);
    expect((await w.h.getSession(get("/session", cookie))).status).toBe(401);
    await w.db.owner.query("delete from identity.code_requests");
  });

  it("vai-api-khong-cham-danh-tinh", async () => {
    expect(await checkApiCannotTouchIdentity(w)).toEqual({ tables: 4, cells: 16 });
  });

  it("chi-luu-bam", async () => {
    const email = w.fx.emails.one;
    await w.h.requestCode(post("/code", { email }));
    const code = codeFromMail(w, email);
    const pending = (await w.db.owner.query("select * from identity.login_codes")).rows;
    const res = await w.h.verifyCode(post("/session", { email, code }));
    const token = cookieOf(res).split("=").slice(1).join("=");
    const stored = [...pending, ...(await w.db.owner.query("select * from identity.sessions")).rows]
      .flatMap((row) => Object.values(row as Record<string, unknown>))
      .filter((v): v is string => typeof v === "string");
    expect(stored.length).toBeGreaterThan(0);
    for (const value of stored) {
      expect(value.includes(code), "mã 6 số nằm rõ trong cơ sở dữ liệu").toBe(false);
      expect(value.includes(token), "mã phiên nằm rõ trong cơ sở dữ liệu").toBe(false);
    }
    await w.db.owner.query("delete from identity.code_requests");
  });

  it("ham-hep-khong-lo", async () => {
    await checkCompaniesOnlyOwn(w);
    await w.db.owner.query("delete from identity.code_requests");
  });

  it("vai-ham-danh-tinh-hep", async () => {
    // Six sign-in functions of row 8, four member functions of row 9 (migration 003), and row 11's list agents for a
    // company-wide importer (migration 016; owner's choice, _acceptance/nhap-excel/decisions.jsonl d-20261117T064233Z-63),
    // and row 13's contact of a number (migration 022; owner's choice at Hỏi-3, _acceptance/so-chu-nha/decisions.jsonl d-20261204T233728Z-10),
    // and row 13a's numbers of one contact and members of the company (migration 028: app.contact_phones, in the
    // contract signed at Gate 1; app.contact_members, P-4, _acceptance/lien-he-tren-luoi/decisions.jsonl
    // d-20261207T072248Z-38, signed by the owner at the head of the Gate 2 card), row 14's own reveal marks of today
    // (migration 031: app.my_reveals_today, in the plan the owner approved at Gate 1.5, _acceptance/hom-nay/decisions.jsonl
    // d-20261209T014624Z-45), and row 19a's two log functions (migration 032: app.admin_event_record,
    // app.admin_log_people; Hỏi-8, _acceptance/bang-quyen-va-nhat-ky/decisions.jsonl d-20261209T081725Z-38), and row
    // 18a's company of the session, lock, unlock and four handover functions (migration 038, in the plan the owner
    // approved at Gate 1.5, _acceptance/khoa-nguoi-ban-giao/decisions.jsonl d-20261213T220250Z-25), and row 18b's
    // erasure of a contact and removal of a listing (migration 044: app.erase_contact, app.remove_listing, in the plan
    // the owner approved at Gate 1.5, _acceptance/sua-go-xoa-du-lieu/decisions.jsonl d-20261213T220258Z-42) and its
    // removed contact of a number (migration 045: app.removed_contact_for_phone; owner's choice at Hỏi-12, same
    // ledger d-20261214T012149Z-69), which row 18e's migration 049 replaces with every removed contact of a number and
    // the same-number mark before an erase (app.removed_contacts_for_phone, app.mark_same_number_for_erase; approved
    // by the owner at Gate 1, _acceptance/xoa-du-lieu-khong-sot/decisions.jsonl d-20261217T020756Z-18): 27 − 1 + 2,
    // and row 18c's removal of a member and its write guard (migration 050: app.member_remove, and
    // app.member_not_removed_guard, run by trigger only, execute revoked from public; in the plan the owner approved at
    // Gate 1.5, _acceptance/go-thanh-vien/plan.md): 28 + 2, and row 18d's claim of a unit nobody keeps and change of
    // who keeps a unit (migration 054: app.claim_listing(uuid), app.change_list_agent(uuid, uuid, uuid); in the plan the
    // owner approved at Gate 1.5, _acceptance/nhan-can-va-doi-nguoi-giu/decisions.jsonl d-20261218T133740Z-22): 30 + 2,
    // and row ZL-2's contact of a number, right asked again when a message leaves, and names of the company's admins
    // (migration 072: app.messaging_contact_for_phone, app.messaging_still_allowed, app.company_admin_names; in the plan
    // the owner approved at Gate 1.5, _acceptance/hop-thu-doc-va-tra-loi/decisions.jsonl d-20261224T044759Z-29), and its
    // check of the name a message or a note carries (app.messaging_author_name, run by trigger only, execute revoked from
    // public; same ledger d-20261225T084053Z-72): 32 + 3 + 1;
    // and row ZL-4's names of who looked or invited, and whether a contact was removed from the brokerage (migration 073:
    // app.messaging_member_names, app.messaging_contact_removed; the owner said yes to the second on 25/12, decision 0102): 36 + 2,
    // and its look, at the end of an erasure, at who was tied to a conversation meanwhile (073 again:
    // app.messaging_nobody_left_behind, run by a trigger only, which reads and refuses): 39;
    // and row ZL-3's six (migration 074: who is in charge, the person's own conversations, which have somebody at all, the
    // side of a number, and the triggers that keep where a number and a unit come from; hop-thu-giao-va-quyen
    // d-20261224T142617Z-108): 39 + 6; the five of migration 075 (messaging_people, readable_conversations,
    // conversation_assignees, conversation_people, conversation_units): 45 + 5; and three added to 074 on 2026-12-25, after
    // that approval (messaging_right_holds, messaging_only_buys, messaging_task_still_stands): 50 + 3; and the
    // conversations of removed contacts, which the row rules close to everybody (conversations_of_removed_contacts): 53 + 1; and the
    // trigger of 075 that ends an assignment when a conversation moves (end_assignment_on_move; the one that writes its line
    // is the messaging role's): 54 + 1; and the six of migration 076 (contact_number_ids, messaging_kept, messaging_sides,
    // messaging_numbers, messaging_pointed, messaging_number_withheld): 55 + 6; and who still reads a conversation, for the
    // names of those who have it open (a second file 077, messaging_who_may_read): 61 + 1; and whose a number is
    // that a stranger gave (077 again, messaging_claimed_is): 62 + 1; and row ZL-5's question whether a
    // person still keeps a unit of this owner (migration 078: messaging_ask_refusal; nhan-chu-nha-tu-hom-nay
    // d-20261224T142617Z-49): 62 + 1; and who may write first to an owner who is a friend (migration 079:
    // messaging_may_go_first, granted to the messaging role alone): 63 + 1;
    // and row ZL-7's photos of a source, asked for and erased (migration 080: app.photos_by_source, and
    // app.erase_photos_by_source, which no role may call; the owner's word at Gate 1.5,
    // _acceptance/the-can-va-anh-chu-gui/decisions.jsonl d-20261225T001345Z-54): 64 + 2; and its two of migration 081
    // (contact_photos_erased, by trigger, the same approval; unit_card_refusal_at_grant, d-20261225T140224Z-62): 66 + 2; and what a
    // removed contact sent, asked before their data is erased (081: photo_keys_of_removed_contact, d-20261226T005548Z-77): 68 + 1;
    // and row ZL-8a (ket-ban-va-nhan-tin-khach): the twelve its table of rights names (d-20261225T084954Z-53) and eleven inner ones
    // (one line each, d-20261225T135315Z-60 to -70), while 083 drops two of row ZL-3 that stood in until it came
    // (messaging_only_buys, messaging_number_withheld): 69 + 23 - 2; and row ZL-8's note_moved_units
    // (migration 086, gui-can-qua-zalo-cua-san d-20261225T143204Z-30): 90 + 1.
    // And whose a number is that a stranger gave (077 again, messaging_claimed_is), counted last: + 1.
    // And row ZL-6's «has this owner a unit you do not keep» (085: app.owner_has_unit_elsewhere; the owner's yes at Gate 1.5,
    // _acceptance/tra-loi-thanh-ket-qua-goi/decisions.jsonl d-20261224T230822Z-42) and its names of everybody who ever was of the
    // brokerage, to hide them (app.reply_names_to_hide; the owner's yes on 2026-12-26, d-20261226T041414Z-110): + 2;
    // and whether all that was said is the owner's (086: app.reply_all_owners; waits for the owner's word): + 1;
    // and row ZL-8's note of a moved unit (086: app.note_moved_units; the owner's word of 2026-12-25): + 1;
    // and the days an import keeps its original text (093: app.import_text_expires, _acceptance/nap-tep-xoa-chu-goc): + 1.
    expect(await checkIdentityRoleNarrow(w)).toBe(96);
  });
});

// ——— break files: each must turn its case red with the pinned message ———

describe("dang-nhap — bản phá thử", () => {
  const cases: [string, (w: World) => Promise<unknown>, string][] = [
    ["ds-san-khong-loc", checkCompaniesOnlyOwn, "ham-hep-khong-lo: lộ sàn không thuộc người"],
    ["khong-dem-sai", checkThirdWrongKills, "ma-hong-cung-mot-loi: sai lần ba vẫn dùng được mã"],
    ["cap-quyen-bang", checkApiCannotTouchIdentity, "vai-api-khong-cham-danh-tinh: identity.users"],
    ["vai-ham-doc-them", checkIdentityRoleNarrow, "vai-ham-danh-tinh-hep: agreements"],
    [
      "ham-la-cua-vai-zalo",
      checkIdentityRoleNarrow,
      "vai-ham-danh-tinh-hep: hàm messaging_break thuộc quy_hang_messaging",
    ],
    [
      "ham-zalo-doi-chu",
      checkIdentityRoleNarrow,
      "vai-ham-danh-tinh-hep: hàm messaging_service_work thuộc quy_hang_identity",
    ],
  ];
  for (const [file, check, message] of cases) {
    it(`pha-thu-${file}`, async () => {
      const w = await world(`pha_${file}`, file);
      try {
        await expect(check(w)).rejects.toThrow(message);
      } finally {
        await close(w);
      }
    });
  }
});
