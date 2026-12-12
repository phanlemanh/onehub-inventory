// The public photo rule of a listing (row 15, _acceptance/anh-va-san-sang-ban AC-9; row 16a, _acceptance/chep-cho-khach
// E3): which photos may go out and in what order. Pure and browser-safe, so the server (public-photos.ts, after its
// query) and the sample company (ui/photos/share-photos.ts, over its drawn photos) run the very same rule — one rule,
// two callers, never a second filter in the browser (SP-4). Built from what may go out: only Public photos in use pass,
// each carrying its place, size and byte path and nothing else — no tab, no person, no date, no company or listing id.

export type PublicPhoto = { order: number; width: number; height: number; href: string };

/** One photo of a listing as the table holds it. */
export type PhotoRow = {
  id: string;
  permission: string;
  is_cover: boolean;
  width: number;
  height: number;
  placed_at: Date | string | number;
  removed_at: Date | string | null;
};

/** The byte path of the full rendition of one photo. */
export const fullPhotoHref = (photoId: string) => `/api/v1/listing-photos/${photoId}/full`;

const time = (v: Date | string | number) => new Date(v).getTime();

/** The photos that may go out: Public and in use, cover first, then by place, then by id; `href` gives each its bytes. */
export function publicPhotoOrder(
  rows: readonly PhotoRow[],
  href: (photoId: string) => string = fullPhotoHref,
): PublicPhoto[] {
  return rows
    .filter((r) => r.permission === "Public" && r.removed_at === null)
    .sort(
      (a, b) =>
        Number(b.is_cover) - Number(a.is_cover) ||
        time(a.placed_at) - time(b.placed_at) ||
        a.id.localeCompare(b.id),
    )
    .map((r, order) => ({ order, width: r.width, height: r.height, href: href(r.id) }));
}
