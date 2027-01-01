"use client";

// One filter state for the grid and the second column (row 2d, AC-2..AC-6): a place picked in the column changes only
// the project and building filters, the grid's other filters kept; whatever the two filters amount to — picked or
// typed — is written to the address as `?place=` (by use-filter-address.ts), so the column lights that place and a
// reload or copied link opens it.
// Row VP11-3 (AC-10): a status entry of the column is taken the same way, changing only the status filter.
// Row IA-3 (AC-2): the status chips above the grid take a status the same way, also while a saved view is open.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import type { FieldKey, TypedColumn } from "@/components/candidate/column-kind";
import type { GridRow } from "@/components/candidate/data-region";
import { filterIsEmpty, type ColumnFilters, type GridView } from "@/components/candidate/grid-view";
import { usePlaceChange } from "@/components/templates/app-shell/place-change";
import type { ListingStandardStatus } from "@/generated/ontology";

import { useGridAddress, useOpenedInPlace } from "./grid-visit";
import { GEO_PARAM, geoFiltersFor, placeFor, withoutPlace, type GeoNode } from "./geo-tree";
import { inventoryFiltersFrom } from "./inventory-rows";
import { QUERY_WORD } from "./query-words";
import { filtersWithStatus } from "./status-strip";

export interface GeoPlace {
  /** Goes up by one each time a place or a status entry is taken in place; the grid keys its region on it. */
  picked: number;
  /** The arrangement the region reopens with after a pick; undefined until one. */
  view: GridView | undefined;
  /** The key of the place the project and building filters amount to, null for none; undefined while unknown. */
  place: string | null | undefined;
  /** True while another entry's address is being opened: nothing may write the address until it has arrived. */
  held: () => boolean;
  /**
   * Takes a status chip in place (row IA-3, AC-2): only the status filter changes, null drops it; the place, the other
   * filters, the sort and an open saved view stay.
   */
  pickStatus: (status: ListingStandardStatus | null) => void;
}

/** The status column, filtered by the status entries of the second column (row 2a). */
const STATUS_FIELD: FieldKey = "Listing.standardStatus";

/** The filters without the status column's. */
function withoutStatus(filters: ColumnFilters): ColumnFilters {
  return Object.fromEntries(Object.entries(filters).filter(([field]) => field !== STATUS_FIELD));
}

/** Whether the grid filters by status: a status entry taken in place leaves the page's own filters behind. */
function hasStatus(filters: ColumnFilters): boolean {
  const status = filters[STATUS_FIELD];
  return status !== undefined && !filterIsEmpty(status);
}

/** The address the window is at. */
const here = () => window.location.pathname + window.location.search;

export function useGeoPlace({
  tree,
  rows,
  columns,
  view,
  active,
  openId = null,
}: {
  tree: readonly GeoNode[] | undefined;
  rows: readonly GridRow[];
  columns: readonly TypedColumn[];
  /** The arrangement the region last reported; null before it opens. */
  view: GridView | null;
  /** False while a saved view is open: the view keeps the lit entry, and no place is written. */
  active: boolean;
  /**
   * The id of the saved view open now, null for none. A pick belongs to the view it was made on: opening another view
   * drops it, so that view opens its own arrangement (round 4 of IA-3, AC-5).
   */
  openId?: string | null;
}): GeoPlace {
  const { setPick, reopened } = usePlaceChange();
  const page = useGridAddress();
  // `at`: the reopen count the pick was made under. Reopening an entry drops the pick, so a press on the entry that is
  // still lit (the address of a pick reaches the column a beat later) opens the entry afresh, not the picked place.
  const [state, setState] = useState<
    Pick<GeoPlace, "picked" | "view"> & { at: number; on: string | null }
  >({
    picked: 0,
    view: undefined,
    at: reopened,
    on: openId,
  });
  const openNow = useRef(openId);
  const latest = useRef(view);
  // The address a press on another entry of the screen was made at: nothing is written back until the entry's own has
  // arrived, or the write would cut that navigation short. It has arrived once the window is anywhere else: a unit
  // opened there has moved the address on already.
  const leaving = useRef<string | null>(null);
  // Another address opened by the same grid (row BL-1): it has arrived, be it the very one the press was made at.
  const inPlace = useOpenedInPlace();
  useLayoutEffect(() => {
    leaving.current = null;
  }, [inPlace]);
  const reopenedNow = useRef(reopened);
  // A chip pressed before the region reported its arrangement (just after the page opened): kept, and taken as soon
  // as the arrangement arrives, so the press is not lost.
  const waiting = useRef<{ status: ListingStandardStatus | null } | null>(null);
  useEffect(() => {
    latest.current = view;
    if (view === null || waiting.current === null) return;
    const { status } = waiting.current;
    waiting.current = null;
    setState((s) => ({
      picked: s.picked + 1,
      view: { ...view, filters: filtersWithStatus(view.filters, status) },
      at: reopenedNow.current,
      on: openNow.current,
    }));
  }, [view]);
  useEffect(() => {
    reopenedNow.current = reopened;
  }, [reopened]);
  useEffect(() => {
    if (openNow.current === openId) return;
    openNow.current = openId;
    // Opening another view drops the pick for good, not only from sight: the grid is not remounted between saved views,
    // so a pick kept here would come back when the person returns to the view it was made on (round 5 of IA-3, AC-5).
    setState((s) => (s.view === undefined ? s : { ...s, view: undefined }));
  }, [openId]);

  useEffect(() => {
    if (!tree || !active) return;
    setPick((href) => {
      const url = new URL(href, "http://x");
      const key = url.searchParams.get(GEO_PARAM);
      const current = latest.current;
      if (url.pathname !== window.location.pathname || current === null) return false;
      const status = url.searchParams.get(QUERY_WORD.status);
      if (key === null && status !== null) {
        // A status entry (VP11-3, AC-10): only the status filter changes; the place, the other filters and the sort stay.
        const wanted = inventoryFiltersFrom(status);
        if (Object.keys(wanted).length === 0) return false;
        setState((s) => ({
          picked: s.picked + 1,
          view: { ...current, filters: { ...withoutStatus(current.filters), ...wanted } },
          at: reopenedNow.current,
          on: openNow.current,
        }));
        return true;
      }
      if (key === null) {
        // Another entry of the same screen («Tất cả hàng», a saved view): its link is followed as before, and the place
        // goes — the region reopens with no filter, as that entry's address gives none (a saved view opens its own). So
        // does a status taken in place (VP11-3), which the page the link opens may not hold apart from this one.
        const placed =
          Object.keys(withoutPlace(current.filters)).length !== Object.keys(current.filters).length;
        if (placed || hasStatus(current.filters)) {
          if (here() !== url.pathname + url.search) leaving.current = here();
          // «Tất cả hàng» is taken here too, the sort kept: the page hears its address as the grid's own (row BL-1). A
          // saved view is not: the grid opens anew for it.
          if (!url.searchParams.has(QUERY_WORD.view)) page?.wrote(url.search);
          setState((s) => ({
            picked: s.picked + 1,
            view: { ...current, filters: {} },
            at: reopenedNow.current,
            on: openNow.current,
          }));
        }
        return false;
      }
      const geo = geoFiltersFor(tree, [key]);
      if (Object.keys(geo).length === 0) return false;
      setState((s) => ({
        picked: s.picked + 1,
        view: { ...current, filters: { ...withoutPlace(current.filters), ...geo } },
        at: reopenedNow.current,
        on: openNow.current,
      }));
      return true;
    });
    return () => setPick(null);
  }, [tree, active, setPick, page]);

  // The place the two filters amount to. The grid's one address writer (use-filter-address.ts) puts it at `place=`, in
  // the same replace as the other filters: two replaces in one change would race in the router and one would be lost.
  const place =
    tree && view ? (placeFor(tree, rows, columns, view.filters)?.key ?? null) : undefined;

  const held = useCallback(() => {
    if (leaving.current !== here()) leaving.current = null;
    return leaving.current !== null;
  }, []);

  const pickStatus = useCallback((status: ListingStandardStatus | null) => {
    const current = latest.current;
    if (current === null) {
      waiting.current = { status };
      return;
    }
    setState((s) => ({
      picked: s.picked + 1,
      view: { ...current, filters: filtersWithStatus(current.filters, status) },
      at: reopenedNow.current,
      on: openNow.current,
    }));
  }, []);

  return {
    pickStatus,
    picked: state.picked,
    view: state.at === reopened && state.on === openId ? state.view : undefined,
    place,
    held,
  };
}
