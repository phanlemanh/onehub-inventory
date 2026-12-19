"use client";

// Row BH-5 (_acceptance/bang-hang-keo-gian-cot): the widths a person dragged a grid's columns to. Two parts: the rule
// that turns them into the width of every column on screen (`layOut`) and what is kept after an edge is let go
// (`takeEdge`), both pure; and where the widths are kept (`useColumnWidths`, this browser only, one place per table
// name — the owner's answer at the scope gate, 2026-12-19). What is kept is column names and pixels: a preference of
// the screen, no company data.
//
// What always holds (the third grading round, 2026-12-20; tests/column-resize-invariant.test.ts walks it):
//   1. Dragging one column never changes another dragged one, nor any column while the table outgrows the grid. The room
//      a drag leaves or takes is given and taken by the scrolling columns on its right nobody dragged; a frozen one
//      changes by its own edge only.
//   2. The columns on the left of a dragged edge stand still, and the edge stands where it was let go.
//   3. A limit stops the edge being dragged, and the edge says it beforehand. It is read off the widths the other
//      columns are drawn at, never taken out of them afterwards.
//   4. The frozen columns together take at most 80 % of the grid, or what they take with nothing dragged.
// The dragged widths alone cannot say all that: which column gave the room depends on the order of the drags. So with
// them is kept what stood on screen when the last edge was let go (`SNAP`): it is drawn again in a grid as wide that
// shows the same columns. In any other grid the widths are worked out afresh from the dragged ones (AC-6), which a drag
// in a narrow grid never overwrites, so they come back with the room.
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
  /** How far the mouse takes the edge: as `min` and `max`, less where the edge changes sides. */
  from: number;
  to: number;
  /** At the grid's right side a column grows to the left, so the edge a person takes is its left one. */
  atEnd: boolean;
}

/** A width a person dragged this column to, in whole pixels; undefined when nobody did. */
const keptOf = (column: LaidColumn, dragged: ColumnWidths) => {
  const kept = column.resizable ? dragged[column.id] : undefined;
  return kept === undefined ? undefined : Math.max(column.min, Math.round(kept));
};
const sum = (list: readonly number[]) => list.reduce((total, n) => total + n, 0);

/**
 * What stood on screen when the last edge was let go, beside the dragged widths under names no column has: the grid's
 * width, a number made of the columns shown, and each width the dragged ones do not give by themselves.
 */
const SNAP = { room: "=", columns: "=#", width: (id: string) => `=${id}` } as const;
const isSnap = (key: string) => key.startsWith("=");
/** The columns shown, their order and which are frozen, as one whole number (FNV-1a). */
const shownAs = (columns: readonly LaidColumn[]) => {
  let hash = 0x811c9dc5;
  for (const char of columns.map((c) => `${c.id}${c.frozen ? "|" : " "}`).join())
    hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193) >>> 0;
  return hash + 1;
};

/**
 * The width of every column and how far its edge goes. `roomPx` is the grid's inner width, null before it is measured.
 *
 * With nothing dragged this is what the browser draws: each column at its own width, all stretched by one ratio when
 * together they are narrower than the grid.
 *
 * The columns a person pinned to the right side are held there while the table fills the grid, so the edge to take is
 * the left one. Once the table is narrower than the grid they stand after the others like any column, and the edge to
 * take is the right one. A mouse goes one pixel past the point where the two meet, so the other edge takes over
 * (`from`, `to`); a key is bound to no place on screen and goes on (`min`, `max`).
 */
export function layOut(
  columns: readonly LaidColumn[],
  dragged: ColumnWidths,
  roomPx: number | null,
): Map<string, ColumnBox> {
  const any = columns.some((column) => keptOf(column, dragged) !== undefined);
  const widths = (any && asLeft(columns, dragged, roomPx)) || afresh(columns, dragged, roomPx);

  const all = sum(columns.map((column) => column.own));
  const ratio = roomPx === null || all === 0 ? 1 : Math.max(1, roomPx / all);
  const frozen = columns.filter((column) => column.frozen);
  // Every frozen part together: 80 % of the grid, or what they take with nothing dragged when that is more. One dragged
  // narrower keeps the room of its automatic width, so giving that back takes nothing from the others.
  const taken = sum(frozen.map((c) => Math.max(widths.get(c.id)!, c.own * ratio)));
  const most = mostFrozen(columns, ratio, roomPx);

  const boxes = new Map<string, ColumnBox>();
  for (const column of columns) {
    const width = widths.get(column.id)!;
    const auto = column.own * ratio;
    const limit =
      column.frozen && roomPx !== null
        ? Math.max(auto, Math.min(most.one, most.all - (taken - Math.max(width, auto))))
        : COLUMN_MAX_PX;
    const min = Math.min(column.min, width);
    // Whole pixels, as they are kept: what an edge says is what it reaches.
    const max = Math.max(whole(limit), width);
    boxes.set(column.id, { width, min, max, from: min, to: max, atEnd: column.atEnd });
  }
  if (roomPx === null) return boxes;

  const spare = roomPx - sum([...widths.values()]);
  const gives = besideEnd(columns, dragged) !== undefined;
  for (const { id } of columns.filter((column) => column.atEnd && column.resizable)) {
    const box = boxes.get(id)!;
    box.atEnd = spare < 0.5;
    if (!box.atEnd) box.to = Math.min(box.max, box.width + spare + 1);
    else if (!gives) box.from = Math.min(box.width, Math.max(box.min, box.width + spare - 1));
  }
  return boxes;
}

/** The column before those at the right side, when it scrolls and nobody dragged it: it takes and gives their room. */
const besideEnd = (columns: readonly LaidColumn[], dragged: ColumnWidths) => {
  const beside = columns.findLast((column) => !column.atEnd);
  return beside && !beside.frozen && keptOf(beside, dragged) === undefined ? beside : undefined;
};

/** How wide one frozen column may go, and all of them together. */
const mostFrozen = (columns: readonly LaidColumn[], ratio: number, roomPx: number | null) => ({
  one: whole(Math.min(COLUMN_MAX_PX, (roomPx ?? Infinity) * FROZEN_COLUMN_SHARE)),
  all: Math.max(
    (roomPx ?? Infinity) * FROZEN_TOTAL_SHARE,
    sum(columns.filter((column) => column.frozen).map((column) => column.own)) * ratio,
  ),
});

/** The widths as the last edge was let go; null in a grid of another width, or one that shows other columns. */
function asLeft(
  columns: readonly LaidColumn[],
  dragged: ColumnWidths,
  roomPx: number | null,
): Map<string, number> | null {
  if (roomPx === null || dragged[SNAP.room] !== roomPx) return null;
  if (dragged[SNAP.columns] !== shownAs(columns)) return null;
  const widths = afresh(columns, dragged, roomPx);
  for (const column of columns) {
    const left = dragged[SNAP.width(column.id)];
    const kept = keptOf(column, dragged);
    if (kept !== undefined) widths.set(column.id, left ?? kept);
    else if (!column.frozen) widths.set(column.id, Math.max(column.own, left ?? 0));
  }
  // The rows changed and with them an automatic width: a column that takes the room takes it again.
  const short = sum([...widths.values()]) < roomPx - 0.5;
  const last = columns.findLast((column) => !column.frozen);
  return short && last && keptOf(last, dragged) === undefined ? null : widths;
}

/**
 * The widths worked out from the dragged ones alone. It goes from the left: a dragged column takes its dragged width, a
 * frozen one as far as its limits; a frozen one nobody dragged stays as with nothing dragged; a scrolling one nobody
 * dragged takes its share of the room the columns on its left leave, never less than its own width. Room nobody takes
 * stays empty after the last column.
 */
function afresh(
  columns: readonly LaidColumn[],
  dragged: ColumnWidths,
  roomPx: number | null,
): Map<string, number> {
  const all = sum(columns.map((column) => column.own));
  const ratio = roomPx === null || all === 0 ? 1 : Math.max(1, roomPx / all);
  const most = mostFrozen(columns, ratio, roomPx);
  // What a frozen column may take past its automatic width before they all reach their limit.
  let frozenSpare =
    most.all - sum(columns.filter((column) => column.frozen).map((c) => c.own * ratio));

  const widths = new Map<string, number>();
  let ahead = sum(columns.filter((column) => !column.atEnd).map((column) => column.own)); // from this column on
  let room = (roomPx ?? 0) - (all - ahead) * ratio; // what is left of the grid for them
  // From the left, then the right side from its own edge inwards.
  const order = [
    ...columns.filter((column) => !column.atEnd),
    ...columns.filter((column) => column.atEnd).reverse(),
  ];
  for (const column of order) {
    const kept = keptOf(column, dragged);
    let width: number;
    if (column.frozen) {
      const auto = column.own * ratio;
      const limit = Math.max(auto, Math.min(most.one, auto + frozenSpare));
      width = kept === undefined ? auto : Math.min(whole(limit), kept);
      frozenSpare -= Math.max(0, width - auto);
    } else {
      // Not rounded: the browser stretches to parts of a pixel too, so a column left of a first drag stands still.
      const share = column.own * (roomPx === null ? 1 : Math.max(1, room / ahead));
      width = kept === undefined ? share : Math.min(COLUMN_MAX_PX, kept);
    }
    widths.set(column.id, width);
    if (!column.atEnd) {
      room -= width;
      ahead -= column.own;
    }
  }
  const beside = besideEnd(columns, dragged);
  if (beside && roomPx !== null && columns.some((column) => column.atEnd && column.resizable)) {
    const spare = roomPx - sum([...widths.values()]);
    if (spare > 0) widths.set(beside.id, widths.get(beside.id)! + spare);
  }
  return widths;
}

/**
 * What is kept once the edge of `id` is let go at `width`, or given its automatic width back (null): the dragged width,
 * and what then stands on screen.
 */
export function takeEdge(
  columns: readonly LaidColumn[],
  dragged: ColumnWidths,
  roomPx: number | null,
  id: string,
  width: number | null,
): ColumnWidths {
  const at = columns.findIndex((column) => column.id === id);
  const taken = columns[at];
  const before = layOut(columns, dragged, roomPx);
  const box = before.get(id);
  // Let go where it stood: nothing was asked for, and the width a narrow grid holds back is not forgotten.
  if (box && width !== null && Math.abs(width - box.width) < 0.5) return dragged;
  // Nobody dragged it: there is nothing to give back.
  if (width === null && dragged[id] === undefined) return dragged;

  const next: Record<string, number> = Object.fromEntries(
    Object.entries(dragged).filter(([key]) => !isSnap(key) && key !== id),
  );
  // Whole pixels, and never a part of one past the limit: that part would come out of a column dragged before.
  if (width !== null) next[id] = Math.min(Math.round(width), Math.floor(box?.max ?? width));
  if (!taken || !box || roomPx === null) return next;
  if (columns.every((column) => keptOf(column, next) === undefined)) return next;

  const stands = new Map([...before].map(([key, { width: drawn }]) => [key, drawn]));
  const ratio = Math.max(1, roomPx / sum(columns.map((column) => column.own)));
  stands.set(id, next[id] ?? taken.own * (taken.frozen ? ratio : 1));

  // Who gives and takes the room: the scrolling columns on its right nobody dragged; at the right side the one beside.
  const beside = besideEnd(columns, next);
  const givers = (taken.atEnd ? (beside ? [beside] : []) : columns.slice(at)).filter(
    (column) => !column.frozen && keptOf(column, next) === undefined,
  );
  const outgrew = sum([...before.values()].map((b) => b.width)) > roomPx + 0.5;
  // A scrolling one given its automatic width back takes the same share of the room as the others on its right again.
  if (width === null && !outgrew && givers.includes(taken))
    for (const c of givers) stands.set(c.id, c.own);
  const spare = roomPx - sum([...stands.values()]);
  if (spare > 0) {
    const own = sum(givers.map((column) => column.own));
    for (const c of givers) stands.set(c.id, stands.get(c.id)! + (spare * c.own) / own);
  } else if (spare < 0 && !outgrew) {
    // They give back what they stand over their own width, and no more.
    const over = sum(givers.map((c) => stands.get(c.id)! - c.own));
    const left = over > 0 ? Math.max(0, 1 + spare / over) : 0;
    for (const c of givers) stands.set(c.id, c.own + (stands.get(c.id)! - c.own) * left);
  }

  const alone = afresh(columns, next, roomPx);
  if (columns.every((c) => Math.abs(alone.get(c.id)! - stands.get(c.id)!) < 0.001)) return next;
  next[SNAP.room] = roomPx;
  next[SNAP.columns] = shownAs(columns);
  for (const column of columns) {
    if (!column.resizable) continue;
    const kept = keptOf(column, next);
    const stood = stands.get(column.id)!;
    if (kept === undefined ? !column.frozen && stood > column.own + 0.001 : stood !== kept)
      next[SNAP.width(column.id)] = stood;
  }
  return next;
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
