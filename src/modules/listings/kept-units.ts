// The units the person of the session keeps that have an owner (row ZL-2): what stands beside a conversation with that owner.
// Read from the listings at every call, so a price or a status is never a copy; a unit someone else keeps is not in it.
import type { ListingStandardStatus } from "../../generated/ontology";

import type { Queryable } from "./create";
import { listingUnitCodes } from "./unit-codes";

export type KeptUnit = {
  listingId: string;
  unitCode: string;
  status: ListingStandardStatus;
  listPrice: number | null;
  lastConfirmedAt: string | null;
};

type Row = {
  id: string;
  status: ListingStandardStatus;
  price: string | null;
  confirmed: Date | null;
  owners: string[];
};

/** Whether the person of the session keeps this unit, with or without an owner. */
export async function keepsListing(client: Queryable, listingId: string): Promise<boolean> {
  const { rows } = await client.query(
    "select 1 from listings where id = $1 and list_agent_user_id::text = current_setting('app.user_id', true)",
    [listingId],
  );
  return rows.length > 0;
}

/** Oldest first; only the units of these owners when they are given. */
export async function readKeptUnits(
  client: Queryable,
  contactIds?: readonly string[],
): Promise<(KeptUnit & { ownerContactIds: string[] })[]> {
  const { rows } = await client.query(
    `select l.id::text as id, l.standard_status as status, l.list_price::text as price, l.last_confirmed_at as confirmed,
            array_agg(distinct o.contact_id::text) as owners
       from listings l
       join listing_owners o on o.listing_id = l.id and o.removed_at is null
      where l.list_agent_user_id::text = current_setting('app.user_id', true)
        and ($1::uuid[] is null or o.contact_id = any($1::uuid[]))
      group by l.id`,
    [contactIds ?? null],
  );
  const units = new Map((rows as Row[]).map((row) => [row.id, row]));
  return (await listingUnitCodes(client, [...units.keys()])).map(({ id, code }) => {
    const unit = units.get(id)!;
    return {
      listingId: id,
      unitCode: code,
      status: unit.status,
      listPrice: unit.price === null ? null : Number(unit.price),
      lastConfirmedAt: unit.confirmed?.toISOString() ?? null,
      ownerContactIds: unit.owners,
    };
  });
}
