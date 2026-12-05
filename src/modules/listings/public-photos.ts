// Public photo data of a listing (row 15, _acceptance/anh-va-san-sang-ban AC-9): the input of the customer page (row
// 17). Built from what may go out, never by hiding fields later (SP-4): the rows are read whole, and only Public photos
// in use pass, each carrying its place, size and its own byte path and nothing else — no tab, no person, no date, no
// company or listing id. The filter lives here, not only in SQL, so the rule holds whatever the query returned.
import type { DbClient } from "@/modules/identity/with-company";

export type PublicPhoto = { order: number; width: number; height: number; href: string };

type Row = {
  id: string;
  permission: string;
  is_cover: boolean;
  width: number;
  height: number;
  placed_at: Date | string;
  removed_at: Date | string | null;
};

/** The byte path of the full rendition of one photo. */
const fullHref = (photoId: string) => `/api/v1/listing-photos/${photoId}/full`;

const time = (v: Date | string) => new Date(v).getTime();

export async function publicPhotos(client: DbClient, listingId: string): Promise<PublicPhoto[]> {
  const { rows } = await client.query(
    `select id, permission, is_cover, width, height, placed_at, removed_at
       from listing_photos where listing_id = $1`,
    [listingId],
  );
  return (rows as Row[])
    .filter((r) => r.permission === "Public" && r.removed_at === null)
    .sort(
      (a, b) =>
        Number(b.is_cover) - Number(a.is_cover) ||
        time(a.placed_at) - time(b.placed_at) ||
        a.id.localeCompare(b.id),
    )
    .map((r, order) => ({ order, width: r.width, height: r.height, href: fullHref(r.id) }));
}
