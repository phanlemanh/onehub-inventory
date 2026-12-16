"use client";

// TRIAL (owner, 2026-12-16: people stretch the columns of a data grid). The edge of a header cell a person drags to
// change the column's width; a line shows where the edge will stand, and the width changes when they let go, as on a
// sheet. A double click gives the column its own width back.
// ReUI's own `columnsResizable` cannot serve here: it writes each width into a CSS variable named by the column's id,
// and this grid's ids hold a dot («Listing.unitNumber»), which no variable's name may hold.
import { useRef, type PointerEvent } from "react";

import { useDataGrid } from "@/components/reui/data-grid/data-grid";

/** The line drawn over the grid while an edge is dragged; the region draws it once, hidden. */
export const RESIZE_LINE_SLOT = "column-resize-line";
const GRID_SLOT = "data-region-grid";

interface Drag {
  x: number;
  width: number;
  next: number;
  line: HTMLElement | null;
}

export function ColumnResizeHandle({ columnId }: { columnId: string }) {
  const { table } = useDataGrid();
  const drag = useRef<Drag | null>(null);

  const start = (event: PointerEvent<HTMLElement>) => {
    const cell = event.currentTarget.closest("th");
    if (event.button !== 0 || !cell) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    const { width } = cell.getBoundingClientRect();
    const grid = cell.closest(`[data-slot="${GRID_SLOT}"]`);
    const line = grid?.querySelector<HTMLElement>(`[data-slot="${RESIZE_LINE_SLOT}"]`) ?? null;
    if (line && grid) {
      line.style.left = `${cell.getBoundingClientRect().right - grid.getBoundingClientRect().left - 1}px`;
      line.style.transform = "";
      line.hidden = false;
    }
    drag.current = { x: event.clientX, width, next: width, line };
  };
  const move = (event: PointerEvent<HTMLElement>) => {
    const now = drag.current;
    if (!now) return;
    const { minSize = 0, maxSize = Number.MAX_SAFE_INTEGER } =
      table.getColumn(columnId)?.columnDef ?? {};
    const next = Math.min(maxSize, Math.max(minSize, now.width + event.clientX - now.x));
    drag.current = { ...now, next };
    if (now.line) now.line.style.transform = `translateX(${next - now.width}px)`;
  };
  const end = (keep: boolean) => {
    const now = drag.current;
    drag.current = null;
    if (!now) return;
    if (now.line) now.line.hidden = true;
    // A press with no move is not a width: the first half of a double click must leave the column alone.
    if (keep && now.next !== now.width)
      table.setColumnSizing((sizes) => ({ ...sizes, [columnId]: Math.round(now.next) }));
  };

  return (
    <span
      aria-hidden="true"
      data-slot="column-resize-handle"
      className="absolute inset-y-0 end-0 z-10 w-2.5 cursor-col-resize touch-none select-none after:absolute after:inset-y-0 after:end-0 after:w-0.5 after:bg-primary after:opacity-0 hover:after:opacity-100 pointer-coarse:w-5"
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={() => end(true)}
      onPointerCancel={() => end(false)}
      onClick={(event) => event.stopPropagation()}
      onDoubleClick={() => table.getColumn(columnId)?.resetSize()}
    />
  );
}
