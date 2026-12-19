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

/**
 * The width of every column. `roomPx` is the grid's inner width, null before it is measured.
 *
 * With nothing dragged this is what the browser draws: each column at its own width, all stretched by one ratio when
 * together they are narrower than the grid. With dragged columns it goes from the left, and a column depends only on
 * the columns before it: a dragged one takes its dragged width held to its limits, any other takes its share of the
 * room left, never less than its own width. So dragging an edge never moves a column on its left, and the edge lands
 * where the person let go. Room nobody takes stays empty after the last column.
 *
 * The columns at the right side go the other way, from the right: each keeps the width it has with nothing dragged, or
 * its dragged one. They hold to the grid's side only while the table fills the grid, so once a person pinned a column
 * there, the room nobody takes goes to the column beside them instead.
 *
 * No limit makes a column narrower than it is with nothing dragged, stretched or not. And no limit looks at the column's
 * own dragged width: what an edge says before a drag is what holds it after, or the key for «wider» could narrow it.
 */
export function layOut(
  columns: readonly LaidColumn[],
  dragged: ColumnWidths,
  roomPx: number | null,
): Map<string, ColumnBox> {
  const boxes = layEach(columns, dragged, roomPx);
  const beside = columns.findLast((column) => !column.atEnd);
  if (roomPx === null || !beside || !columns.some((column) => column.atEnd && column.resizable))
    return boxes;
  // How wide the column beside them is drawn when dragged to `want`: what it leaves free comes back to it.
  const filled = (laid: Map<string, ColumnBox>) => {
    const { width } = laid.get(beside.id)!;
    const taken = [...laid.values()].reduce((sum, box) => sum + box.width, 0);
    return Math.max(width, width + roomPx - taken);
  };
  const at = (want: number) => filled(layEach(columns, { ...dragged, [beside.id]: want }, roomPx));
  const width = filled(boxes);
  const [min, max] = beside.resizable ? [at(0), at(Number.MAX_SAFE_INTEGER)] : [width, width];
  boxes.set(beside.id, {
    width,
    min: Math.min(min, width),
    max: Math.max(max, width),
    atEnd: false,
  });
  return boxes;
}

function layEach(
  columns: readonly LaidColumn[],
  dragged: ColumnWidths,
  roomPx: number | null,
): Map<string, ColumnBox> {
  const total = (list: readonly LaidColumn[]) => list.reduce((sum, column) => sum + column.own, 0);
  const all = total(columns);
  const ratio = roomPx === null || all === 0 ? 1 : Math.max(1, roomPx / all);
  const ends = columns.filter((column) => column.atEnd);
  const room = roomPx === null ? null : roomPx - total(ends) * ratio;

  const boxes = new Map<string, ColumnBox>();
  let left = 0; // where the next column starts
  let ownAhead = all - total(ends); // automatic widths from this column on, the right side left out
  let frozenTaken = 0;
  // What the frozen columns not laid yet need at least: their automatic widths, those at the right side as drawn.
  const needs = (column: LaidColumn) => (column.atEnd ? column.own * ratio : column.own);
  const frozenOwn = total(columns.filter((column) => column.frozen));
  let frozenToCome = columns.reduce((sum, c) => sum + (c.frozen ? needs(c) : 0), 0);
  // Every frozen part together: 80 % of the grid, or what they take with nothing dragged when that is more.
  const frozenMost = roomPx === null ? 0 : Math.max(roomPx * FROZEN_TOTAL_SHARE, frozenOwn * ratio);
  const order = [...columns.filter((c) => !c.atEnd), ...ends.reverse()];
  for (const column of order) {
    if (column.frozen) frozenToCome -= needs(column);
    // Not rounded: the browser stretches to parts of a pixel too, so a column left of a first drag stands still.
    const share =
      column.own *
      (column.atEnd ? ratio : room === null ? 1 : Math.max(1, (room - left) / ownAhead));
    let max: number;
    if (column.frozen && roomPx !== null) {
      const one = Math.max(
        whole(Math.min(COLUMN_MAX_PX, roomPx * FROZEN_COLUMN_SHARE)),
        column.own * ratio,
      );
      max = Math.max(column.own, Math.min(one, frozenMost - frozenTaken - frozenToCome));
    } else max = Math.max(COLUMN_MAX_PX, share);
    const want = column.resizable ? dragged[column.id] : undefined;
    const width =
      want !== undefined
        ? Math.min(max, Math.max(column.min, Math.round(want)))
        : column.resizable
          ? Math.min(max, share)
          : share;
    boxes.set(column.id, {
      width,
      min: Math.min(column.min, width),
      max: Math.max(max, width),
      atEnd: column.atEnd,
    });
    if (!column.atEnd) {
      left += width;
      ownAhead -= column.own;
    }
    if (column.frozen) frozenTaken += width;
  }
  // An edge goes no further than the frozen columns dragged before leave it: they keep their widths. Only a grid that
  // narrows holds them back, the ones after it first.
  if (roomPx !== null)
    for (const column of order.toReversed()) {
      if (!column.frozen) continue;
      const box = boxes.get(column.id)!;
      frozenTaken -= box.width;
      const most = Math.max(box.width, frozenMost - frozenTaken - frozenToCome);
      boxes.set(column.id, { ...box, max: Math.min(box.max, most) });
      const kept = column.resizable && dragged[column.id] !== undefined;
      frozenToCome += kept ? Math.max(box.width, needs(column)) : needs(column);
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
