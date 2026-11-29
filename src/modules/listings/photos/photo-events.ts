// What a photo change tells the listing's history (row 15 and row 3c, plan «Photo events and row 3c»). Row 3c keeps the
// history (eventsOf, recordListingEvents) and reserves the kind PhotosChanged for this row; it is not on main yet, so the
// drafts are built here and handed to one call site that does nothing until the join. Whichever of the two rows lands
// second replaces the body of afterPhotoChange with recordListingEvents; no second insert path is written.
// Only what anyone who sees the listing may see is drafted: photos added to or removed from Sendable, the cover
// changed, a photo moved into or out of Sendable — counts, never file names. A change that stays inside Internal is not
// drafted, so the history never tells a buyer agent that internal papers exist.
import type { DbClient } from "@/modules/identity/server";

import type { PhotoDrawer } from "./rules";

export type PhotoChange =
  | { kind: "added"; drawer: PhotoDrawer }
  | { kind: "removed"; drawer: PhotoDrawer }
  | { kind: "cover" }
  | { kind: "moved"; from: PhotoDrawer; to: PhotoDrawer };

export interface PhotoEventDraft {
  kind: "PhotosChanged";
  what: "added" | "removed" | "cover" | "moved-in" | "moved-out";
  count: number;
}

export function photoEventDrafts(change: PhotoChange): PhotoEventDraft[] {
  const one = (what: PhotoEventDraft["what"]): PhotoEventDraft[] => [
    { kind: "PhotosChanged", what, count: 1 },
  ];
  switch (change.kind) {
    case "added":
      return change.drawer === "Sendable" ? one("added") : [];
    case "removed":
      return change.drawer === "Sendable" ? one("removed") : [];
    case "cover":
      return one("cover");
    case "moved":
      if (change.from === change.to) return [];
      return change.to === "Sendable" ? one("moved-in") : one("moved-out");
  }
}

/** The one call site of the history, inside the photo change's own transaction. Empty until row 3c is joined. */
export async function afterPhotoChange(
  _c: DbClient,
  _listingId: string,
  _drafts: readonly PhotoEventDraft[],
): Promise<void> {}
