"use client";
// Row NQ-C, AC-6: a call that was sent and never answered may have been kept by the server. The next save of that unit is
// then refused because the listing moved, most likely by that very call: «changed elsewhere, save it again» would lead the
// person to keep it twice, so the refusal is told as the lost answer was, look at the history first.
//
// The mark lives with the screen that holds the units (the grid, Today), not with the open call: a call closed after a
// lost answer and opened again is the same call to the person. In memory only.
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import { mayBeSaved, type CallFailure } from "./call-copy";

export interface LostCall {
  /** A call is open on this unit: a mark left by another unit is dropped. */
  opened: (listingId: string) => void;
  saved: () => void;
  /**
   * The reason to tell for a save that failed. `sent` says whether the device had a network at the press: with none,
   * nothing left it. A refusal is told as the lost answer once, right after it: the save after that one speaks for itself.
   */
  failed: (listingId: string, why: CallFailure, sent: boolean) => CallFailure;
}

function newLostCall(): LostCall {
  let lost: { id: string; why: CallFailure } | null = null;
  return {
    opened: (id) => {
      if (lost?.id !== id) lost = null;
    },
    saved: () => {
      lost = null;
    },
    failed: (id, why, sent) => {
      if (mayBeSaved(why)) {
        if (sent) lost = { id, why };
        return why;
      }
      const before = lost?.id === id ? lost : null;
      if (before) lost = null;
      return before && why === "conflict" ? before.why : why;
    },
  };
}

const LostCallContext = createContext<LostCall | null>(null);

/** Keeps the mark for every call opened under it. */
export function LostCallMemory({ children }: { children: ReactNode }) {
  const [memory] = useState(newLostCall);
  return <LostCallContext.Provider value={memory}>{children}</LostCallContext.Provider>;
}

/** The mark for the call open on `listingId`; with no memory around it, the open call keeps its own. */
export function useLostCall(listingId: string): LostCall {
  const [own] = useState(newLostCall);
  const memory = useContext(LostCallContext) ?? own;
  useEffect(() => memory.opened(listingId), [memory, listingId]);
  return memory;
}
