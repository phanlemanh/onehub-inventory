// Which listings may go into a share link (roadmap row 16, _acceptance/gui-link, AC-3): the listings module answers for
// its own rule, so the sharing module never reads the listing tables (decision 0072). Read on a client already inside
// withCompany, so a listing of another company is simply not found.
import type { DbClient } from "@/modules/identity/server";

import type { Listing } from "../../generated/ontology";

import { readCatalogUnits } from "../catalog/server";
import {
  LISTING_COLUMNS,
  LISTING_FROM,
  PENDING_UNIT,
  toListing,
  type ListingRow,
} from "./inventory-read";
import { readyToList, type ReadyCondition } from "./ready";

/** One listing asked about: not found in the company, or its status and what it still misses to be ready to list. */
export type SendCheck =
  | { id: string; found: false }
  | { id: string; found: true; status: Listing["standardStatus"]; missing: ReadyCondition[] };

/** Whether each listing may be sent: found in the company, Active, and ready to list. In the order asked. */
export async function checkSendable(
  client: DbClient,
  ids: readonly string[],
): Promise<SendCheck[]> {
  const { rows } = await client.query(
    `select ${LISTING_COLUMNS} from ${LISTING_FROM} where l.id = any($1::uuid[])`,
    [ids],
  );
  const byId = new Map((rows as ListingRow[]).map((r) => [r.id, r]));
  const catalog = [...byId.values()].map((r) => r.upi).filter((u) => !u.startsWith(PENDING_UNIT));
  const units = new Map((await readCatalogUnits(client, catalog)).map((u) => [u.upi, u]));
  return ids.map((id): SendCheck => {
    const row = byId.get(id);
    if (!row) return { id, found: false };
    const unitNumber = row.upi.startsWith(PENDING_UNIT)
      ? (row.pending_code ?? undefined)
      : units.get(row.upi)?.unitNumber;
    const listing = toListing(row, undefined);
    const ready = readyToList({ ...listing, unitNumber });
    return {
      id,
      found: true,
      status: listing.standardStatus,
      missing: ready.ready ? [] : ready.missing,
    };
  });
}
