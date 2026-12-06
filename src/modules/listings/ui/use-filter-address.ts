"use client";

// The inventory's filters in its address (row VP11-3, AC-7): once the person changes a filter, the address is replaced
// in place with the filters on — `status=`, `filter=<field>:<value>` — so a reload or a copied link opens the same grid.
// Replaced, never pushed: «Lùi» does not walk back through each key typed. `place=` stays `use-geo-place.ts`'s: each
// write starts from the address as it stands, so the two never undo each other.
import { useCallback, useEffect, useRef } from "react";

import type { TypedColumn } from "@/components/candidate/column-kind";
import type { ColumnFilters, GridView } from "@/components/candidate/grid-view";

import { filtersDiffer, writeFilterAddress } from "./filter-address";

/**
 * Writes the grid's filters to the address as they change, and gives a way to write them now (after the «không áp được»
 * note is removed). The filters of the first view the region reports are the ones the page opened with: nothing is
 * written until the filters differ from them, so an address opened by ⌘K keeps `unit=` until a filter changes; from
 * then on every change is written. `active` false (a saved view is open, OOS-7) writes nothing; `held` true (another
 * entry's address is being opened) writes nothing, so the write never cuts that navigation short.
 */
export function useFilterAddress({
  columns,
  view,
  active,
  held,
}: {
  columns: readonly TypedColumn[];
  /** The arrangement the region last reported; null before it opens. */
  view: GridView | null;
  active: boolean;
  held?: () => boolean;
}): () => void {
  const first = useRef<ColumnFilters | null>(null);
  const moved = useRef(false);
  const latest = useRef<ColumnFilters | null>(null);

  const write = useCallback(() => {
    const filters = latest.current;
    if (!active || filters === null || held?.() === true) return;
    const url = new URL(window.location.href);
    const next = writeFilterAddress(url.searchParams, filters, columns).toString();
    if (next === url.searchParams.toString()) return;
    url.search = next;
    window.history.replaceState(null, "", url);
  }, [active, columns, held]);

  useEffect(() => {
    if (view === null) return;
    latest.current = view.filters;
    if (first.current === null) {
      first.current = view.filters;
      return;
    }
    if (!moved.current && !filtersDiffer(first.current, view.filters)) return;
    moved.current = true;
    write();
  }, [view, write]);

  return write;
}
