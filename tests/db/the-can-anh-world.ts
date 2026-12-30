// The scene of the tests of row ZL-7: the inbox of ZL-2 with a unit whose card may go.
import { seedSampleInventory } from "./can-mau";
import { inbox, rows, talk } from "./hop-thu-world";
import type { World } from "./bang-quyen-world";

/** The unit may go to a customer from now on. Without a unit of the catalog behind it, it needs the `number` somebody typed. */
export async function mayGo(w: World, listing: string, number?: string): Promise<void> {
  await w.db.owner.query(
    `update listings set standard_status = 'Active', occupant_type = 'Vacant', legal_status = 'Sổ hồng',
                         furnished = 'Partially', list_price = coalesce(list_price, 3250000000) where id = $1`,
    [listing],
  );
  if (number)
    await w.db.owner.query(
      `with typed as (
         insert into company_pending_units (company_id, raw_code)
         select company_id, $2 from listings where id = $1 returning id, company_id)
       insert into listing_pending_units (listing_id, company_id, pending_unit_id, open)
       select $1, company_id, id, true from typed`,
      [listing, number],
    );
}

/** A conversation with an owner of a unit that may go, on a catalog unit with every value a card can show. */
export async function cardTalk(suffix: string) {
  const w = await inbox(suffix);
  await seedSampleInventory(w.db.owner, w.A, { id: w.id.LA, name: "[Tên] LA" });
  const t = await talk(w);
  const free = await rows<{
    unit_key: string;
    upi: string;
    subdivision_key: string;
  }>(
    w,
    `select u.unit_key, u.upi, u.subdivision_key from catalog_units u
      where not exists (select from listing_units l where l.upi = u.upi)
        and u.building_key is not null and u.living_area is not null and u.direction_faces is not null
      order by u.unit_key limit 2`,
  );
  await mayGo(w, t.listing);
  await w.db.owner.query(
    "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
    [t.listing, w.A, free[0]!.upi],
  );
  return { w, ...t, unit: free[0]!, other: free[1]! };
}
