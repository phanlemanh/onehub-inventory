// The units of one owner that the person of the session keeps, with what a reply in the inbox is judged against (row ZL-6): the
// price and the status now, the version a press is sent with, and when any of it last moved. Read at every call: a reply
// older than the last change says nothing new of the unit.
import type { ListingStandardStatus } from "../../generated/ontology";

import type { Queryable } from "./create";
import type { UnitFacts } from "./price-in-text";
import { listingUnitCodes } from "./unit-codes";

type Row = {
  id: string;
  version: number;
  status: ListingStandardStatus;
  price: string | null;
  changed: Date | null;
};

// A confirmation from Today is an event and no call, so both are asked. An edit of the interior alone moves nothing here.
const UNITS = `
  select l.id::text as id, l.version, l.standard_status as status, l.list_price::text as price,
         greatest(
           (select max(e.occurred_at) from listing_events e
             where e.listing_id = l.id and e.kind in ('PriceChanged', 'StatusChanged', 'OwnerConfirmed')),
           (select max(c.called_at) from owner_calls c where c.listing_id = l.id)) as changed
    from listings l
   where l.list_agent_user_id::text = current_setting('app.user_id', true)
     and exists (select 1 from listing_owners o
                  where o.listing_id = l.id and o.contact_id = $1 and o.removed_at is null)`;

/** Oldest first. A unit without a code cannot be named on the screen, so it is not offered. */
export async function readReplyUnits(client: Queryable, contactId: string): Promise<UnitFacts[]> {
  const rows = new Map(
    ((await client.query(UNITS, [contactId])).rows as Row[]).map((row) => [row.id, row]),
  );
  return (await listingUnitCodes(client, [...rows.keys()])).flatMap(({ id, code }) => {
    const row = rows.get(id);
    if (!row || code === "") return [];
    return [
      {
        listingId: id,
        unitCode: code,
        version: Number(row.version),
        status: row.status,
        // The database holds no lease kind yet: every listing is a sale, as the comparables read it.
        transaction: "sale",
        listPrice: row.price === null ? null : Number(row.price),
        changedAt: row.changed,
      },
    ];
  });
}

/**
 * Everybody who keeps, kept or ever worked on a unit of the brokerage, for a rule that hides their names: who left it is
 * spoken of still. Who was a member and never touched a unit is not found here.
 */
export async function readUnitPeople(client: Queryable): Promise<string[]> {
  const { rows } = await client.query(
    `select actor_user_id::text as id from listing_events
     union select caller_user_id::text from owner_calls
     union select list_agent_user_id::text from listings where list_agent_user_id is not null
     union select side.id from listing_events e
             cross join lateral (values (e.change->>'from'), (e.change->>'to')) as side (id)
            where e.kind = 'KeeperChanged' and side.id is not null`,
  );
  return (rows as { id: string }[]).map((row) => row.id);
}

export interface UnkeptUnit {
  listingId: string;
  unitCode: string;
  /** What the person can do about it: take it, choose who keeps it, or ask a team lead to. */
  way: "claim" | "change" | "ask-lead";
}

/**
 * This owner's units nobody keeps and somebody may take (app.claim_listing, migration 054), for a person who may read the
 * owner of a unit they do not keep: the row rules decide, so a list agent with no such right gets none.
 */
export async function readUnkeptUnits(client: Queryable, contactId: string): Promise<UnkeptUnit[]> {
  const { rows } = await client.query(
    `select l.id::text as id,
            case when app.allowed('claimListing') is not null then 'claim'
                 when app.allowed('changeListAgent') is not null then 'change' else 'ask-lead' end as way
       from listings l
      where l.list_agent_user_id is null and l.removed_at is null and l.standard_status not in ('Closed', 'Withdrawn')
        and exists (select 1 from listing_owners o
                     where o.listing_id = l.id and o.contact_id = $1 and o.removed_at is null)`,
    [contactId],
  );
  const ways = new Map(
    (rows as { id: string; way: UnkeptUnit["way"] }[]).map((row) => [row.id, row.way]),
  );
  return (await listingUnitCodes(client, [...ways.keys()])).flatMap(({ id, code }) =>
    code === "" ? [] : [{ listingId: id, unitCode: code, way: ways.get(id)! }],
  );
}

/** Whether this owner has a unit in the brokerage that the person of the session does not keep: yes or no, nothing else. */
export async function ownerHasUnitElsewhere(
  client: Queryable,
  contactId: string,
): Promise<boolean> {
  const { rows } = await client.query("select app.owner_has_unit_elsewhere($1) as elsewhere", [
    contactId,
  ]);
  return (rows as { elsewhere: boolean }[])[0]!.elsewhere;
}
