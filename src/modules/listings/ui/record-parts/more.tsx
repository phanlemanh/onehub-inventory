"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the actions on the whole record in the record head's «…» («Gắn sang căn khác»).
// Filled by row 12 `them-can`. Only that row edits this file; the record frame reads it through ./order.ts and draws the
// button itself (an outline button, or a menu item), so the row chooses what the button does, never how it looks.
//
// «Gắn sang căn khác» (AC-8) moves the listing IN VIEW — not the unit's newest one — to another unit of the catalog,
// through PATCH /api/v1/listings/<id> {field:"unit"} (rows 3h and 12, migration 025). It is offered only on an open
// listing: a sold or withdrawn one stays on the unit it was sold on. The item opens the dialog of draft-move.tsx, whose
// body is the draft's own unit-code search. A «…» slot asks for items and draws nothing, so the record's «…»
// (record-more-menu.tsx) places that dialog once, next to the menu.
import { openDraftAddress } from "@/components/candidate/data-region";
import { label } from "@/modules/company-config";

import { DRAFT_COPY } from "./draft-copy";
import { openMove } from "./draft-move";
import { inViewProps, usePickedListingId } from "./more-in-view";
import type { RecordAction, RecordPartProps } from "./types";

/** The action's words, built from the label table's unit word like «Thêm …» (verb + noun, design/language.md). */
export const moveToOtherUnitWords = DRAFT_COPY.moveToOtherUnit;

/** On: the record's «…» places MoveToOtherUnitDialog (record-more-menu.tsx), so the item never opens nothing. */
export const MOVE_TO_OTHER_UNIT_OFFERED = true;

/** The action «Gắn sang căn khác» on the listing in view, or null when there is none to move. */
export function moveToOtherUnitAction(
  props: Pick<RecordPartProps, "listing" | "open">,
  start: (listingId: string) => void,
): RecordAction | null {
  if (!props.listing || !props.open) return null;
  const id = props.listing.id;
  return {
    key: "move-to-other-unit",
    label: moveToOtherUnitWords(label("Unit")),
    permission: "updateListing",
    onSelect: () => start(id),
  };
}

/** Add another unit: a new draft opened from the record, in the same panel (scope ledger -40). */
export function addAnotherUnitAction(start: () => void): RecordAction {
  return {
    key: "add-another-unit",
    label: DRAFT_COPY.addAnotherUnit(),
    permission: "createListing",
    onSelect: start,
  };
}

/** The record head's «…» of row 12: «Gắn sang căn khác» on the listing in view, and add another unit. */
export function useMoreActions(frame: RecordPartProps): readonly RecordAction[] {
  // The frame passes the newest listing; the body may have turned to an earlier one (more-in-view.ts).
  const props = inViewProps(frame, usePickedListingId(frame.view.id));
  const move = MOVE_TO_OTHER_UNIT_OFFERED
    ? moveToOtherUnitAction(props, (listingId) =>
        openMove({ listingId, unitNumber: props.view.unitNumber }),
      )
    : null;
  return [...(move ? [move] : []), addAnotherUnitAction(openDraftAddress)];
}
