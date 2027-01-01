// The card of one unit in a chat (row ZL-7, _acceptance/the-can-va-anh-chu-gui AC-1, AC-3; SP-4): the text the copy door
// gives for «Gửi cho khách» and nothing beside it. The redaction rule is asked through that door, never bare. Server
// only: the digest needs node:crypto, and a person never sends a text their own page made.
import { createHash } from "node:crypto";

import type { Listing } from "@/generated/ontology";
import type { CatalogAttributes } from "@/modules/listings";

import { customerCopies } from "./customer-copy";
import { notSendableWhy, type NotSendableWhy } from "./pick";
import type { PublicUnitField, PublicWords } from "./public-unit";

/**
 * `digest` is the sha-256 of `text` in hex: what a screen says it showed, without sending the text back. `heldBack`: the
 * fields left out of the text, by name, as the copy door tells them.
 */
export type UnitCard = { text: string; digest: string; heldBack?: readonly PublicUnitField[] };

/** The card of a unit as the inventory shows it, or why it may not go. */
export function unitCard(
  shown: { listing: Listing; catalog?: CatalogAttributes },
  words: PublicWords,
): UnitCard | { why: NotSendableWhy } {
  const { listing, catalog } = shown;
  const why = notSendableWhy(listing);
  if (why) return { why };
  const [copy] = customerCopies([listing], words, catalog ? { [listing.id]: catalog } : {});
  // The copy door drops a unit by the same rule, so there is always one here.
  const text = copy!.copyText;
  const digest = createHash("sha256").update(text, "utf8").digest("hex");
  return { text, digest, ...(copy!.heldBack && { heldBack: copy!.heldBack }) };
}
