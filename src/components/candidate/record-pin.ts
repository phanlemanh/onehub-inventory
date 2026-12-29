// Whether the record panel is pinned as a column beside the grid, and how wide (roadmap row 3a, decision 0031). A choice
// of the person's interface, kept in one cookie like the App Shell's second column: two numbers, no record, no company,
// no data (the repository's offline rule keeps company data off the device).
import { useCallback, useSyncExternalStore } from "react";

export const PIN_COOKIE = "ho_so_ghim";
const MAX_AGE = 60 * 60 * 24 * 365;
/** The narrowest pinned column, in px: the floating panel's own minimum (`min-w-80`). */
export const PIN_MIN_WIDTH = 320;
/** The widest pinned column, as a share of the work area: the grid keeps at least two fifths. */
export const PIN_MAX_SHARE = 0.6;
/** The default pinned width, as a share of the work area: as wide as the floating panel. */
export const PIN_DEFAULT_SHARE = 0.4;
/** The narrowest work area the pin button shows in: a 320 px column beside a 480 px grid. */
export const PIN_MIN_AREA = 800;
/** Above this no screen is wide enough, so a larger value is a broken cookie. */
const PIN_MAX_WIDTH = 4000;

export interface PinState {
  pinned: boolean;
  /** The column's width in px, or null for the default share of the work area. */
  width: number | null;
}

const UNPINNED: PinState = { pinned: false, width: null };

/** Reads the cookie's value; anything broken or out of bounds reads as not pinned. */
export function readPin(value: string | undefined | null): PinState {
  const match = /^([01]):(\d{1,5})$/.exec(value ?? "");
  if (!match) return UNPINNED;
  const width = Number(match[2]);
  if (width < PIN_MIN_WIDTH || width > PIN_MAX_WIDTH) return UNPINNED;
  return { pinned: match[1] === "1", width };
}

/** The cookie line that keeps the state: two numbers, nothing else. */
export function writePin(state: { pinned: boolean; width: number }): string {
  const width = Math.round(Math.min(PIN_MAX_WIDTH, Math.max(PIN_MIN_WIDTH, state.width)));
  return `${PIN_COOKIE}=${state.pinned ? 1 : 0}:${width}; path=/; max-age=${MAX_AGE}; samesite=lax`;
}

/** Throws when a cookie line carries the open record: the pin is an interface choice, never company data. */
export function assertNoRecordData(cookieLine: string, recordId: string): void {
  if (cookieLine.includes(recordId)) throw new Error("pin cookie carries record data");
}

/** The narrowest grid beside a pinned column, in px (PIN_MIN_AREA less the narrowest column). */
export const PIN_MIN_GRID = PIN_MIN_AREA - PIN_MIN_WIDTH;

/**
 * The widest pinned column: three fifths of the work area `area`, and never less than 480 px left for the grid in the
 * room `room` the data region has without a pinned column (the work area also holds the App Shell's second column and
 * the page margins, so the grid is measured on its own region, row 3a ruling D-1411-5).
 */
export function widestPin(area: number, room: number = area): number {
  return Math.max(PIN_MIN_WIDTH, Math.min(area * PIN_MAX_SHARE, room - PIN_MIN_GRID));
}

/** Keeps a pinned width inside its bounds for a work area of `area` px and a data region with `room` px. */
export function clampPinWidth(width: number, area: number, room: number = area): number {
  return Math.round(Math.min(Math.max(width, PIN_MIN_WIDTH), widestPin(area, room)));
}

/** Whether the data region has room for a 320 px column beside a 480 px grid, so the pin button shows. */
export function pinAvailable(room: number): boolean {
  return room >= PIN_MIN_AREA;
}

/** The call mode's widest record, in px (row 14a, AC-1): wider than this the calc block gains nothing. */
export const CALL_MAX_WIDTH = 768;
/** The window the record stands beside its rows from: the stylesheet's `md` edge, below it the record is the whole screen. */
export const RECORD_BESIDE_FROM = 768;
/** The narrowest grid the call mode leaves beside the record. */
export const CALL_GRID_FLOOR = PIN_MIN_GRID;

/**
 * The record's width in the call mode (row 14a, AC-1): three fifths of the work area, at most 768 px, and at least 480 px
 * left for the grid in the data region `room`; never under the 320 px floor. It does not depend on how the record was
 * shown before (floating, pinned, pinned at its widest), and it never changes the pin cookie.
 */
export function callWidth(area: number, room: number = area): number {
  return Math.round(
    Math.max(PIN_MIN_WIDTH, Math.min(CALL_MAX_WIDTH, area * PIN_MAX_SHARE, room - CALL_GRID_FLOOR)),
  );
}

/** What the record column is before its width is chosen (row 14a, AC-1). */
export interface RecordWidthInput {
  /** The call mode holds the column. */
  held: boolean;
  pinned: boolean;
  /** The pinned width, from the cookie or the float's width, already clamped. */
  pinnedWidth: number;
  floatingWidth: number;
  area: number;
  room: number;
}

/**
 * The record column's width: the call width while the call mode holds it, whatever it was before; otherwise the pinned
 * or the floating width, so letting go gives back exactly the width it had.
 */
export function recordWidth(x: RecordWidthInput): number {
  if (x.held) return callWidth(x.area, x.room);
  return x.pinned ? x.pinnedWidth : x.floatingWidth;
}

/** What the record stands beside: the data region of a grid, or the list of a screen that has no grid (list-record.tsx). */
export const RECORD_REGION = '[data-slot="data-region"], [data-record-region]';

/** What ends 16 px short of a floating record: the toolbar of a region, or the whole of such a list. */
export const RECORD_CLEARS = '[data-slot="region-toolbar"], [data-record-clears]';

/**
 * The region's width without a pinned column: its own width plus the margin it gives up to the column. Here, not in the
 * record panel, so a screen's part (the record's footer) reads it without importing the panel itself.
 */
export function regionRoom(): number {
  const region = document.querySelector<HTMLElement>(RECORD_REGION);
  if (!region) return 0;
  return (
    region.getBoundingClientRect().width + (parseFloat(getComputedStyle(region).marginRight) || 0)
  );
}

/**
 * Whether a call is recorded in the record itself: wherever the record stands beside its rows, however narrow they are
 * (decision 0024: one frame, no second panel over it). On a phone, and for a record drawn without its frame, it is not.
 */
export function callAvailable(windowWidth: number, room: number): boolean {
  return windowWidth >= RECORD_BESIDE_FROM && room > 0;
}

function cookieValue(): string | undefined {
  if (typeof document === "undefined") return undefined;
  return document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${PIN_COOKIE}=`))
    ?.slice(PIN_COOKIE.length + 1);
}

const listeners = new Set<() => void>();
let current: PinState = UNPINNED;
let read = false;

function snapshot(): PinState {
  if (!read) {
    current = readPin(cookieValue());
    read = true;
  }
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The pin state shared by every record panel of the page, and the one way to change it. */
export function useRecordPin() {
  const state = useSyncExternalStore(subscribe, snapshot, () => UNPINNED);
  const set = useCallback((next: PinState, fallbackWidth: number) => {
    current = next;
    document.cookie = writePin({ pinned: next.pinned, width: next.width ?? fallbackWidth });
    for (const listener of listeners) listener();
  }, []);
  return { state, set };
}

// Row 14a (ghi-cuoc-goi, AC-1): a state of the record that needs its own width — the call mode — holds the column at
// callWidth while it is open, floating or pinned alike, and lets it go back to the width it had. The hold is not a pin:
// it writes no cookie, and the person's pinned width is the same after.
const holdListeners = new Set<() => void>();
let holding = false;

function holdSnapshot(): boolean {
  return holding;
}

function holdSubscribe(listener: () => void) {
  holdListeners.add(listener);
  return () => holdListeners.delete(listener);
}

function setHolding(next: boolean) {
  if (holding === next) return;
  holding = next;
  for (const listener of holdListeners) listener();
}

/** Whether a state of the record holds the column at the call width, and the two ways to change it. */
export function useRecordWidthHold(): { held: boolean; hold: () => void; release: () => void } {
  const held = useSyncExternalStore(holdSubscribe, holdSnapshot, () => false);
  const hold = useCallback(() => setHolding(true), []);
  const release = useCallback(() => setHolding(false), []);
  return { held, hold, release };
}
