"use client";
// Row NQ-C, AC-6: a call that was sent and never answered may have been kept by the server. The next save of that unit is
// then refused because the listing moved, most likely by that very call: «changed elsewhere, save it again» would lead the
// person to keep it twice, so the refusal is told as the lost answer was, look at the history first.
//
// The marks live in the frame around every signed-in page, not with the open call, the grid or Today: a call closed after
// a lost answer and opened again is the same call to the person, and the grid is drawn anew at every filter, a look-up or
// a visit to Today between them. One mark for each unit: calling one owner after another is the everyday work, so what
// happens to one unit says nothing about the lost answer of another. In memory only, and they go with the person and the
// company they were made for.
//
// A mark holds the version the call was sent over. The page may be read again before the person comes back to the unit
// (every other call that goes through does that): the unit then stands at a newer version, perhaps the one the lost call
// left, and the server would keep a second call instead of refusing it. So the next save asks here first, at the press and
// again as it leaves: it may have waited for a call of the same unit whose answer was lost meanwhile.
import {
  createContext,
  createElement,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { onSessionChanged } from "@/modules/identity";

import { mayBeSaved, type CallFailure } from "./call-copy";

export interface LostCall {
  /**
   * A call of this unit is on its way from the press on. `ahead`: every call of it pressed before is answered, and told
   * here; undefined when there is none. `over`: this one is.
   */
  going: (listingId: string) => { ahead: Promise<void> | undefined; over: () => void };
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
  const onWay = new Map<string, Promise<void>>();
  return {
    going: (id) => {
      const ahead = onWay.get(id);
      let done = () => {};
      const answered = new Promise<void>((resolve) => (done = resolve));
      // Over once the ones before it are too: the next one waits for the last alone.
      const mine = Promise.all([ahead, answered]).then(() => {
        if (onWay.get(id) === mine) onWay.delete(id);
      });
      onWay.set(id, mine);
      return { ahead, over: () => done() };
    },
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

/**
 * Keeps the marks for every call opened under it, and draws nothing of its own. `owner` names the person and the company:
 * with another one it starts empty, and so it does when another tab signs out or moves to another company. An answer still
 * on its way then finds the memory it left from, which nobody reads any more.
 */
export function LostCallMemory({ owner = "", children }: { owner?: string; children: ReactNode }) {
  const [held, setHeld] = useState(() => ({ owner, lost: newLostCall() }));
  if (held.owner !== owner) setHeld({ owner, lost: newLostCall() });
  useEffect(
    () => onSessionChanged(() => setHeld((now) => ({ owner: now.owner, lost: newLostCall() }))),
    [],
  );
  return createElement(LostCallContext.Provider, { value: held.lost }, children);
}

/** The marks of the frame around the call; with none around it, the open call keeps its own. */
export function useLostCall(): LostCall {
  const [own] = useState(newLostCall);
  return useContext(LostCallContext) ?? own;
}
