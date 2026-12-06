"use client";

import type { MouseEvent, ReactElement } from "react";

/**
 * A 44 × 44 px touch target around a smaller control (row 2b; WCAG 2.5.5, the platforms' 44 pt): the control keeps the
 * supplier's own size, and a tap on the wrapper's empty edge is handed to the control inside. Two targets side by side
 * touch without overlapping. Used below 768 px, where a finger, not a pointer, presses.
 */
export function TouchTarget({
  children,
  phoneOnly = false,
}: {
  children: ReactElement;
  /**
   * For a control that also shows on the desktop, possibly wider than 44 px (the top bar's search, a screen's head
   * button, row VP13): the target is at least 44 × 44 below 768 px and adds nothing above it.
   */
  phoneOnly?: boolean;
}) {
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
      className={
        phoneOnly
          ? "relative inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center md:min-h-0 md:min-w-0"
          : "relative inline-flex size-11 shrink-0 items-center justify-center"
      }
      onClick={forward}
    >
      {children}
    </span>
  );
}
