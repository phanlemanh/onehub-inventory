// The units of an owner (rows ZL-2 and ZL-3): those the person of the session keeps, those that stand beside a conversation,
// and those in the name of one owner.
// Read from the listings at every call, so a price or a status is never a copy.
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

/** A unit beside a conversation, with whose it is: of the person of the session, of somebody else, or nobody's. Never who (row ZL-6). */
export type UnitBeside = KeptUnit & { keeper: "me" | "other" | "none" };

type Row = {
  id: string;
  status: ListingStandardStatus;
  price: string | null;
  confirmed: Date | null;
};

/** Whether the person of the session keeps this unit, with or without an owner. */
export async function keepsListing(client: Queryable, listingId: string): Promise<boolean> {
  const { rows } = await client.query(
    "select 1 from listings where id = $1 and list_agent_user_id::text = current_setting('app.user_id', true)",
    [listingId],
  );
  return rows.length > 0;
}

const ROW =
  "l.id::text as id, l.standard_status as status, l.list_price::text as price, l.last_confirmed_at as confirmed";

type OwnedUnit = KeptUnit & { ownerContactIds: string[] };
/** What the person of the session keeps, the oldest first, with the owners of each. */
export const readKeptUnits = (client: Queryable): Promise<OwnedUnit[]> =>
  readOwned(client, "l.list_agent_user_id::text = current_setting('app.user_id', true)");
/** Every unit with an owner the person of the session may read: for whoever looks up everybody of the brokerage (row ZL-3). */
export const readOwnedUnits = (client: Queryable): Promise<OwnedUnit[]> =>
  readOwned(client, "l.removed_at is null");

/**
 * The units first, then their owners, then the two together: joined in one step, the rule of the owners asks about a unit again
 * for every pair while the database has not counted its tables since they grew (migration 077_tinh_mot_lan_luat_doc).
 */
async function readOwned(client: Queryable, which: string): Promise<OwnedUnit[]> {
  const { rows } = await client.query(
    `with units as materialized (select ${ROW} from listings l where ${which}),
          owners as materialized (
            select o.listing_id::text as id, array_agg(distinct o.contact_id::text) as owners
              from listing_owners o
             where o.removed_at is null and o.listing_id = any (array(select u.id::uuid from units u))
             group by o.listing_id)
     select u.*, o.owners from units u join owners o on o.id = u.id`,
    [],
  );
  const owners = new Map(
    (rows as (Row & { owners: string[] })[]).map((row) => [row.id, row.owners]),
  );
  return (await named(client, rows as Row[])).map((unit) => ({
    ...unit,
    ownerContactIds: owners.get(unit.listingId)!,
  }));
}

/**
 * Units by their id, the oldest first. Which of them a person may see beside a conversation is the caller's to have asked. The
 * owners stay out of it: only the keeper of a unit reads its owners, and whoever a conversation was given to keeps none.
 */
export async function readUnitsById(
  client: Queryable,
  ids: readonly string[],
): Promise<UnitBeside[]> {
  const { rows } = await client.query(
    `select ${ROW}, case when l.list_agent_user_id is null then 'none'
                         when l.list_agent_user_id::text = current_setting('app.user_id', true) then 'me'
                         else 'other' end as keeper
       from listings l where l.id = any($1::uuid[])`,
    [ids],
  );
  const keepers = new Map(
    (rows as (Row & Pick<UnitBeside, "keeper">)[]).map((row) => [row.id, row.keeper]),
  );
  return (await named(client, rows as Row[])).map((unit) => ({
    ...unit,
    keeper: keepers.get(unit.listingId)!,
  }));
}

/** Row ZL-5: who stands on a unit as its owner now, as the person of the session may read it. */
export async function readOwnerIds(client: Queryable, listingId: string): Promise<string[]> {
  const { rows } = await client.query(
    "select distinct contact_id::text as id from listing_owners where listing_id = $1 and removed_at is null",
    [listingId],
  );
  return (rows as { id: string }[]).map(({ id }) => id);
}

export type UnitHolder = {
  listingId: string;
  unitCode: string;
  /** As the inventory shows it; null for a unit nobody keeps. */
  holder: string | null;
  mine: boolean;
};

/** Row ZL-5: who keeps each of these units at this moment. */
export async function readHolders(
  client: Queryable,
  ids: readonly string[],
): Promise<UnitHolder[]> {
  if (ids.length === 0) return [];
  const { rows } = await client.query(
    `select id::text as id, list_agent_user_id is not null as kept, list_agent_full_name as name,
            coalesce(list_agent_user_id::text = current_setting('app.user_id', true), false) as mine
       from listings where id = any($1::uuid[])`,
    [ids],
  );
  const codes = new Map((await listingUnitCodes(client, ids)).map(({ id, code }) => [id, code]));
  return (rows as { id: string; kept: boolean; name: string | null; mine: boolean }[]).map(
    ({ id, kept, name, mine }) => ({
      listingId: id,
      unitCode: codes.get(id) ?? "",
      holder: kept ? (name ?? "") : null,
      mine,
    }),
  );
}

/** The units in the name of one owner, as the person of the session may read them, the oldest first. */
export async function readUnitsOfOwner(client: Queryable, contactId: string): Promise<KeptUnit[]> {
  const { rows } = await client.query(
    `select ${ROW} from listings l
      where exists (select from listing_owners o where o.listing_id = l.id and o.contact_id = $1 and o.removed_at is null)`,
    [contactId],
  );
  return named(client, rows as Row[]);
}

async function named(client: Queryable, rows: readonly Row[]): Promise<KeptUnit[]> {
  const units = new Map(rows.map((row) => [row.id, row]));
  return (await listingUnitCodes(client, [...units.keys()])).map(({ id, code }) => {
    const unit = units.get(id)!;
    return {
      listingId: id,
      unitCode: code,
      status: unit.status,
      listPrice: unit.price === null ? null : Number(unit.price),
      lastConfirmedAt: unit.confirmed?.toISOString() ?? null,
    };
  });
}
