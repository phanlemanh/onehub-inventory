"use client";

// Row BH-5 (_acceptance/bang-hang-keo-gian-cot): the widths a person dragged a grid's columns to. Two parts: the rule
// that turns them into the width of every column on screen (`layOut`) and what is kept after an edge is let go
// (`takeEdge`), both pure; and where the widths are kept (`useColumnWidths`, this browser only, one place per table
// name — the owner's answer at the scope gate, 2026-12-19). What is kept is column names and pixels: a preference of
// the screen, no company data.
//
// What always holds (the third grading round, 2026-12-20; tests/column-resize-invariant.test.ts walks it):
//   1. Dragging one column never changes another dragged one. The room a drag leaves or takes is given and taken by the
//      scrolling columns nobody dragged; a frozen one changes by its own edge only.
//   2. The columns on the left of a dragged edge stand still, and the edge stands where it was let go.
//   3. A limit stops the edge being dragged, and the edge says it beforehand (`min`, `max`). It is read off the widths
//      the other columns are drawn at, never taken out of them afterwards.
//   4. The frozen columns together take at most 80 % of the grid, or what they take with nothing dragged.
// One thing only holds a dragged column back from its kept width: a grid that became narrower, or that shows other
// columns (AC-6). The kept width is not forgotten, and comes back with the room; if another edge is dragged meanwhile,
// rule 1 goes first and what is on screen is what is kept.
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
  /** It stays put at the grid's right side: the «…», and a column a person pinned there. */
  atEnd: boolean;
  /** A person may drag it: every data column; not the row numbers, not the «…». */
  resizable: boolean;
}

/** Whole pixels, downwards; 700 × 0.35 is 244.99… in binary. */
const whole = (px: number) => Math.floor(px + 0.001);

export interface ColumnBox {
  width: number;
  min: number;
  max: number;
  /** At the grid's right side a column grows to the left, so the edge a person takes is its left one. */
  atEnd: boolean;
}

/** A width a person dragged this column to, in whole pixels; undefined when nobody did. */
const keptOf = (column: LaidColumn, dragged: ColumnWidths) => {
  const kept = column.resizable ? dragged[column.id] : undefined;
  return kept === undefined ? undefined : Math.max(column.min, Math.round(kept));
};
/** The order the widths are worked out in: from the left, then the right side from its own edge inwards. */
const inOrder = (columns: readonly LaidColumn[]) => [
  ...columns.filter((column) => !column.atEnd),
  ...columns.filter((column) => column.atEnd).reverse(),
];

/**
 * The width of every column and how far its edge goes. `roomPx` is the grid's inner width, null before it is measured.
 *
 * With nothing dragged this is what the browser draws: each column at its own width, all stretched by one ratio when
 * together they are narrower than the grid. A dragged column takes its dragged width. A frozen one nobody dragged stays
 * as it was. A scrolling one nobody dragged takes its share of the room the columns on its left leave, never less than
 * its own width; so it never depends on a column on its right. Room nobody takes stays empty after the last column.
 *
 * The columns a person pinned to the right side go the other way, from the right. While the table fills the grid they
 * are held to its side, so the edge to take is the left one, and the last column that scrolls takes up the room if
 * nobody dragged it. Once the table is narrower than the grid they stand after the others like any column, and the edge
 * to take is the right one. An edge goes one pixel past the point where the two meet, so the other edge takes over.
 */
export function layOut(
  columns: readonly LaidColumn[],
  dragged: ColumnWidths,
  roomPx: number | null,
): Map<string, ColumnBox> {
  const boxes = layEach(columns, dragged, roomPx);
  if (roomPx === null) return boxes;

  // Rule 3: an edge stops where one more pixel would be taken from a frozen column dragged before.
  const drawn = Object.fromEntries(
    columns.flatMap((c) =>
      keptOf(c, dragged) === undefined ? [] : [[c.id, boxes.get(c.id)!.width]],
    ),
  );
  const order = inOrder(columns);
  for (const [i, column] of order.entries()) {
    const box = boxes.get(column.id)!;
    const after = order.slice(i + 1).filter((c) => c.frozen && drawn[c.id] !== undefined);
    if (!column.frozen || !column.resizable || after.length === 0) continue;
    const leaves = (width: number) => {
      const laid = layEach(columns, { ...drawn, [column.id]: width }, roomPx);
      return after.every((c) => laid.get(c.id)!.width >= drawn[c.id]!);
    };
    let [fits, over] = [Math.floor(box.width), Math.floor(box.max) + 1];
    while (over - fits > 1) {
      const half = Math.floor((fits + over) / 2);
      if (leaves(half)) fits = half;
      else over = half;
    }
    if (fits < Math.floor(box.max)) box.max = Math.max(box.width, fits);
  }

  const ends = columns.filter((column) => column.atEnd && column.resizable);
  const beside = columns.findLast((column) => !column.atEnd);
  if (ends.length === 0 || !beside) return boxes;
  const spare = () => roomPx - [...boxes.values()].reduce((sum, box) => sum + box.width, 0);
  const fills = !beside.frozen && keptOf(beside, dragged) === undefined;
  if (fills) {
    const box = boxes.get(beside.id)!;
    box.width += Math.max(0, spare());
    box.max = Math.max(box.max, box.width);
  }
  const left = spare();
  for (const { id } of ends) {
    const box = boxes.get(id)!;
    box.atEnd = left < 0.5;
    if (!box.atEnd) box.max = Math.min(box.max, box.width + left + 1);
    else if (!fills) box.min = Math.min(box.width, Math.max(box.min, box.width + left - 1));
  }
  return boxes;
}

/**
 * What is kept once the edge of `id` is let go at `width`, or given its automatic width back (null). A dragged column a
 * narrow grid holds back would take up some of its own again as the edge leaves room: it is kept as it is on screen.
 */
export function takeEdge(
  columns: readonly LaidColumn[],
  dragged: ColumnWidths,
  roomPx: number | null,
  id: string,
  width: number | null,
): ColumnWidths {
  const before = layOut(columns, dragged, roomPx);
  const next: Record<string, number> = { ...dragged };
  if (width === null) delete next[id];
  // Whole pixels, and never a part of one past the limit: that part would come out of a column dragged before.
  else next[id] = Math.min(Math.round(width), Math.floor(before.get(id)?.max ?? width));
  for (const _ of columns) {
    const after = layOut(columns, next, roomPx);
    const moved = columns.filter(
      (c) =>
        c.id !== id &&
        keptOf(c, next) !== undefined &&
        next[c.id] !== before.get(c.id)!.width &&
        after.get(c.id)!.width !== before.get(c.id)!.width,
    );
    if (moved.length === 0) break;
    for (const c of moved) next[c.id] = before.get(c.id)!.width;
  }
  return next;
}

function layEach(
  columns: readonly LaidColumn[],
  dragged: ColumnWidths,
  roomPx: number | null,
): Map<string, ColumnBox> {
  const total = (list: readonly LaidColumn[]) => list.reduce((sum, column) => sum + column.own, 0);
  const all = total(columns);
  const ratio = roomPx === null || all === 0 ? 1 : Math.max(1, roomPx / all);
  // Every frozen part together: 80 % of the grid, or what they take with nothing dragged when that is more.
  const frozenOwn = total(columns.filter((column) => column.frozen)) * ratio;
  const frozenMost = Math.max((roomPx ?? 0) * FROZEN_TOTAL_SHARE, frozenOwn);
  // What a frozen column may take past its automatic width before they reach that. One dragged narrower leaves nothing
  // here: the room of its automatic width stays its own, so giving that back takes nothing from the others.
  let frozenSpare = frozenMost - frozenOwn;

  const boxes = new Map<string, ColumnBox>();
  let ahead = total(columns.filter((column) => !column.atEnd)); // automatic widths from this column on
  let room = (roomPx ?? 0) - (all - ahead) * ratio; // what is left of the grid for them
  for (const column of inOrder(columns)) {
    const kept = keptOf(column, dragged);
    let width: number;
    let max: number;
    if (column.frozen) {
      // Nobody else's drag moves a frozen column: not dragged, it is as wide as with nothing dragged at all.
      const auto = column.own * ratio;
      const one = whole(Math.min(COLUMN_MAX_PX, (roomPx ?? Infinity) * FROZEN_COLUMN_SHARE));
      max = Math.max(auto, Math.min(one, auto + frozenSpare));
      if (roomPx === null) max = COLUMN_MAX_PX;
      width = kept === undefined ? auto : Math.min(whole(max), kept);
      frozenSpare -= Math.max(0, width - auto);
    } else {
      // Not rounded: the browser stretches to parts of a pixel too, so a column left of a first drag stands still.
      const share = column.own * (roomPx === null ? 1 : Math.max(1, room / ahead));
      // Drawn past 640 px of itself, a column may be dragged narrower from there, and that width is its own: no other
      // column's drag takes it back. Wider than the grid is no width an edge ever gave.
      max = Math.max(COLUMN_MAX_PX, share);
      const most = Math.max(COLUMN_MAX_PX, roomPx ?? 0);
      width = kept === undefined ? share : kept <= most ? kept : COLUMN_MAX_PX;
    }
    boxes.set(column.id, {
      width,
      min: Math.min(column.min, width),
      // Whole pixels, as they are kept: what an edge says is what it reaches.
      max: Math.max(whole(max), width),
      atEnd: column.atEnd,
    });
    if (!column.atEnd) {
      room -= width;
      ahead -= column.own;
    }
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
    // A browser may refuse to read and still take a write. The write would be lost on the next read, and would wipe the
    // widths it could not show, so what cannot be read is not written either.
    window.localStorage.getItem(key);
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
  /** The dragged widths from now on, as `takeEdge` gives them. */
  set: (widths: ColumnWidths) => void;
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
    (next: ColumnWidths) => {
      if (name !== undefined) keep(name, next);
    },
    [name],
  );
  const reset = useCallback(() => {
    if (name !== undefined) keep(name, NONE);
  }, [name]);
  return useMemo(() => ({ widths, set, reset }), [widths, set, reset]);
}
