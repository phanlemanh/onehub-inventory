// Row 14 (hom-nay): the Today read on a real Postgres, through the shared door and withCompany (AC-2, AC-12; AC-11 is
// added by Task 11). Test data only: names «[Tên]», numbers 0900 000 0xx.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { OpenedDoor } from "@/modules/identity/action-door";
import { withCompany } from "@/modules/identity/with-company";
import type { Role } from "@/generated/ontology";
import { todayThrough } from "@/modules/listings/server";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { seedSampleInventory } from "./can-mau";

// The catalog's server door is imported by the read; outside Next.js its "server-only" guard has nothing to guard.
vi.mock("server-only", () => ({}));

const OWNER_NAME = "[Tên] Chủ 14";
const OWNER_PHONE = "0900000014";
const NOW = new Date();

let w: World;
/** A list agent of company B, added for this file. */
let lb: string;

const doorOf = (userId: string, companyId: string): OpenedDoor => ({
  pool: w.pool,
  ctx: { userId, companyId },
  scope: "own",
});

/** Every Active listing kept by `userId` in `companyId` gets a price that has stood still for `days` days. */
async function backdate(companyId: string, userId: string, days: number): Promise<string[]> {
  const o = w.db.owner;
  await o.query("alter table listings disable trigger listings_price_set_at");
  try {
    const { rows } = await o.query<{ id: string }>(
      `update listings set price_set_at = now() - make_interval(days => $3), last_confirmed_at = null
        where company_id = $1 and list_agent_user_id = $2 and standard_status = 'Active' returning id`,
      [companyId, userId, days],
    );
    return rows.map((r) => r.id);
  } finally {
    await o.query("alter table listings enable trigger listings_price_set_at");
  }
}

beforeAll(async () => {
  w = await world(`hom_nay_${process.pid}`);
  const o = w.db.owner;
  lb = (
    await o.query<{ id: string }>(
      "insert into identity.users (email, name) values ('lb@example.test', '[Tên] LB') returning id",
    )
  ).rows[0]!.id;
  await o.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{ListAgent}')",
    [w.B, lb],
  );
  await seedSampleInventory(o, w.A, { id: w.id.LA, name: "[Tên] LA" });
  await seedSampleInventory(o, w.B, { id: lb, name: "[Tên] LB" });
  const mineA = await backdate(w.A, w.id.LA, 20);
  await backdate(w.B, lb, 20);
  // Every other keeper of A also has a long-held price, so a rule without the holder filter would show them.
  const others = await o.query<{ id: string }>(
    "select distinct list_agent_user_id as id from listings where company_id = $1 and list_agent_user_id <> $2",
    [w.A, w.id.LA],
  );
  for (const r of others.rows) await backdate(w.A, r.id, 20);
  // One owner with a name and a number on a listing of the queue (dau-khong-mang-so).
  const contact = crypto.randomUUID();
  await o.query(
    `insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by)
     values ($1, $2, $3, '{Seller}', $4, $4, $5)`,
    [contact, w.A, OWNER_NAME, OWNER_PHONE, w.id.LA],
  );
  await o.query(
    `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by)
     values ($1, $2, $3, 'Seller', $4)`,
    [w.A, contact, mineA[0], w.id.LA],
  );
}, 120_000);

afterAll(async () => {
  if (w) await dropWorld(w);
});

describe("Today read (row 14)", () => {
  it("hom-nay-cach-ly-4-o", async () => {
    const cells: [string, () => Promise<void>][] = [
      [
        "sàn A · danh sách",
        async () => {
          const r = await todayThrough(doorOf(w.id.LA, w.A), withCompany, ["ListAgent"], NOW);
          if (r.kind !== "ready")
            throw new Error(`hom-nay-cach-ly-4-o: không đọc được (${r.kind})`);
          expect(r.data.queue.items.length, "hom-nay-cach-ly-4-o: danh sách rỗng").toBeGreaterThan(
            0,
          );
          for (const i of r.data.queue.items) {
            expect(i.listing.companyId, "hom-nay-cach-ly-4-o: thấy căn sàn khác").toBe(w.A);
            expect(i.listing.listAgentKey, "hom-nay-cach-ly-4-o: thấy căn người khác").toBe(
              w.id.LA,
            );
          }
        },
      ],
      [
        "sàn A · câu đọc sàn B",
        async () => {
          const n = await asPerson(w, "LA", w.A, async (c) => {
            const { rows } = await c.query(
              "select count(*)::int as n from listings where company_id = $1",
              [w.B],
            );
            return (rows[0] as { n: number }).n;
          });
          expect(n, "hom-nay-cach-ly-4-o: sàn A đọc được dòng sàn B").toBe(0);
        },
      ],
      [
        "sàn B · danh sách",
        async () => {
          const r = await todayThrough(doorOf(lb, w.B), withCompany, ["ListAgent"], NOW);
          if (r.kind !== "ready")
            throw new Error(`hom-nay-cach-ly-4-o: không đọc được (${r.kind})`);
          expect(r.data.queue.items.length, "hom-nay-cach-ly-4-o: danh sách rỗng").toBeGreaterThan(
            0,
          );
          for (const i of r.data.queue.items) {
            expect(i.listing.companyId, "hom-nay-cach-ly-4-o: thấy căn sàn khác").toBe(w.B);
            expect(i.listing.listAgentKey, "hom-nay-cach-ly-4-o: thấy căn người khác").toBe(lb);
          }
        },
      ],
      [
        "sàn B · câu đọc sàn A",
        async () => {
          let n = -1;
          await withCompany(w.pool, { userId: lb, companyId: w.B }, async (c) => {
            const { rows } = await c.query(
              "select count(*)::int as n from listings where company_id = $1",
              [w.A],
            );
            n = (rows[0] as { n: number }).n;
          });
          expect(n, "hom-nay-cach-ly-4-o: sàn B đọc được dòng sàn A").toBe(0);
        },
      ],
    ];
    expect(cells).toHaveLength(4);
    for (const [, run] of cells) await run();
  });

  it("khong-dau-chu-3-o", async () => {
    const roles: [Person, Role][] = [
      ["BA", "BuyerAgent"],
      ["TL", "TeamLead"],
      ["CA", "CompanyAdmin"],
    ];
    expect(roles).toHaveLength(3);
    let reads = 0;
    const counting: typeof withCompany = (pool, ctx, fn) => {
      reads += 1;
      return withCompany(pool, ctx, fn);
    };
    for (const [who, role] of roles) {
      const r = await todayThrough(doorOf(w.id[who], w.A), counting, [role], NOW);
      expect(r, `khong-dau-chu-3-o: ${role} thấy danh sách`).toEqual({ kind: "not-list-agent" });
    }
    expect(reads, "khong-dau-chu-3-o: có câu đọc cho người không phải Đầu chủ").toBe(0);
  });

  it("hang-tuoi-dem-tu-luat", async () => {
    const r = await todayThrough(doorOf(w.id.LA, w.A), withCompany, ["ListAgent"], NOW);
    if (r.kind !== "ready") throw new Error(r.kind);
    const { rows } = await w.db.owner.query<{ n: number }>(
      "select count(*)::int as n from listings where company_id = $1 and list_agent_user_id = $2 and standard_status = 'Active'",
      [w.A, w.id.LA],
    );
    expect(r.data.queue.held, "hang-tuoi-dem-tu-luat: N khác số căn Đang bán").toBe(rows[0]!.n);
    expect(r.data.queue.due).toBe(r.data.queue.items.length);
  });

  it("dau-khong-mang-so", async () => {
    const stored = await w.db.owner.query<{ full_name: string; phones: string }>(
      "select full_name, phones from contacts where company_id = $1",
      [w.A],
    );
    expect(stored.rows.map((r) => r.full_name)).toContain(OWNER_NAME);
    expect(stored.rows.map((r) => r.phones)).toContain(OWNER_PHONE);
    const r = await todayThrough(doorOf(w.id.LA, w.A), withCompany, ["ListAgent"], NOW);
    if (r.kind !== "ready") throw new Error(r.kind);
    const text = JSON.stringify(r.data);
    expect(text.includes(OWNER_NAME), "dau-khong-mang-so: có tên hay số chủ nhà").toBe(false);
    expect(text.includes(OWNER_PHONE), "dau-khong-mang-so: có tên hay số chủ nhà").toBe(false);
  });
});
