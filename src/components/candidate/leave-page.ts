"use client";

// Leaving the page with words typed in the open record. The record frame is no modal dialog (decision 0024): the rail, the
// top bar and the browser's own back stay in reach, and each of them would take the typed words away unasked. So the frame
// puts its one question before them, on every screen it stands on; what moves the page by code asks the same question
// through `askOpenRecord` (record-leave.ts). Closing the tab and loading the page again are the browser's, and ask nothing.
import { useEffect, useRef } from "react";

import { hearMovesFirst } from "./page-moves";
import type { LeaveQuestion } from "./record-leave";

/** Asks; true when nothing would be lost, and the move goes on as it is. Otherwise `go` runs once the person agreed. */
function isFree(ask: LeaveQuestion, go: () => void): boolean {
  let atOnce = true;
  let free = false;
  ask(() => {
    if (atOnce) free = true;
    else go();
  });
  atOnce = false;
  return free;
}

/** What an address opens: the page, and what the record frame shows on it. */
export type PlaceOf = (address: { pathname: string; search: string }) => string;

/**
 * The link under a press that is followed in this tab: not one opened beside it, saved as a file or handed to an app. One
 * that says `data-asks-itself` goes through the frame's own doors, and knows when nothing is lost.
 */
function linkFollowed(event: MouseEvent): HTMLAnchorElement | null {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
    return null;
  const link =
    event.target instanceof Element && event.target.closest<HTMLAnchorElement>("a[href]");
  if (!link || link.hasAttribute("download") || (link.target !== "" && link.target !== "_self"))
    return null;
  return /^https?:$/.test(link.protocol) && !link.hasAttribute("data-asks-itself") ? link : null;
}

/**
 * On a link that opens its place afresh though the address stays the same: an entry of the second column takes the open
 * record along in its address, and the list with the record on it is drawn anew all the same (row NQ-E).
 */
const OPENS_AFRESH = "data-opens-afresh";

/**
 * A press on a link waits for the answer: the link is pressed again once the person agreed, so it moves the page its own
 * way. One that opens what is open already leaves nothing, wherever on the page it goes, unless it says it opens it afresh.
 */
function askBeforeLinks(question: () => LeaveQuestion | null, placeOf: PlaceOf): () => void {
  let hasAgreed = false;
  const onClick = (event: MouseEvent) => {
    const ask = hasAgreed ? null : question();
    const link = ask && linkFollowed(event);
    if (!ask || !link) return;
    const isHere =
      link.origin === window.location.origin && placeOf(link) === placeOf(window.location);
    if (isHere && !link.hasAttribute(OPENS_AFRESH)) return;
    const follow = () => {
      hasAgreed = true;
      // The browser follows the link of a menu too, which is gone with its menu by now.
      link.click();
      hasAgreed = false;
    };
    if (isFree(ask, follow)) return;
    event.preventDefault();
    // Some links act before they move the page, so none hears of the press; an item of a menu still closes its menu.
    if (link.getAttribute("role") !== "menuitem") event.stopPropagation();
  };
  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}

/** Takes the page one step back in the browser's history: nobody is asked about it and nobody hears of it but `then`. */
export function stepBackUnheard(then: () => void): void {
  const arrived = hearMovesFirst("step", () => {
    arrived();
    then();
    return true;
  });
  window.history.back();
}

/** The browser is on its way back to the page's own entry, and shows the address of another one until it is there. */
let isReturning = false;
export const isAwayFromPage = (): boolean => isReturning;

/**
 * The browser moves first and tells after. So the page goes back to its own entry at once, before the router or anyone else
 * hears that it was left, and the move is made again once the person agreed. A second press while the question is up
 * goes: the person was told what is lost.
 */
function askBeforeMoves(question: () => LeaveQuestion | null, isHere: () => boolean): () => void {
  let hasAgreed = false;
  // One back, unless the browser says how far it went.
  let step = -1;
  const onEntry = (event: NavigationCurrentEntryChangeEvent) => {
    const now = window.navigation.currentEntry;
    if (event.navigationType === "traverse" && now) step = now.index - event.from.index || -1;
  };
  const onMove = (): boolean => {
    const cameBack = isReturning;
    isReturning = false;
    if (isHere()) return cameBack;
    const ask = hasAgreed ? null : question();
    hasAgreed = false;
    const by = step;
    const goOn = () => {
      hasAgreed = true;
      window.history.go(by);
    };
    if (!ask || isFree(ask, goOn)) return false;
    isReturning = true;
    window.history.go(-by);
    return true;
  };
  const entries = "navigation" in window ? window.navigation : null;
  entries?.addEventListener("currententrychange", onEntry);
  const stopHearing = hearMovesFirst("question", onMove);
  return () => {
    entries?.removeEventListener("currententrychange", onEntry);
    stopHearing();
    isReturning = false;
  };
}

/**
 * `ask` is the frame's question, null while nothing is open in it or while it is asking already. A move to an address that
 * opens the same as this one leaves nothing, and is not asked about.
 */
export function useAskBeforeLeavingPage(ask: LeaveQuestion | null, placeOf: PlaceOf): void {
  const question = useRef(ask);
  const here = useRef<string | null>(null);
  useEffect(() => {
    question.current = ask;
    if (!isReturning) here.current = placeOf(window.location);
  });
  useEffect(() => askBeforeLinks(() => question.current, placeOf), [placeOf]);
  useEffect(
    () =>
      askBeforeMoves(
        () => question.current,
        () => placeOf(window.location) === here.current,
      ),
    [placeOf],
  );
}
