"use client";

// D2 (owner, BH session 2026-11-27, row VP10-3): the grid's sideways scroll has its own 12 px track under the last row,
// and the right edge fades while columns remain to its right. This reads, from the grid's scroll viewport, whether the
// rows overflow sideways, whether columns remain to the right, and how wide the columns pinned at the end are, and puts
// the fade on the viewport so it stops left of them.
import { useEffect, useState, type RefObject } from "react";

export interface ScrollEdge {
  /** The rows are wider than the viewport: the track shows. */
  overflow: boolean;
  /** Columns remain to the right of the viewport: the fade shows. */
  fade: boolean;
  /** Width of the columns pinned at the end, in px: the fade stops at their left edge. */
  endInset: number;
}

const NONE: ScrollEdge = { overflow: false, fade: false, endInset: 0 };

/** Sub-pixel scroll positions: closer than this to the end counts as the end. */
const END_SLACK_PX = 1;

/** What the viewport inside `box` shows of its sideways overflow. Pure, for the tests. */
export function readScrollEdge(
  viewport: {
    scrollLeft: number;
    clientWidth: number;
    scrollWidth: number;
  },
  endInset: number,
): ScrollEdge {
  const overflow = viewport.scrollWidth - viewport.clientWidth > END_SLACK_PX;
  const fade =
    overflow && viewport.scrollLeft + viewport.clientWidth < viewport.scrollWidth - END_SLACK_PX;
  return { overflow, fade, endInset: fade ? endInset : 0 };
}

/** How wide the fade at the right edge is, in px (the prototype approved at the scope gate: 2.5rem). */
export const EDGE_FADE_PX = 40;

/**
 * The mask of the viewport: opaque, then fading to nothing over the last `EDGE_FADE_PX` before the columns pinned at
 * the end, which stay opaque. `none` when nothing remains to the right.
 */
export function edgeMask(edge: ScrollEdge): string {
  if (!edge.fade) return "none";
  const end = `calc(100% - ${edge.endInset}px)`;
  const start = `calc(100% - ${edge.endInset + EDGE_FADE_PX}px)`;
  return `linear-gradient(to right, black ${start}, transparent ${end}, black ${end})`;
}

function sameEdge(a: ScrollEdge, b: ScrollEdge): boolean {
  return a.overflow === b.overflow && a.fade === b.fade && a.endInset === b.endInset;
}

/**
 * Watches the scroll viewport under `box` (the vendor's `scroll-area-viewport`): on scroll, and whenever the viewport
 * or its content changes size (a column hidden or shown, the screen resized). `watch` restarts it when the grid is
 * drawn anew.
 */
export function useScrollEdge(box: RefObject<HTMLElement | null>, watch: unknown): ScrollEdge {
  const [edge, setEdge] = useState<ScrollEdge>(NONE);
  useEffect(() => {
    const viewport = box.current?.querySelector<HTMLElement>('[data-slot="scroll-area-viewport"]');
    if (!viewport) return;
    const measure = () => {
      const header = viewport.querySelector("thead tr");
      const endInset = header
        ? [...header.querySelectorAll<HTMLElement>('[data-pinned="end"]')].reduce(
            (sum, cell) => sum + cell.getBoundingClientRect().width,
            0,
          )
        : 0;
      const next = readScrollEdge(viewport, Math.round(endInset));
      // The viewport is the vendor's element: its fade is set here, where it is watched, not by a class of ours.
      viewport.style.maskImage = edgeMask(next);
      setEdge((now) => (sameEdge(now, next) ? now : next));
    };
    measure();
    viewport.addEventListener("scroll", measure, { passive: true });
    const sizes = new ResizeObserver(measure);
    sizes.observe(viewport);
    if (viewport.firstElementChild) sizes.observe(viewport.firstElementChild);
    return () => {
      viewport.removeEventListener("scroll", measure);
      sizes.disconnect();
      viewport.style.maskImage = "";
    };
  }, [box, watch]);
  return edge;
}
