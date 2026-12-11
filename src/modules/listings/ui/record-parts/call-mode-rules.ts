// Pure rules of the record's call mode (row 14a, ghi-cuoc-goi, AC-1 and AC-3): when the four results stand in one row,
// the five facts at the head of the panel, and the line of the last call. Every day count is a Vietnam calendar day,
// with the one function the record already uses (confirmationAge), never the machine's time zone.
import type { Listing, OwnerCallOutcome } from "../../../../generated/ontology";
import { completeness, confirmationAge, type CompletenessPart } from "../../record";

/** From this panel width on the four result buttons stand in one row; below it, two rows of two. */
export const RESULT_ROW_MIN = 672;

/** How many columns the four result buttons take in a panel `panelWidth` px wide. */
export function resultColumns(panelWidth: number): 2 | 4 {
  return panelWidth >= RESULT_ROW_MIN ? 4 : 2;
}

/** What the head of the call mode reads from a listing. */
export type CallHeadListing = Pick<
  Listing,
  | "listPrice"
  | "feeInclusion"
  | "originalEntryTimestamp"
  | "priceSetAt"
  | "lastConfirmedAt"
  | CompletenessPart
>;

/** The five facts at the head of the call mode; null where the listing has no value or no date. */
export interface CallHeadFacts {
  askingPrice: number | null;
  feeInclusion: Listing["feeInclusion"] | null;
  daysOnBoard: number | null;
  priceChangedDays: number | null;
  confirmedDays: number | null;
  completeness: { done: number; missing: CompletenessPart[] };
}

/** The five facts of the head (AC-3): asking price with its fee condition, days on board, price set, confirmed, parts. */
export function callHead(listing: CallHeadListing, now: Date): CallHeadFacts {
  const parts = completeness(listing);
  return {
    askingPrice: listing.listPrice ?? null,
    feeInclusion: listing.feeInclusion ?? null,
    daysOnBoard: confirmationAge(listing.originalEntryTimestamp, now),
    priceChangedDays: confirmationAge(listing.priceSetAt, now),
    confirmedDays: confirmationAge(listing.lastConfirmedAt, now),
    completeness: { done: parts.have, missing: parts.missing },
  };
}

/** The latest call of a listing as the server reads it; `note` is null for a reader who may not see it. */
export interface LastCall {
  calledAt: string;
  outcome: OwnerCallOutcome;
  note: string | null;
}

export type LastCallLine =
  { kind: "none" } | { kind: "call"; days: number; outcome: OwnerCallOutcome; note: string | null };

/** The line under the five facts (AC-3): «Gọi lần trước · N ngày trước · <kết quả> · «<ghi chú>»», or no call yet. */
export function lastCallLine(call: LastCall | null, now: Date): LastCallLine {
  if (!call) return { kind: "none" };
  return {
    kind: "call",
    days: confirmationAge(call.calledAt, now) ?? 0,
    outcome: call.outcome,
    note: call.note,
  };
}
