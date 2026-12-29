"use client";
// How a call opened on what an owner wrote starts, and what its place is told of it meanwhile (row ZL-6).
import { useEffect, useEffectEvent, useState } from "react";

import type { Listing, ListingStandardStatus } from "@/generated/ontology";

import { pickOf, priceTyped, type CallDraft, type CallPick } from "./call-mode-rules";
import { callStart, useHoldsCall, type MessageCall } from "./call-mode-store";
import type { CallTyped } from "./call-result";

interface Start<Read> {
  from: MessageCall | undefined;
  /** The unit as the record holds it; of a message, as it stood for the offer. */
  listing: Read;
  start: { outcome: CallPick | null; deal: CallDraft["deal"]; price: string };
}

/** What the call mode starts with, read once as it is drawn: what was picked before it, or what an owner wrote. */
export function useCallStart<
  Read extends Pick<Listing, "id" | "version"> & { standardStatus?: ListingStandardStatus },
>(read: Read): Start<Read> {
  const [begun] = useState(callStart);
  const from = begun?.message;
  const [start] = useState(() => {
    if (!from) return { outcome: begun?.outcome ?? null, deal: null, price: "" };
    const { choice, deal } = pickOf(from.offered.outcome, from.standing.standardStatus);
    return { outcome: choice, deal, price: priceTyped(from.offered.price ?? null) };
  });
  useHoldsCall(from);
  return { from, listing: from ? { ...read, ...from.standing } : read, start };
}

/** What the person wrote themselves; `given`: the prices that stood there, `day`: the closing day that did. */
export const typedOf = (
  draft: Omit<CallDraft, "price"> & { price: string | null },
  given: readonly string[],
  day: string,
): CallTyped => ({
  price: draft.price === null || given.includes(draft.price) ? "" : draft.price,
  closePrice: draft.closePrice.trim(),
  closeDate: draft.closeDate === day ? "" : draft.closeDate,
  note: draft.note.trim(),
  floor: draft.floor.trim(),
});

/** Tells the place of a message's call what is typed in it, as it changes. */
export function useToldTyped(from: MessageCall | undefined, typed: CallTyped): void {
  const tell = useEffectEvent((written: CallTyped) => from?.onTyped(written));
  const { price, closePrice, closeDate, note, floor } = typed;
  useEffect(
    () => tell({ price, closePrice, closeDate, note, floor }),
    [price, closePrice, closeDate, note, floor],
  );
}
