// The one door of the copy and share path (roadmap row 16a, _acceptance/chep-cho-khach AC-1, AC-10; PRODUCT-INVARIANTS
// SP-4): given the units a person ticked, it drops every unit that may not go — not ready to list, no longer offered —
// with the same rule the write door uses (notSendableWhy), and only then builds each remaining unit's public text with
// the redaction rule. Screens call this door; they never call publicUnit on their own, so no screen has to hide a unit.
import type { Listing } from "@/generated/ontology";

import { notSendableWhy } from "./pick";
import { publicUnit, publicUnitText, type PublicWords } from "./public-unit";

/** One unit as a customer reads it: its id (for the panel, never copied) and its public text. */
export type CustomerCopy = { id: string; copyText: string };

/** The ticked units that may go, in the order given, each with the text the redaction rule builds. */
export function customerCopies(listings: readonly Listing[], words: PublicWords): CustomerCopy[] {
  return listings
    .filter((l) => notSendableWhy(l) === null)
    .map((l) => ({ id: l.id, copyText: publicUnitText(publicUnit(l), words) }));
}
