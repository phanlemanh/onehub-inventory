// One place, two kinds of unit (roadmap row 12, AC-3, AC-12): a pending unit of the company that has since been matched
// to a catalog unit names the same place as that catalog unit. Its listings stay on the pending link, so whatever row
// 12 asks of «this unit» — its open listing, its latest closed listing — asks both link tables. The file import
// (imports/store.ts) and the move of a listing to another unit (listings-http.ts, moveUnit) count the same way (Listing
// rule one-open-listing-per-unit); the search and the add door read it here.
import type { DbClient } from "@/modules/identity/server";

import type { ListingUnitRef } from "./create";
import {
  REUSABLE_STATUSES,
  reuseByDefault,
  type PreviousListing,
  type ReusableStatus,
} from "./reuse";

/**
 * The company's open listing on each of these catalog units and pending units. A catalog unit also counts the open
 * listing of a pending unit matched to it; a pending unit also counts the open listing of the catalog unit it was
 * matched to.
 */
export async function openListingsOf(
  c: DbClient,
  upis: readonly string[],
  pendingIds: readonly string[],
): Promise<{ onUnit: Map<string, string>; onPending: Map<string, string> }> {
  const onUnit = new Map<string, string>();
  const onPending = new Map<string, string>();
  if (upis.length > 0) {
    const { rows } = await c.query(
      `select upi, listing_id::text from listing_units where open and upi = any($1::text[])
       union all
       select u.upi, p.listing_id::text from listing_pending_units p
         join company_pending_units cpu on cpu.id = p.pending_unit_id
         join catalog_units u on u.unit_key = cpu.unit_key
        where p.open and u.upi = any($1::text[])`,
      [[...new Set(upis)]],
    );
    for (const r of rows as { upi: string; listing_id: string }[])
      if (!onUnit.has(r.upi)) onUnit.set(r.upi, r.listing_id);
  }
  if (pendingIds.length > 0) {
    const { rows } = await c.query(
      `select pending_unit_id::text as id, listing_id::text from listing_pending_units
        where open and pending_unit_id = any($1::uuid[])
       union all
       select cpu.id::text, l.listing_id::text from listing_units l
         join catalog_units u on u.upi = l.upi
         join company_pending_units cpu on cpu.unit_key = u.unit_key
        where l.open and cpu.id = any($1::uuid[])`,
      [[...new Set(pendingIds)]],
    );
    for (const r of rows as { id: string; listing_id: string }[])
      if (!onPending.has(r.id)) onPending.set(r.id, r.listing_id);
  }
  return { onUnit, onPending };
}

/** The open listing of the company on one unit, counting the units matched to it. */
export async function openListingOnPlace(
  c: DbClient,
  unit: ListingUnitRef,
): Promise<string | undefined> {
  if ("upi" in unit) return (await openListingsOf(c, [unit.upi], [])).onUnit.get(unit.upi);
  return (await openListingsOf(c, [], [unit.pendingUnitId])).onPending.get(unit.pendingUnitId);
}

/**
 * Whether the company has another open listing on the catalog unit this pending unit is matched to: on the catalog unit
 * itself, or on another pending unit matched to it. The unit's own listings do not count (row DT-5).
 */
export async function openListingBeside(c: DbClient, pendingUnitId: string): Promise<boolean> {
  const { rowCount } = await c.query(
    `select 1 from company_pending_units me join catalog_units u on u.unit_key = me.unit_key
      where me.id = $1::uuid
        and (exists (select 1 from listing_units l where l.open and l.upi = u.upi)
          or exists (select 1 from company_pending_units o join listing_pending_units p on p.pending_unit_id = o.id
                      where p.open and o.unit_key = me.unit_key and o.id <> me.id))`,
    [pendingUnitId],
  );
  return (rowCount ?? 0) > 0;
}

/**
 * The latest closed listing — sold or withdrawn — of the place a unit names: a catalog unit with every pending unit
 * matched to it, or a pending unit with the catalog unit it was matched to. Latest is the one closed last (its last
 * change); a pending link the listing has moved off does not count, its catalog link does. The one rule of «Lấy lại thông
 * tin lần chào trước»: the add door and the unit search both read it here.
 */
export async function latestClosedOnPlace(
  c: DbClient,
  unit: ListingUnitRef,
): Promise<PreviousListing | null> {
  const { rows } = await c.query(
    `with pend as (
       select cpu.id from company_pending_units cpu
        where cpu.id = $2::uuid
           or cpu.unit_key = (select unit_key from catalog_units where upi = $1::text)
     ), cat as (
       select $1::text as upi where $1::text is not null
       union
       select u.upi from company_pending_units cpu join catalog_units u on u.unit_key = cpu.unit_key
        where cpu.id = $2::uuid
     )
     select l.id::text, l.standard_status, l.list_price::text,
            coalesce(l.close_date, l.updated_at::date)::text as on
       from listings l
      where l.standard_status = any($3::text[])
        and (exists (select 1 from listing_units lu where lu.listing_id = l.id and lu.upi in (select upi from cat))
          or exists (select 1 from listing_pending_units lp
                      where lp.listing_id = l.id and lp.moved_at is null and lp.pending_unit_id in (select id from pend)))
      order by l.updated_at desc, l.created_at desc, l.id
      limit 1`,
    [
      "upi" in unit ? unit.upi : null,
      "pendingUnitId" in unit ? unit.pendingUnitId : null,
      [...REUSABLE_STATUSES],
    ],
  );
  const r = rows[0] as
    | { id: string; standard_status: ReusableStatus; list_price: string | null; on: string }
    | undefined;
  if (!r) return null;
  return {
    id: r.id,
    standardStatus: r.standard_status,
    on: r.on,
    listPrice: r.list_price === null ? null : Number(r.list_price),
    reuseByDefault: reuseByDefault(r.standard_status),
  };
}
