"use client";
// An answer that comes late touches only the box that sent it (record canh-mot-khoi-mot-kieu, row NQ-B).
//
// A box a person types in (a sheet, a form in place) is left while its save is on the way, and opened again for
// something else. The answer then finds another box in its place: closing it, or writing its own error there, loses
// words that were never sent. So a box counts its openings, a send keeps the opening it left from, and the answer asks
// `still()` before it closes, clears or writes anything in the box. What the answer says to the person is told anyway.
import { useCallback, useEffect, useMemo, useRef } from "react";

export interface Openings {
  /** The box opens, or closes: every answer still on the way belongs to an opening that is over. */
  turn: () => void;
  /** Called at the send. The function it gives says whether the box is still the one that sent. */
  sent: () => () => boolean;
}

export function useOpenings(): Openings {
  const now = useRef(0);
  const turn = useCallback(() => {
    now.current += 1;
  }, []);
  // A box that leaves the page is closed too: the one drawn next in its place never sent what is still on the way.
  useEffect(() => turn, [turn]);
  const sent = useCallback(() => {
    const from = now.current;
    return () => from === now.current;
  }, []);
  return useMemo(() => ({ turn, sent }), [turn, sent]);
}
