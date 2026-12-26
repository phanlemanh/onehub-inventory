"use client";
// The press that brings a sentence, a question or a box up is not its answer. The second click of a double click, the
// second tap of a double tap, Space or Enter pressed twice and Enter held down all come after it, on the button that is
// under the finger by then. A press counts from when it goes down: one that is held is let go long after.
// Written for the calls of a unit (row NQ-C, AC-6); the greeting of an invitation is held the same way (row ZL-4, AC-3).
import {
  useEffect,
  useMemo,
  useRef,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";

/** Longer than a double click or a double tap takes, shorter than anyone needs to read a sentence. */
export const OWN_PRESS_MS = 600;

export interface OwnPress {
  /** Told as something to read comes up. */
  shown: () => void;
  /** This Enter belongs to the press that brought it up: the key is still held down, or pressed again at once. */
  key: (e: KeyboardEvent) => boolean;
  /** For what holds the button: a click, a Space or an Enter of that same press never reaches it. */
  guard: {
    onPointerDownCapture: (e: PointerEvent) => void;
    onKeyDownCapture: (e: KeyboardEvent) => void;
    onClickCapture: (e: MouseEvent) => void;
  };
}

/** `showing`: something to read is on screen. Gone, because the person typed or picked, the next press is a new one. */
export function useOwnPress(showing: boolean): OwnPress {
  const at = useRef(-Infinity);
  useEffect(() => {
    if (!showing) at.current = -Infinity;
  }, [showing]);
  /** When the press that is still down began: a finger's or a mouse's, and Space's. */
  const down = useRef<{ pointer?: number; space?: number }>({});
  return useMemo(() => {
    const early = (began: number) => began - at.current < OWN_PRESS_MS;
    const key = (e: KeyboardEvent) => e.key === "Enter" && (e.repeat || early(performance.now()));
    return {
      shown: () => {
        at.current = performance.now();
      },
      key,
      guard: {
        onPointerDownCapture: () => {
          down.current.pointer = performance.now();
        },
        onKeyDownCapture: (e) => {
          if (key(e)) e.preventDefault();
          // A button is pressed as Space comes up, once, however long it was held.
          if (e.key === " " && !e.repeat) down.current.space = performance.now();
        },
        // A click made by a key counts none (`detail` 0). Enter was let through or stopped above, and a screen reader that
        // presses the button for the person sends no key: both go on.
        onClickCapture: (e) => {
          const { pointer = performance.now(), space = Infinity } = down.current;
          down.current = {};
          if (early(e.detail > 0 ? pointer : space)) e.stopPropagation();
        },
      },
    };
  }, []);
}
