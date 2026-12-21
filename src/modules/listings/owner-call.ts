// Row 14a (ghi-cuoc-goi): the outcomes of a call to the owner (OwnerCall, ontology/entities/OwnerCall.yaml), the one list
// the screen, the API and the tests share. Row DT-2 (ghi-cuoc-goi-moi-trang-thai, decision 0087): which outcomes each
// status of the listing takes (OwnerCall rule outcome-by-status). Pure and browser-safe; the table's reads and writes
// are in owner-calls.ts.
import type { ConceptCode } from "../../generated/labels";
import type { ListingStandardStatus, OwnerCallOutcome } from "../../generated/ontology";

/** The fourteen outcomes, in the model's order. */
export const OWNER_CALL_OUTCOMES = [
  "PriceLowered",
  "PriceKept",
  "Deposited",
  "SoldHere",
  "SoldElsewhere",
  "NoAnswer",
  "Talked",
  "OwnerPaused",
  "DetailsCompleted",
  "DepositFell",
  "OwnerResumed",
  "StillPaused",
  "OwnerChangedMind",
  "WantsToRelist",
] as const satisfies readonly OwnerCallOutcome[];

/**
 * The outcomes a call on a listing of each status may have, in the order the screen shows them: the ones that move the
 * listing first, then the ones that only record (contract, Context).
 */
export const OUTCOMES_BY_STATUS: Readonly<
  Record<ListingStandardStatus, readonly OwnerCallOutcome[]>
> = {
  Incomplete: ["DetailsCompleted", "OwnerPaused", "OwnerChangedMind", "Talked", "NoAnswer"],
  Active: [
    "PriceLowered",
    "PriceKept",
    "Deposited",
    "SoldHere",
    "SoldElsewhere",
    "OwnerPaused",
    "OwnerChangedMind",
    "Talked",
    "NoAnswer",
  ],
  Pending: ["SoldHere", "DepositFell", "SoldElsewhere", "OwnerChangedMind", "Talked", "NoAnswer"],
  Hold: ["OwnerResumed", "OwnerChangedMind", "Talked", "NoAnswer", "StillPaused"],
  Closed: ["Talked", "NoAnswer", "WantsToRelist"],
  Withdrawn: ["Talked", "NoAnswer", "WantsToRelist"],
};

/** The outcomes that change nothing of the listing and carry a note only (Hỏi-4). */
export const RECORD_ONLY_OUTCOMES: ReadonlySet<OwnerCallOutcome> = new Set([
  "Talked",
  "NoAnswer",
  "StillPaused",
  "WantsToRelist",
]);

/** The status an outcome moves the listing to; price lowered and price kept keep it Active. */
export const OUTCOME_TARGET: Readonly<Partial<Record<OwnerCallOutcome, ListingStandardStatus>>> = {
  Deposited: "Pending",
  SoldHere: "Closed",
  SoldElsewhere: "Withdrawn",
  OwnerChangedMind: "Withdrawn",
  OwnerPaused: "Hold",
  DetailsCompleted: "Active",
  DepositFell: "Active",
  OwnerResumed: "Active",
};

/** The outcomes that move the listing to Active only when it is ready to list (readyToList), like the record's button. */
export const NEEDS_READY: ReadonlySet<OwnerCallOutcome> = new Set([
  "DetailsCompleted",
  "OwnerResumed",
]);

/** Whether a call on a listing of this status may have this outcome. */
export const outcomeFits = (status: ListingStandardStatus, outcome: OwnerCallOutcome): boolean =>
  OUTCOMES_BY_STATUS[status].includes(outcome);

/** The longest note a call keeps, in characters a person sees (Hỏi-5); the table checks the same. */
export const OWNER_CALL_NOTE_MAX = 500;

/**
 * The label of an outcome in ontology/labels.yaml. «Sold elsewhere» and «owner changed mind» are the withdrawn reasons
 * of the same name: one concept, one word.
 */
export const outcomeLabelCode = (outcome: OwnerCallOutcome): ConceptCode =>
  outcome === "SoldElsewhere"
    ? "WithdrawnSoldElsewhere"
    : outcome === "OwnerChangedMind"
      ? "WithdrawnOwnerChangedMind"
      : `OwnerCall${outcome}`;
