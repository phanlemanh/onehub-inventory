"use client";

// The inventory's filters in its address (row VP11-3, AC-7): once the person changes a filter, the address is replaced
// in place with the filters on — `status=`, `filter=<field>:<value>` — so a reload or a copied link opens the same grid.
// Replaced, never pushed: «Lùi» does not walk back through each key typed. The place the project and building filters
// amount to (row 2d, worked out by use-geo-place.ts) goes to `place=` in the same replace: this is the grid's one
// address writer, since two replaces in one change race in the router and one of them is lost.
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

import type { TypedColumn } from "@/components/candidate/column-kind";
import type { ColumnFilters, GridView } from "@/components/candidate/grid-view";
import { hearMovesFirst } from "@/components/candidate/page-moves";

import { filtersDiffer, writeFilterAddress } from "./filter-address";
import { GEO_PARAM, withoutPlace } from "./geo-tree";
import { isTakenBack, useGridAddress, useOpenedInPlace } from "./grid-visit";

/**
 * The place to write to `place=`, given the filters the grid opened with and the filters now (row
 * dang-nhap-giu-du-bo-loc, AC-2). `placeMoved` says the project and building filters have left the opening ones at some
 * point of this view (row bo-chip-cho-nha-dia-chi, AC-4). Never changes its arguments.
 */
export function placeToWrite(
  place: string | null | undefined,
  opening: ColumnFilters,
  now: ColumnFilters,
  placeMoved = false,
): string | null | undefined {
  // Several places together, or one the tree does not hold, are no single place: `placeFor` finds none. While the
  // project and building filters have never left those the page read from the address, the address keeps its `place=`.
  // Once they have, coming back to the same filters keeps nothing: the `place=` now on the address may be one written
  // since (a building picked, then its chips removed), not the page's.
  if (place === null && !placeMoved && !placeDiffers(opening, now)) return undefined;
  return place;
}

/** True when the project and building filters differ between two sets of filters. */
export function placeDiffers(a: ColumnFilters, b: ColumnFilters): boolean {
  return filtersDiffer(placeOnly(a), placeOnly(b));
}

/** The project and building filters alone: what `place=` stands for. */
function placeOnly(filters: ColumnFilters): ColumnFilters {
  const rest = withoutPlace(filters);
  return Object.fromEntries(
    Object.entries(filters).filter(([field]) => !(field in rest)),
  ) as ColumnFilters;
}

/** The address with `place=` set to the place's key, taken away for none, left as it is while the place is unknown. */
function withPlace(params: URLSearchParams, place: string | null | undefined): URLSearchParams {
  if (place === undefined || params.get(GEO_PARAM) === place) return params;
  const next = new URLSearchParams(params);
  if (place === null) next.delete(GEO_PARAM);
  else next.set(GEO_PARAM, place);
  return next;
}

/**
 * Writes the grid's filters to the address as they change, and gives a way to write them now (after the «không áp được»
 * note is removed). The filters of the first view the region reports are the ones the page opened with: until the
 * filters differ from them only `place=` follows the place (row 2d), so an address opened by ⌘K keeps `unit=` until a
 * filter changes; from then on every change is written whole. `active` false (a saved view is open, OOS-7) writes
 * nothing; `held` true (another entry's address is being opened) writes nothing, so the write never cuts that
 * navigation short.
 */
export function useFilterAddress({
  columns,
  view,
  opening,
  place,
  active,
  held,
}: {
  columns: readonly TypedColumn[];
  /**
   * The filters the grid opened with, as the page gave them. The first view the region reports can already carry what
   * the person typed (it arrives after the first keystroke on a slow page), so the comparison starts from these.
   */
  opening?: ColumnFilters;
  /** The arrangement the region last reported; null before it opens. */
  view: GridView | null;
  /** The place the filters amount to (use-geo-place.ts): its key, null for none, undefined while unknown. */
  place?: string | null;
  active: boolean;
  held?: () => boolean;
}): () => void {
  // The page hears each address written here, to tell it from one the person went to.
  const page = useGridAddress();
  const first = useRef<ColumnFilters | null>(opening ?? null);
  const moved = useRef(false);
  const latest = useRef<ColumnFilters | null>(null);
  // The project and building filters have left the opening ones once in this view: from then on the opening `place=` is
  // no longer kept (row bo-chip-cho-nha-dia-chi, AC-1, AC-4).
  const placeMoved = useRef(false);
  const placeNow = useRef(place);
  // Another address opened by the same grid (row BL-1): what is compared starts again from what it opens with. The view
  // of the address left stands until the region reports the new one, and is not written over it.
  const inPlace = useOpenedInPlace();
  const openedIn = useRef(inPlace);
  const leftWith = useRef<GridView | null>(null);
  useLayoutEffect(() => {
    if (openedIn.current === inPlace) return;
    openedIn.current = inPlace;
    leftWith.current = view;
    latest.current = null;
    first.current = opening ?? null;
    moved.current = false;
    placeMoved.current = false;
  }, [inPlace, opening, view]);
  useEffect(() => {
    placeNow.current = place;
  }, [place]);

  // A filter changed while the window is at a step that is not this list's: the frame is taking the person back from it, or
  // has let them go there. That the frame takes nobody back does not say they are back: the address does. It is written at
  // the step that is, and dropped with the list. Nothing else waits: an older browser may have the frame at it until the
  // next step (design.md of row BL-1).
  const owed = useRef(false);

  const write = useCallback(() => {
    const filters = latest.current;
    if (!active || filters === null || held?.() === true) return;
    owed.current = isTakenBack() || page?.own() === false;
    if (owed.current) return;
    const url = new URL(window.location.href);
    const written = moved.current
      ? writeFilterAddress(url.searchParams, filters, columns)
      : url.searchParams;
    const opening = first.current ?? {};
    if (placeDiffers(opening, filters)) placeMoved.current = true;
    const place = placeToWrite(placeNow.current, opening, filters, placeMoved.current);
    const next = withPlace(written, place).toString();
    if (next === url.searchParams.toString()) return;
    url.search = next;
    // Replacing the address keeps the page as it is; the second column reads it and lights the place.
    window.history.replaceState(page?.state() ?? null, "", url);
    page?.wrote(url.search);
  }, [active, columns, held, page]);

  // The step back is the frame's own: it is heard in the part before its question, and over once all of them have heard.
  useEffect(
    () =>
      hearMovesFirst("step", () => {
        queueMicrotask(() => {
          // The person may have gone on instead of coming back, and may be told of again.
          if (owed.current) write();
        });
        return false;
      }),
    [page, write],
  );

  /** Writes now, the filters whole: after the «không áp được» note is removed. */
  const writeNow = useCallback(() => {
    moved.current = true;
    write();
  }, [write]);

  useEffect(() => {
    if (view === null || view === leftWith.current) return;
    latest.current = view.filters;
    placeNow.current = place;
    if (first.current === null) first.current = view.filters;
    else if (filtersDiffer(first.current, view.filters)) moved.current = true;
    write();
  }, [view, place, write]);

  return writeNow;
}
