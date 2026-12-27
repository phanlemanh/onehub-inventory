/**
 * What each part of the App Shell adds to its own look while a screen fills it (FillFrame, row ZL-2). Every class waits for the mark
 * of that screen, so a screen without it is laid out as before. Kept apart from the component: the server draws the shell.
 */
export const FILLED = {
  /** Around the rail and the main region: as tall as the window, or as the part a phone's keyboard leaves. */
  shell:
    "has-[[data-slot=fill-frame]:not([data-keyboard])]:h-dvh has-data-[keyboard]:h-(--fill-height) has-data-[keyboard]:min-h-0",
  /** The main region never grows past it. */
  inset: "has-data-[slot=fill-frame]:overflow-hidden",
  /** A box between the main region and the screen: may be shorter than what it holds. */
  between: "has-data-[slot=fill-frame]:min-h-0",
  /** The content region: all of the room, no padding of its own. */
  content:
    "has-data-[slot=fill-frame]:min-h-0 has-data-[slot=fill-frame]:flex-1 has-data-[slot=fill-frame]:p-0 lg:has-data-[slot=fill-frame]:px-0",
  /** The bottom bar and the room kept for it. */
  bar: "[body:has([data-slot=fill-frame][data-covers])_&]:hidden",
} as const;
