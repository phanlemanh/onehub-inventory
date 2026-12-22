// When a waiting unit does not take the catalog unit its code finds (row NT-D): two open listings of one company on one
// unit would read as two offers of it. The listings answer through functions of the database, since this module owns none.
import type { DbClient } from "@/modules/identity/server";

/**
 * How careful one pass is. `second-offer`: every pass over many units (an import, a lookup, the button, an assignment)
 * matches what it always did, but never makes a second open listing. `none`: one unit saved by hand, where the save
 * itself refuses and says why.
 */
export type Hold = "second-offer" | "none";

/** A waiting unit and the one catalog unit its code finds. */
export interface FoundUnit {
  id: string;
  unitKey: string;
}

/**
 * One pass over many units at a time in a company, until the caller's transaction ends: what is on offer is read and the
 * units are written after it, so two passes at once would both see none. Whoever writes projects or waiting units as well
 * takes it before them, first of all, so nobody waits in a ring; asking again in one transaction costs nothing. One lock
 * for the company, not one a unit: a pass over thousands of units would fill the lock table.
 */
export async function holdMatches(c: DbClient): Promise<void> {
  await c.query(
    `select pg_advisory_xact_lock(hashtextextended('company_unit_matches:' || current_setting('app.company_id', true), 0))`,
  );
}

/** Of these, the waiting units that must keep waiting; the first of several that find one catalog unit gets it. */
export async function heldBack(
  c: DbClient,
  found: readonly FoundUnit[],
  hold: Hold,
): Promise<Set<string>> {
  if (hold === "none" || !found.length) return new Set();
  await holdMatches(c);
  const { rows } = await c.query(
    `select (select coalesce(array_agg(k), '{}') from app.catalog_units_on_offer($1::text[]) k) as taken,
            (select coalesce(array_agg(p::text), '{}') from app.pending_units_on_offer($2::uuid[]) p) as offered`,
    [found.map((f) => f.unitKey), found.map((f) => f.id)],
  );
  const { taken, offered } = rows[0] as { taken: string[]; offered: string[] };
  const own = new Set(offered);
  const gone = new Set(taken);
  const held = new Set<string>();
  for (const f of found) {
    // Without a listing of its own a unit makes no second offer.
    if (!own.has(f.id)) continue;
    if (gone.has(f.unitKey)) held.add(f.id);
    else gone.add(f.unitKey);
  }
  return held;
}
