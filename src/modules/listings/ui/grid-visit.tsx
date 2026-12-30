"use client";

// Which visit of the inventory the grid belongs to (row NQ-B). The grid opens with the filters the page reads from the
// address, so a person who goes to another address gets a new grid. But the grid writes its own filters there too, and
// the page read again for them (a call logged, a photo added) brings filters the grid did not open with: a new grid then
// would drop the open record, what is typed in it and the place in the list.
import { useSearchParams } from "next/navigation";
import { Fragment, createContext, useCallback, useContext, useState, type ReactNode } from "react";

import type { ColumnFilters } from "@/components/candidate/grid-view";

import { QUERY_WORD } from "./query-words";

/** The words of the address the page reads the opening filters from; the others (the open record, `filter=`) are not. */
const OPENING_WORDS = [
  QUERY_WORD.view,
  QUERY_WORD.status,
  QUERY_WORD.place,
  QUERY_WORD.unit,
  QUERY_WORD.building,
  QUERY_WORD.subdivision,
];

/** What an address says about the opening filters, as one text: two addresses that open the same grid give the same. */
export function openingPart(params: { getAll: (name: string) => string[] }): string {
  return JSON.stringify(OPENING_WORDS.map((word) => params.getAll(word)));
}

/**
 * `visit` goes up by one when the page brings other filters and the address was moved by anyone but the grid: the second
 * column, ⌘K, a saved view, the browser's Back. The grid tells `wrote` each address it writes.
 *
 * The address is judged, not the filters: an answer that comes late brings the filters of an address the grid has since
 * written over, and a place can lose its last unit while its address stays. A page that opened on a failed read knows no
 * place, so the first read that works opens the grid as its address says.
 */
function useGridVisit(
  filters: ColumnFilters | undefined,
  readFailed: boolean,
): {
  visit: number;
  wrote: (search: string) => void;
} {
  const at = openingPart(useSearchParams());
  const read = JSON.stringify(filters ?? null);
  // `at`: the last address that is this visit's own. `own`: what the grid wrote and the router has not shown yet.
  // `unread`: no read has worked in this visit so far.
  const [state, setState] = useState({
    visit: 0,
    read,
    at,
    own: [] as readonly string[],
    unread: readFailed,
  });
  let now = state;
  if (at !== now.at && now.own.includes(at)) now = { ...now, at };
  if (now.own.length > 0 && now.own.at(-1) === now.at) now = { ...now, own: [] };
  if (read !== now.read)
    now =
      at === now.at && !(now.unread && !readFailed)
        ? { ...now, read }
        : { visit: now.visit + 1, read, at, own: [], unread: readFailed };
  if (now.unread && !readFailed) now = { ...now, unread: false };
  if (now !== state) setState(now);
  const wrote = useCallback(
    (search: string) => {
      const next = openingPart(new URLSearchParams(search));
      setState((s) => ((s.own.at(-1) ?? s.at) === next ? s : { ...s, own: [...s.own, next] }));
    },
    [setState],
  );
  return { visit: now.visit, wrote };
}

const WroteContext = createContext<((search: string) => void) | undefined>(undefined);

/** Tells the page the search part of each address the grid writes for its own filters; nobody hears it outside a page. */
export const useAddressWritten = () => useContext(WroteContext);

/**
 * Holds the grid of the inventory page: a new one when the person goes to another address, the same one when the page is
 * read again for the address the grid wrote. `filters` and `readFailed` are the ones the grid is given.
 */
export function GridVisits({
  filters,
  readFailed = false,
  children,
}: {
  filters?: ColumnFilters;
  readFailed?: boolean;
  children: ReactNode;
}) {
  const { visit, wrote } = useGridVisit(filters, readFailed);
  return (
    <WroteContext value={wrote}>
      <Fragment key={visit}>{children}</Fragment>
    </WroteContext>
  );
}
