// Row ZL-7, eval E1 in the database (_acceptance/the-can-va-anh-chu-gui AC-1): some listings read alone are what the
// whole inventory shows of them, on every kind of unit, so the card in a chat is the text of «Gửi cho khách» letter for
// letter. Read through the identity module's door, withCompany, under the API role, on this lane's Postgres.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { catalogAttributesOf } from "@/app/(app)/inventory-view";
import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import { readAsShown } from "@/modules/listings/as-shown";
import { readInventory } from "@/modules/listings/inventory-read";
import { customerCopies } from "@/modules/sharing";
import { unitCard } from "@/modules/sharing/unit-card";

import { asPerson, dropWorld, joinB, world, type Person, type World } from "./bang-quyen-world";
import { seedSampleInventory } from "./can-mau";

// Outside Next.js its "server-only" guard has nothing to guard.
vi.mock("server-only", () => ({}));

let w: World;
/** One listing on each kind of unit, by what the unit is. */
let ids: Record<"catalog" | "own" | "waiting" | "matched" | "noBuilding", string>;

/** A listing that may go to a customer, with no unit yet. */
async function sendable(company: string, more = ""): Promise<string> {
  const id = crypto.randomUUID();
  await w.db.owner.query(
    `insert into listings (id, company_id, standard_status, list_price, occupant_type, legal_status, furnished,
                           list_agent_user_id, list_agent_full_name)
     values ($1, $2, 'Active', 3200000000, 'Vacant', 'Sổ hồng', 'Partially', $3, '[Tên]')`,
    [id, company, w.id.LA],
  );
  if (more) await w.db.owner.query(`update listings set ${more} where id = $1`, [id]);
  return id;
}

async function onPending(listing: string, code: string, unitKey: string | null, project: string) {
  const { rows } = await w.db.owner.query<{ id: string }>(
    `insert into company_pending_units (company_id, raw_code, building_text, unit_key, matched_at, subdivision_key)
     values ($1, $2, 'Toà chờ', $3::text, case when $3::text is null then null else now() end, $4) returning id`,
    [w.A, code, unitKey, unitKey ? null : project],
  );
  await w.db.owner.query(
    "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, true)",
    [listing, w.A, rows[0]!.id],
  );
}
const onCatalog = (listing: string, upi: string) =>
  w.db.owner.query(
    "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
    [listing, w.A, upi],
  );

beforeAll(async () => {
  w = await world("the_can_anh_the");
  await seedSampleInventory(w.db.owner, w.A, { id: w.id.LA, name: "[Tên] LA" });
  const { rows: free } = await w.db.owner.query<{
    unit_key: string;
    upi: string;
    subdivision_key: string;
  }>(
    `select u.unit_key, u.upi, u.subdivision_key from catalog_units u
      where not exists (select from listing_units l where l.upi = u.upi)
        and u.building_key is not null and u.living_area is not null and u.direction_faces is not null
      order by u.unit_key limit 3`,
  );
  expect(free).toHaveLength(3);
  const project = free[0]!.subdivision_key;
  ids = {
    catalog: await sendable(w.A),
    own: await sendable(
      w.A,
      "living_area = 91.5, living_area_source = 'Typed', floor = '21', floor_source = 'Typed'",
    ),
    waiting: await sendable(w.A, "bedrooms_total = 3, bedrooms_total_source = 'File'"),
    matched: await sendable(w.A),
    noBuilding: await sendable(w.A),
  };
  await onCatalog(ids.catalog, free[0]!.upi);
  await onCatalog(ids.own, free[1]!.upi);
  await onPending(ids.waiting, "ZZ-99.01", null, project);
  await onPending(ids.matched, "ZZ-99.02", free[2]!.unit_key, project);
  await w.db.owner.query(
    `insert into catalog_units (unit_key, upi, subdivision_key, unit_number, property_type, property_sub_type, living_area)
     values ($1, 'urn:onehub:upi:mau-khong-day', $2, '101', 'Residential', 'Townhouse', 120)`,
    [`unt_${"9".padStart(26, "0")}`, project],
  );
  await onCatalog(ids.noBuilding, "urn:onehub:upi:mau-khong-day");
});
afterAll(async () => {
  if (w) await dropWorld(w);
});

const whole = (who: Person = "LA", company = w.A) =>
  asPerson(w, who, company, (c) => readInventory(c, w.id[who]));
const alone = (want: readonly string[], who: Person = "LA", company = w.A) =>
  asPerson(w, who, company, (c) => readAsShown(c, w.id[who], want));

describe("the card of a unit is what the inventory shows", () => {
  it("each kind of unit, read alone: the same listing, the same code, the same catalog values, the same text", async () => {
    const data = await whole();
    const catalog = catalogAttributesOf(data);
    const texts = new Map(
      customerCopies(data.current, PUBLIC_UNIT_WORDS, catalog).map((c) => [c.id, c.copyText]),
    );
    const shownCode = new Map(
      data.listingUnits.map((x) => [
        x.listingId,
        data.units.find((u) => u.upi === x.upi)?.unitNumber,
      ]),
    );
    for (const [kind, id] of Object.entries(ids)) {
      const shown = (await alone([id])).get(id)!;
      expect(shown.listing, kind).toEqual(data.current.find((l) => l.id === id));
      expect(shown.code, kind).toBe(shownCode.get(id));
      expect(shown.catalog, kind).toEqual(catalog[id]);
      expect(unitCard(shown, PUBLIC_UNIT_WORDS), kind).toMatchObject({ text: texts.get(id) });
      expect(texts.get(id), kind).toBeTruthy();
    }
    // The five are five kinds, not one five times.
    expect((await alone([ids.waiting])).get(ids.waiting)!.code).toBe("ZZ-99.01");
    expect((await alone([ids.noBuilding])).get(ids.noBuilding)!.listing.buildingName).toBe("");
    expect(texts.get(ids.own)).toContain("91,5");
    expect(new Set(Object.values(ids).map((id) => texts.get(id))).size).toBeGreaterThan(3);
  });

  it("every listing of the company at once, the earlier ones too, is the whole inventory", async () => {
    const data = await whole();
    const all = [...data.current, ...data.earlier];
    expect(data.earlier.length).toBeGreaterThan(0);
    const shown = await alone(all.map((l) => l.id));
    expect(shown.size).toBe(all.length);
    for (const l of all) expect(shown.get(l.id)!.listing).toEqual(l);
  });

  it("a listing of another company is not there, for the same person too", async () => {
    // Person X is a list agent of A and the admin of B.
    expect((await alone([ids.catalog], "X", w.A)).size).toBe(1);
    expect((await alone([ids.catalog], "X", w.B)).size).toBe(0);
    expect((await alone([ids.catalog], "Y", w.B)).size).toBe(0);
    // Its keeper, in B as list agent and team lead.
    await joinB(w, "LA");
    expect((await alone([ids.catalog], "LA", w.A)).size).toBe(1);
    expect((await alone([ids.catalog], "LA", w.B)).size).toBe(0);
  });
});
