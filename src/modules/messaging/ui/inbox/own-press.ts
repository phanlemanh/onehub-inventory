"use client";

// A press that began before the question was there to read is no answer to it (row ZL-3, AC-12): a button that comes up with the
// question may stand where another one stood, under a finger on its way there. The same rule, and the same time, as row NQ-C has for
// the record of a unit; when both are in, one of the two goes.
import { useLayoutEffect, useMemo, useRef, type KeyboardEvent, type MouseEvent } from "react";

/** Longer than a double click or a double tap takes, shorter than anyone needs to read a question. */
export const OWN_PRESS_MS = 600;

/** `question`: another one each time there is something else to answer. */
export function useOwnPress(question: unknown) {
  const shown = useRef(0);
  useLayoutEffect(() => {
    shown.current = performance.now();
  }, [question]);
  const down = useRef<number | null>(null);
  const click = useRef<{ event: Event; began: number } | null>(null);
  return useMemo(
    () => ({
      /** For what stands around the buttons: when the press that is still down began. A key held down is one press. */
      watch: {
        onPointerDownCapture: () => void (down.current = performance.now()),
        onKeyDownCapture: (event: KeyboardEvent) =>
          void (event.repeat || (down.current = performance.now())),
        // A click that nothing was held down for, as a screen reader makes it, begins as it comes.
        // In a dialog React tells the same click twice.
        onClickCapture: ({ nativeEvent: event }: MouseEvent) => {
          if (click.current?.event === event) return;
          click.current = { event, began: down.current ?? performance.now() };
          down.current = null;
        },
      },
      /** Asked as an answer goes out. */
      isAnswer: () => (click.current?.began ?? performance.now()) - shown.current >= OWN_PRESS_MS,
    }),
    [],
  );
}
