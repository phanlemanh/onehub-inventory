// Some listings exactly as the inventory shows them (row ZL-7): the same read as the whole inventory, of these listings
// alone, so the card of a unit in a chat and the text of «Gửi cho khách» are built from the same values.
import type { Listing } from "../../generated/ontology";
import type { DbClient } from "../identity/server";

import { catalogAttributesOf } from "./catalog-attributes";
import { readInventory } from "./inventory-read";
import type { CatalogAttributes } from "./unit-attributes";

/** A listing, the code of its unit as the grid shows it, and what the catalog says of the unit. */
export type ShownListing = { listing: Listing; code: string; catalog?: CatalogAttributes };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** By id, those of `ids` the caller may see, on a client already inside withCompany for `viewerId`. */
export async function readAsShown(
  client: DbClient,
  viewerId: string,
  ids: readonly string[],
): Promise<Map<string, ShownListing>> {
  const only = ids.filter((id) => UUID.test(id));
  if (only.length === 0) return new Map();
  const data = await readInventory(client, viewerId, only);
  const catalog = catalogAttributesOf(data);
  return new Map(
    [...data.current, ...data.earlier].map((listing) => {
      const attributes = catalog[listing.id];
      return [
        listing.id,
        { listing, code: listing.unitNumber ?? "", ...(attributes ? { catalog: attributes } : {}) },
      ];
    }),
  );
}
