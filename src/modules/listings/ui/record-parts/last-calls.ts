"use client";
// Row NQ-B: the calls a page sent from its call sheet. The sheet is gone once left, so the page holds them.
import { useState } from "react";

import type { Listing } from "@/generated/ontology";
import type { SaveOutcome } from "../../save-door";

/** One call of a listing: the price it leaves, its answer, and the listing it was saved as. */
export interface LastCall {
  listPrice: number | undefined;
  answer: Promise<SaveOutcome>;
  saved?: Listing;
}

/**
 * The last call sent for each listing, by id, until the listing is read again after it. A sheet opened again on the same
 * listing sends after that call, over the version it leaves, instead of meeting it as someone else's change, and compares
 * prices with the one it sent.
 */
export type LastCalls = Map<string, LastCall>;

export function useLastCalls(): LastCalls {
  const [calls] = useState<LastCalls>(() => new Map());
  return calls;
}
