"use client";

// Which visit of the inventory the grid belongs to (row NQ-B). The grid opens with the filters the page reads from the
// address, so a person who goes to another address gets a new grid. But the grid writes its own filters there too, and
// the page read again for them (a call logged, a photo added) brings filters the grid did not open with: a new grid then
// would drop the open record, what is typed in it and the place in the list.
import { useSearchParams } from "next/navigation";
import {
  Fragment,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { leaveOpenRecord } from "@/components/candidate/data-region";
import type { ColumnFilters } from "@/components/candidate/grid-view";
import { onRecordAddress } from "@/components/candidate/record-panel";

import { QUERY_WORD } from "./query-words";

/** The words of the address the grid opens its filters from; the others (the open record, the draft) are not. */
const OPENING_WORDS: readonly string[] = [
  QUERY_WORD.view,
  QUERY_WORD.status,
  QUERY_WORD.place,
  QUERY_WORD.unit,
  QUERY_WORD.building,
  QUERY_WORD.subdivision,
  QUERY_WORD.filter,
];

/** What an address says about the opening filters, as one text: two addresses that open the same grid give the same. */
export function openingPart(params: { getAll: (name: string) => string[] }): string {
  return JSON.stringify(OPENING_WORDS.map((word) => params.getAll(word)));
}

/** The address that asks for nothing: the inventory's own entry of the navigation. */
const PLAIN = openingPart(new URLSearchParams());

/** What the page gives while a saved view is open, or gone: no filters at all. */
const NO_FILTERS = JSON.stringify(null);

/** The rest of the address: the open record, the draft, the send panel. */
const otherPart = (params: URLSearchParams): string =>
  JSON.stringify([...params].filter(([word]) => !OPENING_WORDS.includes(word)));

/** How the grid and the page share the address. */
interface GridAddress {
  /** Tells the page an address the grid writes. `step`: the address is a new step of the browser's history. */
  wrote: (search: string, step?: boolean) => void;
  /** True while the address is already another visit's: the grid being left must not write its filters over it. */
  leaving: () => boolean;
}

interface Visit {
  visit: number;
  read: string;
  /** The last address that is this visit's own. */
  at: string;
  /** What the grid wrote and the router has not shown yet. */
  own: readonly string[];
  /** The addresses this visit had since the last step it made itself. */
  seen: readonly string[];
  /** No read has worked in this visit so far. */
  unread: boolean;
  /** The address the browser's Back or Forward brought, until the router shows it; `beside`: only a record moved. */
  popped: { at: string; beside: boolean } | null;
  /** The address the person agreed to go to after the question about what is typed. */
  granted: string | null;
}

/** What a visit starts without. */
const FRESH = { own: [], popped: null, granted: null } as const;

/**
 * `visit` goes up by one when the address was moved by anyone but the grid: the navigation, the second column, ⌘K, a
 * saved view, the browser's Back. The grid tells `wrote` each address it writes.
 *
 * The address is judged, not the filters: an answer that comes late brings the filters of an address the grid has since
 * written over, and a place can lose its last unit while its address stays. A page that opened on a failed read knows no
 * place, so the first read that works opens the grid as its address says.
 *
 * Row BL-1: an address can move while the page's filters stay the same — the grid's own writes never reach the server —
 * so the address alone is enough. Where the grid stayed until then, what is typed in the open record is asked about
 * first (`leaveOpenRecord`); until the answer the address is the one the person was on. Back that only closes or opens a
 * record keeps the grid, and a filter picked beside that record with it.
 */
function useGridVisit(
  filters: ColumnFilters | undefined,
  readFailed: boolean,
): { visit: number; address: GridAddress } {
  const params = useSearchParams();
  const at = openingPart(params);
  const read = filters ? JSON.stringify(filters) : NO_FILTERS;
  const [state, setState] = useState<Visit>({
    visit: 0,
    read,
    at,
    ...FRESH,
    seen: [at],
    unread: readFailed,
  });
  let now = state;
  if (at !== now.at && now.own.includes(at))
    now = { ...now, at, own: now.own.slice(now.own.indexOf(at) + 1) };
  if (now.popped?.at === at) {
    const { beside } = now.popped;
    now = { ...now, popped: null, ...(beside && now.seen.includes(at) ? { at } : {}) };
  }
  // From one saved view to another the page gives no filters: the grid stays, and the region opens the view (row IA-3).
  if (read === NO_FILTERS && now.read === NO_FILTERS) now = now.at === at ? now : { ...now, at };
  const moved = at !== now.at;
  // Until row BL-1 the grid stayed at such an address, so nothing typed was lost there: the person is asked first. The
  // ways out of a saved view ask before they go.
  const asks =
    moved && now.granted !== at && (read === now.read || (at === PLAIN && now.read !== NO_FILTERS));
  if (!asks && (moved || read !== now.read))
    now =
      at === now.at && !(now.unread && !readFailed)
        ? { ...now, read }
        : { ...FRESH, visit: now.visit + 1, read, at, seen: [at], unread: readFailed };
  if (!asks && now.unread && !readFailed) now = { ...now, unread: false };
  if (now !== state) setState(now);

  // The whole address of this visit, to go back to while the question is open. Read from the window: the router does not
  // know the open record (`onRecordAddress`).
  const search = params.toString();
  const last = useRef(search);
  const left = useRef(false);
  useLayoutEffect(() => {
    left.current = asks;
    if (!asks) {
      last.current = window.location.search;
      return;
    }
    let gone = false;
    let asking = false;
    leaveOpenRecord(() => {
      gone = true;
      setState((s) => ({ ...s, granted: at }));
      if (asking) replaceSearch(search);
    });
    if (gone) return;
    asking = true;
    replaceSearch(last.current);
    left.current = false;
  }, [asks, at, search]);

  useEffect(() => {
    const popped = () => {
      const arrived = new URLSearchParams(window.location.search);
      const from = new URLSearchParams(last.current);
      const beside = otherPart(arrived) !== otherPart(from);
      const to = openingPart(arrived);
      // The router shows no change then, so nothing else notes the address.
      if (to === openingPart(from)) last.current = window.location.search;
      setState((s) => ({ ...s, popped: { at: to, beside } }));
    };
    const moved = () => {
      last.current = window.location.search;
    };
    const stop = onRecordAddress(moved);
    window.addEventListener("popstate", popped);
    return () => {
      stop();
      window.removeEventListener("popstate", popped);
    };
  }, []);

  const wrote = useCallback<GridAddress["wrote"]>(
    (search, step = false) => {
      last.current = search;
      const next = openingPart(new URLSearchParams(search));
      setState((s) => ((s.own.at(-1) ?? s.at) === next ? s : { ...s, own: [...s.own, next] }));
      setState((s) => {
        if (step) return { ...s, seen: [next] };
        return s.seen.includes(next) ? s : { ...s, seen: [...s.seen, next] };
      });
    },
    [setState],
  );
  const address = useMemo(() => ({ wrote, leaving: () => left.current }), [wrote]);
  return { visit: now.visit, address };
}

/** Puts a search part in the address without a new step of the history. */
function replaceSearch(search: string): void {
  const url = new URL(window.location.href);
  url.search = search;
  window.history.replaceState(null, "", url);
}

const AddressContext = createContext<GridAddress | undefined>(undefined);

/** The address the grid shares with its page; nothing outside a page. */
export const useGridAddress = () => useContext(AddressContext);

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
  const { visit, address } = useGridVisit(filters, readFailed);
  return (
    <AddressContext value={address}>
      <Fragment key={visit}>{children}</Fragment>
    </AddressContext>
  );
}
