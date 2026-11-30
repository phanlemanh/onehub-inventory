// The photos a customer page may show (row 15 builds the door, row 16 the page; AC-7, SP-4): Sendable photos of one
// unit, the cover first. Built from the redaction rule, not filtered on a screen: the query names the Sendable drawer
// and selects only an id, a width, a height and whether it is the cover, so no uploader, drawer or note can leave this
// function, whoever calls it — even a team lead who may see the Internal drawer.
import type { DbClient } from "@/modules/identity/server";

export interface PublicPhoto {
  id: string;
  url: string;
  width: number;
  height: number;
  isCover: boolean;
}

export async function publicPhotosOf(
  c: DbClient,
  unit: { upi: string } | { pendingUnitId: string },
  /** The link the customer page gives each photo (row 16 decides the route). */
  urlOf: (photoId: string) => string,
): Promise<PublicPhoto[]> {
  const byUpi = "upi" in unit;
  const { rows } = await c.query(
    `select id, width, height, is_cover from unit_photos
      where drawer = 'Sendable' and removed_at is null and ${byUpi ? "upi" : "pending_unit_id"} = $1
      order by is_cover desc, seq`,
    [byUpi ? unit.upi : unit.pendingUnitId],
  );
  return (rows as { id: string; width: number; height: number; is_cover: boolean }[]).map((r) => ({
    id: r.id,
    url: urlOf(r.id),
    width: r.width,
    height: r.height,
    isCover: r.is_cover,
  }));
}
