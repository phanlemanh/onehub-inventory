// Ready to list (roadmap row 15, _acceptance/anh-va-san-sang-ban, design §7, Hỏi-2): the one rule that says whether a
// listing may be Đang bán. Every door into Active calls it — the save door (`applyChange`, shared by the API, the grid
// editors and the sample door), a pasted status cell and a file import — so the rule lives here and nowhere else.
// Photos are not a condition (Hỏi-2): a listing from a Sheet must not stick until it has photos.
import type { Listing } from "../../generated/ontology";

/** The four parts a listing needs to be Đang bán, named by their concept (the screen reads the label of each). */
export const READY_PARTS = ["ListPrice", "FeeInclusion", "LegalStatus", "OccupantType"] as const;
export type ReadyPart = (typeof READY_PARTS)[number];

export interface Readiness {
  ready: boolean;
  /** The parts the listing lacks, in the order of READY_PARTS. */
  missing: ReadyPart[];
}

const HAS: Record<ReadyPart, (l: Listing) => boolean> = {
  ListPrice: (l) => typeof l.listPrice === "number" && l.listPrice > 0,
  FeeInclusion: (l) => l.feeInclusion !== undefined && l.feeInclusion !== null,
  // Legal status is free words (row 3b, Hỏi-1): only words that are not all spaces count.
  LegalStatus: (l) => typeof l.legalStatus === "string" && l.legalStatus.trim() !== "",
  OccupantType: (l) => l.occupantType !== undefined && l.occupantType !== null,
};

export function readyToList(listing: Listing): Readiness {
  const missing = READY_PARTS.filter((part) => !HAS[part](listing));
  return { ready: missing.length === 0, missing };
}

/**
 * Whether a change may leave a listing where it lands, by this rule. A move into Đang bán needs every part. An edit
 * of a listing that stays Đang bán may not take a part away (design §7: refused, the listing keeps what it had); a
 * listing that was Đang bán before row 15 without a part is not moved back, and edits that do not take a part away
 * still go. Any other status is not this rule's business. The answer lists what is missing after the change.
 */
export function readyAfter(
  before: Listing,
  after: Listing,
): { ok: true } | { ok: false; missing: ReadyPart[] } {
  if (after.standardStatus !== "Active") return { ok: true };
  const now = readyToList(after);
  if (now.ready) return { ok: true };
  if (before.standardStatus !== "Active") return { ok: false, missing: now.missing };
  const had = readyToList(before).missing;
  const lost = now.missing.filter((part) => !had.includes(part));
  return lost.length === 0 ? { ok: true } : { ok: false, missing: now.missing };
}
