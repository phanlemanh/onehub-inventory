// What the call mode keeps of a save that did not go through.
import type { CallFailure } from "./call-copy";
import type { Invalid } from "../../save-door";
import type { ReadyCondition } from "../../ready";

/** Why the last save did not go through: the failure, and what the listing misses when it was not ready to list. */
export type Failed = {
  why: CallFailure;
  missing: readonly ReadyCondition[] | null;
  misfit: boolean;
  /** Saving again could keep the call twice: it was sent and is only noted, or an earlier answer to it was lost. */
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
