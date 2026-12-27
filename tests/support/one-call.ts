// Row hom-nay-dung-khung-chung: every result of a call is saved as one call of its unit. What row 14 wrote by itself (a price, a
// confirmation, a status) the call now does, so a case that named that change asks three things in its place: one request, the
// very call it is, and a listing left exactly as that change left it.
import { expect } from "vitest";

import type { Listing } from "@/generated/ontology";
import {
  applyChange,
  type CallChange,
  type ListingChange,
  type SaveRequest,
} from "@/modules/listings/save-door";

const AT = "2026-12-28T03:00:00.000Z";

function after(listing: Listing, change: ListingChange): Listing {
  const out = applyChange(listing, change, AT);
  if (!out.ok) throw new Error(`${change.field} refused: ${JSON.stringify(out.why)}`);
  return out.listing;
}

/** Whether `call` leaves `listing` as `before` did; null: that result wrote nothing, so nothing of the listing may move. */
export function leavesAs(listing: Listing, call: CallChange, before: ListingChange | null): void {
  expect(after(listing, call), "the call leaves the listing otherwise than before").toEqual(
    before === null ? listing : after(listing, before),
  );
}

/** What reached the door is `call` of `listing`, once and over the version read, and it leaves the listing as `before` did. */
export function savedOneCall(
  listing: Listing,
  saves: readonly SaveRequest[],
  call: CallChange,
  before: ListingChange | null,
): void {
  expect(saves.map(({ id, version, change }) => ({ id, version, change }))).toEqual([
    { id: listing.id, version: listing.version, change: call },
  ]);
  leavesAs(listing, call, before);
}
