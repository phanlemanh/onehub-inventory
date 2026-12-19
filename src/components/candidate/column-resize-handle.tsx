"use client";

// Row BH-5 (_acceptance/bang-hang-keo-gian-cot): the edge of a header cell a person drags to change the column's width.
// A line over the grid shows where the edge will stand, and the width changes when they let go, as on a sheet. A double
// click, or Enter on the edge, gives the column its automatic width back; the arrows move it by 16 px.
// ReUI's own `columnsResizable` cannot serve here: it writes each width into a CSS variable named by the column's id,
// and this grid's ids hold a dot («Listing.unitNumber»), which no variable's name may hold.
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

import type { ColumnBox } from "./column-sizes";
import { GRID_COPY } from "./grid-copy";

/** The line drawn over the grid while an edge is dragged; the region draws it once, hidden. */
export const RESIZE_LINE_SLOT = "column-resize-line";
/** The edge itself: its keys are its own, so the region leaves them alone. */
export const RESIZE_HANDLE_SLOT = "column-resize-handle";
const GRID_SLOT = "data-region-grid";
/** One press of an arrow key on an edge. */
const STEP_PX = 16;
/** A press that moves less than this is a click, not a drag: half of a double click must leave the column alone. */
const DRAG_FROM_PX = 3;

/** What an edge reads and changes; the region gives it, so the header cells keep their identity as widths change. */
export interface ColumnResize {
  box: (id: string) => ColumnBox | undefined;
  set: (id: string, width: number | null) => void;
}
const ColumnResizeContext = createContext<ColumnResize | null>(null);
export const ColumnResizeProvider = ColumnResizeContext.Provider;

interface Drag {
  x: number;
  width: number;
  next: number;
  moved: boolean;
  line: HTMLElement | null;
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
  const held = (width: number) => Math.min(box.max, Math.max(box.min, width));

  const start = (event: PointerEvent<HTMLElement>) => {
    const cell = event.currentTarget.closest("th");
    if (event.button !== 0 || !cell) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    const { width, right } = cell.getBoundingClientRect();
    const grid = cell.closest(`[data-slot="${GRID_SLOT}"]`);
    const line = grid?.querySelector<HTMLElement>(`[data-slot="${RESIZE_LINE_SLOT}"]`) ?? null;
    if (line && grid) {
      line.style.left = `${right - grid.getBoundingClientRect().left - 1}px`;
      line.style.transform = "";
    }
    drag.current = { x: event.clientX, width, next: width, moved: false, line };
  };
  const move = (event: PointerEvent<HTMLElement>) => {
    const now = drag.current;
    if (!now) return;
    const by = event.clientX - now.x;
    if (!now.moved && Math.abs(by) < DRAG_FROM_PX) return;
    now.moved = true;
    now.next = held(now.width + by);
    // From here the line says where the edge will stand, so the old edge stops being lit.
    event.currentTarget.dataset["dragging"] = "";
    if (!now.line) return;
    now.line.hidden = false;
    now.line.style.transform = `translateX(${now.next - now.width}px)`;
  };
  const end = (event: PointerEvent<HTMLElement>, keep: boolean) => {
    const now = drag.current;
    drag.current = null;
    if (!now) return;
    delete event.currentTarget.dataset["dragging"];
    if (now.line) now.line.hidden = true;
    if (keep && now.moved) resize.set(columnId, now.next);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    // A chord is the browser's or the system's: Alt+← goes back a page, it does not narrow a column.
    if (event.key === "Tab" || event.altKey || event.ctrlKey || event.metaKey) return;
    event.stopPropagation();
    if (event.key === "Enter") {
      event.preventDefault();
      resize.set(columnId, null);
      return;
    }
    const next = {
      ArrowLeft: box.width - STEP_PX,
      ArrowRight: box.width + STEP_PX,
      Home: box.min,
      End: box.max,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    resize.set(columnId, held(next));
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
      className="absolute inset-y-0 end-0 z-10 w-2.5 in-[th:not(:last-child)]:-end-px cursor-col-resize touch-none select-none outline-none after:absolute after:inset-y-0 after:end-0 after:w-0.5 after:bg-primary after:opacity-0 hover:after:opacity-100 focus-visible:ring-(length:--focus-ring-width) focus-visible:ring-ring focus-visible:ring-inset data-dragging:after:opacity-0 pointer-coarse:w-5"
      onKeyDown={onKeyDown}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={(event) => end(event, true)}
      onPointerCancel={(event) => end(event, false)}
      onClick={(event) => event.stopPropagation()}
      onDoubleClick={() => resize.set(columnId, null)}
    />
  );
}
