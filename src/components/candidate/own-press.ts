"use client";
// The press that brings a sentence, a question or a box up is not its answer. The second click of a double click, the
// second tap of a double tap, Space or Enter pressed twice and Enter held down all come after it, on the button that is
// under the finger by then. A press counts from when it goes down: one that is held is let go long after.
// Written for the calls of a unit (row NQ-C, AC-6); the greeting of an invitation is held the same way (row ZL-4, AC-3).
// `guard` goes on what holds the button that answers, not the one that asks, and OUTSIDE a `TouchTarget`: that one hands a
// tap on its edge to the button with a click of its own, which nothing inside it can tell from a new press.
import {
  useLayoutEffect,
  useMemo,
  useRef,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";

/** Longer than a double click or a double tap takes, shorter than anyone needs to read a sentence. */
export const OWN_PRESS_MS = 600;
/** By the clock of the press itself: a page that was busy hears of it late. */
export const pressTime = (press: Event) => press.timeStamp;

export interface OwnPress {
  /** Told as something to read comes up that `asked` does not say: a button that stays, and now means something else. */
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

/** When something was drawn. Not drawn yet, it was not read yet, however long the page takes to draw it. */
function useDrawn() {
  const at = useRef(-Infinity);
  const frame = useRef(0);
  const drawn = useMemo(
    () => ({
      at,
      forget: () => {
        cancelAnimationFrame(frame.current);
        at.current = -Infinity;
      },
      comes: () => {
        at.current = Infinity;
        cancelAnimationFrame(frame.current);
        frame.current = requestAnimationFrame(() => void (at.current = performance.now()));
      },
    }),
    [],
  );
  useLayoutEffect(() => () => cancelAnimationFrame(frame.current), []);
  return drawn;
}

/**
 * `asked`: what there is to read now, by any name that changes when it does. Each new one starts the time again, from when
 * it is drawn; the same one drawn again does not. Nothing, because the person typed or picked: the next press is a new one.
 * What is being typed is no part of the name, or every letter would start the time again.
 * `here`: the button stands there. Away for a while, as nothing can be sent, it comes back where something else stood, by itself:
 * the time starts then, whatever is asked, and typing neither ends it nor starts it again.
 */
export function useOwnPress(asked: string | boolean | null | undefined, here = true): OwnPress {
  const words = useDrawn();
  const button = useDrawn();
  const away = useRef(false);
  /** When the press that is still down began: a finger's, a mouse's or Space's. */
  const down = useRef<number | null>(null);
  const press = useMemo<OwnPress>(() => {
    const early = (began: number) =>
      began - Math.max(words.at.current, button.at.current) < OWN_PRESS_MS;
    const began = (e: { nativeEvent: Event }) => pressTime(e.nativeEvent);
    const key = (e: KeyboardEvent) => e.key === "Enter" && (e.repeat || early(began(e)));
    return {
      shown: words.comes,
      key,
      guard: {
        onPointerDownCapture: (e) => {
          down.current = began(e);
        },
        onKeyDownCapture: (e) => {
          if (key(e)) e.preventDefault();
          // A button is pressed as Space comes up, once, however long it was held. Any other key ends it: a space typed in
          // a box is no press of the button that comes later.
          if (e.key !== " ") down.current = null;
          else if (!e.repeat) down.current = began(e);
        },
        // Nothing is down: Enter, let through above, or a screen reader that presses the button for the person. Both count no
        // press (`detail` 0) and go on. How many presses in a row a click counts says nothing: a phone may count each as one.
        onClickCapture: (e) => {
          const since = down.current ?? (e.detail > 0 ? began(e) : Infinity);
          down.current = null;
          if (!early(since)) return;
          e.stopPropagation();
          // A button that sends a form does so by itself, whoever hears the click.
          e.preventDefault();
        },
      },
    };
  }, [words, button]);
  useLayoutEffect(() => (asked ? words.comes() : words.forget()), [asked, words]);
  useLayoutEffect(() => {
    if (here && away.current) button.comes();
    away.current = !here;
  }, [here, button]);
  return press;
}
