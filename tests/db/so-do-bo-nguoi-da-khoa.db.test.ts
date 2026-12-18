// Roadmap row 20b (so-do-bo-nguoi-da-khoa) on this lane's Postgres: `make so-do` (tools/so-do/so-do.mjs) counts a
// member of a company only while they are not locked at the end of the period, for the denominator and the numerator of
// «Người có việc ≥ 3 ngày ở tuần hai» alike — the definition the rest of the repository uses (migration 038). Every
// lock and unlock here goes through the product's own functions (app.member_lock, app.member_unlock) as the company
// admin, through withCompany. One block per eval (_acceptance/so-do-bo-nguoi-da-khoa/evals.yaml), named as
// rang/chay.sh calls it; red messages are the ones the evals pin.
import pg from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { withCompany } from "@/modules/identity/with-company";

// @ts-expect-error — a plain ESM tool without types, like tools/deploy
import * as soDo from "../../tools/so-do/so-do.mjs";

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { laneVar } from "./helpers";

vi.mock("server-only", () => ({}));

type Sink = { write(s: string): void };
const main = soDo.main as (
  env: Record<string, string>,
  out: Sink,
  err: Sink,
  now?: Date,
) => Promise<number>;
const vnToday = soDo.vnToday as (now?: Date) => string;

const DAY = 24 * 3600 * 1000;
const units = sampleCatalog().units;
let nextUnit = 0;

/** Noon in Vietnam, `n` days before `from` (a Vietnam date). */
const daysBefore = (from: string, n: number) => new Date(Date.parse(`${from}T05:00:00Z`) - n * DAY);
const dateBefore = (from: string, n: number) =>
  new Date(Date.parse(`${from}T00:00:00Z`) - n * DAY).toISOString().slice(0, 10);

async function run(db: string, extra: Record<string, string> = {}) {
  let out = "";
  let err = "";
  const code = await main(
    { DB: db, DB_PORT: laneVar("DB_PORT"), ...extra },
    { write: (s) => void (out += s) },
    { write: (s) => void (err += s) },
  );
  return { code, out, err };
}

function block(out: string, name: string): string {
  const b = out
    .trimEnd()
    .split("\n\n")
    .find((x) => x.startsWith(`${name} · `));
  if (!b) throw new Error(`không có khối của ${name}`);
  return b;
}

const ACTIVE = "Người có việc ≥ 3 ngày ở tuần hai";
const pct = (n: number, d: number) => (d > 0 ? `${Math.round((n * 100) / d)} %` : "—");
/** The «người có việc» line the answer says the command prints. */
const activeLine = (n: number, d: number) =>
  `  ${ACTIVE.padEnd(34, " ")}${n} / ${d} (${pct(n, d)})`;

/** The «người có việc» line of `name` in `out` equals the answer; the pinned message when it does not. */
function activeIs(out: string, name: string, n: number, d: number): string | null {
  const got = block(out, name)
    .split("\n")
    .find((l) => l.startsWith(`  ${ACTIVE}`));
  const want = activeLine(n, d);
  return got === want ? null : `so-do lech dap an\n--- đáp án\n${want}\n--- lệnh in\n${got}`;
}

let w: World;
let D: string;
let E: string;
let F: string;
let den: string;
const PRIVATE: Record<string, string[]> = {};

/**
 * The line without the lock filter, counted straight from the sample data (members who joined before the period ended,
 * locked or not; those of them with work on ≥ 3 Vietnam days of week two). Not written by hand.
 */
async function unfiltered(company: string, denDate: string): Promise<[number, number]> {
  const end = new Date(Date.parse(`${denDate}T00:00:00+07:00`) + DAY);
  const from = new Date(end.getTime() - 7 * DAY);
  const r = await w.db.owner.query<{ n: number; d: number }>(
    `with m as (select user_id from company_members where company_id = $1 and created_at < $2),
          v as (select actor_user_id as u, occurred_at as t from listing_events
                 where company_id = $1 and occurred_at >= $3 and occurred_at < $2
                union all
                select caller_user_id, called_at from owner_calls
                 where company_id = $1 and called_at >= $3 and called_at < $2)
     select (select count(*)::int from m) as d,
            (select count(*)::int from (select v.u from v join m on m.user_id = v.u group by v.u
               having count(distinct (v.t at time zone 'Asia/Ho_Chi_Minh')::date) >= 3) x) as n`,
    [company, end, from],
  );
  return [r.rows[0]!.n, r.rows[0]!.d];
}

/** Locks or unlocks `who` in `company` as `admin`, through the product's own function; its status. */
async function setLock(
  admin: Person,
  company: string,
  who: Person,
  lock: boolean,
): Promise<string> {
  const fn = lock ? "app.member_lock" : "app.member_unlock";
  return withCompany(w.pool, { userId: w.id[admin], companyId: company }, async (c) => {
    const { rows } = await c.query(`select ${fn}($1) as status`, [w.id[who]]);
    return String((rows[0] as { status: string }).status);
  });
}

async function lockedAt(company: string, who: Person): Promise<Date | null> {
  const r = await w.db.owner.query<{ t: Date | null }>(
    "select locked_at as t from company_members where company_id = $1 and user_id = $2",
    [company, w.id[who]],
  );
  return r.rows[0]?.t ?? null;
}

async function listing(company: string): Promise<string> {
  const id = crypto.randomUUID();
  await w.db.owner.query(
    `insert into listings (id, company_id, standard_status, list_price, fee_inclusion, furnished, occupant_type,
       legal_status) values ($1, $2, 'Active', 3000000000, 'Excluded', 'Furnished', 'Owner', 'Sổ hồng')`,
    [id, company],
  );
  await w.db.owner.query(
    "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
    [id, company, units[nextUnit++]!.upi],
  );
  return id;
}

async function event(company: string, listingId: string, who: Person, at: Date) {
  await w.db.owner.query(
    `insert into listing_events (company_id, listing_id, kind, actor_user_id, actor_roles, occurred_at)
     values ($1, $2, 'DetailsChanged', $3, '{ListAgent}', $4)`,
    [company, listingId, w.id[who], at],
  );
}

beforeAll(async () => {
  w = await world(`so_do_khoa_${process.pid}`);
  const o = w.db.owner;
  for (const s of catalogLoadStatements(sampleCatalog())) await o.query(s.text, s.values);
  const today = vnToday();

  // A — LA, BA, TL, CA (company admin) and X. LA and BA work on 3 days of week two; then CA locks BA.
  const a = await listing(w.A);
  for (const n of [1, 2, 3]) {
    await event(w.A, a, "LA", daysBefore(today, n));
    await event(w.A, a, "BA", daysBefore(today, n));
  }
  expect(await setLock("CA", w.A, "BA", true)).toBe("ok");
  expect(await lockedAt(w.A, "BA"), "thieu dong ghi that: khoá").not.toBeNull();
  // B — BA is also a member of B, not locked there, and works on 3 days of week two in B.
  await o.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{ListAgent}')",
    [w.B, w.id.BA],
  );
  const b = await listing(w.B);
  for (const n of [1, 2, 4]) await event(w.B, b, "BA", daysBefore(today, n));

  // D — a past period ending 10 days ago. CA (admin) and Y joined 20 days before it; Y works on 3 days of its week two
  // and CA locks Y today, after the period ended.
  den = dateBefore(today, 10);
  D = (
    await o.query<{ id: string }>(
      "insert into companies (name) values ('[Sàn D khoá sau kỳ]') returning id",
    )
  ).rows[0]!.id;
  await o.query(
    `insert into company_members (company_id, user_id, name, roles, created_at)
     values ($1, $2, '[Tên]', '{CompanyAdmin}', $4), ($1, $3, '[Tên]', '{ListAgent}', $4)`,
    [D, w.id.CA, w.id.Y, daysBefore(den, 33)],
  );
  const d = await listing(D);
  for (const n of [1, 2, 3]) await event(D, d, "Y", daysBefore(den, n));
  expect(await setLock("CA", D, "Y", true)).toBe("ok");
  expect(await lockedAt(D, "Y"), "thieu dong ghi that: khoá").not.toBeNull();

  // E — the same past period. CA (admin) and X joined before it; X works on 3 days of its week two and is locked by CA;
  // then the lock mark the product wrote moves back to the day before DEN, so X was locked before the period ended.
  E = (
    await o.query<{ id: string }>(
      "insert into companies (name) values ('[Sàn E khoá trong kỳ]') returning id",
    )
  ).rows[0]!.id;
  await o.query(
    `insert into company_members (company_id, user_id, name, roles, created_at)
     values ($1, $2, '[Tên]', '{CompanyAdmin}', $4), ($1, $3, '[Tên]', '{ListAgent}', $4)`,
    [E, w.id.CA, w.id.X, daysBefore(den, 33)],
  );
  const e = await listing(E);
  for (const n of [2, 3, 4]) await event(E, e, "X", daysBefore(den, n));
  expect(await setLock("CA", E, "X", true)).toBe("ok");
  expect(await lockedAt(E, "X"), "thieu dong ghi that: khoá").not.toBeNull();
  await o.query(
    "update company_members set locked_at = $3 where company_id = $1 and user_id = $2",
    [E, w.id.X, daysBefore(den, 1)],
  );

  // F — the edge of the same past period: LA locked at the very instant it ends still counts (a member at its end),
  // TL locked one millisecond before does not. CA is the admin.
  F = (
    await o.query<{ id: string }>(
      "insert into companies (name) values ('[Sàn F khoá đúng lúc hết kỳ]') returning id",
    )
  ).rows[0]!.id;
  await o.query(
    `insert into company_members (company_id, user_id, name, roles, created_at)
     values ($1, $2, '[Tên]', '{CompanyAdmin}', $5), ($1, $3, '[Tên]', '{ListAgent}', $5),
            ($1, $4, '[Tên]', '{ListAgent}', $5)`,
    [F, w.id.CA, w.id.LA, w.id.TL, daysBefore(den, 33)],
  );
  const f = await listing(F);
  for (const n of [1, 2, 3]) {
    await event(F, f, "LA", daysBefore(den, n));
    await event(F, f, "TL", daysBefore(den, n));
  }
  const periodEnd = Date.parse(`${den}T00:00:00+07:00`) + DAY;
  for (const [who, at] of [
    ["LA", periodEnd],
    ["TL", periodEnd - 1],
  ] as const) {
    expect(await setLock("CA", F, who, true)).toBe("ok");
    await o.query(
      "update company_members set locked_at = $3 where company_id = $1 and user_id = $2",
      [F, w.id[who], new Date(at)],
    );
  }

  // Every member row gets a name of its own, so the leak scan can tell one company's member name from another's.
  await o.query(
    `update company_members set name = '[Tên thành viên ' || left(md5(company_id::text || user_id::text), 8) || ']'`,
  );
  PRIVATE["tên người"] = (
    await o.query<{ name: string }>(
      "select name from identity.users union select name from company_members",
    )
  ).rows.map((r) => r.name);
  PRIVATE["email"] = Object.values(w.email);
}, 180_000);

afterAll(async () => {
  if (w) await dropWorld(w);
});

describe("AC-1", () => {
  it("a locked member is in neither the denominator nor the numerator, only in the company that locked them; unlocking and locking again moves the line", async () => {
    const first = await run(w.db.name);
    expect(first.err).toBe("");
    expect(first.code).toBe(0);
    expect(activeIs(first.out, "[Sàn A]", 1, 4)).toBeNull();
    // The answer depends on the filter: the same data counted without it gives another line.
    const raw = await unfiltered(w.A, vnToday());
    expect(raw).toEqual([2, 5]);
    expect(activeLine(1, 4), "dap an khong phu thuoc loc").not.toBe(activeLine(...raw));
    expect(activeIs(first.out, "[Sàn A]", ...raw)).toMatch(/^so-do lech dap an/);
    // BA is locked in A only: B still counts BA on both sides.
    expect(activeIs(first.out, "[Sàn B]", 1, 3)).toBeNull();

    const json = JSON.parse((await run(w.db.name, { JSON: "1" })).out) as {
      san: { ten: string; nguoi: Record<string, number | null> }[];
    };
    const a = json.san.find((s) => s.ten === "[Sàn A]")!;
    expect(
      [a.nguoi["co_viec"], a.nguoi["thanh_vien"], a.nguoi["ti_le"]],
      "so-do lech dap an",
    ).toEqual([1, 4, 25]);
    // The denominator of the period ending today is the repository's definition of a member (migration 038): the
    // member rows not locked, per company.
    const repo = await w.db.owner.query<{ ten: string; n: number }>(
      `select c.name as ten, count(m.user_id) filter (where m.locked_at is null)::int as n
         from companies c left join company_members m on m.company_id = c.id group by c.name`,
    );
    const byName = new Map(json.san.map((s) => [s.ten, s.nguoi["thanh_vien"]]));
    for (const r of repo.rows)
      expect(byName.get(r.ten), `mau so lech dinh nghia thanh vien: ${r.ten}`).toBe(r.n);

    // Same data, only the lock mark changes: unlocked, BA counts again on both sides; locked again, not.
    expect(await setLock("CA", w.A, "BA", false)).toBe("ok");
    expect(activeIs((await run(w.db.name)).out, "[Sàn A]", 2, 5)).toBeNull();
    expect(await setLock("CA", w.A, "BA", true)).toBe("ok");
    expect(activeIs((await run(w.db.name)).out, "[Sàn A]", 1, 4)).toBeNull();
  });
});

describe("AC-2", () => {
  it("a past period drops a member locked before it ended, counts one locked after it ended; today drops both", async () => {
    const past = await run(w.db.name, { DEN: den });
    expect(past.code).toBe(0);
    const raw = await unfiltered(E, den);
    expect(raw).toEqual([1, 2]);
    expect(activeLine(0, 1), "khoa trong ky phai bi bo").not.toBe(activeLine(...raw));
    expect(activeIs(past.out, "[Sàn E khoá trong kỳ]", 0, 1)).toBeNull();
    const now = await run(w.db.name);
    expect(
      block(past.out, "[Sàn D khoá sau kỳ]")
        .split("\n")
        .find((l) => l.startsWith(`  ${ACTIVE}`)),
      "khoa sau ky van phai la thanh vien",
    ).not.toBe(
      block(now.out, "[Sàn D khoá sau kỳ]")
        .split("\n")
        .find((l) => l.startsWith(`  ${ACTIVE}`)),
    );
    expect(activeIs(past.out, "[Sàn D khoá sau kỳ]", 1, 2)).toBeNull();
    expect(activeIs(now.out, "[Sàn D khoá sau kỳ]", 0, 1)).toBeNull();
    expect(activeIs(now.out, "[Sàn E khoá trong kỳ]", 0, 1)).toBeNull();
    // The edge: locked at the instant the period ends is still a member of it; one millisecond earlier is not.
    expect(await unfiltered(F, den)).toEqual([2, 3]);
    expect(
      activeIs(past.out, "[Sàn F khoá đúng lúc hết kỳ]", 1, 2),
      "khoa dung luc het ky",
    ).toBeNull();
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

const changed = (before: Map<string, string>, after: Map<string, string>) =>
  [...after.keys()]
    .filter((t) => before.get(t) !== after.get(t))
    .map((t) => `bang doi sau lenh: ${t}`);

const leaks = (out: string) =>
  Object.entries(PRIVATE).flatMap(([kind, list]) =>
    list.filter((s) => out.includes(s)).map(() => `lo du lieu rieng: ${kind}`),
  );

describe("AC-4", () => {
  it("with a locked member the command still writes nothing and prints no name or e-mail", async () => {
    const c = new pg.Client({ connectionString: w.db.url });
    await c.connect();
    try {
      const before = await snapshot(c);
      const text = await run(w.db.name);
      const json = await run(w.db.name, { JSON: "1" });
      expect([text.code, json.code]).toEqual([0, 0]);
      expect(changed(before, await snapshot(c))).toEqual([]);
      expect(leaks(text.out + json.out)).toEqual([]);
      for (const kind of Object.keys(PRIVATE))
        expect(PRIVATE[kind]!.length, kind).toBeGreaterThan(0);

      // Red directions: a write outside the command changes a hash; the locked member's e-mail pasted into the output
      // is reported.
      await c.query("begin");
      await c.query("insert into companies (name) values ('[Sàn ghi lén]')");
      expect(changed(before, await snapshot(c))).toEqual(["bang doi sau lenh: public.companies"]);
      await c.query("rollback");
      expect(leaks(`${text.out}\n${w.email.BA}`)).toEqual(["lo du lieu rieng: email"]);
      const lockedName = (
        await c.query<{ name: string }>(
          "select name from company_members where company_id = $1 and user_id = $2",
          [w.A, w.id.BA],
        )
      ).rows[0]!.name;
      expect(PRIVATE["tên người"]).toContain(lockedName);
      expect(leaks(`${json.out}\n${lockedName}`)).toEqual(["lo du lieu rieng: tên người"]);
    } finally {
      await c.end();
    }
  });
});
