"use client";

// Which visit of the inventory the grid belongs to (row NQ-B). The grid opens with the filters the page reads from the
// address, so a person who goes to another address gets a new grid. But the grid writes its own filters there too, and
// the page read again for them (a call logged, a photo added) brings filters the grid did not open with: a new grid then
// would drop the open record, what is typed in it and the place in the list.
import { useSearchParams } from "next/navigation";
import {
  Fragment,
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { leaveOpenRecord, onRecordAddress } from "@/components/candidate/data-region";
import type { ColumnFilters } from "@/components/candidate/grid-view";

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

/** An address the grid of `visit` wrote, by its place among all that were written. */
interface Written {
  nth: number;
  at: string;
  visit: number;
}

interface Visit {
  visit: number;
  read: string;
  /** The last address that is this visit's own. */
  at: string;
  /** The last write counted in this visit: `at` is its address, or one that came after it. */
  nth: number;
  /** The addresses this visit had since the last step it made itself. */
  seen: readonly string[];
  /** No read has worked in this visit so far. */
  unread: boolean;
  /** The address the browser's Back or Forward brought, until the router shows it; `beside`: only a record moved. */
  popped: { at: string; beside: boolean; nth: number } | null;
  /** The address the person agreed to go to after the question about what is typed. */
  granted: string | null;
}

/** What a visit starts without. */
const FRESH = { popped: null, granted: null } as const;

/**
 * A reducer, not `useState`: the visit is worked out while the page is drawn, and React may draw the router's new address
 * aside and drop it when a key is pressed. `useState` can work the next change out at once, from the visit of the drawing
 * that was dropped; a reducer runs when the page is drawn, on the visit that drawing starts from. Since the last write is
 * kept beside the visit no order of steps we know of tells the two apart: this is kept because it is the safer one.
 */
const change = (visit: Visit, to: Visit | ((visit: Visit) => Visit)): Visit =>
  typeof to === "function" ? to(visit) : to;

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
  const [state, setState] = useReducer(change, {
    visit: 0,
    read,
    at,
    nth: 0,
    ...FRESH,
    seen: [at],
    unread: readFailed,
  });
  // The last write the router has taken. The router takes an address in a transition of the moment it was written, and so
  // does this: the two are on show together. So the address on show is the grid's own when it is this write's, and one
  // the person went to when it is not — whatever was written before it and never shown, and even where the person went
  // back to the address the visit had before the write.
  const [written, setWritten] = useState<Written>({ nth: 0, at, visit: 0 });
  const writes = useRef(0);
  let now = state;
  const isNew = (visit: Visit) => written.visit === visit.visit && written.nth > visit.nth;
  if (isNew(now) && at === written.at) now = { ...now, at, nth: written.nth };
  if (now.popped?.at === at) {
    const { beside, nth } = now.popped;
    now = { ...now, popped: null, ...(beside && now.seen.includes(at) ? { at, nth } : {}) };
  }
  // Going into a saved view or out of it, the router shows the address a beat before what its page gives: the filters are
  // still those of the page being left, and nothing is decided on them.
  const late = params.has(QUERY_WORD.view) !== (read === NO_FILTERS);
  // From one saved view to another the page gives no filters: the grid stays, and the region opens the view (row IA-3).
  if (!late && read === NO_FILTERS && now.read === NO_FILTERS)
    now = now.at === at && !isNew(now) ? now : { ...now, at, nth: written.nth };
  const moved = !late && at !== (isNew(now) ? written.at : now.at);
  // Until row BL-1 the grid stayed at such an address, so nothing typed was lost there: the person is asked first. The
  // ways out of a saved view ask before they go.
  const asks =
    moved && now.granted !== at && (read === now.read || (at === PLAIN && now.read !== NO_FILTERS));
  const had = now.seen.includes(at);
  if (!late && !asks && (moved || read !== now.read))
    now =
      !moved && !(now.unread && !readFailed)
        ? { ...now, read }
        : {
            ...FRESH,
            visit: now.visit + 1,
            read,
            at,
            nth: written.nth,
            seen: [at],
            unread: readFailed,
          };
  if (!asks && now.unread && !readFailed) now = { ...now, unread: false };
  if (now !== state) setState(now);

  // The whole address of this visit, to go back to while the question is open. Read from the window: the router does not
  // know the open record (`onRecordAddress`).
  const search = params.toString();
  const last = useRef(search);
  const left = useRef(false);
  useLayoutEffect(() => {
    left.current = asks || late;
    if (late) return;
    if (!asks) {
      last.current = window.location.search;
      return;
    }
    const ask = () => {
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
    };
    // Back that only moves a record, or a way out? The browser tells the router first, and the router draws at once: that
    // it was Back is heard later in the same task. The window has the new address by now, pushed or gone back to.
    const beside =
      had &&
      otherPart(new URLSearchParams(window.location.search)) !==
        otherPart(new URLSearchParams(last.current));
    if (!beside) return ask();
    const heard = setTimeout(ask);
    return () => clearTimeout(heard);
  }, [asks, at, had, late, search]);

  useEffect(() => {
    const popped = () => {
      const arrived = new URLSearchParams(window.location.search);
      const from = new URLSearchParams(last.current);
      const beside = otherPart(arrived) !== otherPart(from);
      const to = openingPart(arrived);
      // The router shows no change then, so nothing else notes the address.
      if (to === openingPart(from)) last.current = window.location.search;
      setState((s) => ({ ...s, popped: { at: to, beside, nth: writes.current } }));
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

  const { visit } = now;
  const wrote = useCallback<GridAddress["wrote"]>(
    (search, step = false) => {
      last.current = search;
      const next = openingPart(new URLSearchParams(search));
      const nth = ++writes.current;
      startTransition(() => setWritten({ nth, at: next, visit }));
      setState((s) => {
        if (step) return { ...s, seen: [next] };
        return s.seen.includes(next) ? s : { ...s, seen: [...s.seen, next] };
      });
    },
    [visit, setState, setWritten],
  );
  const address = useMemo(() => ({ wrote, leaving: () => left.current }), [wrote]);
  return { visit, address };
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
