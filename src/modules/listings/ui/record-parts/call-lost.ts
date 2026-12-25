"use client";
// Row NQ-C, AC-6: a call that was sent and never answered may have been kept by the server. The next save of that unit is
// then refused because the listing moved, most likely by that very call: «changed elsewhere, save it again» would lead the
// person to keep it twice, so the refusal is told as the lost answer was, look at the history first.
//
// The marks live with the screen that holds the units (the grid, Today), not with the open call: a call closed after a
// lost answer and opened again is the same call to the person. One mark for each unit: calling one owner after another is
// the everyday work, so what happens to one unit says nothing about the lost answer of another. In memory only.
//
// A mark holds the version the call was sent over. The page may be read again before the person comes back to the unit
// (every other call that goes through does that): the unit then stands at a newer version, perhaps the one the lost call
// left, and the server would keep a second call instead of refusing it. So the next save asks here first.
import { createContext, createElement, useContext, useState, type ReactNode } from "react";

import { mayBeSaved, type CallFailure } from "./call-copy";

export interface LostCall {
  saved: (listingId: string) => void;
  /**
   * Asked before a save leaves: the lost answer to tell instead of sending, when the unit has one and now stands at
   * another `version` than the call was sent over. Told once: the mark goes, and the press after it sends.
   */
  moved: (listingId: string, version: number) => CallFailure | null;
  /**
   * What to tell for a save that failed. `sent` is the version it was sent over, null when it never left the device (no
   * network). `before`: an earlier save of this unit was sent and never answered, so it may have been kept. Then a refusal
   * is told as that lost answer, once: the save after it speaks for itself. An answer about something else (the role,
   * the session, a value) says nothing about the lost one and leaves the mark.
   */
  failed: (
    listingId: string,
    why: CallFailure,
    sent: number | null,
  ) => { why: CallFailure; before: boolean };
}

function newLostCall(): LostCall {
  const lost = new Map<string, { why: CallFailure; version: number }>();
  return {
    saved: (id) => void lost.delete(id),
    moved: (id, version) => {
      const first = lost.get(id);
      if (first === undefined || first.version === version) return null;
      lost.delete(id);
      return first.why;
    },
    failed: (id, why, sent) => {
      const first = lost.get(id);
      if (mayBeSaved(why)) {
        if (sent !== null) lost.set(id, { why, version: sent });
        return { why, before: first !== undefined };
      }
      if (first === undefined || why !== "conflict") return { why, before: false };
      lost.delete(id);
      return { why: first.why, before: true };
    },
  };
}

const LostCallContext = createContext<LostCall | null>(null);

/** Keeps the marks for every call opened under it. It draws nothing of its own. */
export function LostCallMemory({ children }: { children: ReactNode }) {
  const [memory] = useState(newLostCall);
  return createElement(LostCallContext.Provider, { value: memory }, children);
}

/** The marks of the screen around the call; with none around it, the open call keeps its own. */
export function useLostCall(): LostCall {
  const [own] = useState(newLostCall);
  return useContext(LostCallContext) ?? own;
}
