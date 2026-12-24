// loadTrialData (db/scripts/nap-du-lieu-thu.ts, `make du-lieu-thu`): the trial company gets every planned row through
// the door, a second run adds nothing, another company of the same database is left exactly as it was, and the owner's
// address becomes a company admin of the trial company only.
import { readFileSync } from "node:fs";

import pg from "pg";
import { afterEach, describe, expect, it, vi } from "vitest";

// The load asks the sharing module's send door which listings may go into a link; that door reads through server-only
// code, mocked the same way as the other database tests of server modules.
vi.mock("server-only", () => ({}));

import { withCompany } from "@/modules/identity/with-company";
import { checkSendable } from "@/modules/listings/server";
import { pickRefusal, refusedListings } from "@/modules/sharing/create-share-link";

import { seedSampleInventory } from "./can-mau";
import {
  GUIDE_PATH,
  TRIAL_COMPANY,
  TRIAL_KINDS,
  TRIAL_PEOPLE,
  buildTrialPlan,
  guideCounts,
  loadTrialData,
  planCounts,
  type Queryable,
} from "./du-lieu-thu";
import { personalDataProblems } from "./du-lieu-thu-ca-nhan";
import { countsOf, schemaTablesOf, snapshotOf, writtenTextsOf } from "./du-lieu-thu-doc";
import { scratchDb, type ScratchDb } from "./helpers";

const OWNER_EMAIL = "chu-kho+thu@example.test";
const COMPANY_TABLES = [
  "company_members",
  "listings",
  "listing_units",
  "contacts",
  "listing_owners",
  "owner_calls",
  "share_link",
  "share_link_listing",
  "company_labels",
  "company_pending_units",
];

// The company table the table owner may still write: who belongs to the company, the identity part SP-1 exempts from the
// door. Every other company table, read from the schema below, gets its rows through withCompany only.
const OWNER_MAY_WRITE: Readonly<Record<string, string>> = {
  company_members: "who belongs to the company: identity, exempt from the door (SP-1)",
};

// Tables under forced row level security that carry no company_id, each with why it is not a company table. A new one
// that is not named here fails the probe, so no table leaves the measure without a reason.
const FORCED_NOT_COMPANY: Readonly<Record<string, string>> = {
  companies: "the company row itself: identity (SP-1)",
  catalog_nodes: "shared catalog, no companyId (AGENTS.md)",
  catalog_buildings: "shared catalog, no companyId (AGENTS.md)",
  catalog_stacks: "shared catalog, no companyId (AGENTS.md)",
  catalog_units: "shared catalog, no companyId (AGENTS.md)",
  catalog_aliases: "shared catalog, no companyId (AGENTS.md)",
  // Row DT-11: where a catalog project came from (migration 069). No company data in it, and the API role only reads it.
  catalog_project_sources: "shared catalog, no companyId (AGENTS.md)",
  permissions: "app.permissions, the role permission table: shared, no company_id (migration 006)",
};

// A write anywhere in a statement — after a with clause, behind a schema, in quotes — names its table here.
const WRITE = /\b(?:insert\s+into|update|delete\s+from)\s+(?:only\s+)?(?:"?\w+"?\.)?"?(\w+)"?/gi;

/** The tables a statement writes. */
function writtenTables(sql: string): string[] {
  return [...sql.matchAll(WRITE)].map((m) => m[1]!.toLowerCase());
}

const open: { db: ScratchDb; pool: pg.Pool }[] = [];
afterEach(async () => {
  for (const o of open.splice(0)) {
    await o.pool.end();
    await o.db.drop();
  }
});

async function fresh(suffix: string) {
  const db = await scratchDb(suffix, undefined, { prefix: "du_lieu_thu" });
  const pool = new pg.Pool({ connectionString: db.appUrl, max: 2 });
  open.push({ db, pool });
  return { db, pool };
}

describe("loadTrialData", () => {
  it("loads every planned row once, through the door, and a second run adds nothing", async () => {
    // Arrange
    const { db, pool } = await fresh("hai_lan");
    const planned = planCounts(buildTrialPlan("x", { listAgent: "x", keeperId: () => "x" }));

    // Act
    const first = await loadTrialData(db.owner, pool, { ownerEmail: null });
    const afterFirst = await snapshotOf(db, first.companyId);
    const second = await loadTrialData(db.owner, pool, { ownerEmail: null });
    const afterSecond = await snapshotOf(db, first.companyId);

    // Assert: what the database holds, read again, did not change on the second run (not only the loader's counters)
    expect(afterSecond, "the second run changes no row of the trial company").toEqual(afterFirst);
    expect(afterFirst["public.listings"]!.n, "the database holds every planned listing").toBe(
      planned.listings,
    );
    expect(afterFirst["public.share_link"]!.n, "the database holds every planned link").toBe(
      planned.links,
    );
    for (const k of TRIAL_KINDS) {
      expect(first.added[k], k).toBe(planned[k]);
      expect(second.added[k], k).toBe(0);
      expect(second.existed[k], k).toBe(planned[k]);
    }
    expect(second.companyId).toBe(first.companyId);
    const companies = await db.owner.query("select id from companies where name = $1", [
      TRIAL_COMPANY,
    ]);
    expect(companies.rows).toHaveLength(1);
  });

  it("loads only links the sharing module's send door would send, every planned link of them", async () => {
    // Arrange
    const { db, pool } = await fresh("gui_link");
    const { companyId } = await loadTrialData(db.owner, pool, { ownerEmail: null });
    const buyer = (
      await db.owner.query<{ id: string }>("select id from identity.users where email = $1", [
        TRIAL_PEOPLE.buyerAgent.email,
      ])
    ).rows[0]!.id;
    const carried = await db.owner.query<{ link: string; ids: string[] }>(
      `select share_link_id as link, array_agg(listing_id order by position) as ids
         from share_link_listing where company_id = $1 group by share_link_id`,
      [companyId],
    );

    // Act: the door's own two checks, as the sender, on what the database holds
    const refused = await withCompany(pool, { userId: buyer, companyId }, async (c) => {
      const out: string[] = [];
      for (const { link, ids } of carried.rows) {
        const pick = pickRefusal(ids);
        if (pick) out.push(`${link}: ${pick.error}`);
        for (const r of refusedListings(await checkSendable(c, ids)))
          out.push(`${link}: ${r.id} ${r.why}`);
      }
      return out;
    });

    // Assert
    expect(refused, "every loaded link is one the send door accepts").toEqual([]);
    expect(carried.rows.length, "every planned link is loaded").toBe(
      planCounts(buildTrialPlan("x", { listAgent: "x", keeperId: () => "x" })).links,
    );
  });

  it("refuses before any write when a trial person is locked, and runs again once they are unlocked", async () => {
    // Arrange: the guide's section 13 locks «[Tên] Đầu chủ thử» (row 18a)
    const { db, pool } = await fresh("khoa_roi_nap");
    const { companyId } = await loadTrialData(db.owner, pool, { ownerEmail: null });
    const lockListAgent = (at: string | null) =>
      db.owner.query(
        `update company_members m set locked_at = $3::timestamptz,
                locked_by = case when $3::timestamptz is null then null else m.user_id end
           from identity.users u
          where u.id = m.user_id and m.company_id = $1 and u.email = $2`,
        [companyId, TRIAL_PEOPLE.listAgent.email, at],
      );
    await lockListAgent(new Date().toISOString());
    const before = await snapshotOf(db, companyId);

    // Act, Assert: refused by name, nothing written
    await expect(loadTrialData(db.owner, pool, { ownerEmail: null })).rejects.toThrow(
      /«\[Tên\] Đầu chủ thử» đang bị khoá .* lệnh chưa ghi gì; mở khoá ở Cài đặt › Thành viên rồi chạy lại/,
    );
    expect(await snapshotOf(db, companyId)).toEqual(before);

    // Unlocked, the load runs again and the database holds what it held, read back and not only counted
    await lockListAgent(null);
    const unlocked = await snapshotOf(db, companyId);
    const again = await loadTrialData(db.owner, pool, { ownerEmail: null });
    expect(await snapshotOf(db, companyId), "the run after unlocking writes nothing").toEqual(
      unlocked,
    );
    for (const k of TRIAL_KINDS) expect(again.added[k], k).toBe(0);
  });

  it("writes only placeholder names, numbers and addresses in every text it leaves in the database", async () => {
    // Arrange
    const { db, pool } = await fresh("ca_nhan");
    const { companyId } = await loadTrialData(db.owner, pool, { ownerEmail: OWNER_EMAIL });

    // Act: what the load wrote, read back from every company table — not the plan (round 4: the loader writes call
    // notes, «[Tên] Chủ kho», labels and pending codes the plan never holds)
    const written = await writtenTextsOf(db, companyId);

    // Assert
    expect(
      personalDataProblems(
        written.rows,
        written.names.map((n) => n.value),
        [OWNER_EMAIL],
      ),
    ).toEqual([]);
    expect(written.tables, "every company table of the catalog is read").toBeGreaterThanOrEqual(10);
    expect(
      written.rows.filter(
        (r) => r.startsWith("public.owner_calls: ") && r.includes("[Tên] chủ nhà"),
      ),
      "the call notes the loader builds are read",
    ).not.toEqual([]);
    expect(
      written.names.map((n) => n.value),
      "name columns are read",
    ).toContain("[Tên] Chủ kho");

    // Positive control: a name, a number and an address off the rule, put in one call note, are all caught
    await db.owner.query(
      `update owner_calls set note = 'Nguyễn Văn Mẫu dặn gọi 0911 222 333 hoặc mau@that.vn'
        where ctid = (select ctid from owner_calls where company_id = $1 limit 1)`,
      [companyId],
    );
    const planted = await writtenTextsOf(db, companyId);
    expect(
      personalDataProblems(
        planted.rows,
        planted.names.map((n) => n.value),
        [OWNER_EMAIL],
      ),
    ).toEqual(["mau@that.vn", "0911222333", "Nguyễn Văn Mẫu"]);
  });

  it("leaves another company of the database exactly as it was", async () => {
    const { db, pool } = await fresh("cong_ty_khac");
    const other = (
      await db.owner.query<{ id: string }>(
        "insert into companies (name) values ('[Sàn khác]') returning id",
      )
    ).rows[0]!.id;
    await seedSampleInventory(db.owner, other);
    const before = await snapshotOf(db, other);

    await loadTrialData(db.owner, pool, { ownerEmail: null });

    // Every table with company_id, contents and not only counts, is as it was
    const after = await snapshotOf(db, other);
    expect(
      Object.keys(after).length,
      "the snapshot covers the schema, not ten tables",
    ).toBeGreaterThan(10);
    expect(after).toEqual(before);

    // Positive control: one edited cell of the other company keeps every count and still shows
    await db.owner.query(
      `update company_members set name = name || ' (đổi)'
        where ctid = (select ctid from company_members where company_id = $1 limit 1)`,
      [other],
    );
    const edited = await snapshotOf(db, other);
    expect(countsOf(edited), "the edit keeps every row count").toEqual(countsOf(before));
    expect(edited, "the snapshot sees the edited cell").not.toEqual(before);
  });

  it("gives each trial person exactly the rows their role's row level security rule promises, not only some rows", async () => {
    const { db, pool } = await fresh("doc_qua_cua");
    const { companyId } = await loadTrialData(db.owner, pool, { ownerEmail: null });
    const idOf = async (email: string) =>
      (
        await db.owner.query<{ id: string }>("select id from identity.users where email = $1", [
          email,
        ])
      ).rows[0]!.id;
    const ids = (rows: unknown[]) => rows.map((r) => (r as { id: string }).id).sort();
    const reads = async (userId: string, table: string) =>
      withCompany(pool, { userId, companyId }, async (c) =>
        ids((await c.query(`select id from ${table}`)).rows),
      );
    const owns = async (sql: string, args: unknown[] = []) =>
      ids((await db.owner.query(sql, [companyId, ...args])).rows);
    const lead = await idOf(TRIAL_PEOPLE.teamLead.email);
    const list = await idOf(TRIAL_PEOPLE.listAgent.email);
    const buyer = await idOf(TRIAL_PEOPLE.buyerAgent.email);

    // Each read rule as the relation it promises, written as the table owner's query: listings by viewListings
    // (migration 006), links by listShareLinks «own» = the sender (029), owners by viewOwnerPhone «own» = the listings
    // one keeps (022), calls by viewListings (034).
    const all = {
      listings: await owns("select id from listings where company_id = $1"),
      links: await owns("select id from share_link where company_id = $1"),
      owners: await owns("select id from listing_owners where company_id = $1"),
      calls: await owns("select id from owner_calls where company_id = $1"),
    };
    const promised: [string, string, string, string[]][] = [
      ["Trưởng nhóm reads every listing", lead, "listings", all.listings],
      ["Trưởng nhóm reads every owner", lead, "listing_owners", all.owners],
      [
        "Đầu khách reads the links he sent",
        buyer,
        "share_link",
        await owns("select id from share_link where company_id = $1 and sender_id = $2", [buyer]),
      ],
      [
        "Đầu chủ reads only the links he sent: none",
        list,
        "share_link",
        await owns("select id from share_link where company_id = $1 and sender_id = $2", [list]),
      ],
      ["Đầu chủ reads every call", list, "owner_calls", all.calls],
      [
        "Đầu chủ reads the owners of the listings he keeps, and only those",
        list,
        "listing_owners",
        await owns(
          `select o.id from listing_owners o join listings l on l.id = o.listing_id
            where o.company_id = $1 and l.list_agent_user_id = $2`,
          [list],
        ),
      ],
      ["Đầu khách reads no owner", buyer, "listing_owners", []],
    ];

    for (const [what, userId, table, rows] of promised)
      expect(await reads(userId, table), what).toEqual(rows);

    // The relations are not trivial: every table holds rows, and the narrowed reads leave some of them out
    for (const [k, v] of Object.entries(all))
      expect(v.length, `${k} holds rows`).toBeGreaterThan(0);
    const whole: Record<string, string[]> = {
      listings: all.listings,
      share_link: all.links,
      listing_owners: all.owners,
      owner_calls: all.calls,
    };
    const narrowed = promised.filter(([, , t, rows]) => rows.length < whole[t]!.length);
    expect(narrowed.map(([what]) => what)).toEqual([
      "Đầu chủ reads only the links he sent: none",
      "Đầu chủ reads the owners of the listings he keeps, and only those",
      "Đầu khách reads no owner",
    ]);
  });

  it("makes the owner's address a company admin of the trial company, and keeps a name it already has", async () => {
    const { db, pool } = await fresh("chu_kho");
    await db.owner.query("insert into identity.users (email, name) values ($1, '[Tên] Đã có')", [
      OWNER_EMAIL,
    ]);

    const { companyId } = await loadTrialData(db.owner, pool, { ownerEmail: OWNER_EMAIL });
    await loadTrialData(db.owner, pool, { ownerEmail: OWNER_EMAIL });

    const member = await db.owner.query<{ company_id: string; roles: string[]; name: string }>(
      `select m.company_id, m.roles, m.name from company_members m join identity.users u on u.id = m.user_id
       where u.email = $1`,
      [OWNER_EMAIL],
    );
    expect(member.rows).toEqual([
      { company_id: companyId, roles: ["CompanyAdmin"], name: "[Tên] Đã có" },
    ]);
  });

  it("makes the owner's address a company admin only, even when it is already a member with another role", async () => {
    const { db, pool } = await fresh("chu_kho_co_vai");
    const { companyId } = await loadTrialData(db.owner, pool, { ownerEmail: null });
    const user = await db.owner.query<{ id: string }>(
      "insert into identity.users (email, name) values ($1, '[Tên] Đã có') returning id",
      [OWNER_EMAIL],
    );
    await db.owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên] Đã có', $3)",
      [companyId, user.rows[0]!.id, ["ListAgent"]],
    );

    const result = await loadTrialData(db.owner, pool, { ownerEmail: OWNER_EMAIL });

    const member = await db.owner.query<{ roles: string[] }>(
      "select roles from company_members where company_id = $1 and user_id = $2",
      [companyId, user.rows[0]!.id],
    );
    expect(member.rows).toEqual([{ roles: ["CompanyAdmin"] }]);
    expect(result.ownerRoles, "the run reports the roles the address really holds").toEqual([
      "CompanyAdmin",
    ]);
  });

  it("never writes a company table on the table owner's connection", async () => {
    const { db, pool } = await fresh("chu_bang");
    const seen: string[] = [];
    const watched: Queryable = {
      query: (text, values) => {
        seen.push(text);
        return db.owner.query(text, values) as never;
      },
    };

    await loadTrialData(watched, pool, { ownerEmail: null });

    const schema = await schemaTablesOf(db);
    const companyTables = schema.filter((s) => s.company).map((s) => s.t);
    expect(
      schema.filter((s) => s.forced && !s.company).map((s) => s.t),
      "every forced table without company_id is named with its reason",
    ).toEqual(Object.keys(FORCED_NOT_COMPANY).sort());
    for (const t of COMPANY_TABLES)
      expect(companyTables, `the schema reading finds ${t}`).toContain(t);
    expect(
      companyTables.length,
      "the schema holds more company tables than the ten counted here",
    ).toBeGreaterThan(COMPANY_TABLES.length);
    const written = seen.flatMap(writtenTables);
    const wrote = written.filter((t) => companyTables.includes(t) && !(t in OWNER_MAY_WRITE));
    expect(wrote, "the table owner wrote a company table").toEqual([]);
    expect(written, "the probe sees the owner make members").toContain("company_members");
  });

  it("reads a write behind a with clause, a schema or quotes", () => {
    expect(
      writtenTables(
        `with x as (select 1) insert into public.owner_floor_prices (a) select 1;
         update only "listing_events" set a = 1; delete from listing_photos where false`,
      ),
    ).toEqual(["owner_floor_prices", "listing_events", "listing_photos"]);
  });

  it("lets a member newly invited to each role read what the guide promises", async () => {
    const { db, pool } = await fresh("moi_vao");
    const { companyId } = await loadTrialData(db.owner, pool, { ownerEmail: null });
    const invite = async (role: string) => {
      const id = (
        await db.owner.query<{ id: string }>(
          "insert into identity.users (email, name) values ($1, '[Tên] Mới mời') returning id",
          [`moi-${role.toLowerCase()}@example.test`],
        )
      ).rows[0]!.id;
      await db.owner.query(
        "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên] Mới mời', $3)",
        [companyId, id, [role]],
      );
      return id;
    };
    const count = (userId: string, table: string) =>
      withCompany(pool, { userId, companyId }, async (c) =>
        Number(((await c.query(`select count(*) as n from ${table}`)).rows[0] as { n: string }).n),
      );
    // The numbers come from the guide's own table «Số đếm của một lần nạp», not a copy by hand: the guide and what a
    // newly invited member reads are held together. Zero is the role's own rule (no links sent, no owners shown).
    const g = guideCounts(readFileSync(GUIDE_PATH, "utf8"));
    const promised: Record<string, Record<string, number | undefined>> = {
      TeamLead: {
        listings: g.listings,
        listing_owners: g.owners,
        owner_calls: g.calls,
        share_link: g.links,
        company_labels: g.labels,
        company_pending_units: g.pendingUnits,
      },
      ListAgent: { listings: g.listings, owner_calls: g.calls, share_link: 0 },
      BuyerAgent: { listings: g.listings, contacts: g.contacts, listing_owners: 0, share_link: 0 },
      CompanyAdmin: { company_labels: g.labels, company_pending_units: g.pendingUnits },
    };

    for (const [role, tables] of Object.entries(promised)) {
      const userId = await invite(role);
      for (const [table, n] of Object.entries(tables)) {
        expect(n, `the guide states the count for ${role} ${table}`).toBeTypeOf("number");
        expect(await count(userId, table), `${role} reads ${table}`).toBe(n);
      }
    }
  });
});
