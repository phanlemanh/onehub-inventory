// loadTrialData (db/scripts/nap-du-lieu-thu.ts, `make du-lieu-thu`): the trial company gets every planned row through
// the door, a second run adds nothing, another company of the same database is left exactly as it was, and the owner's
// address becomes a company admin of the trial company only.
import pg from "pg";
import { afterEach, describe, expect, it } from "vitest";

import { withCompany } from "@/modules/identity/with-company";

import { seedSampleInventory } from "./can-mau";
import {
  TRIAL_COMPANY,
  TRIAL_KINDS,
  TRIAL_PEOPLE,
  buildTrialPlan,
  loadTrialData,
  planCounts,
} from "./du-lieu-thu";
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

/** Rows of each company table that belong to `companyId`, read by the owner. */
async function rowsOf(db: ScratchDb, companyId: string): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  for (const t of COMPANY_TABLES)
    out[t] = Number(
      (
        await db.owner.query<{ n: string }>(
          `select count(*) as n from ${t} where company_id = $1`,
          [companyId],
        )
      ).rows[0]!.n,
    );
  return out;
}

describe("loadTrialData", () => {
  it("loads every planned row once, through the door, and a second run adds nothing", async () => {
    // Arrange
    const { db, pool } = await fresh("hai_lan");
    const planned = planCounts(buildTrialPlan("x", { listAgent: "x", keeperId: () => "x" }));

    // Act
    const first = await loadTrialData(db.owner, pool, { ownerEmail: null });
    const second = await loadTrialData(db.owner, pool, { ownerEmail: null });

    // Assert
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

  it("leaves another company of the database exactly as it was", async () => {
    const { db, pool } = await fresh("cong_ty_khac");
    const other = (
      await db.owner.query<{ id: string }>(
        "insert into companies (name) values ('[Sàn khác]') returning id",
      )
    ).rows[0]!.id;
    await seedSampleInventory(db.owner, other);
    const before = await rowsOf(db, other);

    await loadTrialData(db.owner, pool, { ownerEmail: null });

    expect(await rowsOf(db, other)).toEqual(before);
  });

  it("gives the trial company's people what row level security lets each one read", async () => {
    const { db, pool } = await fresh("doc_qua_cua");
    const { companyId } = await loadTrialData(db.owner, pool, { ownerEmail: null });
    const idOf = async (email: string) =>
      (
        await db.owner.query<{ id: string }>("select id from identity.users where email = $1", [
          email,
        ])
      ).rows[0]!.id;
    const read = async (email: string, sql: string) =>
      withCompany(
        pool,
        { userId: await idOf(email), companyId },
        async (c) => (await c.query(sql)).rows.length,
      );

    expect(await read(TRIAL_PEOPLE.teamLead.email, "select id from listings")).toBeGreaterThan(0);
    expect(await read(TRIAL_PEOPLE.buyerAgent.email, "select id from share_link")).toBeGreaterThan(
      0,
    );
    expect(await read(TRIAL_PEOPLE.listAgent.email, "select id from owner_calls")).toBeGreaterThan(
      0,
    );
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
});
