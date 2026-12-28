"use client";
// Row NQ-B: what a page sent from the parts of a record that are gone once left: the calls of its call sheet, and the
// projects of its waiting units (use-listing-cell-edit.tsx).
import { useState } from "react";

import { SentLog } from "@/components/candidate/late-answer";
import type { Listing } from "@/generated/ontology";
import type { SaveOutcome } from "../../save-door";

/** One call sent: the price it lowers to, when it does, and its answer. */
export interface SentCall {
  listPrice: number | undefined;
  /** `told`: the door showed the end of it in its own place (row ZL-6). */
  answer?: Promise<SaveOutcome | { kind: "told" }>;
}

/**
 * The calls sent for each listing, by id, and the listing the last saved one left. A sheet opened again on the same
 * listing sends after them, over the version they leave, instead of meeting them as someone else's change, and compares
 * prices with the one that stands: the last one sent, or once that failed the one before it.
 */
export type LastCalls = SentLog<SentCall, Listing>;

export function useLastCalls(): LastCalls {
  const [calls] = useState<LastCalls>(() => new SentLog());
  return calls;
}
