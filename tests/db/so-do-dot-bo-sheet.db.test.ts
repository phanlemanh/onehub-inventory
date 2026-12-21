// Roadmap row 20 (so-do-dot-bo-sheet) on this lane's Postgres: `make so-do` reads the measures of wave 1 per company
// (tools/so-do/so-do.mjs). Company A holds LA, BA, TL, CA and X; B holds X and Y; C has nobody and nothing. Each source
// the command counts has at least one row written by the product's own write path — a confirmation and a call to the
// owner saved through PATCH /api/v1/listings/{id}, signed in — and the rest are written by the owner with chosen
// moments. The answers are written by hand below. One block per eval (_acceptance/so-do-dot-bo-sheet/evals.yaml),
// named as rang/chay.sh calls it; red messages are the ones the evals pin.
import pg from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { sampleCatalog, unitCode } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { createListingsHandlers } from "@/modules/listings/listings-http";

// @ts-expect-error — a plain ESM tool without types, like tools/deploy
import * as soDo from "../../tools/so-do/so-do.mjs";

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { laneVar } from "./helpers";

// The handlers import server doors; outside Next.js their "server-only" guard has nothing to guard.
vi.mock("server-only", () => ({}));

type Sink = { write(s: string): void };
const main = soDo.main as (
  env: Record<string, string>,
  out: Sink,
  err: Sink,
  now?: Date,
) => Promise<number>;
const withReadOnly = soDo.withReadOnly as <T>(
  c: pg.Client,
  fn: (c: pg.Client) => Promise<T>,
) => Promise<T>;
const vnToday = soDo.vnToday as (now?: Date) => string;

const ORIGIN = "http://127.0.0.1:3493";
const DAY = 24 * 3600 * 1000;
const units = sampleCatalog().units;
let nextUnit = 0;

/** Noon in Vietnam, `n` days before today's Vietnam date (05:00 UTC). */
const daysAgo = (n: number, today = vnToday()) =>
  new Date(Date.parse(`${today}T05:00:00Z`) - n * DAY);

/** Runs the command on `db`; its exit code and both streams. */
async function run(db: string, extra: Record<string, string> = {}, now?: Date) {
  let out = "";
  let err = "";
  const code = await main(
    { DB: db, DB_PORT: laneVar("DB_PORT"), ...extra },
    { write: (s) => void (out += s) },
    { write: (s) => void (err += s) },
    now,
  );
  return { code, out, err };
}

/** The text block of one company in an output, from its title line to the next blank line. */
function block(out: string, name: string): string {
  const b = out
    .trimEnd()
    .split("\n\n")
    .find((x) => x.startsWith(`${name} · `));
  if (!b) throw new Error(`không có khối của ${name}`);
  return b;
}

type Answer = { name: string; confirmed: [number, number]; active: [number, number] };
const pct = (n: number, d: number) => (d > 0 ? `${Math.round((n * 100) / d)} %` : "—");

/** The block the answer says the command prints. */
function expectedBlock(a: Answer, tu: string, den: string, note = false): string {
  const pad = (s: string) => s.padEnd(34, " ");
  return [
    `${a.name} · kỳ ${tu} → ${den} (giờ Việt Nam)`,
    `  ${pad("Căn đang bán đã xác nhận 14 ngày")}${a.confirmed[0]} / ${a.confirmed[1]} (${pct(...a.confirmed)})`,
    ...(note ? [`  ${pad("")}(mẫu số là căn đang bán hôm nay)`] : []),
    `  ${pad("Người có việc ≥ 3 ngày ở tuần hai")}${a.active[0]} / ${a.active[1]} (${pct(...a.active)})`,
    `  ${pad("Sheet không sửa")}đo ngoài máy — chủ sàn đếm ngày`,
    `  ${pad("Khách hỏi → gửi")}đo ngoài máy — bấm giờ 10 lần`,
    `  ${pad("Link gửi và đã mở")}chưa ghi trong máy — chờ ZL-8`,
    // Row 20a (cwv-nguoi-dung-that): this world records no speed sample, so each speed line and its three device-width
    // lines (scope gate Hỏi-2) print «— · 0 lần đo».
    ...["LCP", "INP", "CLS"].flatMap((m) => [
      `  ${pad(`${m} p75 (người dùng thật)`)}— · 0 lần đo`,
      ...["điện thoại", "máy tính bảng", "máy tính"].map(
        (f) => `    ${f.padEnd(32, " ")}— · 0 lần đo`,
      ),
    ]),
  ].join("\n");
}

/** Whether an output block equals the answer; the message the eval pins when it does not. */
function sameAsAnswer(got: string, want: string): string | null {
  return got === want ? null : `so-do lech dap an\n--- đáp án\n${want}\n--- lệnh in\n${got}`;
}

// ---- The world: A and B from the permission-table world, C empty, sample catalog loaded.

let w: World;
const code = captureSender();
const cookies = new Map<string, string>();
const send = (url: string, method: string, body: unknown, cookie?: string) =>
  new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  });

/** A signed-in session of `who` in company A, through the real door. */
async function cookie(who: Person): Promise<string> {
  const have = cookies.get(who);
  if (have) return have;
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-so-do", sender: code.sender };
  const auth = createAuthHandlers(() => deps);
  const email = w.email[who];
  await auth.requestCode(send(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
  const otp = [...code.sent]
    .reverse()
    .find((m) => m.email === email)
    ?.text.match(/\b\d{6}\b/)?.[0];
  const res = await auth.verifyCode(
    send(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code: otp }),
  );
  if (!res.ok) throw new Error(`đăng nhập ${who} trả ${res.status}`);
  const c = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
  const json = (await res.json()) as { company: { id: string } | null };
  if (json.company?.id !== w.A) {
    const chosen = await auth.chooseCompany(
      send(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: w.A }, c),
    );
    if (!chosen.ok) throw new Error(`chọn sàn của ${who} trả ${chosen.status}`);
  }
  cookies.set(who, c);
  return c;
}

/** One PATCH through the real handler, at the real clock; its status. */
async function patch(who: Person, id: string, body: unknown): Promise<number> {
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const h = createListingsHandlers({ door, withCompany, now: () => new Date() });
  return (
    await h.change(send(`${ORIGIN}/api/v1/listings/${id}`, "PATCH", body, await cookie(who)), id)
  ).status;
}

/** One listing on a free catalog unit, kept by `keeper`, with the moment its owner last confirmed. */
async function listing(
  company: string,
  opts: { status?: string; confirmedAt?: Date | null; keeper?: Person; removed?: boolean } = {},
): Promise<string> {
  const id = crypto.randomUUID();
  const status = opts.status ?? "Active";
  await w.db.owner.query(
    `insert into listings (id, company_id, standard_status, list_price, fee_inclusion, furnished, occupant_type,
       list_agent_user_id, list_agent_full_name, last_confirmed_at, withdrawn_reason, legal_status)
     values ($1, $2, $3, 3000000000, 'Excluded', 'Furnished', 'Owner', $4, case when $4::uuid is null then null else '[Tên]' end, $5,
       case when $3 = 'Withdrawn' then 'owner_changed_mind' end, 'Sổ hồng [Tên] 0900 000 071')`,
    [id, company, status, opts.keeper ? w.id[opts.keeper] : null, opts.confirmedAt ?? null],
  );
  await w.db.owner.query(
    "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, $4)",
    [id, company, units[nextUnit++]!.upi, status !== "Withdrawn"],
  );
  if (opts.removed) {
    // Only the product's own removal sets the mark: as the keeper, through the door.
    const keeper = opts.keeper ?? "LA";
    const got = await withCompany(w.pool, { userId: w.id[keeper], companyId: company }, (c) =>
      c.query("select code from app.remove_listing($1, 1)", [id]),
    );
    expect((got.rows[0] as { code?: string } | undefined)?.code).toBe("ok");
  }
  return id;
}

/** One event on `listingId` by `who`, at `at`, written by the owner. */
async function event(company: string, listingId: string, who: Person, at: Date) {
  await w.db.owner.query(
    `insert into listing_events (company_id, listing_id, kind, actor_user_id, actor_roles, occurred_at)
     values ($1, $2, 'DetailsChanged', $3, '{ListAgent}', $4)`,
    [company, listingId, w.id[who], at],
  );
}

/** One call to the owner on `listingId` by `who`, at `at`, written by the owner. */
async function call(company: string, listingId: string, who: Person, at: Date) {
  await w.db.owner.query(
    `insert into owner_calls (company_id, listing_id, outcome, note, caller_user_id, caller_roles, called_at)
     values ($1, $2, 'NoAnswer', 'gọi [Tên] 0900 000 072', $3, '{ListAgent}', $4)`,
    [company, listingId, w.id[who], at],
  );
}

let today: string;
let tu: string;
/** The real-path rows of A: the listing LA confirmed and called about. */
let realListing: string;
const PRIVATE: Record<string, string[]> = {};

beforeAll(async () => {
  w = await world(`so_do_${process.pid}`);
  const o = w.db.owner;
  for (const s of catalogLoadStatements(sampleCatalog())) await o.query(s.text, s.values);
  await o.query("insert into companies (name) values ('[Sàn C rỗng]')");
  today = vnToday();
  tu = new Date(Date.parse(`${today}T00:00:00Z`) - 13 * DAY).toISOString().slice(0, 10);

  // A — five Active listings counted (one removed and one withdrawn are not), two confirmed in the last 14 days.
  realListing = await listing(w.A, { keeper: "LA", confirmedAt: daysAgo(30) });
  const a2 = await listing(w.A, { confirmedAt: daysAgo(3) });
  const a3 = await listing(w.A, { confirmedAt: daysAgo(20) });
  const a4 = await listing(w.A);
  await listing(w.A, { status: "Withdrawn", confirmedAt: daysAgo(1) });
  await listing(w.A, { keeper: "LA", confirmedAt: daysAgo(1), removed: true });
  // The product's own write path: LA confirms the owner and records a call, now.
  expect(await patch("LA", realListing, { version: 1, change: { field: "ownerConfirmed" } })).toBe(
    200,
  );
  expect(
    await patch("LA", realListing, { version: 2, change: { field: "call", outcome: "NoAnswer" } }),
  ).toBe(200);
  // Work in week two: LA on 3 days (today through the real path), TL on 3 days (and one before week two),
  // BA on 2 days only, X once in A and on 3 days in B.
  await event(w.A, a2, "LA", daysAgo(1));
  await call(w.A, a3, "LA", daysAgo(2));
  for (const n of [1, 3, 6, 9]) await event(w.A, a4, "TL", daysAgo(n));
  await event(w.A, a2, "BA", daysAgo(2));
  await call(w.A, a2, "BA", daysAgo(2));
  await event(w.A, a3, "BA", daysAgo(4));
  await event(w.A, a4, "X", daysAgo(5));

  // B — two Active listings, one confirmed; X works there on 3 days, Y once.
  const b1 = await listing(w.B, { confirmedAt: daysAgo(1) });
  const b2 = await listing(w.B);
  for (const n of [0, 2, 4]) await event(w.B, n === 2 ? b2 : b1, "X", daysAgo(n));
  await call(w.B, b1, "Y", daysAgo(1));

  // Old link sends from before row 16a, with a recipient name: never counted, never printed.
  for (const [i, company] of [w.A, w.B].entries())
    await o.query(
      `insert into share_link (company_id, sender_id, recipient_name, code, sent_at, open_count, last_opened_at)
       values ($1, $2, $3, $4, $5, 2, $5)`,
      [
        company,
        w.id.LA,
        `[Tên] nhận ${i} 0900 000 07${i + 3}`,
        `soDo${i}`.padEnd(22, "x"),
        daysAgo(2),
      ],
    );

  PRIVATE["tên người"] = (
    await o.query<{ name: string }>("select name from identity.users")
  ).rows.map((r) => r.name);
  PRIVATE["email"] = Object.values(w.email);
  PRIVATE["số điện thoại"] = ["0900 000 071", "0900 000 072", "0900 000 073", "0900 000 074"];
  PRIVATE["mã căn"] = units.slice(0, nextUnit).flatMap((u) => [u.upi, unitCode(u)]);
  PRIVATE["tên người nhận"] = ["[Tên] nhận 0", "[Tên] nhận 1"];
}, 180_000);

afterAll(async () => {
  if (w) await dropWorld(w);
});

const ANSWER: Record<string, Answer> = {
  A: { name: "[Sàn A]", confirmed: [2, 4], active: [2, 5] },
  B: { name: "[Sàn B]", confirmed: [1, 2], active: [1, 2] },
  C: { name: "[Sàn C rỗng]", confirmed: [0, 0], active: [0, 0] },
};

describe("AC-1", () => {
  it("each company has one block, and its numbers and rates equal the answer, as text and as JSON", async () => {
    // Every source has a row written by the product's own write path, and the answer counts it.
    const real = await w.db.owner.query<{ events: number; calls: number; confirmed: boolean }>(
      `select (select count(*)::int from listing_events where listing_id = $1 and kind = 'OwnerConfirmed'
                 and actor_user_id = $2) as events,
              (select count(*)::int from owner_calls where listing_id = $1 and caller_user_id = $2) as calls,
              (select last_confirmed_at > now() - interval '1 hour' from listings where id = $1) as confirmed`,
      [realListing, w.id.LA],
    );
    const r = real.rows[0]!;
    expect(r.confirmed, "thieu dong ghi that: xác nhận căn").toBe(true);
    expect(r.events, "thieu dong ghi that: việc trên căn").toBe(1);
    expect(r.calls, "thieu dong ghi that: cuộc gọi chủ nhà").toBe(1);

    const { code: exit, out, err } = await run(w.db.name);
    expect(err).toBe("");
    expect(exit).toBe(0);
    expect(out.trimEnd().split("\n\n")).toHaveLength(3);
    for (const k of ["A", "B", "C"]) {
      const a = ANSWER[k]!;
      expect(sameAsAnswer(block(out, a.name), expectedBlock(a, tu, today))).toBeNull();
    }
    // Control: an answer one off makes the comparison red.
    const off = { ...ANSWER["A"]!, confirmed: [3, 4] as [number, number] };
    expect(sameAsAnswer(block(out, off.name), expectedBlock(off, tu, today))).toMatch(
      /^so-do lech dap an/,
    );

    const json = JSON.parse((await run(w.db.name, { JSON: "1" })).out) as {
      ky: { tu: string; den: string };
      san: {
        ten: string;
        can: Record<string, number | null>;
        nguoi: Record<string, number | null>;
      }[];
    };
    expect(json.ky).toMatchObject({ tu, den: today });
    expect(
      json.san.map((s) => [
        s.ten,
        s.can["da_xac_nhan"],
        s.can["dang_ban"],
        s.can["ti_le"],
        s.nguoi["co_viec"],
        s.nguoi["thanh_vien"],
        s.nguoi["ti_le"],
      ]),
      "so-do lech dap an",
    ).toEqual([
      ["[Sàn A]", 2, 4, 50, 2, 5, 40],
      ["[Sàn B]", 1, 2, 50, 1, 2, 50],
      ["[Sàn C rỗng]", 0, 0, null, 0, 0, null],
    ]);
  });
});

/** Every private string of the sample data that `out` holds, by kind. */
function leaks(out: string): string[] {
  return Object.entries(PRIVATE).flatMap(([kind, list]) =>
    list.filter((s) => out.includes(s)).map(() => `lo du lieu rieng: ${kind}`),
  );
}

describe("AC-3", () => {
  it("the output, text and JSON, holds no name, e-mail, phone, unit code or recipient name of the sample data", async () => {
    const text = (await run(w.db.name)).out;
    const json = (await run(w.db.name, { JSON: "1" })).out;
    expect(leaks(text + json)).toEqual([]);
    for (const kind of Object.keys(PRIVATE)) expect(PRIVATE[kind]!.length, kind).toBeGreaterThan(0);
    // Red direction: one private string pasted into the output is reported by kind.
    expect(leaks(`${text}\n${PRIVATE["số điện thoại"]![0]}`)).toEqual([
      "lo du lieu rieng: số điện thoại",
    ]);
  });
});

/** Row count and content hash of every table outside the system schemas. */
async function snapshot(c: pg.Client): Promise<Map<string, string>> {
  const tables = (
    await c.query<{ t: string }>(
      `select format('%I.%I', schemaname, tablename) as t from pg_tables
        where schemaname not in ('pg_catalog', 'information_schema') order by 1`,
    )
  ).rows.map((r) => r.t);
  const out = new Map<string, string>();
  for (const t of tables) {
    const r = await c.query<{ n: string; h: string | null }>(
      `select count(*)::text as n, md5(coalesce(string_agg(x::text, '|' order by x::text), '')) as h from ${t} x`,
    );
    out.set(t, `${r.rows[0]!.n}:${r.rows[0]!.h}`);
  }
  return out;
}

function changed(before: Map<string, string>, after: Map<string, string>): string[] {
  return [...after.keys()]
    .filter((t) => before.get(t) !== after.get(t))
    .map((t) => `bang doi sau lenh: ${t}`);
}

describe("AC-4", () => {
  it("every table is the same after the command, and a write inside the command's own transaction is refused", async () => {
    const c = new pg.Client({ connectionString: w.db.url });
    await c.connect();
    try {
      const before = await snapshot(c);
      expect((await run(w.db.name)).code).toBe(0);
      expect((await run(w.db.name, { JSON: "1" })).code).toBe(0);
      expect(changed(before, await snapshot(c))).toEqual([]);

      const refused = await withReadOnly(c, (t) =>
        t.query("insert into companies (name) values ('[Sàn ghi lén]')").then(
          () => "ghi được",
          (e: { code?: string }) => e.code,
        ),
      );
      expect(refused).toBe("25006");
      expect(changed(before, await snapshot(c))).toEqual([]);

      // Red direction: the same insert outside that transaction changes a hash, and the comparison names the table.
      await c.query("begin");
      await c.query("insert into companies (name) values ('[Sàn ghi lén]')");
      expect(changed(before, await snapshot(c))).toEqual(["bang doi sau lenh: public.companies"]);
      await c.query("rollback");
    } finally {
      await c.end();
    }
  });
});

describe("AC-6", () => {
  it("an empty company prints 0 and «—»; the three lines the machine does not read carry no number, old link rows or not", async () => {
    const links = await w.db.owner.query<{ n: number }>(
      "select count(*)::int as n from share_link",
    );
    expect(links.rows[0]!.n).toBeGreaterThan(0);
    const out = (await run(w.db.name)).out;
    const empty = block(out, "[Sàn C rỗng]");
    expect(empty, "mau so 0 in thanh so").not.toMatch(/0 %|NaN/);
    expect(empty).toBe(expectedBlock(ANSWER["C"]!, tu, today));
    for (const k of ["A", "B"])
      expect(block(out, ANSWER[k]!.name)).toMatch(
        /Link gửi và đã mở +chưa ghi trong máy — chờ ZL-8/,
      );
    const json = JSON.parse((await run(w.db.name, { JSON: "1" })).out) as {
      san: Record<string, unknown>[];
    };
    for (const s of json.san)
      for (const k of ["sheet_khong_sua", "khach_hoi_gui", "link_gui_da_mo"])
        expect((s[k] as { gia_tri: unknown }).gia_tri, k).toBeNull();
  });
});

describe("AC-2", () => {
  it("work added to B, some by a person of both A and B, leaves A's block byte for byte and changes B's by what was added", async () => {
    const first = (await run(w.db.name)).out;
    const b = (
      await w.db.owner.query<{ id: string }>(
        "select id from listings where company_id = $1 and last_confirmed_at is null",
        [w.B],
      )
    ).rows[0]!.id;
    await w.db.owner.query("update listings set last_confirmed_at = $2 where id = $1", [
      b,
      daysAgo(0),
    ]);
    for (const n of [1, 3, 5]) await event(w.B, b, "Y", daysAgo(n));
    await call(w.B, b, "X", daysAgo(6));
    const second = (await run(w.db.name)).out;
    expect(block(second, "[Sàn A]")).toBe(block(first, "[Sàn A]"));
    const B2: Answer = { name: "[Sàn B]", confirmed: [2, 2], active: [2, 2] };
    expect(block(second, "[Sàn B]"), "san B khong doi — du lieu them khong toi").not.toBe(
      block(first, "[Sàn B]"),
    );
    expect(sameAsAnswer(block(second, "[Sàn B]"), expectedBlock(B2, tu, today))).toBeNull();
  });
});

describe("AC-5", () => {
  it("a past DEN ends at midnight Vietnam time: 23:30 of DEN counts, 00:30 of the next day does not; the note line shows", async () => {
    const o = w.db.owner;
    const den = new Date(Date.parse(`${today}T00:00:00Z`) - 10 * DAY).toISOString().slice(0, 10);
    const at = (d: string, hhmm: string) => new Date(`${d}T${hhmm}:00+07:00`);
    const before = (n: number) =>
      new Date(Date.parse(`${den}T00:00:00Z`) - n * DAY).toISOString().slice(0, 10);
    const after = new Date(Date.parse(`${den}T00:00:00Z`) + DAY).toISOString().slice(0, 10);
    // D, a company of its own for this case (the history is append-only, so nothing is cleaned up): CA and Y joined
    // before the period. CA works two days before DEN and at 23:30 on DEN — three days; Y two days and 00:30 after.
    const D = (
      await o.query<{ id: string }>(
        "insert into companies (name) values ('[Sàn D biên]') returning id",
      )
    ).rows[0]!.id;
    await o.query(
      `insert into company_members (company_id, user_id, name, roles, created_at)
       values ($1, $2, '[Tên]', '{ListAgent}', $4), ($1, $3, '[Tên]', '{ListAgent}', $4)`,
      [D, w.id.CA, w.id.Y, at(before(20), "09:00")],
    );
    const l = await listing(D);
    for (const d of [before(1), before(2)]) {
      await event(D, l, "CA", at(d, "10:00"));
      await event(D, l, "Y", at(d, "10:00"));
    }
    await event(D, l, "CA", at(den, "23:30"));
    await event(D, l, "Y", at(after, "00:30"));
    const { code: exit, out } = await run(w.db.name, { DEN: den });
    expect(exit).toBe(0);
    const got = block(out, "[Sàn D biên]");
    expect(got, "cat ngay khong theo gio Viet Nam").toMatch(
      /Người có việc ≥ 3 ngày ở tuần hai +1 \/ 2 \(50 %\)/,
    );
    expect(got).toContain("(mẫu số là căn đang bán hôm nay)");
    expect(got.split("\n")[0]).toBe(`[Sàn D biên] · kỳ ${before(13)} → ${den} (giờ Việt Nam)`);
    expect(block((await run(w.db.name)).out, "[Sàn A]")).not.toContain(
      "mẫu số là căn đang bán hôm nay",
    );
    // A wrong period stops before connecting, even with a database that exists.
    const bad = await run(w.db.name, { TU: today, DEN: den });
    expect([bad.code, bad.out]).toEqual([2, ""]);
    expect(bad.err).toMatch(/^so-do: ky do sai/);
  });
});
