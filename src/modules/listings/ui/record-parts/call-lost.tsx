"use client";
// Row NQ-C, AC-6: a call that was sent and never answered may have been kept by the server. The next save of that unit is
// then refused because the listing moved, most likely by that very call: «changed elsewhere, save it again» would lead the
// person to keep it twice, so the refusal is told as the lost answer was, look at the history first.
//
// The marks live with the screen that holds the units (the grid, Today), not with the open call: a call closed after a
// lost answer and opened again is the same call to the person. One mark for each unit: calling one owner after another is
// the everyday work, so what happens to one unit says nothing about the lost answer of another. In memory only.
import { createContext, useContext, useState, type ReactNode } from "react";

import { mayBeSaved, type CallFailure } from "./call-copy";

export interface LostCall {
  saved: (listingId: string) => void;
  /**
   * What to tell for a save that failed. `sent` says whether the device had a network at the press: with none, nothing
   * left it. `before`: an earlier save of this unit was sent and never answered, so it may have been kept. Then a refusal
   * is told as that lost answer, once: the save after it speaks for itself. An answer about something else (the role,
   * the session, a value) says nothing about the lost one and leaves the mark.
   */
  failed: (
    listingId: string,
    why: CallFailure,
    sent: boolean,
  ) => { why: CallFailure; before: boolean };
}

function newLostCall(): LostCall {
  const lost = new Map<string, CallFailure>();
  return {
    saved: (id) => void lost.delete(id),
    failed: (id, why, sent) => {
      const first = lost.get(id);
      if (mayBeSaved(why)) {
        if (sent) lost.set(id, why);
        return { why, before: first !== undefined };
      }
      if (first === undefined || why !== "conflict") return { why, before: false };
      lost.delete(id);
      return { why: first, before: true };
    },
  };
}

const LostCallContext = createContext<LostCall | null>(null);

/** Keeps the marks for every call opened under it. */
export function LostCallMemory({ children }: { children: ReactNode }) {
  const [memory] = useState(newLostCall);
  return <LostCallContext.Provider value={memory}>{children}</LostCallContext.Provider>;
}

/** The marks of the screen around the call; with none around it, the open call keeps its own. */
export function useLostCall(): LostCall {
  const [own] = useState(newLostCall);
  return useContext(LostCallContext) ?? own;
}
