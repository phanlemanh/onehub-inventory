"use client";
// A box that opens filled in must not put its button under the press that opened it (row hop-da-ban-tranh-cho-vua-cham). The
// first 600 ms are held by own-press.ts; a second press that comes later is a press of its own, and only the place keeps it from
// answering. The box stands in the middle of the window as every box does, and moves up or down just enough.
import { useCallback, useState, type CSSProperties, type MouseEvent, type RefObject } from "react";

/** Where on the window something was pressed. */
export interface PressPlace {
  x: number;
  y: number;
}
export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** How far a finger strays between two presses, as second-press.ts takes it. */
const STRAY_PX = 24;
/** What stays free between the box and the edge of the window. */
const EDGE_PX = 8;

/** The place of a finger or a mouse; none for Enter, Space or a screen reader, which count no press (`detail` 0). */
export function pressPlace(press: MouseEvent): PressPlace | undefined {
  return press.detail > 0 ? { x: press.clientX, y: press.clientY } : undefined;
}

/** How far a point is from a rectangle, by the farther of the two axes; 0 or less inside it. */
const distance = (at: PressPlace, r: Rect) =>
  Math.max(r.left - at.x, at.x - r.right, r.top - at.y, at.y - r.bottom);
const moved = (r: Rect, by: number): Rect => ({ ...r, top: r.top + by, bottom: r.bottom + by });

/**
 * How far down (up when negative) the box goes from the middle of the window, so that `press` is clear of `submit` and the box is
 * whole in `seen`, the part of the window a person sees. Down comes first: the press is then over the body of the box, where another
 * one does nothing. Up leaves it on the button that closes or beside the box, and another one would put the box away, unanswered.
 * With too little room for either, it goes to the side that leaves the press farther away.
 */
export function shiftClearOf(
  press: PressPlace,
  { box, submit }: { box: Rect; submit: Rect },
  seen: { top: number; bottom: number },
): number {
  const highest = seen.top + EDGE_PX - box.top;
  const lowest = seen.bottom - EDGE_PX - box.bottom;
  // It does not fit: in the middle, as every box.
  if (highest > lowest) return 0;
  const within = (by: number) => Math.min(Math.max(by, highest), lowest);
  const clearance = (by: number) => distance(press, moved(submit, by));
  const middle = within(0);
  if (clearance(middle) >= STRAY_PX) return middle;
  const down = within(press.y + STRAY_PX - submit.top);
  if (clearance(down) >= STRAY_PX) return down;
  const up = within(press.y - STRAY_PX - submit.bottom);
  return clearance(up) > clearance(down) ? up : down;
}

/** The part of the window a phone's keyboard leaves; a page made larger by two fingers keeps its boxes where they are. */
function seenPart(): { top: number; bottom: number } {
  const view = window.visualViewport;
  if (view && view.scale === 1)
    return { top: view.offsetTop, bottom: view.offsetTop + view.height };
  return { top: 0, bottom: document.documentElement.clientHeight };
}

/** Where `el` lies in `box`, by the layout alone: the box grows a little as it comes up, and a drawn place would be off. */
function placeIn(box: HTMLElement, el: HTMLElement, at: Rect): Rect {
  let left = at.left;
  let top = at.top;
  for (let e: Element | null = el; e instanceof HTMLElement && e !== box; e = e.offsetParent) {
    left += e.offsetLeft;
    top += e.offsetTop;
  }
  return { left, top, right: left + el.offsetWidth, bottom: top + el.offsetHeight };
}

/**
 * `watch` is the ref of the box, `shift` its style. Measured before the box is first drawn, and again as the window or the box
 * changes size (a phone's keyboard, a sentence that comes in). Without a press the box stays in the middle.
 */
export function useAwayFromPress(
  press: PressPlace | undefined,
  submit: RefObject<HTMLElement | null>,
): { watch: (box: HTMLElement | null) => (() => void) | undefined; shift: CSSProperties } {
  const [by, setBy] = useState(0);
  const x = press?.x;
  const y = press?.y;
  const watch = useCallback(
    (box: HTMLElement | null) => {
      if (!box || x === undefined || y === undefined) return undefined;
      const place = () => {
        if (!submit.current) return;
        const { clientWidth, clientHeight } = document.documentElement;
        const left = (clientWidth - box.offsetWidth) / 2;
        const top = (clientHeight - box.offsetHeight) / 2;
        const at = { left, top, right: left + box.offsetWidth, bottom: top + box.offsetHeight };
        const parts = { box: at, submit: placeIn(box, submit.current, at) };
        setBy(shiftClearOf({ x, y }, parts, seenPart()));
      };
      place();
      const sizes = new ResizeObserver(place);
      sizes.observe(box);
      const view = window.visualViewport;
      window.addEventListener("resize", place);
      view?.addEventListener("resize", place);
      // Safari on an iPhone moves what is seen, after its keyboard is up, to show the field being typed in.
      view?.addEventListener("scroll", place);
      return () => {
        sizes.disconnect();
        window.removeEventListener("resize", place);
        view?.removeEventListener("resize", place);
        view?.removeEventListener("scroll", place);
      };
    },
    [x, y, submit],
  );
  return { watch, shift: { "--clear-of-press": `${by}px` } as CSSProperties };
}
