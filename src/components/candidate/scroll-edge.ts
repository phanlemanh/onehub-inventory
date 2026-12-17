"use client";

// D2 (owner, BH session 2026-11-27, row VP10-3): the grid's sideways scroll has its own 12 px track under the last row,
// and the right edge fades while columns remain to its right. This reads, from the grid's scroll viewport, whether the
// rows overflow sideways, whether columns remain to the right, and where the fade goes: its right edge left of the
// columns pinned at the end and of the upright scrollbar, its foot above the sideways track.
import { useEffect, useState, type RefObject } from "react";

export interface ScrollEdge {
  /** The rows are wider than the viewport: the track shows. */
  overflow: boolean;
  /** Columns remain to the right of the viewport: the fade shows. */
  fade: boolean;
  /** From the box's right edge to the fade's, in px: the upright scrollbar and the columns pinned at the end. */
  right: number;
  /** From the box's foot to the fade's, in px: the sideways track. */
  bottom: number;
}

const NONE: ScrollEdge = { overflow: false, fade: false, right: 0, bottom: 0 };

/** Sub-pixel scroll positions: closer than this to the end counts as the end. */
const END_SLACK_PX = 1;

/** What the viewport shows of its sideways overflow, and where the fade sits. Pure, for the tests. */
export function readScrollEdge(
  viewport: { scrollLeft: number; clientWidth: number; scrollWidth: number },
  insets: { right: number; bottom: number },
): ScrollEdge {
  const overflow = viewport.scrollWidth - viewport.clientWidth > END_SLACK_PX;
  const fade =
    overflow && viewport.scrollLeft + viewport.clientWidth < viewport.scrollWidth - END_SLACK_PX;
  return fade ? { overflow, fade, ...insets } : { overflow, fade, right: 0, bottom: 0 };
}

function sameEdge(a: ScrollEdge, b: ScrollEdge): boolean {
  return (
    a.overflow === b.overflow && a.fade === b.fade && a.right === b.right && a.bottom === b.bottom
  );
}

/** Width of the header cells pinned at the end of the first header row. */
function endPinnedWidth(viewport: HTMLElement): number {
  const header = viewport.querySelector("thead tr");
  if (!header) return 0;
  return [...header.querySelectorAll<HTMLElement>('[data-pinned="end"]')].reduce(
    (sum, cell) => sum + cell.getBoundingClientRect().width,
    0,
  );
}

/**
 * Watches the scroll viewport under `box` (the vendor's `scroll-area-viewport`): on scroll, and whenever the viewport
 * or its content changes size (a column hidden or shown, the screen resized). `watch` restarts it when the grid is
 * drawn anew.
 */
export function useScrollEdge(box: RefObject<HTMLElement | null>, watch: unknown): ScrollEdge {
  const [edge, setEdge] = useState<ScrollEdge>(NONE);
  useEffect(() => {
    const outer = box.current;
    const viewport = outer?.querySelector<HTMLElement>('[data-slot="scroll-area-viewport"]');
    if (!outer || !viewport) return;
    const measure = () => {
      const o = outer.getBoundingClientRect();
      const v = viewport.getBoundingClientRect();
      // The viewport stops above the track (the scroll area keeps the track's room below it), so its foot is the fade's.
      const next = readScrollEdge(viewport, {
        right: Math.round(o.right - v.right + endPinnedWidth(viewport)),
        bottom: Math.round(o.bottom - v.bottom),
      });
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
    };
  }, [box, watch]);
  return edge;
}
