// Row 14a (ghi-cuoc-goi): the outcomes of a call to the owner (OwnerCall, ontology/entities/OwnerCall.yaml), the one list
// the screen, the API and the tests share. Pure and browser-safe; the table's reads and writes are in owner-calls.ts.
import type { ConceptCode } from "../../generated/labels";
import type { OwnerCallOutcome } from "../../generated/ontology";

/** The six outcomes, in the model's order. */
export const OWNER_CALL_OUTCOMES = [
  "PriceLowered",
  "PriceKept",
  "Deposited",
  "SoldHere",
  "SoldElsewhere",
  "NoAnswer",
] as const satisfies readonly OwnerCallOutcome[];

/** The longest note a call keeps, in characters a person sees (Hỏi-5); the table checks the same. */
export const OWNER_CALL_NOTE_MAX = 500;

/**
 * The label of an outcome in ontology/labels.yaml. «Sold elsewhere» is the withdrawn reason of the same name: one concept,
 * one word.
 */
export const outcomeLabelCode = (outcome: OwnerCallOutcome): ConceptCode =>
  outcome === "SoldElsewhere" ? "WithdrawnSoldElsewhere" : `OwnerCall${outcome}`;
