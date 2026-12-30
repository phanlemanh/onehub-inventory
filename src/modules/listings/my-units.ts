// The units of one owner that the person of the session keeps, with what the right to send one asks for (row ZL-7).
import type { DbClient } from "../identity/server";

import { readUnitsById, type KeptUnit } from "./kept-units";

const MINE_OF = `l.list_agent_user_id::text = current_setting('app.user_id', true)
  and exists (select from listing_owners o where o.listing_id = l.id and o.contact_id = $1 and o.removed_at is null)`;

export type MyUnit = KeptUnit & { legalStatus: string | null; occupantType: string | null };

/** The oldest first. */
export async function readMyUnitsOf(client: DbClient, contactId: string): Promise<MyUnit[]> {
  const { rows } = await client.query(
    `select l.id::text as id, l.legal_status as "legalStatus", l.occupant_type as "occupantType"
       from listings l where ${MINE_OF}`,
    [contactId],
  );
  const mine = new Map(
    (rows as { id: string; legalStatus: string | null; occupantType: string | null }[]).map(
      ({ id, ...more }) => [id, more] as const,
    ),
  );
  if (mine.size === 0) return [];
  return (await readUnitsById(client, [...mine.keys()])).map(({ keeper: _mine, ...unit }) => ({
    ...unit,
    ...mine.get(unit.listingId)!,
  }));
}

/**
 * Whether it is one of them, asked with the unit held until the transaction ends: a hand-over that came first is seen here,
 * and one that comes now waits.
 */
export async function holdMyUnitOf(
  client: DbClient,
  listingId: string,
  contactId: string,
): Promise<boolean> {
  await client.query("select 1 from listings where id = $1 for update", [listingId]);
  const { rows } = await client.query(`select 1 from listings l where l.id = $2 and ${MINE_OF}`, [
    contactId,
    listingId,
  ]);
  return rows.length > 0;
}
