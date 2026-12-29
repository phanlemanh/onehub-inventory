// What stands beside the lines of a conversation (row ZL-7): where a photo went, which unit a message carried, and the units
// the reader may still attach. Read again at every opening, under the row rules; where a photo is kept is never read here.
import { readUnitsById, readMyUnitsOf } from "@/modules/listings/server";
import type { DbClient } from "@/modules/identity/server";
import { notSendableWhy } from "@/modules/sharing";

import type { ConversationView, PhotoOnLine } from "./conversation";

export type PhotoMarks = Pick<PhotoOnLine, "units" | "elsewhere">;

/** The units these photos are in, by the key of the photo: by name for who keeps the unit, else only that there is one. */
export async function readPhotoMarks(
  client: DbClient,
  keys: readonly string[],
): Promise<Map<string, PhotoMarks>> {
  if (keys.length === 0) return new Map();
  const { rows } = await client.query(
    "select source_key::text as key, listing_id::text as listing from app.photos_by_source($1::uuid[])",
    [[...keys]],
  );
  const found = rows as { key: string; listing: string | null }[];
  const mine = [...new Set(found.flatMap(({ listing }) => listing ?? []))];
  const units = mine.length > 0 ? await readUnitsById(client, mine) : [];
  return new Map(
    keys.map((key) => {
      const of = found.filter((one) => one.key === key);
      const named = units.filter((unit) => of.some(({ listing }) => listing === unit.listingId));
      return [
        key,
        {
          units: named.map(({ listingId, unitCode }) => ({ listingId, code: unitCode })),
          ...(of.some(({ listing }) => listing === null) && { elsewhere: true }),
        },
      ];
    }),
  );
}

/** The unit each of these messages to an owner carried; null for whoever may attach none, a former keeper too: only that there was one. */
export async function readCardUnits(
  client: DbClient,
  entries: readonly string[],
): Promise<Map<string, string | null>> {
  if (entries.length === 0) return new Map();
  const { rows } = await client.query(
    `select entry_id::text as entry, case when app.allowed('attachUnitCard') = 'own' then listing_id::text end as listing
       from conversation_cards
      where entry_id = any ($1::uuid[]) and not for_buyer`,
    [[...entries]],
  );
  return new Map(
    (rows as { entry: string; listing: string | null }[]).map((of) => [of.entry, of.listing]),
  );
}

/** The units of this owner that the reader keeps, as somebody who may attach one; nobody else has any. */
export async function readMyUnits(
  client: DbClient,
  contactId: string,
): Promise<NonNullable<ConversationView["myUnits"]>> {
  const { rows } = await client.query("select app.allowed('attachUnitCard') as scope");
  if ((rows[0] as { scope: string | null } | undefined)?.scope !== "own") return [];
  return (await readMyUnitsOf(client, contactId)).map(({ legalStatus, occupantType, ...unit }) => {
    const why = notSendableWhy({
      standardStatus: unit.status,
      ...(unit.unitCode && { unitNumber: unit.unitCode }),
      ...(unit.listPrice !== null && { listPrice: unit.listPrice }),
      ...(legalStatus !== null && { legalStatus }),
      ...(occupantType !== null && { occupantType: occupantType as "Vacant" }),
    });
    return { ...unit, ...(why && { notSendable: why }) };
  });
}
