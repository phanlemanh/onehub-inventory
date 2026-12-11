// The units a person ticks on Inventory before «Gửi cho khách» (roadmap row 16, AC-1, AC-3, AC-7): the order they
// were ticked, which of them may go and why the others may not, and whether the send button may open the panel. Pure,
// so Inventory, the phone cards and the panel read one rule; the server checks the same rules again at its write door
// (src/modules/sharing/create-share-link.ts). A row hidden by a later filter stays ticked: the pick is ids, not rows.
import type { Listing } from "@/generated/ontology";
import { readyToList } from "@/modules/listings";

import { SEND_MAX_LISTINGS } from "./send";

/** Why a ticked unit cannot go in a link: it is no longer offered, or it lacks what a ready listing needs. */
export type NotSendableWhy = "not-active" | "not-ready";

/** Why this listing may not be sent, or null when it may. The write door refuses the same two cases. */
export function notSendableWhy(
  listing: Pick<Listing, "standardStatus"> & Parameters<typeof readyToList>[0],
): NotSendableWhy | null {
  if (listing.standardStatus !== "Active") return "not-active";
  return readyToList(listing).ready ? null : "not-ready";
}

/** What the selection strip and the panel read from a pick. */
export interface SendPick {
  /** The ticked units that may go, in the order they were ticked. */
  sendable: string[];
  /** The ticked units that may not go, in the order they were ticked, with why. */
  excluded: { id: string; why: NotSendableWhy }[];
  /** How many units are ticked: sendable and excluded together. */
  picked: number;
  /** How many sendable units are over the limit of one link; 0 when within it. */
  over: number;
  /** «Gửi cho khách» opens the panel: at least one sendable unit and no more than the limit. */
  canSend: boolean;
}

/**
 * Reads a pick. `order` is the ticked ids in the order they were ticked; `why` answers for an id the reason it may not
 * be sent, null when it may, or undefined when the id is no longer among the company's listings (it is dropped, not
 * counted). A repeated id counts once, at its first place.
 */
export function readPick(
  order: readonly string[],
  why: (id: string) => NotSendableWhy | null | undefined,
  limit = SEND_MAX_LISTINGS,
): SendPick {
  const sendable: string[] = [];
  const excluded: SendPick["excluded"] = [];
  const seen = new Set<string>();
  for (const id of order) {
    if (seen.has(id)) continue;
    seen.add(id);
    const reason = why(id);
    if (reason === undefined) continue;
    if (reason === null) sendable.push(id);
    else excluded.push({ id, why: reason });
  }
  const over = Math.max(0, sendable.length - limit);
  return {
    sendable,
    excluded,
    picked: sendable.length + excluded.length,
    over,
    canSend: sendable.length > 0 && over === 0,
  };
}

/** Ticks `id` at the end of the pick, or unticks it where it is. */
export function togglePick(order: readonly string[], id: string): string[] {
  return order.includes(id) ? order.filter((x) => x !== id) : [...order, id];
}

/**
 * The header box: when every visible row is ticked it unticks them; otherwise it ticks the visible rows not yet
 * ticked, in the order they are shown. Ticked rows that are hidden are never touched.
 */
export function togglePickVisible(order: readonly string[], visible: readonly string[]): string[] {
  const ticked = new Set(order);
  if (visible.length > 0 && visible.every((id) => ticked.has(id))) {
    const shown = new Set(visible);
    return order.filter((id) => !shown.has(id));
  }
  return [...order, ...visible.filter((id) => !ticked.has(id))];
}

/** Takes ids out of the pick: the panel's remove button, or the units the server refused. */
export function dropFromPick(order: readonly string[], ids: Iterable<string>): string[] {
  const gone = new Set(ids);
  return order.filter((id) => !gone.has(id));
}
