"use client";
// The second press of a double click or a double tap belongs to what the first one landed on (row ZL-3). What the first one
// opened, closed or put away can leave another button under the finger: a row of the list opens a conversation, and «Gửi»
// comes up where the row was. It sees two presses close together in time and place; a button that comes up long after the
// press, when an answer arrives, is `own-press.ts`.
import { useRef, type MouseEvent, type PointerEvent } from "react";

import { OWN_PRESS_MS } from "./own-press";

/** How far a finger strays between the two. */
const SAME_SPOT_PX = 24;
const CONTROL =
  "a, button, input, textarea, [role=option], [role=tab], [role=radio], [role=menuitem]";
/** What a dialog is closed by pressing: gone, it leaves what was behind it under the finger. */
const BACKDROP = "[data-slot$=overlay], [data-slot$=backdrop]";

type Press = { at: number; x: number; y: number; on: Element };

/** What a press here presses. The empty edge of a `TouchTarget` presses the control inside it. */
function pressedBy(target: EventTarget): Element | null {
  if (!(target instanceof Element)) return null;
  const edge = target.closest('[data-slot="touch-target"]');
  return target.closest(CONTROL) ?? edge?.querySelector("a, button") ?? null;
}

/** For what stands around everything that can be pressed; what React draws elsewhere from inside it, a dialog or a list, counts too. */
export function useSecondPress() {
  const last = useRef<Press | null>(null);
  /** A press is down: `own` goes on to what it landed on, `stray` belongs to the one before it. */
  const down = useRef<"own" | "stray" | null>(null);
  const dropped = useRef<Event | null>(null);
  return {
    onPointerDownCapture: ({ target, nativeEvent, clientX: x, clientY: y }: PointerEvent) => {
      const at = nativeEvent.timeStamp;
      const control = pressedBy(target);
      const on = control ?? (target instanceof Element ? target.closest(BACKDROP) : null);
      const before = last.current;
      const isSecond =
        before !== null &&
        at - before.at < OWN_PRESS_MS &&
        Math.abs(x - before.x) <= SAME_SPOT_PX &&
        Math.abs(y - before.y) <= SAME_SPOT_PX;
      const stray = isSecond && control !== null && control !== before.on;
      down.current = stray ? "stray" : "own";
      // A third one still belongs to the first.
      if (stray) last.current = { ...before, at };
      else last.current = on && { at, x, y, on };
    },
    // The finger went on to scroll: nothing was pressed, and the next one is a new press.
    onPointerCancelCapture: () => {
      last.current = down.current = null;
    },
    // A press that never became a click says nothing of the next one, which may be the keyboard's.
    onKeyDownCapture: () => void (down.current = null),
    onClickCapture: (event: MouseEvent) => {
      // In a dialog React tells the same click twice.
      if (down.current !== "stray" && dropped.current !== event.nativeEvent) {
        // The time to the next one counts from when this one was let go.
        if (down.current === "own" && last.current) last.current.at = event.nativeEvent.timeStamp;
        down.current = null;
        return;
      }
      down.current = null;
      dropped.current = event.nativeEvent;
      event.preventDefault();
      event.stopPropagation();
    },
  };
}
