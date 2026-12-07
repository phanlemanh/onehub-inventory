// Ready to list (row 15, AC-10, _acceptance/anh-va-san-sang-ban): what a listing that is Incomplete or on Hold needs
// before the record's move-to-Active button may move it there. One rule for the button and the server's write
// door (listings-http.ts, via "record-ready"); the grid moves a status as before (Hỏi-3). Photos never count (Hỏi-2).
// Safe in the browser.
import type { Listing } from "../../generated/ontology";

import { hasValue } from "./record";

/** The conditions, in the order the record names what is missing: unit number, list price, legal status, occupant. */
export const READY_CONDITIONS = ["unitNumber", "listPrice", "legalStatus", "occupantType"] as const;
export type ReadyCondition = (typeof READY_CONDITIONS)[number];

/** Whether the listing is ready to list, or what it still misses in order. An empty or blank text is missing. */
export function readyToList(
  listing: Pick<Listing, ReadyCondition>,
): { ready: true } | { ready: false; missing: ReadyCondition[] } {
  const missing = READY_CONDITIONS.filter((condition) => !hasValue(listing[condition]));
  return missing.length === 0 ? { ready: true } : { ready: false, missing };
}
