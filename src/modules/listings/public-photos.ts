// Public photo data of a listing (row 15, _acceptance/anh-va-san-sang-ban AC-9): the input of the customer page (row
// 17) and of the photos sent with a unit (row 16a). The rows are read whole and passed through the one public photo
// rule (./public-photo-order.ts), which the sample company runs too. The filter lives there, not only in SQL, so the
// rule holds whatever the query returned.
import type { DbClient } from "@/modules/identity/server";

import { publicPhotoOrder, type PhotoRow, type PublicPhoto } from "./public-photo-order";

export type { PublicPhoto } from "./public-photo-order";

export async function publicPhotos(client: DbClient, listingId: string): Promise<PublicPhoto[]> {
  const { rows } = await client.query(
    `select id, permission, is_cover, width, height, placed_at, removed_at
       from listing_photos where listing_id = $1`,
    [listingId],
  );
  return publicPhotoOrder(rows as PhotoRow[]);
}
