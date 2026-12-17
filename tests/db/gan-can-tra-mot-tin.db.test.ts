// Record gan-can-tra-mot-tin (migration 053): adding a unit link asks about one listing, however many the company has.
//
// The two insert rules used to hold their own EXISTS over listings. PostgreSQL may answer such an EXISTS by reading
// every listing of the company once per statement, and the read rule of listings asks app.allowed for each one read: an
// import of 1 200 rows then asked it hundreds of thousands of times. Which way it goes depends on the statistics of the
// day, so nothing here is measured in seconds:
//   1. the shape: no insert rule looks into listings by itself, they all ask app.listing_kept_by_me;
//   2. the count: calls of app.allowed for one link, under the statistics of the slow run of 2026-12-17 (other
//      companies' listings when the table was last analyzed, none of this one), and with both keys of listings gone, so
//      the only way in is the index by company;
//   3. the rights: who may link a unit to which listing, the same as before the migration, written here by hand.
// Each measure has its broken copy: pha-thu/gan-can-gom-ca-san.sql (the rules of migrations 019 and 025) for 1 and 2,
// pha-thu/gan-can-khong-xet-nguoi-giu.sql for 3.
import { afterEach, describe, expect, it } from "vitest";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";

const BREAK = "gan-can-gom-ca-san";
const BREAK_RIGHTS = "gan-can-khong-xet-nguoi-giu";
const OTHERS = 11_312;
const OURS = 1_200;
const LINKS = 20;
/** createListing twice (company, own) and viewListings once, for the one listing the link names. */
const CALLS_PER_LINK = 3;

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

/** The slow run: the table is analyzed while only other companies have listings, then ours arrive, all one agent's. */
async function slowRun(suffix: string, breakFile?: string): Promise<World> {
  const w = await world(suffix, breakFile);
  worlds.push(w);
  const o = w.db.owner;
  await o.query(
    "do $$ begin execute format('alter database %I set track_functions = ''all''', current_database()); end $$",
  );
  await o.query("alter table listings set (autovacuum_enabled = false)");
  await listings(w, w.B, w.id.Y, 2, OTHERS);
  await o.query("analyze listings");
  await listings(w, w.A, w.id.LA, 1, OURS);
  await o.query(
    `insert into company_pending_units (id, company_id, raw_code)
     select ('00000009-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid, $1, 'GC-' || i from generate_series(1, $2::int) i`,
    [w.A, LINKS],
  );
  return w;
}

/** Without its two keys, listings is reachable only through listings_company_idx. */
async function dropKeys(w: World): Promise<void> {
  await w.db.owner.query("alter table listings drop constraint listings_id_company cascade");
  await w.db.owner.query("alter table listings drop constraint listings_pkey cascade");
}

/** Calls of app.allowed while the list agent adds LINKS links to each table, from the transaction's own counter. */
async function callsPerTable(w: World): Promise<Record<string, number>> {
  return asPerson(w, "LA", w.A, async (c) => {
    const calls = async () =>
      (
        (
          await c.query(
            "select coalesce(pg_stat_get_xact_function_calls('app.allowed(text)'::regprocedure), 0)::int as n",
          )
        ).rows[0] as { n: number }
      ).n;
    const out: Record<string, number> = {};
    let before = await calls();
    for (let i = 1; i <= LINKS; i++)
      await c.query(
        "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, true)",
        [uid(1, OURS - i), w.A, uid(9, i)],
      );
    out.listing_pending_units = (await calls()) - before;
    before = await calls();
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
    out.listing_units = (await calls()) - before;
    return out;
  });
}

async function checkCalls(w: World): Promise<string[]> {
  const found = await callsPerTable(w);
  console.log(
    `gan-can-tra-mot-tin: ${LINKS} liên kết mỗi bảng, app.allowed ${JSON.stringify(found)}`,
  );
  return Object.entries(found)
    .filter(([, n]) => n > CALLS_PER_LINK * LINKS)
    .map(([table]) => `gan-can-tra-mot-tin: ${table} hỏi quyền theo số tin của sàn`);
}

async function checkShape(w: World): Promise<string[]> {
  const { rows } = await w.db.owner.query<{ policy: string; rule: string }>(
    `select format('%s.%s', polrelid::regclass, polname) as policy, pg_get_expr(polwithcheck, polrelid) as rule
       from pg_policy where polcmd in ('a', '*') and polwithcheck is not null order by 1`,
  );
  expect(rows.length).toBeGreaterThan(20);
  return rows
    .filter((r) => /\bFROM (public\.)?listings\b/i.test(r.rule))
    .map((r) => `gan-can-tra-mot-tin: ${r.policy} tự tra bảng listings`);
}

const TABLES = ["listing_pending_units", "listing_units"] as const;
/**
 * Written before the code, from the rules of 019 and 025: the links the rules let through, as person/listing/table.
 * A team lead links any listing of the company; a list agent only one they keep and nobody removed; the other two roles
 * only move an already moved pending link to a catalog unit. X is a list agent here and the admin of company B.
 */
const ALLOWED = [
  ...["cua-LA", "cua-TL", "da-go-cua-LA", "da-chuyen-cua-TL"].flatMap((l) =>
    TABLES.map((t) => `TL/${l}/${t}`),
  ),
  ...TABLES.map((t) => `LA/cua-LA/${t}`),
  ...["LA", "BA", "X"].map((p) => `${p}/da-chuyen-cua-TL/listing_units`),
].sort();

/** The links the rules let through: every person × every listing × both tables. */
async function linksLetThrough(w: World): Promise<string[]> {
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
  };
  await o.query(
    `insert into company_pending_units (id, company_id, raw_code) values ($1, $3, 'GC-1'), ($2, $3, 'GC-2')`,
    [uid(9, 1), uid(9, 2), w.A],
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
  const through: string[] = [];
  for (const who of ["LA", "BA", "TL", "CA", "X"] as Person[])
    for (const [name, id] of Object.entries(ids))
      for (const table of TABLES) {
        const code = await asPerson(w, who, w.A, async (c) => {
          const unit = table === "listing_units" ? "upi" : "pending_unit_id";
          return c
            .query(
              `insert into ${table} (listing_id, company_id, ${unit}, open) values ($1, $2, $3, true)`,
              [id, w.A, table === "listing_units" ? "upi-khong-co" : uid(9, 1)],
            )
            .then(
              () => "ok",
              (err: { code?: string }) => err.code ?? "?",
            );
        }).catch((err: { code?: string }) => err.code ?? "?");
        // 42501 is the rule's refusal. A key refusal (no such catalog unit, the listing already has a pending link)
        // comes after the rule let the row through.
        if (["ok", "23503", "23505"].includes(code)) through.push(`${who}/${name}/${table}`);
        else if (code !== "42501") throw new Error(`${who}/${name}/${table}: ${code}`);
      }
  return through.sort();
}

async function checkRights(w: World): Promise<string[]> {
  const found = await linksLetThrough(w);
  return [
    ...found.filter((x) => !ALLOWED.includes(x)).map((x) => `gan-can-tra-mot-tin: mở thêm ${x}`),
    ...ALLOWED.filter((x) => !found.includes(x)).map((x) => `gan-can-tra-mot-tin: mất ${x}`),
  ];
}

const BOTH_CALLS = [
  "gan-can-tra-mot-tin: listing_pending_units hỏi quyền theo số tin của sàn",
  "gan-can-tra-mot-tin: listing_units hỏi quyền theo số tin của sàn",
];

describe("gan-can-tra-mot-tin", () => {
  it("E1 · no insert rule looks into listings by itself", async () => {
    const w = await world("gctmt_chu");
    worlds.push(w);
    expect(await checkShape(w)).toEqual([]);
  });

  it("E1 break: the rules of 019 and 025 are named", async () => {
    const w = await world("gctmt_chu_pha", BREAK);
    worlds.push(w);
    expect(await checkShape(w)).toEqual([
      "gan-can-tra-mot-tin: listing_pending_units.listing_pending_units_insert_by_permission tự tra bảng listings",
      "gan-can-tra-mot-tin: listing_units.listing_units_insert_by_permission tự tra bảng listings",
    ]);
  });

  it("E2 · under the statistics of the slow run a link asks about one listing", async () => {
    expect(await checkCalls(await slowRun("gctmt_dem"))).toEqual([]);
  }, 120_000);

  it("E2 · so it does when only the index by company is left", async () => {
    const w = await slowRun("gctmt_dem_bo_khoa");
    await dropKeys(w);
    expect(await checkCalls(w)).toEqual([]);
  }, 120_000);

  it("E2 break: the rules of 019 and 025 ask once per listing of the company, for both tables", async () => {
    expect(await checkCalls(await slowRun("gctmt_dem_pha", BREAK))).toEqual(BOTH_CALLS);
  }, 120_000);

  it("E3 · who may link a unit to which listing is as before", async () => {
    const w = await world("gctmt_quyen");
    worlds.push(w);
    expect(await checkRights(w)).toEqual([]);
  });

  it("E3 · the rules of 019 and 025 give the same table", async () => {
    const w = await world("gctmt_quyen_cu", BREAK);
    worlds.push(w);
    expect(await checkRights(w)).toEqual([]);
  });

  it("E3 break: without the keeper each link a list agent gains is named", async () => {
    const w = await world("gctmt_quyen_pha", BREAK_RIGHTS);
    worlds.push(w);
    const found = await checkRights(w);
    expect(found).toContain("gan-can-tra-mot-tin: mở thêm LA/cua-TL/listing_pending_units");
    expect(found).toContain("gan-can-tra-mot-tin: mở thêm LA/da-go-cua-LA/listing_units");
    expect(found.every((f) => f.includes("mở thêm"))).toBe(true);
  });
});
