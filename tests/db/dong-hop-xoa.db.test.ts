// Row 18f (dong-hop-xoa-ca-lop, AC-6, E6) in the database: GET /api/v1/contacts/[id]/erase asks, read-only, whether a
// contact was erased. Same door as the erase (eraseContactPersonalData, team lead, company cell): whoever the erase
// refuses for their rights gets the same code from the check; another company's contact is not found; the answer is
// exactly {erased}; nothing is written. The isolation case lives here, not in db/tests/cach-ly.sql (PR #337, G-1812-8).
// Fixtures are written as the owner; the check runs through the product's handlers, the door and withCompany, under the
// API role. Sample data only: [Tên], 0900 000 0xx.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { createContactsHandlers } from "@/modules/contacts/contacts-http";
import type { ActionName } from "@/modules/identity";
import { withCompany } from "@/modules/identity/with-company";

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";

vi.mock("server-only", () => ({}));

let w: World;
let erased: string;
let kept: string;
let removed: string;
beforeAll(async () => {
  w = await world(`dhx_${process.pid}`);
  // TL is also a team lead of B: the sharpest cross-company case is the same person with the other company's id.
  await w.db.owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{TeamLead}')",
    [w.B, w.id.TL],
  );
  const contact = async (name: string | null, phones: string | null, removedNow: boolean) =>
    (
      await w.db.owner.query<{ id: string }>(
        `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, lead_source,
           removed_at, removed_by)
         values ($1, $2, '{Seller}', $3, $4, $5, 'Referral', case when $6 then now() end, case when $6 then $5::uuid end)
         returning id`,
        [w.A, name, phones, phones, w.id.LA, removedNow],
      )
    ).rows[0]!.id;
  kept = await contact("[Tên] Chủ 01", "0900000011", false);
  removed = await contact("[Tên] Chủ 02", "0900000012", true);
  // Erased the way the product erases: through app.erase_contact as the team lead.
  erased = await contact("[Tên] Chủ 03", "0900000013", false);
  const version = (
    await w.db.owner.query<{ version: number }>("select version from contacts where id = $1", [
      erased,
    ])
  ).rows[0]!.version;
  const yesterday = new Date(Date.now() + 7 * 3_600_000 - 86_400_000).toISOString().slice(0, 10);
  const res = await contactsAs("TL").erase(
    new Request(`http://x/api/v1/contacts/${erased}/erase`, {
      method: "POST",
      body: JSON.stringify({ version, requestedOn: yesterday }),
    }),
    erased,
  );
  expect(res.status, "fixture: the erase went through").toBe(200);
}, 120_000);
afterAll(async () => {
  if (w) await dropWorld(w);
});

/** The door of the permission table for `who` in `company`, as the route would open it. */
function doorAs(who: Person, company: string) {
  return async (_req: Request, action: ActionName) => {
    const r = await w.db.owner.query<{ scope: string | null }>(
      `select max(p.scope) as scope from app.permissions p join company_members m on p.role = any (m.roles)
        where m.company_id = $1 and m.user_id = $2 and p.action = $3`,
      [company, w.id[who], action],
    );
    const scope = r.rows[0]?.scope ?? null;
    if (!scope) return "forbidden" as const;
    return { pool: w.pool, ctx: { userId: w.id[who], companyId: company }, scope } as never;
  };
}
const contactsAs = (who: Person, company?: string) =>
  createContactsHandlers({ door: doorAs(who, company ?? w.A), withCompany });

const check = (who: Person, id: string, company?: string) =>
  contactsAs(who, company).erased(new Request(`http://x/api/v1/contacts/${id}/erase`), id);

const rowOf = async (id: string) =>
  (
    await w.db.owner.query<{ version: number; updated_at: string; full_name: string | null }>(
      "select version, updated_at::text, full_name from contacts where id = $1",
      [id],
    )
  ).rows[0]!;

describe("hỏi đã xoá chưa", () => {
  it("hỏi đã xoá chưa: the team lead reads erased → true, kept and removed → false, exactly {erased}", async () => {
    for (const [id, want] of [
      [erased, true],
      [kept, false],
      [removed, false],
    ] as const) {
      const res = await check("TL", id);
      expect(res.status).toBe(200);
      const text = await res.text();
      expect(JSON.parse(text)).toEqual({ erased: want });
      expect(text, "no name or number in the answer").not.toMatch(/Tên|0900/);
    }
  });

  it("hỏi đã xoá chưa: who the erase refuses for their rights gets the same code from the check", async () => {
    const version = (await rowOf(kept)).version;
    for (const who of ["LA", "BA", "CA", "X"] as const) {
      const post = await contactsAs(who).erase(
        new Request(`http://x/api/v1/contacts/${kept}/erase`, {
          method: "POST",
          body: JSON.stringify({ version, requestedOn: "2026-12-01" }),
        }),
        kept,
      );
      const get = await check(who, kept);
      expect(post.status, `${who}: the erase refuses`).toBeGreaterThanOrEqual(400);
      expect(get.status, `${who}: the check answers as the erase`).toBe(post.status);
      expect(await get.json()).toEqual(await post.json());
    }
    expect((await rowOf(kept)).full_name, "nobody erased the kept contact").toBe("[Tên] Chủ 01");
  });

  it("hỏi đã xoá chưa: another company's contact is not found, even for a team lead of both", async () => {
    for (const id of [erased, kept]) {
      const res = await check("TL", id, w.B);
      expect(res.status, "B's team lead asks for A's contact").toBe(404);
      expect(await res.json()).toEqual({ error: "not-found" });
    }
    const y = await check("Y", kept, w.B);
    expect([403, 404]).toContain(y.status);
  });

  it("hỏi đã xoá chưa: the check writes nothing", async () => {
    const before = await Promise.all([kept, removed, erased].map(rowOf));
    for (let i = 0; i < 3; i += 1) for (const id of [kept, removed, erased]) await check("TL", id);
    const after = await Promise.all([kept, removed, erased].map(rowOf));
    expect(after).toEqual(before);
  });
});
