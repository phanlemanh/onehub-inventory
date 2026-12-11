// Row 14 (hom-nay, AC-11): the viewer's own phone reveals of today, for Today's mark «Đã mở số hôm nay». The marks table
// stays closed to the API role (022); app.my_reveals_today (031) answers for the person and company of the session only,
// on the Vietnam calendar, and gives a listing and a time, never a number or a name.
import type { DbClient } from "@/modules/identity/server";

/** Listing id → ISO instant of the latest reveal of today by the person of the session, for these listings. */
export async function myRevealsToday(
  c: DbClient,
  listingIds: readonly string[],
): Promise<ReadonlyMap<string, string>> {
  if (listingIds.length === 0) return new Map();
  const { rows } = await c.query(
    "select listing_id, revealed_at from app.my_reveals_today($1::uuid[])",
    [listingIds],
  );
  return new Map(
    (rows as { listing_id: string; revealed_at: Date | string }[]).map((r) => [
      r.listing_id,
      new Date(r.revealed_at).toISOString(),
    ]),
  );
}
