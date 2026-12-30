"use client";

// The record of a list in the page address (list-record.tsx). A list is worked through: record after record opens, and each
// closes once what was typed in it is saved. So the frame has one entry of the browser's history, made over the list's own
// as it opens and stepped back from as it closes. Back closes a record that is open and leaves the page once it is closed,
// however many rows were worked through; forward opens the one closed last again. A page that came with its record in the
// address has nothing of the list under it: its entry stays, and only loses the record.
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

import { isAwayFromPage, stepBackUnheard } from "./leave-page";
import { hearMovesFirst } from "./page-moves";
import {
  DRAFT_PARAM,
  RECORD_PARAM,
  recordHref,
  recordIdIn,
  useRecordAddress,
} from "./record-panel";

/** Said in the entry itself, which outlives the page: loaded again or come back to, the list still stands under its record. */
const OVER_LIST = "recordOverList";
const isOverList = (): boolean => window.history.state?.[OVER_LIST] === true;

/** What the address says while `id` is open; null for the list alone. */
function hrefOf(id: string | null): string {
  const { pathname, search, hash } = window.location;
  if (id !== null) return `${recordHref(pathname, search, id)}${hash}`;
  const rest = new URLSearchParams(search);
  rest.delete(RECORD_PARAM);
  return `${pathname}${rest.size > 0 ? `?${rest}` : ""}${hash}`;
}

/** The router's own part of the entry stays in it, so the router takes the write for its own and does not move. */
const stateOf = (isOver: boolean) => ({ ...window.history.state, [OVER_LIST]: isOver });

/**
 * The browser puts a page back to where it was scrolled as its entry was left. The list is in use beside its record and may
 * be scrolled meanwhile, so its own entry does not ask for that while a record stands over it.
 */
const scrollBack = (how: ScrollRestoration) => {
  window.history.scrollRestoration = how;
};

/** Makes the frame's entry over the list's own. */
function makeEntry(id: string): void {
  scrollBack("manual");
  window.history.pushState(stateOf(true), "", hrefOf(id));
  scrollBack("auto");
}

export interface ListAddress {
  openId: string | null;
  /** The address asks for a new record (`?them=1`), which a list does not draft. */
  draftOpen: boolean;
  /** Opens a record, over the list or in place of the one that is open; null closes it. */
  show: (id: string | null) => void;
  /** Runs `go`, a new reading of the page, once the router knows the address the person sees. */
  reading: (go: () => void) => void;
}

export function useListAddress(): ListAddress {
  /** What the frame has open, null for nothing; undefined until the address was read, and once the page is left. */
  const wanted = useRef<string | null | undefined>(undefined);
  const isOver = useRef(false);
  const isDrafting = useRef(false);
  /** The page the record was opened on: an inbox goes to its next conversation at another address of the same page. */
  const openedAt = useRef<string | null>(null);
  /** The browser is on its way back to the list's own entry. */
  const isStepping = useRef(false);
  /** The readings asked for meanwhile. */
  const waiting = useRef<(() => void)[]>([]);
  const onMove = useCallback((id: string | null, draftOpen: boolean) => {
    wanted.current = id;
    isDrafting.current = draftOpen;
    if (id !== null) openedAt.current = window.location.pathname;
    if (isStepping.current) return;
    isOver.current = isOverList();
    if (!isOver.current) scrollBack("auto");
  }, []);
  const { openId, navigate, draftOpen } = useRecordAddress(undefined, onMove);
  // Known before the router draws the page where the browser went: the write below would take the browser's address for one the
  // router wrote, and put the record back into it.
  useEffect(
    () =>
      hearMovesFirst("address", () => {
        const { search } = window.location;
        onMove(recordIdIn(search), recordIdIn(search, DRAFT_PARAM) === "1");
        return false;
      }),
    [onMove],
  );
  const show = useCallback(
    (id: string | null) => {
      const was = wanted.current;
      if (id !== null && was === null && !isOver.current && !isStepping.current) makeEntry(id);
      navigate(id, { replace: true });
      // The step back leaves the frame's entry behind as it stands, and forward comes to it.
      if (id === null && typeof was === "string" && isOver.current)
        window.history.replaceState(stateOf(true), "", hrefOf(was));
    },
    [navigate],
  );
  /**
   * The router reads the page at the address it knows, and takes no notice of a write that carries its own mark, as all of
   * the frame's do: one that moved it would drop a reading on its way. Here a reading follows, so this one leaves the mark
   * out, and the page is read with the open record in its address: it comes along though its row left the list.
   */
  const reading = useCallback((go: () => void) => {
    const read = () => {
      const id = wanted.current;
      if (id !== undefined && !isDrafting.current)
        window.history.replaceState(isOver.current ? { [OVER_LIST]: true } : null, "", hrefOf(id));
      go();
    };
    if (isStepping.current) waiting.current.push(read);
    else read();
  }, []);
  // A layout effect: the frame reads where it stands, for its question before the page is left, in a plain one.
  useLayoutEffect(() => {
    const id = wanted.current;
    if (id === undefined || isDrafting.current || isStepping.current || isAwayFromPage()) return;
    // Gone on to another address of this page: the record is no part of that one, and there is no step back to take from it.
    if (openedAt.current !== null && openedAt.current !== window.location.pathname) {
      isOver.current = false;
      return;
    }
    if (id === null && isOver.current) {
      isStepping.current = true;
      isOver.current = false;
      stepBackUnheard(() => {
        isStepping.current = false;
        scrollBack("auto");
        // The next record was opened before the browser was back on the list.
        if (typeof wanted.current === "string") {
          makeEntry(wanted.current);
          isOver.current = true;
        }
        for (const read of waiting.current.splice(0)) read();
      });
      return;
    }
    // Once a new reading of the page is on the screen, the router has written the address and the entry it knows.
    if (recordIdIn(window.location.search) === id && isOverList() === isOver.current) return;
    window.history.replaceState(stateOf(isOver.current), "", hrefOf(id));
  });
  useEffect(
    () => () => {
      wanted.current = undefined;
    },
    [],
  );
  return { openId, draftOpen, show, reading };
}
