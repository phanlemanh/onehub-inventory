// Taking back an earlier listing's details when a unit is listed again (roadmap row 12, AC-12). Pure, so the draft and
// the server read the same rule. The owner's answer at the plan gate (Gate 1.5, 29/11, «Duyệt, tắt sẵn»): the box starts
// off when the latest closed listing was sold — a sold unit has usually changed owner — and on when it was withdrawn.
import type { ListingStandardStatus } from "../../generated/ontology";

/** The statuses of a closed listing that a new listing may take its details from. */
export const REUSABLE_STATUSES = [
  "Closed",
  "Withdrawn",
] as const satisfies readonly ListingStandardStatus[];
export type ReusableStatus = (typeof REUSABLE_STATUSES)[number];

/** The latest closed listing of a unit in the company, as the draft shows it. */
export interface PreviousListing {
  id: string;
  standardStatus: ReusableStatus;
  /** The close date of a sold listing, the day it was withdrawn otherwise (YYYY-MM-DD). */
  on: string;
  listPrice: number | null;
  /** Whether «Lấy lại thông tin lần chào trước» starts ticked. */
  reuseByDefault: boolean;
}

/** On for a withdrawn listing, off for a sold one. */
export function reuseByDefault(status: ReusableStatus): boolean {
  return status === "Withdrawn";
}
