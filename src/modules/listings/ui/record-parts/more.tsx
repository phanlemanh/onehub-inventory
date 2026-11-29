"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the actions on the whole record in the record head's «…» («Gắn sang căn khác»).
// Filled by row 12 `them-can`. Only that row edits this file; the record frame reads it through ./order.ts and draws the
// button itself (an outline button, or a menu item), so the row chooses what the button does, never how it looks.
//
// «Gắn sang căn khác» (AC-8) moves the listing IN VIEW — not the unit's newest one — to another unit of the catalog,
// through PATCH /api/v1/listings/<id> {field:"unit"} (rows 3h and 12, migration 025). It is offered only on an open
// listing: a sold or withdrawn one stays on the unit it was sold on. Its dialog's body — the unit-code search and its
// results — is the shared code field of slice «Tạo mới» (VP10-4), whose kind the owner has not chosen yet; until that
// slice fills it, the action is built but not offered on the real screen (supervisor's order G-2911-146).
import { label } from "@/modules/company-config";

import type { RecordAction, RecordPartProps } from "./types";

/** The action's words, built from the label table's unit word like «Thêm …» (verb + noun, design/language.md). */
export const moveToOtherUnitWords = (unitWord: string): string =>
  `Gắn sang ${unitWord.toLocaleLowerCase("vi")} khác`;

/** Turned on when slice «Tạo mới» gives the dialog its unit-code search; a test holds it off until then. */
export const MOVE_TO_OTHER_UNIT_OFFERED = false;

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

/** The record head's «…» of row 12: nothing on the real screen until the dialog has its search (see above). */
export function useMoreActions(props: RecordPartProps): readonly RecordAction[] {
  if (!MOVE_TO_OTHER_UNIT_OFFERED) return [];
  const move = moveToOtherUnitAction(props, () => {});
  return move ? [move] : [];
}
