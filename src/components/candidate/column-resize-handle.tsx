"use client";

// Row BH-5 (_acceptance/bang-hang-keo-gian-cot): the edge of a header cell a person drags to change the column's width.
// A line over the grid shows where the edge will stand, and the width changes when they let go, as on a sheet. A double
// click, or Enter on the edge, gives the column its automatic width back; the arrows move it by 16 px. A column pinned
// right is held to the grid's right side while the table fills the grid, so the edge to take is its left one, as ReUI
// draws it; in a table narrower than the grid it stands after the others and has its edge on the right.
// ReUI's own `columnsResizable` cannot serve here: it writes each width into a CSS variable named by the column's id,
// and this grid's ids hold a dot («Listing.unitNumber»), which no variable's name may hold.
// Nor can Resizable, the store's one way to drag a size (wiki/decisions/0031): it parts a frame into panels that each
// scroll on their own, and the columns of one table are no panels. The left column's edge is drawn apart for the same
// reason (_acceptance/cot-thu-hai-chi-noi-chon, d-20261208T154806Z-18).
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

import { cn } from "@/lib/utils";

import type { ColumnBox } from "./column-sizes";
import { GRID_COPY } from "./grid-copy";

/** The line drawn over the grid while an edge is dragged; the region draws it once, hidden. */
export const RESIZE_LINE_SLOT = "column-resize-line";
/** The edge itself: its keys are its own, so the region leaves them alone. */
export const RESIZE_HANDLE_SLOT = "column-resize-handle";
const GRID_SLOT = "data-region-grid";
const portOf = (el: Element) => el.closest<HTMLElement>('[data-slot="scroll-area-viewport"]');
/** One press of an arrow key on an edge. */
const STEP_PX = 16;
/** A press that moves less than this is a click, not a drag: half of a double click must leave the column alone. */
const DRAG_FROM_PX = 3;

/** What an edge reads and changes; the region gives it, so the header cells keep their identity as widths change. */
export interface ColumnResize {
  box: (id: string) => ColumnBox | undefined;
  set: (id: string, width: number | null) => void;
  /** The width an edge was let go at, `by` px wider than before: the grid keeps its place, so the edge stands there. */
  drop: (id: string, width: number, by: number) => void;
}
const ColumnResizeContext = createContext<ColumnResize | null>(null);
export const ColumnResizeProvider = ColumnResizeContext.Provider;

interface Drag {
  x: number;
  width: number;
  next: number;
  moved: boolean;
  line: HTMLElement | null;
  /** How far the grid is scrolled, for a column that scrolls with it: its edge moves under a pointer held still. */
  scrolled: () => number;
}

/** Scrolls the grid so far that the edge of a column that scrolls stands between the columns that do not. */
function reveal(edge: HTMLElement): void {
  const cell = edge.closest("th");
  const port = portOf(edge);
  if (!cell || !port || cell.dataset["pinned"]) return;
  const view = port.getBoundingClientRect();
  const sides = (side: string) =>
    [...port.querySelectorAll(`thead th[data-pinned="${side}"]`)].map((th) =>
      th.getBoundingClientRect(),
    );
  const from = Math.max(view.left, ...sides("start").map((box) => box.right)) + edge.offsetWidth;
  const to = Math.min(view.left + port.clientWidth, ...sides("end").map((box) => box.left));
  const { right } = cell.getBoundingClientRect();
  if (right > to) port.scrollLeft += right - to;
  else if (right < from) port.scrollLeft -= from - right;
}

export function ColumnResizeHandle({ columnId, title }: { columnId: string; title: string }) {
  const resize = useContext(ColumnResizeContext);
  const drag = useRef<Drag | null>(null);
  // An edge taken off the page mid-drag (the rows were read again) takes its line with it.
  useEffect(
    () => () => {
      if (drag.current?.line) drag.current.line.hidden = true;
    },
    [],
  );
  const box = resize?.box(columnId);
  if (!resize || !box) return null;
  const held = (width: number) => Math.min(box.to, Math.max(box.from, width));
  const bound = (width: number) => Math.min(box.max, Math.max(box.min, width));

  const start = (event: PointerEvent<HTMLElement>) => {
    const cell = event.currentTarget.closest("th");
    if (event.button !== 0 || !cell) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    const { width, left, right } = cell.getBoundingClientRect();
    const grid = cell.closest(`[data-slot="${GRID_SLOT}"]`);
    const line = grid?.querySelector<HTMLElement>(`[data-slot="${RESIZE_LINE_SLOT}"]`) ?? null;
    if (line && grid) {
      line.style.left = `${(box.atEnd ? left : right - 1) - grid.getBoundingClientRect().left}px`;
      line.style.transform = "";
    }
    const port = cell.dataset["pinned"] ? null : portOf(cell);
    const from = port?.scrollLeft ?? 0;
    const scrolled = () => (port?.scrollLeft ?? 0) - from;
    drag.current = { x: event.clientX, width, next: width, moved: false, line, scrolled };
  };
  const move = (event: PointerEvent<HTMLElement>) => {
    const now = drag.current;
    if (!now) return;
    const by = event.clientX - now.x;
    if (!now.moved && Math.abs(by) < DRAG_FROM_PX) return;
    now.moved = true;
    const scrolled = now.scrolled();
    now.next = held(now.width + (box.atEnd ? -by : by + scrolled));
    // From here the line says where the edge will stand, so the old edge stops being lit.
    event.currentTarget.dataset["dragging"] = "";
    if (!now.line) return;
    now.line.hidden = false;
    const wider = now.next - now.width;
    now.line.style.transform = `translateX(${box.atEnd ? -wider : wider - scrolled}px)`;
  };
  const end = (event: PointerEvent<HTMLElement>, keep: boolean) => {
    const now = drag.current;
    // Once more where it is let go: the grid may have scrolled under a pointer that stood still.
    if (keep && now?.moved) move(event);
    drag.current = null;
    if (!now) return;
    delete event.currentTarget.dataset["dragging"];
    if (now.line) now.line.hidden = true;
    if (keep && now.moved) resize.drop(columnId, now.next, now.next - now.width);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    // A chord is the browser's or the system's: Alt+← goes back a page, it does not narrow a column.
    if (event.key === "Tab" || event.altKey || event.ctrlKey || event.metaKey) return;
    event.stopPropagation();
    const edge = event.currentTarget;
    const set = (width: number | null) => {
      event.preventDefault();
      resize.set(columnId, width);
      requestAnimationFrame(() => reveal(edge));
    };
    if (event.key === "Enter") return set(null);
    const next = {
      ArrowLeft: box.width - STEP_PX,
      ArrowRight: box.width + STEP_PX,
      Home: box.min,
      End: box.max,
    }[event.key];
    if (next !== undefined) set(bound(next));
  };

  return (
    <span
      role="separator"
      aria-orientation="vertical"
      aria-label={GRID_COPY.sheet.resizeColumn(title)}
      aria-valuenow={Math.round(box.width)}
      aria-valuemin={Math.round(box.min)}
      aria-valuemax={Math.round(box.max)}
      tabIndex={0}
      data-slot={RESIZE_HANDLE_SLOT}
      // The grid's own opt-out: its cell selection listens above React, so without this a key on the edge would also move
      // the selected cell, and Tab would walk along the row instead of going on to the next header.
      data-cell-interactive=""
      // The header cell's border is the line a person aims at, one pixel outside the box this is placed in; the last
      // column has no border.
      className={cn(
        "absolute inset-y-0 z-10 w-2.5 cursor-col-resize touch-none select-none outline-none after:absolute after:inset-y-0 after:w-0.5 after:bg-primary after:opacity-0 hover:after:opacity-100 focus-visible:ring-(length:--focus-ring-width) focus-visible:ring-ring focus-visible:ring-inset data-dragging:after:opacity-0 pointer-coarse:w-5",
        box.atEnd ? "start-0 after:start-0" : "end-0 in-[th:not(:last-child)]:-end-px after:end-0",
      )}
      onKeyDown={onKeyDown}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={(event) => end(event, true)}
      onPointerCancel={(event) => end(event, false)}
      onClick={(event) => event.stopPropagation()}
      onFocus={(event) => {
        // Reached by Tab it may stand under a column held to the grid's right side, where the browser thinks it is seen.
        const edge = event.currentTarget;
        if (edge.matches(":focus-visible")) requestAnimationFrame(() => reveal(edge));
      }}
      onDoubleClick={() => resize.set(columnId, null)}
    />
  );
}

/** The box the grid scrolls in and what scrolls inside it. */
const scrollParts = (grid: HTMLElement | null) => ({
  port: grid?.querySelector<HTMLElement>('[data-slot="scroll-area-viewport"]'),
  content: grid?.querySelector<HTMLElement>('[data-slot="data-region-scroll-content"]'),
});

/**
 * Keeps the grid where it is scrolled when an edge is let go. A column made narrower makes the table narrower, and a grid
 * scrolled near its right end would be pulled back by the browser: every column would slide away from where it was let
 * go. So the content keeps the width in view until the person scrolls back, or the columns change in another way
 * (`boxes` is a new object). `gridBox` goes on the box around the grid.
 */
export function useKeptPlace(boxes: unknown) {
  const gridBox = useRef<HTMLDivElement>(null);
  const kept = useRef(false);
  useLayoutEffect(() => {
    const { content } = scrollParts(gridBox.current);
    if (content && !kept.current) content.style.minWidth = "";
    kept.current = false;
  }, [boxes]);
  const keepPlace = useCallback((by: number, atEnd: boolean) => {
    const { port, content } = scrollParts(gridBox.current);
    if (!port || !content) return;
    const table = content.querySelector("table")?.getBoundingClientRect().width ?? 0;
    const strip = port.scrollLeft + port.clientWidth - table;
    // A column at the right side holds to it by itself. Only where an empty strip stands after the table does the grid
    // have to move with it.
    if (atEnd && strip < 0.5) return;
    const at = port.scrollLeft + (atEnd ? by : 0);
    content.style.minWidth = `${at + port.clientWidth}px`;
    port.scrollLeft = at;
    kept.current = true;
  }, []);
  const onGridScroll = useCallback(() => {
    const { port, content } = scrollParts(gridBox.current);
    if (!port || !content?.style.minWidth) return;
    const inView = port.scrollLeft + port.clientWidth;
    if (inView < parseFloat(content.style.minWidth)) content.style.minWidth = `${inView}px`;
  }, []);
  return { gridBox, keepPlace, onGridScroll };
}
