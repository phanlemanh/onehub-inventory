// Which photos came from a source, for the place they came from (row ZL-7, _acceptance/the-can-va-anh-chu-gui AC-7). A
// file of its own: it reads the unit's code through the inventory, which the photo server does not need.
import type { DbClient } from "../identity/server";

import { readAsShown } from "./as-shown";
import type { PhotoTab } from "./photos-server";

/**
 * The photos in use of these sources that the caller may read, by the ordinary rules of the rows, each with its unit's
 * code as the inventory shows it, in the order they were added (row ZL-7).
 */
export async function readPhotosOfSource(
  client: DbClient,
  keys: readonly string[],
): Promise<{ photoId: string; key: string; listingId: string; unitCode: string; tab: PhotoTab }[]> {
  if (keys.length === 0) return [];
  // The join keeps out a unit that was removed: the rule of the rows of `listings` hides it (migration 044).
  const { rows } = await client.query(
    `select p.id, p.source_key, p.listing_id, p.permission
       from listing_photos p join listings l on l.id = p.listing_id
      where p.source_key = any($1::uuid[]) and p.removed_at is null order by p.added_at, p.id`,
    [[...keys]],
  );
  const photos = rows as {
    id: string;
    source_key: string;
    listing_id: string;
    permission: PhotoTab;
  }[];
  // Whose units they are is not read here, so nobody is named as the viewer.
  const shown = await readAsShown(client, "", [...new Set(photos.map((p) => p.listing_id))]);
  return photos.map((p) => ({
    photoId: p.id,
    key: p.source_key,
    listingId: p.listing_id,
    unitCode: shown.get(p.listing_id)?.code ?? "",
    tab: p.permission,
  }));
}
