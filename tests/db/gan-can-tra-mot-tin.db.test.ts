// Record gan-can-tra-mot-tin (migration 053): adding a unit link asks about one listing, however many the company has.
//
// The two insert rules used to hold their own EXISTS over listings. PostgreSQL may answer such an EXISTS by reading
// every listing of the company once per statement, and the read rule of listings asks app.allowed for each one read: an
// import of 1 200 rows then asked it hundreds of thousands of times. Which way it goes depends on the statistics of the
// day, so nothing here is measured in seconds:
//   1. the shape: no insert rule depends on listings by itself, and both link rules ask app.listing_kept_by_me;
//   2. the count: calls of app.allowed for one link, under the statistics of the slow run of 2026-12-17 (other
//      companies' listings when the table was last analyzed, none of this one), and with both keys of listings gone, so
//      the only way in is the index by company;
//   3. the rights: who may link a unit to which listing, the same as before the migration, written here by hand;
//   4. the migration: from 048, or with whatever of 049 to 052 is there, it changes these two rules and no other, once.
// Migration 063 made the read rule of listings ask app.allowed once per statement, so reading a whole company no longer
// shows in the calls. The rows of listings read for one link are therefore counted too, and the call count keeps its
// broken copy by putting that one read rule back to its form before 063.
// Each measure has its broken copy: pha-thu/gan-can-gom-ca-san.sql (the rules of migrations 019 and 025) for 1 and 2,
// pha-thu/gan-can-khong-xet-nguoi-giu.sql and gan-can-khong-xet-san.sql for 3, a third rule changed by hand for 4.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";

const BREAK = "gan-can-gom-ca-san";
const BREAK_RIGHTS = "gan-can-khong-xet-nguoi-giu";
const BREAK_COMPANY = "gan-can-khong-xet-san";
const MIGRATIONS = path.resolve(import.meta.dirname, "../../db/migrations");
const LINK_RULES = [
  "listing_pending_units.listing_pending_units_insert_by_permission",
  "listing_units.listing_units_insert_by_permission",
];
const OTHERS = 11_312;
const OTHER_COMPANIES = 8;
const OURS = 1_200;
const LINKS = 20;
/** createListing twice (company, own) and viewListings once, for the one listing the link names. */
const CALLS_PER_LINK = 3;
/** The rule looks at the one listing the link names, once. */
const ROWS_PER_LINK = 1;

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const uid = (p: number, i: number) =>
  `${String(p).padStart(8, "0")}-0000-4000-8000-${String(i).padStart(12, "0")}`;

async function listings(w: World, company: string, keeper: string, p: number, n: number) {
  await w.db.owner.query(
    `insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name)
     select ($1 || lpad(i::text, 12, '0'))::uuid, $2, 'Active', $3, '[Tên]' from generate_series(1, $4::int) i`,
    [uid(p, 0).slice(0, -12), company, keeper, n],
  );
}

/**
 * The slow run: the table is analyzed while only other companies have listings, then ours arrive, all one agent's. The
 * others alternate on disk: one company's rows in a row make the index by company look far cheaper than it is, and the
 * planner then keeps the listing's id in the lookup.
 */
async function slowRun(suffix: string, breakFile?: string): Promise<World> {
  const w = await world(suffix, breakFile);
  worlds.push(w);
  const o = w.db.owner;
  await o.query(
    "do $$ begin execute format('alter database %I set track_functions = ''all''', current_database()); end $$",
  );
  await o.query("alter table listings set (autovacuum_enabled = false)");
  await o.query(
    `with c as (insert into companies (name) select '[Sàn ' || k || ']' from generate_series(1, $1::int) k returning id),
          n as (select id, row_number() over () - 1 as k from c)
     insert into listings (id, company_id, standard_status)
     select gen_random_uuid(), n.id, 'Active' from generate_series(1, $2::int) i join n on n.k = i % $1::int order by i`,
    [OTHER_COMPANIES, OTHERS],
  );
  await o.query("analyze listings");
  await listings(w, w.A, w.id.LA, 1, OURS);
  await o.query(
    `insert into company_pending_units (id, company_id, raw_code)
     select ('00000009-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid, $1, 'GC-' || i from generate_series(1, $2::int) i`,
    [w.A, LINKS],
  );
  return w;
}

/** The read rule of listings as it was before migration 063: app.allowed asked for each row read. */
async function readRuleAsksPerRow(w: World): Promise<void> {
  await w.db.owner.query(
    `alter policy listings_read_by_permission on listings
       using (app.allowed('viewListings') = 'company')`,
  );
}

/** Without its two keys, listings is reachable only through listings_company_idx. */
async function dropKeys(w: World): Promise<void> {
  await w.db.owner.query("alter table listings drop constraint listings_id_company cascade");
  await w.db.owner.query("alter table listings drop constraint listings_pkey cascade");
}

/**
 * The foreign keys to listings taken away, so that the rows counted are the rule's alone. Under the statistics of this
 * run the check of listing_pending_units reads every listing of the company its first five times, whatever the rule is.
 */
async function dropForeignKeysToListings(w: World): Promise<void> {
  await w.db.owner.query(
    `do $$ declare k record; begin
       for k in select conrelid::regclass as t, conname from pg_constraint
                 where contype = 'f' and confrelid = 'listings'::regclass
                   and conrelid in ('listing_units'::regclass, 'listing_pending_units'::regclass)
       loop execute format('alter table %s drop constraint %I', k.t, k.conname); end loop;
     end $$`,
  );
}

interface Cost {
  calls: number;
  rows: number;
}
/**
 * Calls of app.allowed and rows of listings read while the list agent adds LINKS links to each table, from the
 * transaction's own counters. The rows are those a scan of the table returned plus the entries its indexes returned:
 * PostgreSQL counts a read through an index on the index, never on the table.
 */
async function costPerTable(w: World): Promise<Record<string, Cost>> {
  return asPerson(w, "LA", w.A, async (c) => {
    const now = async () =>
      (
        await c.query(
          `select coalesce(pg_stat_get_xact_function_calls('app.allowed(text)'::regprocedure), 0)::int as calls,
                  (pg_stat_get_xact_tuples_returned('listings'::regclass)
                   + (select coalesce(sum(pg_stat_get_xact_tuples_returned(indexrelid)), 0)
                        from pg_index where indrelid = 'listings'::regclass))::int as rows`,
        )
      ).rows[0] as Cost;
    const since = async (b: Cost): Promise<Cost> => {
      const n = await now();
      return { calls: n.calls - b.calls, rows: n.rows - b.rows };
    };
    const out: Record<string, Cost> = {};
    let before = await now();
    for (let i = 1; i <= LINKS; i++)
      await c.query(
        "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, true)",
        [uid(1, OURS - i), w.A, uid(9, i)],
      );
    out.listing_pending_units = await since(before);
    before = await now();
    for (let i = 1; i <= LINKS; i++) {
      // There is no catalog here: the rule lets the link through, then its foreign key refuses it. The counter keeps
      // what ran before the savepoint was taken back.
      await c.query("savepoint mot_can");
      const code = await c
        .query(
          "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, 'upi-khong-co', true)",
          [uid(1, i), w.A],
        )
        .then(
          () => "ok",
          (err: { code?: string }) => err.code,
        );
      if (code !== "23503") throw new Error(`listing_units: ${code}, expected the foreign key`);
      await c.query("rollback to savepoint mot_can");
    }
    out.listing_units = await since(before);
    return out;
  });
}

/** What is over its limit; `rows` too unless listings has lost the keys that lead to one listing. */
async function checkCost(w: World, measures: readonly (keyof Cost)[]): Promise<string[]> {
  if (measures.includes("rows")) await dropForeignKeysToListings(w);
  const found = await costPerTable(w);
  console.log(
    `gan-can-tra-mot-tin: ${LINKS} liên kết mỗi bảng, lời hỏi quyền và dòng listings đã đọc ${JSON.stringify(found)}`,
  );
  const limit: Cost = { calls: CALLS_PER_LINK * LINKS, rows: ROWS_PER_LINK * LINKS };
  const words = { calls: "hỏi quyền theo số tin của sàn", rows: "đọc mọi tin của sàn" };
  return measures.flatMap((m) =>
    Object.entries(found)
      .filter(([, n]) => n[m] > limit[m])
      .map(([table]) => `gan-can-tra-mot-tin: ${table} ${words[m]}`),
  );
}

/** Read from what PostgreSQL recorded the rule to depend on, so a join, an alias or a schema name hides nothing. */
async function checkShape(w: World): Promise<string[]> {
  const { rows } = await w.db.owner.query<{ policy: string; reads: boolean; asks: boolean }>(
    `select format('%s.%s', p.polrelid::regclass, p.polname) as policy,
            exists (select from pg_depend d where d.classid = 'pg_policy'::regclass and d.objid = p.oid
                       and d.refclassid = 'pg_class'::regclass and d.refobjid = 'listings'::regclass) as reads,
            exists (select from pg_depend d where d.classid = 'pg_policy'::regclass and d.objid = p.oid
                       and d.refclassid = 'pg_proc'::regclass
                       and d.refobjid = 'app.listing_kept_by_me(uuid)'::regprocedure) as asks
       from pg_policy p where p.polcmd in ('a', '*') and p.polrelid <> 'listings'::regclass order by 1`,
  );
  // Both link rules must be among the rules read, or an empty answer would pass.
  expect(rows.map((r) => r.policy)).toEqual(expect.arrayContaining(LINK_RULES));
  return [
    ...rows
      .filter((r) => r.reads)
      .map((r) => `gan-can-tra-mot-tin: ${r.policy} tự tra bảng listings`),
    ...rows
      .filter((r) => LINK_RULES.includes(r.policy) && !r.asks)
      .map((r) => `gan-can-tra-mot-tin: ${r.policy} không hỏi app.listing_kept_by_me`),
  ];
}

const TABLES = ["listing_pending_units", "listing_units"] as const;
/**
 * Written before the code, from the rules of 019 and 025: the links the rules let through, as person/listing/table.
 * A team lead links any listing of the company; a list agent only one they keep and nobody removed; the other two roles
 * only move an already moved pending link to a catalog unit. X is a list agent here and the admin of company B, and
 * keeps one listing in each: the one here they link, the one in B nobody links from here.
 */
const ALLOWED = [
  ...["cua-LA", "cua-TL", "cua-X", "da-go-cua-LA", "da-chuyen-cua-TL"].flatMap((l) =>
    TABLES.map((t) => `TL/${l}/${t}`),
  ),
  ...TABLES.map((t) => `LA/cua-LA/${t}`),
  ...TABLES.map((t) => `X/cua-X/${t}`),
  ...["LA", "BA", "X"].map((p) => `${p}/da-chuyen-cua-TL/listing_units`),
].sort();
/**
 * Links the rules let through and only the listing's company key stops: a team lead's rule never looks at the listing.
 * Anyone else here means a rule saw a listing of another company.
 */
const STOPPED_BY_KEY = TABLES.map((t) => `TL/san-B-cua-X/${t}`);

/** The links the rules let through: every person × every listing × both tables. */
async function linksLetThrough(w: World): Promise<{ through: string[]; byKey: string[] }> {
  const o = w.db.owner;
  const listing = async (p: number, company: string, keeper: string) => {
    await listings(w, company, keeper, p, 1);
    return uid(p, 1);
  };
  const ids = {
    "cua-LA": await listing(1, w.A, w.id.LA),
    "cua-TL": await listing(2, w.A, w.id.TL),
    "da-go-cua-LA": await listing(3, w.A, w.id.LA),
    "da-chuyen-cua-TL": await listing(4, w.A, w.id.TL),
    "cua-X": await listing(5, w.A, w.id.X),
    "san-B-cua-X": await listing(6, w.B, w.id.X),
  };
  await o.query(
    `insert into company_pending_units (id, company_id, raw_code) values ($1, $3, 'GC-1'), ($2, $3, 'GC-2'), ($4, $5, 'GC-3')`,
    [uid(9, 1), uid(9, 2), w.A, uid(9, 3), w.B],
  );
  await o.query(
    `insert into listing_pending_units (listing_id, company_id, pending_unit_id, open, moved_at)
     values ($1, $2, $3, false, now())`,
    [ids["da-chuyen-cua-TL"], w.A, uid(9, 2)],
  );
  // Only app.remove_listing marks a listing removed; the fixture does it as the owner of this scratch database.
  await o.query("alter table listings disable trigger listing_remove_guard");
  await o.query("update listings set removed_at = now(), removed_by = $2 where id = $1", [
    ids["da-go-cua-LA"],
    w.id.TL,
  ]);
  await o.query("alter table listings enable trigger listing_remove_guard");
  // No catalog here: without this key a link that the rules let through is really written.
  await o.query("alter table listing_units drop constraint listing_units_upi_fkey");
  const through = new Set<string>();
  const byKey = new Set<string>();
  for (const who of ["LA", "BA", "TL", "CA", "X"] as Person[])
    for (const [name, id] of Object.entries(ids))
      for (const table of TABLES)
        // A listing of company B is tried as a row of either company.
        for (const company of name.startsWith("san-B") ? [w.A, w.B] : [w.A]) {
          const answer = await linked(w, who, table, id, company);
          if (answer === "through") through.add(`${who}/${name}/${table}`);
          if (answer === "key") byKey.add(`${who}/${name}/${table}`);
        }
  return { through: [...through].sort(), byKey: [...byKey].sort() };
}

/** Through when the row goes in. Only the rule (42501) or the listing's own company key may refuse it. */
async function linked(
  w: World,
  who: Person,
  table: (typeof TABLES)[number],
  listing: string,
  company: string,
): Promise<"through" | "rule" | "key"> {
  const unit = table === "listing_units" ? "upi" : "pending_unit_id";
  type Refusal = { code?: string; constraint?: string };
  const refusal = await asPerson(w, who, w.A, async (c) =>
    c
      .query(
        `insert into ${table} (listing_id, company_id, ${unit}, open) values ($1, $2, $3, true)`,
        // A row of company B names a pending unit of company B, or that unit's own key would refuse it first.
        [listing, company, table === "listing_units" ? "upi-thu" : uid(9, company === w.B ? 3 : 1)],
      )
      .then(
        () => null,
        (err: Refusal) => err,
      ),
  );
  if (refusal === null) return "through";
  if (refusal.code === "42501") return "rule";
  if (refusal.code === "23503" && refusal.constraint === `${table}_listing`) return "key";
  // The listing already has its moved pending link: the key refuses it after the rule let it through.
  if (refusal.code === "23505" && refusal.constraint === `${table}_pkey`) return "through";
  throw new Error(`${who}/${table}/${listing}: ${refusal.code} ${refusal.constraint}`);
}

async function checkRights(w: World): Promise<string[]> {
  const { through, byKey } = await linksLetThrough(w);
  return [
    ...through.filter((x) => !ALLOWED.includes(x)).map((x) => `gan-can-tra-mot-tin: mở thêm ${x}`),
    ...ALLOWED.filter((x) => !through.includes(x)).map((x) => `gan-can-tra-mot-tin: mất ${x}`),
    ...byKey
      .filter((x) => !STOPPED_BY_KEY.includes(x))
      .map((x) => `gan-can-tra-mot-tin: mở thêm ${x}, chỉ còn khoá chặn`),
    ...STOPPED_BY_KEY.filter((x) => !byKey.includes(x)).map(
      (x) => `gan-can-tra-mot-tin: ${x} không tới khoá`,
    ),
  ];
}

function migration053(): string {
  const file = readdirSync(MIGRATIONS).find((f) => f.startsWith("053_"));
  if (!file) throw new Error("gan-can-tra-mot-tin: chưa có migration 053");
  return readFileSync(path.join(MIGRATIONS, file), "utf8");
}

/** Every rule of the database, whole: command, kind, roles and both expressions. */
async function allRules(w: World): Promise<Map<string, string>> {
  const { rows } = await w.db.owner.query<{ name: string; rule: string }>(
    `select format('%s.%s', polrelid::regclass, polname) as name,
            concat_ws('|', polcmd, polpermissive, polroles::text, pg_get_expr(polqual, polrelid),
                      '#', pg_get_expr(polwithcheck, polrelid)) as rule
       from pg_policy`,
  );
  return new Map(rows.map((r) => [r.name, r.rule]));
}

const changedRules = (a: Map<string, string>, b: Map<string, string>) =>
  [...new Set([...a.keys(), ...b.keys()])].filter((k) => a.get(k) !== b.get(k)).sort();

const BOTH_CALLS = [
  "gan-can-tra-mot-tin: listing_pending_units hỏi quyền theo số tin của sàn",
  "gan-can-tra-mot-tin: listing_units hỏi quyền theo số tin của sàn",
];

const BOTH_ROWS = [
  "gan-can-tra-mot-tin: listing_pending_units đọc mọi tin của sàn",
  "gan-can-tra-mot-tin: listing_units đọc mọi tin của sàn",
];

describe("gan-can-tra-mot-tin", () => {
  it("shape · no insert rule looks into listings by itself", async () => {
    const w = await world("gctmt_chu");
    worlds.push(w);
    expect(await checkShape(w)).toEqual([]);
  });

  it("shape break: the rules of 019 and 025 are named", async () => {
    const w = await world("gctmt_chu_pha", BREAK);
    worlds.push(w);
    expect(await checkShape(w)).toEqual([
      "gan-can-tra-mot-tin: listing_pending_units.listing_pending_units_insert_by_permission tự tra bảng listings",
      "gan-can-tra-mot-tin: listing_units.listing_units_insert_by_permission tự tra bảng listings",
      ...LINK_RULES.map((r) => `gan-can-tra-mot-tin: ${r} không hỏi app.listing_kept_by_me`),
    ]);
  });

  it("count · under the statistics of the slow run a link asks about one listing", async () => {
    expect(await checkCost(await slowRun("gctmt_dem"), ["calls", "rows"])).toEqual([]);
  }, 120_000);

  it("count · so it does when only the index by company is left", async () => {
    const w = await slowRun("gctmt_dem_bo_khoa");
    await dropKeys(w);
    // The index by company is then the only way to one listing, so the rows read say nothing here.
    expect(await checkCost(w, ["calls"])).toEqual([]);
  }, 120_000);

  it("count break: the rules of 019 and 025 ask once per listing of the company, for both tables", async () => {
    const w = await slowRun("gctmt_dem_pha", BREAK);
    await readRuleAsksPerRow(w);
    expect(await checkCost(w, ["calls"])).toEqual(BOTH_CALLS);
  }, 120_000);

  it("rows break: under the read rule of 063 the rules of 019 and 025 still read every listing of the company", async () => {
    expect(await checkCost(await slowRun("gctmt_dong_pha", BREAK), ["calls", "rows"])).toEqual(
      BOTH_ROWS,
    );
  }, 120_000);

  it("rights · who may link a unit to which listing is as before", async () => {
    const w = await world("gctmt_quyen");
    worlds.push(w);
    expect(await checkRights(w)).toEqual([]);
  });

  it("rights · the rules of 019 and 025 give the same table", async () => {
    const w = await world("gctmt_quyen_cu", BREAK);
    worlds.push(w);
    expect(await checkRights(w)).toEqual([]);
  });

  it("rights break: without the keeper each link a list agent gains is named", async () => {
    const w = await world("gctmt_quyen_pha", BREAK_RIGHTS);
    worlds.push(w);
    const found = await checkRights(w);
    expect(found).toContain("gan-can-tra-mot-tin: mở thêm LA/cua-TL/listing_pending_units");
    expect(found).toContain("gan-can-tra-mot-tin: mở thêm LA/da-go-cua-LA/listing_units");
    expect(found).toContain("gan-can-tra-mot-tin: mở thêm LA/cua-TL/listing_units");
    expect(found).toContain("gan-can-tra-mot-tin: mở thêm LA/da-go-cua-LA/listing_pending_units");
    for (const t of TABLES)
      expect(found).toContain(`gan-can-tra-mot-tin: mở thêm X/san-B-cua-X/${t}, chỉ còn khoá chặn`);
    expect(found.every((f) => f.includes("mở thêm"))).toBe(true);
  });

  it("rights break: without the company rule the link written into company B is named", async () => {
    const w = await world("gctmt_san_pha", BREAK_COMPANY);
    worlds.push(w);
    expect(await checkRights(w)).toEqual(
      TABLES.map((t) => `gan-can-tra-mot-tin: mở thêm TL/san-B-cua-X/${t}`),
    );
  });

  it.each([48, 52])(
    "migration · from %i the migration changes these two rules, once",
    async (upTo) => {
      const w = await world(`gctmt_tu_${upTo}`, undefined, upTo);
      worlds.push(w);
      const start = await allRules(w);
      await w.db.owner.query(migration053());
      const once = await allRules(w);
      expect(changedRules(start, once)).toEqual(LINK_RULES);
      await w.db.owner.query(migration053());
      expect(changedRules(once, await allRules(w))).toEqual([]);
      // The comparer sees a third rule.
      await w.db.owner.query("alter policy import_runs_insert on import_runs with check (true)");
      expect(changedRules(start, await allRules(w))).toEqual([
        "import_runs.import_runs_insert",
        ...LINK_RULES,
      ]);
    },
  );
});
