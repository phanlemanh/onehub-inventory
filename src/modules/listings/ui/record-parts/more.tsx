"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the actions on the whole record in the record head's «…» («Gắn sang căn khác»).
// Filled by row 12 `them-can`, and by row 18b `sua-go-xoa-du-lieu` (the remove-unit item (RemoveListing), last). Only those rows edit this file; the record frame reads it through ./order.ts and draws the
// button itself (an outline button, or a menu item), so the row chooses what the button does, never how it looks.
//
// «Gắn sang căn khác» (AC-8) moves the listing IN VIEW — not the unit's newest one — to another unit of the catalog,
// through PATCH /api/v1/listings/<id> {field:"unit"} (rows 3h and 12, migration 025). It is offered only on an open
// listing: a sold or withdrawn one stays on the unit it was sold on. The item opens the dialog of draft-move.tsx, whose
// body is the draft's own unit-code search. A «…» slot asks for items and draws nothing, so the record's «…»
// (record-more-menu.tsx) places that dialog once, next to the menu.

import { closeRecordAddress, openDraftAddress } from "@/components/candidate/data-region";
import { ChangeRefused } from "@/components/candidate/use-change";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { notifyResult } from "@/components/templates/notify";
import { failureOfStatus } from "@/lib/write-failure";
import { label } from "@/modules/company-config";

import { OPEN_STATUSES } from "../../sample";
import { useAsLastSaved } from "../listing-details-edit";

import { DRAFT_COPY } from "./draft-copy";
import { openMove } from "./draft-move";
import { inViewProps, usePickedListingId } from "./more-in-view";
import { useReadAgain } from "./read-again";
import { REMOVE_COPY } from "./remove-copy";
import type { RecordAction, RecordMenuItem, RecordPartProps, RecordRemoval } from "./types";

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

/** What removing a listing does around the record once the server took it: close the record, read the inventory again. */
export interface RemoveListingDeps {
  close: () => void;
  refresh: () => void;
}

/**
 * Row 18b (AC-7, AC-9, Hỏi-5): the remove-unit item (RemoveListing) on the listing in view, or null where it is not offered: a sold or leased unit
 * (Closed), a unit the page knows was sent in a link, or a listing read without the version a write is checked against.
 * The server checks all of it again (app.remove_listing): a refusal is said in one line and nothing is removed.
 */
export function removeListingAction(
  props: Pick<RecordPartProps, "listing" | "view" | "keeper" | "sent">,
  deps: RemoveListingDeps,
): RecordRemoval | null {
  const l = props.listing;
  if (!l || l.version === undefined || l.standardStatus === "Closed") return null;
  if (props.sent?.includes(l.id)) return null;
  const { id, version } = l;
  const unit = props.view.unitNumber;
  const verb = label("RemoveListing");
  const inventory = label("Inventory");
  return {
    key: "remove-listing",
    label: verb,
    permission: "removeListing",
    mine: props.keeper?.kind === "viewer",
    remove: {
      verb,
      what: REMOVE_COPY.what(unit, inventory),
      done: REMOVE_COPY.done(verb, unit),
      apply: async () => {
        const why = await removeOverHttp(id, version);
        if (why === null) {
          deps.close();
          deps.refresh();
          return;
        }
        notifyResult({ message: refusalWords(why, unit, inventory) });
        // A conflict reads the record again, as a gone listing does: the next removal then carries the newer version
        // instead of sending the stale one for ever (S4-r1 of row 18b, t5).
        if (why === "gone" || why === "conflict") deps.refresh();
        throw new ChangeRefused(why);
      },
    },
  };
}

type RemoveRefusal =
  "shared" | "sent" | "closed" | "conflict" | "gone" | "refused" | "expired" | "offline" | "failed";

/**
 * One DELETE /api/v1/listings/<id> with the version the person saw; null when removed, else why not. The status is read
 * by the one rule of src/lib/write-failure.ts; the body's error names which conflict it was (blocked, changed, gone).
 * `send` stands in for the network in a test; offline, nothing is sent (AGENTS.md: no writes while offline).
 */
export async function removeOverHttp(
  id: string,
  version: number,
  send: (input: string, init: RequestInit) => Promise<Response> = (input, init) =>
    fetch(input, init),
): Promise<RemoveRefusal | null> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return "offline";
  let res: Response;
  try {
    res = await send(`/api/v1/listings/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ version }),
    });
  } catch {
    return "offline";
  }
  if (res.ok) return null;
  const body = (await res.json().catch(() => null)) as { error?: string; reason?: string } | null;
  switch (failureOfStatus(res.status)) {
    case "expired":
      return "expired";
    case "refused":
      return "refused";
    case "conflict":
      if (body?.error === "not-found") return "gone";
      if (
        body?.error === "blocked" &&
        (body.reason === "shared" || body.reason === "sent" || body.reason === "closed")
      )
        return body.reason;
      return "conflict";
    case "invalid":
    case "fault":
      return "failed";
  }
}

function refusalWords(why: RemoveRefusal, unit: string, inventory: string): string {
  switch (why) {
    case "shared":
    case "sent":
    case "closed":
    case "conflict":
      return REMOVE_COPY.refused[why](unit);
    case "gone":
      return REMOVE_COPY.refused.gone(unit, inventory);
    case "refused":
      return FRAME_COPY.refusedAction;
    case "expired":
      return REMOVE_COPY.refused.expired(unit);
    case "offline":
      return FRAME_COPY.saveFailedOffline.title;
    case "failed":
      return REMOVE_COPY.refused.failed(unit);
  }
}

/** The record head's «…» of row 12: «Gắn sang căn khác» on the listing in view, and add another unit. */
export function useMoreActions(frame: RecordPartProps): readonly RecordMenuItem[] {
  // The frame passes the newest listing; the body may have turned to an earlier one (more-in-view.ts). Either is taken
  // as the grid last saved it, so a removal right after an edit is not refused as someone else's (row 18b, S4-r6 t7).
  const turned = inViewProps(frame, usePickedListingId(frame.view.id));
  const listing = useAsLastSaved(turned.listing);
  const props =
    listing === turned.listing
      ? turned
      : { ...turned, listing, open: OPEN_STATUSES.includes(listing.standardStatus) };
  const move = MOVE_TO_OTHER_UNIT_OFFERED
    ? moveToOtherUnitAction(props, (listingId) =>
        openMove({ listingId, unitNumber: props.view.unitNumber }),
      )
    : null;
  const refresh = useReadAgain();
  const remove = removeListingAction(props, {
    // The record this was pressed in, by the listing its address names; the person may have opened another meanwhile.
    close: () => closeRecordAddress(frame.view.id),
    refresh,
  });
  return [
    ...(move ? [move] : []),
    addAnotherUnitAction(openDraftAddress),
    // Row 18b: a removal is last (the «…» rule).
    ...(remove ? [remove] : []),
  ];
}
