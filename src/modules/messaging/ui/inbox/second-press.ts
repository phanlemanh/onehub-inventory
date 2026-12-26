"use client";

// The second press of a double click or a double tap belongs to what the first one landed on (row ZL-3). What the first one opened, closed
// or put away can leave another button under the finger: a row of the list opens a conversation, and «Gửi» comes up where the row was.
import { useRef, type MouseEvent, type PointerEvent } from "react";

import { OWN_PRESS_MS } from "./own-press";

/** How far a finger strays between the two. */
const SAME_SPOT_PX = 24;
const CONTROL = "a, button, input, textarea, [role=option], [role=tab], [role=radio]";

type Press = { at: number; x: number; y: number; on: Element };

/** For what stands around everything that can be pressed; what React draws elsewhere from inside it, a dialog or a list, counts too. */
export function useSecondPress() {
  const last = useRef<Press | null>(null);
  const stray = useRef(false);
  const dropped = useRef<Event | null>(null);
  return {
    onPointerDownCapture: ({ target, clientX: x, clientY: y }: PointerEvent) => {
      const on = target instanceof Element ? target.closest(CONTROL) : null;
      const at = performance.now();
      const before = last.current;
      const isSecond =
        before !== null &&
        at - before.at < OWN_PRESS_MS &&
        Math.abs(x - before.x) <= SAME_SPOT_PX &&
        Math.abs(y - before.y) <= SAME_SPOT_PX;
      stray.current = isSecond && on !== null && on !== before.on;
      // A third one still belongs to the first.
      if (stray.current) last.current = { ...before!, at };
      else last.current = on && { at, x, y, on };
    },
    // A press that never became a click says nothing of the next one, which may be the keyboard's.
    onKeyDownCapture: () => void (stray.current = false),
    onClickCapture: (event: MouseEvent) => {
      // In a dialog React tells the same click twice.
      if (!stray.current && dropped.current !== event.nativeEvent) return;
      stray.current = false;
      dropped.current = event.nativeEvent;
      event.preventDefault();
      event.stopPropagation();
    },
  };
}
