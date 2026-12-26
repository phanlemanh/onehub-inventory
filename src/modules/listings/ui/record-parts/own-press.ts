"use client";
// Row NQ-C, AC-6: the press that brings a sentence or a question up is not its answer. The second click of a double
// click, the second tap of a double tap and Enter held down all come after it, on the button still under the finger.
import { useMemo, useRef, type KeyboardEvent, type MouseEvent } from "react";

/** Longer than a double click or a double tap takes, shorter than anyone needs to read a sentence. */
export const OWN_PRESS_MS = 600;

export interface OwnPress {
  /** Told as something to read comes up. */
  shown: () => void;
  /** This Enter belongs to the press that brought it up: the key is still held down, or pressed again at once. */
  key: (e: KeyboardEvent) => boolean;
  /** For what holds the button: a click or an Enter of that same press never reaches it. */
  guard: { onClickCapture: (e: MouseEvent) => void; onKeyDownCapture: (e: KeyboardEvent) => void };
}

export function useOwnPress(): OwnPress {
  const at = useRef(-Infinity);
  return useMemo(() => {
    const soon = () => performance.now() - at.current < OWN_PRESS_MS;
    const key = (e: KeyboardEvent) => e.key === "Enter" && (e.repeat || soon());
    return {
      shown: () => {
        at.current = performance.now();
      },
      key,
      guard: {
        // A click made by a key counts none (`detail` 0): the key itself was let through or stopped below.
        onClickCapture: (e) => {
          if (e.detail > 0 && soon()) e.stopPropagation();
        },
        onKeyDownCapture: (e) => {
          if (key(e)) e.preventDefault();
        },
      },
    };
  }, []);
}
