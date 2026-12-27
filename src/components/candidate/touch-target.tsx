"use client";

import type { MouseEvent, ReactElement } from "react";

/**
 * A 44 × 44 px touch target around a smaller control (row 2b; WCAG 2.5.5, the platforms' 44 pt): the control keeps the
 * supplier's own size, and a tap on the wrapper's empty edge is handed to the control inside. Two targets side by side
 * touch without overlapping. Used below 768 px, where a finger, not a pointer, presses.
 */
/** The kinds' classes: the two first kinds are row 2b's and VP13's, unchanged since. */
const KIND_CLASS = {
  fixed: "relative inline-flex size-11 shrink-0 items-center justify-center",
  phoneOnly:
    "relative inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center md:min-h-0 md:min-w-0",
  // The layout box keeps the control's own height; a 44 px box centred on it takes the finger. The edge it spills past
  // has no control of its own under it, so a tap there is the same tap. The control stands above that box (`*:z-[1]`):
  // a positioned box is otherwise painted over its in-flow sibling, and a press on the control itself would land on the
  // wrapper — no hover, no focus ring, and a browser test that waits for the control to take the pointer never ends.
  // `max-w-full`: in a toolbar held to one line the box may be narrower than the control's words (row BH-4, AC-1).
  spill:
    "relative inline-flex max-w-full min-w-11 shrink-0 items-center justify-center md:min-w-0 *:relative *:z-[1] before:absolute before:inset-x-0 before:top-1/2 before:h-11 before:-translate-y-1/2 md:before:hidden",
} as const;

export function TouchTarget({
  children,
  phoneOnly = false,
  spill = false,
  lead = false,
}: {
  children: ReactElement;
  /**
   * For a control that also shows on the desktop, possibly wider than 44 px (the top bar's search, a screen's head
   * button, row VP13): the target is at least 44 × 44 below 768 px and adds nothing above it.
   */
  phoneOnly?: boolean;
  /**
   * Phone only, for a row of short controls that must not cost the screen 44 px of height (the inventory's status chips,
   * supervisor's ruling G-0812-30): the target lays out at the control's own height and its 44 px finger area spills
   * past the top and bottom edges. The row it stands in must leave that spill unclipped and free of other controls.
   */
  spill?: boolean;
  /**
   * With `phoneOnly`: 12 px more of the target before the control, over the empty gap in front of it, so the row lays out
   * as before. For a control made smaller whose finger area may not shrink (row NQ-C, AC-2: a screen's head button).
   */
  lead?: boolean;
}) {
  const kind = spill ? "spill" : phoneOnly ? "phoneOnly" : "fixed";
  const forward = (event: MouseEvent<HTMLSpanElement>) => {
    if (event.target !== event.currentTarget) return;
    // Only an unambiguous tap is handed on: with two controls inside, the edge belongs to neither.
    const controls = event.currentTarget.querySelectorAll<HTMLElement>("button, a");
    if (controls.length === 1) controls[0]!.click();
  };
  return (
    // The wrapper is not a control of its own: the control inside keeps the focus, the name and the keys.
    <span
      data-slot="touch-target"
      data-spill={spill ? "" : undefined}
      className={lead ? `${KIND_CLASS[kind]} max-md:-ms-3 max-md:ps-3` : KIND_CLASS[kind]}
      onClick={forward}
    >
      {children}
    </span>
  );
}
