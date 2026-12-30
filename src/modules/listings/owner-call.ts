// Row 14a (ghi-cuoc-goi): the outcomes of a call to the owner (OwnerCall, ontology/entities/OwnerCall.yaml), the one list
// the screen, the API and the tests share. Row DT-2 (ghi-cuoc-goi-moi-trang-thai, decision 0087): which outcomes each
// status of the listing takes (OwnerCall rule outcome-by-status). Pure and browser-safe; the table's reads and writes
// are in owner-calls.ts.
import type { ConceptCode } from "../../generated/labels";
import type {
  ListingStandardStatus,
  OwnerCallOutcome,
  OwnerCallSource,
} from "../../generated/ontology";
import type { CallChange } from "./save-door";

/** The fifteen outcomes, in the model's order. */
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
  "PriceRaised",
] as const satisfies readonly OwnerCallOutcome[];

/** Where a call was heard (row ZL-6): on the phone, or read in a message the owner wrote. */
export type { OwnerCallSource };

/**
 * The outcomes kept only from a message of the owner (OwnerCall rule raised-from-a-message-only, row ZL-6): the call
 * mode and the result panel keep the choices they had.
 */
const FROM_MESSAGE_ONLY: ReadonlySet<OwnerCallOutcome> = new Set(["PriceRaised"]);

/** Whether a call from this source may have this outcome; the table checks the same. */
export const sourceTakes = (source: OwnerCallSource, outcome: OwnerCallOutcome): boolean =>
  source === "ZaloMessage" || !FROM_MESSAGE_ONLY.has(outcome);

/** The outcomes the ordinary door takes: the fourteen of a phone call. */
export const OWNER_CALL_DOOR_OUTCOMES = OWNER_CALL_OUTCOMES.filter(
  (outcome): outcome is Exclude<(typeof OWNER_CALL_OUTCOMES)[number], "PriceRaised"> =>
    sourceTakes("Call", outcome),
);

/**
 * The outcomes a call on a listing of each status may have, in the order the screen shows them: the ones that move the
 * listing first, then the ones that only record (contract, Context). «Price raised» is no choice of the screen.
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

/** The status an outcome moves the listing to; a price lowered, raised or kept leaves it Active. */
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

/**
 * Whether a call on a listing of this status may have this outcome. A price is raised where it can be lowered; whether
 * the source may say so is `sourceTakes`.
 */
export const outcomeFits = (status: ListingStandardStatus, outcome: OwnerCallOutcome): boolean =>
  OUTCOMES_BY_STATUS[status].includes(outcome === "PriceRaised" ? "PriceLowered" : outcome);

/**
 * How long the same words from the same person may still be one call told twice (row mot-lan-luu-mot-dong): past it the
 * page and the server take them for another call. An estimate, not a measure (Hỏi-1).
 */
export const CALL_RETRY_MINUTES = 10;

/** The headers that name a press. In the head, not the body: a server of before this row ignores them and saves the call. */
export const PRESS_HEADER = "Idempotency-Key";
export const ASK_HEADER = "X-Ask-If-Recorded";
/** How many calls of the person the server may have kept over this very version, their answers lost. */
export const UNHEARD_HEADER = "X-Unheard-Calls";

/** The same value whatever order its parts were written in. */
const inOrder = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map(inOrder)
    : value !== null && typeof value === "object"
      ? Object.entries(value)
          .filter(([, v]) => v !== undefined)
          .sort(([a], [b]) => (a < b ? -1 : 1))
          .map(([k, v]) => [k, inOrder(v)])
      : value;

/** All a call says, the same for the same words: what the page and the server know a press again by. No note is no note. */
export const callContent = (call: CallChange): string =>
  JSON.stringify(inOrder({ ...call, note: call.note ?? undefined }));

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
