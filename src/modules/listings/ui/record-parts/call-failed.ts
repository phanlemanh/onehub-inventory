// What the call mode keeps of a save that did not go through.
import type { CallFailure } from "./call-copy";
import type { Invalid } from "../../save-door";
import type { ReadyCondition } from "../../ready";

/** Why the last save did not go through: the failure, and what the listing misses when it was not ready to list. */
export type Failed = {
  why: CallFailure;
  missing: readonly ReadyCondition[] | null;
  misfit: boolean;
  /** Its answer was lost: the same words saved again keep one call. */
  again?: boolean;
  /** Saving again could keep the call twice, an earlier answer was lost: the history comes first. */
  twice?: boolean;
};

/** What a refusal says beyond its kind: the not-ready parts (AC-5), or an outcome the status no longer takes. */
export function failedOf(why: CallFailure, refusal: Invalid | null | undefined): Failed {
  return {
    why,
    missing: refusal?.rule === "not-ready" ? refusal.missing : null,
    misfit: refusal?.rule === "call",
  };
}
