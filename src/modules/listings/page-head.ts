// The inventory head's one button (VP10-4, Hỏi-2): pure, safe in the browser.

/** The action of the inventory head's one button: adding a unit, or importing a sheet file. */
export type PageHeadAction = "createListing" | "importListings";

/**
 * Which button the inventory head holds (VP10-4, Hỏi-2): import while the draft record's save slot is empty — a save
 * button that cannot save is a dead end — and add a unit once row 12 fills it (`record-parts/draft-save.tsx`). One
 * condition swaps one for the other: the head never holds both, and never none for a role that may run both
 * (ListAgent, TeamLead: ontology/actions.yaml gives them createListing and importListings alike).
 */
export function pageHeadAction(saveSlotFilled: boolean): PageHeadAction {
  return saveSlotFilled ? "createListing" : "importListings";
}
