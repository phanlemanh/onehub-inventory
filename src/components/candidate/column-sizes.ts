"use client";

// Row BH-5 (_acceptance/bang-hang-keo-gian-cot): the widths a person dragged a grid's columns to. Two parts: the rule
// that turns them into the width of every column on screen (`layOut`, pure), and where they are kept (`useColumnWidths`,
// this browser only, one place per table name — the owner's answer at the scope gate, 2026-12-19). What is kept is
// column names and pixels: a preference of the screen, no company data.
import { useCallback, useMemo, useSyncExternalStore } from "react";

/** Dragged widths in pixels, by column id. A column with none has its automatic width. */
export type ColumnWidths = Readonly<Record<string, number>>;

/** The widest a person may drag a column that scrolls, so one column never takes the whole grid. */
export const COLUMN_MAX_PX = 640;
/** How much of the grid one frozen column may be dragged to: it does not scroll, so its edge must stay in reach. */
export const FROZEN_COLUMN_SHARE = 0.35;
/** The most every frozen part takes together, so the columns that scroll keep room. */
export const FROZEN_TOTAL_SHARE = 0.8;

/** One column as the grid draws it, in the order it stands on screen. */
export interface LaidColumn {
  id: string;
  /** Its automatic width in whole pixels (design/behaviors.md, «Bề rộng cột»). */
  own: number;
  /** The narrowest it may be dragged to. */
  min: number;
  /** It stays put while the grid scrolls sideways. */
  frozen: boolean;
  /** A person may drag it: every data column; not the row numbers, not the «…». */
  resizable: boolean;
}

export interface ColumnBox {
  width: number;
  min: number;
  max: number;
}

/**
 * The width of every column. `roomPx` is the grid's inner width, null before it is measured.
 *
 * With nothing dragged this is what the browser draws: each column at its own width, all stretched by one ratio when
 * together they are narrower than the grid. With dragged columns it goes from the left, and a column depends only on
 * the columns before it: a dragged one takes its dragged width held to its limits, any other takes its share of the
 * room left, never less than its own width. So dragging an edge never moves a column on its left, and the edge lands
 * where the person let go. Room nobody takes stays empty after the last column.
 */
export function layOut(
  columns: readonly LaidColumn[],
  dragged: ColumnWidths,
  roomPx: number | null,
): Map<string, ColumnBox> {
  const total = (list: readonly LaidColumn[]) => list.reduce((sum, column) => sum + column.own, 0);
  const all = total(columns);
  const ratio = roomPx === null || all === 0 ? 1 : Math.max(1, roomPx / all);
  // The «…» at the end keeps the width it has with nothing dragged: it never takes the room a narrowed column leaves.
  const last = columns.at(-1);
  const still = last && !last.resizable && columns.length > 1 ? last : undefined;
  const stillPx = still ? still.own * ratio : 0;
  const room = roomPx === null ? null : roomPx - stillPx;

  const boxes = new Map<string, ColumnBox>();
  let left = 0; // where the next column starts
  let ownAhead = all - (still?.own ?? 0); // automatic widths from this column on
  let frozenBefore = 0;
  // What the frozen columns after this one need at least: their automatic widths, and the «…» as it is drawn.
  const needs = (column: LaidColumn) => (column === still ? stillPx : column.own);
  let frozenAhead = columns.reduce((sum, c) => sum + (c.frozen ? needs(c) : 0), 0);
  for (const column of columns) {
    if (column.frozen) frozenAhead -= needs(column);
    const limit =
      column.frozen && roomPx !== null
        ? Math.min(
            COLUMN_MAX_PX,
            roomPx * FROZEN_COLUMN_SHARE,
            roomPx * FROZEN_TOTAL_SHARE - frozenBefore - frozenAhead,
          )
        : COLUMN_MAX_PX;
    // No limit makes a column narrower than its automatic width.
    const max = Math.max(column.own, Math.floor(limit + 0.001)); // 700 × 0.35 is 244.99… in binary
    const want = column.resizable ? dragged[column.id] : undefined;
    let width: number;
    if (want !== undefined) width = Math.min(max, Math.max(column.min, Math.round(want)));
    else {
      const share =
        column === still ? ratio : room === null ? 1 : Math.max(1, (room - left) / ownAhead);
      // Rounded at the edges, not one by one, so the columns still add up to the grid's width.
      width = Math.round(left + column.own * share) - Math.round(left);
    }
    boxes.set(column.id, { width, min: Math.min(column.min, width), max: Math.max(max, width) });
    left += width;
    if (column !== still) ownAhead -= column.own;
    if (column.frozen) frozenBefore += width;
  }
  return boxes;
}

// ─── Where the widths are kept ───────────────────────────────────────────────────────────────────────────────────────

const STORE_PREFIX = "onehub:column-widths:";
export const columnWidthsKey = (name: string) => `${STORE_PREFIX}${name}`;

const NONE: ColumnWidths = {};
const listeners = new Set<() => void>();
/** The last text read per key and what it says, so a read with nothing new gives the same object. */
const read = new Map<string, { raw: string | null; widths: ColumnWidths }>();
/** Widths the browser refused to keep: they hold until the page is left. */
const unkept = new Map<string, ColumnWidths>();

/** What a kept text says; a text this code did not write, or a value that is not a width, says nothing. */
export function parseWidths(raw: string | null): ColumnWidths {
  if (raw === null) return NONE;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null || Array.isArray(value)) return NONE;
    return Object.fromEntries(
      Object.entries(value).filter(
        (entry): entry is [string, number] =>
          typeof entry[1] === "number" && Number.isFinite(entry[1]) && entry[1] > 0,
      ),
    );
  } catch {
    return NONE;
  }
}

function widthsOf(name: string): ColumnWidths {
  const key = columnWidthsKey(name);
  const held = unkept.get(key);
  if (held) return held;
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    // The browser blocks storage: the columns open at their automatic widths.
    return NONE;
  }
  const known = read.get(key);
  if (known && known.raw === raw) return known.widths;
  const widths = parseWidths(raw);
  read.set(key, { raw, widths });
  return widths;
}

function keep(name: string, widths: ColumnWidths): void {
  const key = columnWidthsKey(name);
  try {
    if (Object.keys(widths).length === 0) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(widths));
    unkept.delete(key);
  } catch {
    unkept.set(key, widths);
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export interface ColumnWidthsStore {
  widths: ColumnWidths;
  /** A width for one column; null gives it back its automatic width. */
  set: (id: string, width: number | null) => void;
  /** Every column back to its automatic width. */
  reset: () => void;
}

/** The dragged widths of the table called `name`, kept in this browser under that name; undefined keeps and reads none. */
export function useColumnWidths(name: string | undefined): ColumnWidthsStore {
  const widths = useSyncExternalStore(
    subscribe,
    () => (name === undefined ? NONE : widthsOf(name)),
    () => NONE,
  );
  const set = useCallback(
    (id: string, width: number | null) => {
      if (name === undefined) return;
      const next = Object.fromEntries(Object.entries(widthsOf(name)).filter(([key]) => key !== id));
      if (width !== null) next[id] = Math.round(width);
      keep(name, next);
    },
    [name],
  );
  const reset = useCallback(() => {
    if (name !== undefined) keep(name, NONE);
  }, [name]);
  return useMemo(() => ({ widths, set, reset }), [widths, set, reset]);
}
