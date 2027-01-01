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
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

import { leaveOpenRecord, onRecordAddress } from "@/components/candidate/data-region";
import type { ColumnFilters } from "@/components/candidate/grid-view";
import { isAwayFromPage } from "@/components/candidate/leave-page";
import { hearMovesFirst } from "@/components/candidate/page-moves";
import { PlaceReopened } from "@/components/templates/app-shell/place-change";

import { AddRowMemoryContext, newAddRowMemory } from "./add-row-memory";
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

/** The words of the record panel's own address: the open record, the draft, the send panel. */
const PANEL_WORDS: readonly string[] = [QUERY_WORD.record, "them", "gui"];

/**
 * What an address opens beside the list: the frame asks about it before a step that opens another. The frame's own answer
 * is `placeOf` of the record panel, which no screen reads; open-in.test.ts holds the two together.
 */
export const openIn = ({ pathname, search }: { pathname: string; search: string }): string => {
  const named = new URLSearchParams(search);
  return [pathname, ...PANEL_WORDS.map((word) => named.get(word))].join(" ");
};

/** The address that asks for nothing: the inventory's own entry of the navigation. */
const PLAIN = openingPart(new URLSearchParams());

/** What the page gives while a saved view is open, or gone: no filters at all. */
const NO_FILTERS = JSON.stringify(null);

/** What of the list still asks the person something: a cell being edited, its dialog, the rows of a paste. */
const STILL_ASKS =
  '[data-slot="cell-editor"], [data-slot="status-dialog"], [data-slot="paste-preview"]';

/**
 * The word of a history step's state that says which stretch of the history it is in (`useGridVisit`): the steps that
 * differ by the open record alone. The record panel hands the state on to the step it makes, so a step that has the word
 * has the right one, whoever comes to it: after a reload, or from another screen. A step the router makes has none, and
 * the router takes it off the step it reads the page again for.
 */
const STRETCH = "gridStretch";
type StepState = Record<string, unknown> | null;
function stretchIn(state: StepState): string | null {
  const name = state?.[STRETCH];
  return typeof name === "string" ? name : null;
}
const stretchHere = () => stretchIn(window.history.state as StepState);
/** Which step of the history the window is at: it stays when the address of the step is replaced. */
const stepHere = (): string =>
  (window as Partial<Window>).navigation?.currentEntry?.key ?? `${moves}`;
/** Where the step is in the history, for the browsers that tell. */
const indexHere = (): number | undefined =>
  (window as Partial<Window>).navigation?.currentEntry?.index;
/** How often the window went to another step, counted for the browsers that do not name their steps (`watchSteps`). */
let moves = 0;
/** The step the window is at and its state, as last seen: from another screen too, where there is no grid to look. */
let seen: { step: string; state: StepState; at: string } | null = null;
const addressHere = () => window.location.pathname + window.location.search;
/** The step and its address: the same step has another once somebody writes there. */
const spotHere = () => `${stepHere()} ${addressHere()}`;
const look = () => {
  seen = { step: stepHere(), state: window.history.state as StepState, at: addressHere() };
};
/**
 * True while the frame takes the person back from the step the window is at. The frame forgets it when the record panel
 * goes, and a filter picked can take that away before the window is back; here it holds until the next step.
 */
let away = false;
export const isTakenBack = (): boolean => away || isAwayFromPage();
let watched = false;
/** Follows the steps of the window from the first grid on. Next's own `pushState` ends in this one. */
function watchSteps(): void {
  if (watched) return;
  watched = true;
  const { history } = window;
  const put = history.pushState;
  history.pushState = (...step) => {
    moves++;
    away = false;
    put.apply(history, step);
  };
  hearMovesFirst("step", () => {
    // Once everybody has heard, the frame among them.
    queueMicrotask(() => void (away = isAwayFromPage()));
    return false;
  });
  // Heard with the frame, before the router: a step the frame takes the person back from is never counted.
  hearMovesFirst("address", () => {
    moves++;
    const state = window.history.state as StepState;
    // A link inside the page (the skip link) leaves the window at a step with no state, and the router does nothing when
    // the person comes back to such a step. It is a step of the same page, so it gets the state of the one the person was
    // at, as the record panel's steps do.
    if (state === null && seen?.state && seen.at === addressHere()) {
      history.replaceState(seen.state, "");
      seen.step = stepHere();
    } else if (seen?.step !== stepHere()) seen = { step: stepHere(), state, at: addressHere() };
    return false;
  });
}
let stretches = 0;
/** A name no step has yet: a reload finds the steps of before it in the same history. */
const newStretch = () => `${performance.timeOrigin}-${++stretches}`;

/** An address with the open record of one and the filters of another. */
function filteredAs(address: string, filters: string): string {
  const next = new URLSearchParams(address);
  for (const word of OPENING_WORDS) next.delete(word);
  for (const [word, value] of new URLSearchParams(filters))
    if (OPENING_WORDS.includes(word)) next.append(word, value);
  return next.size === 0 ? "" : `?${next}`;
}

/** How the grid and the page share the address. */
interface GridAddress {
  /** Tells the page an address the grid writes. */
  wrote: (search: string) => void;
  /** The state the grid gives a step of the history whose address it replaces: the step stays this grid's. */
  state: () => Record<string, unknown> | null;
  /** True while the window is at the address last noted as this grid's. */
  own: () => boolean;
}

/** An address the grid of `visit` wrote, by its place among all that were written. */
interface Written {
  nth: number;
  at: string;
  visit: number;
}

interface Visit {
  visit: number;
  /** How many of the visits the grid of the one before took over: the page gave nothing new for them. */
  inPlace: number;
  read: string;
  /** The last address that is this visit's own. */
  at: string;
  /** The last write counted in this visit: `at` is its address, or one that came after it. */
  nth: number;
  /** No read has worked in this visit so far. */
  unread: boolean;
  /** The address the person agreed to go to after the question about what is typed. */
  granted: string | null;
}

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
 * first (`leaveOpenRecord`); until the answer the address is the one the person was on.
 *
 * Back that only closes or opens a record keeps the grid, and a filter picked beside that record with it; the step it
 * comes to is given that filter too, so the address always tells what the list shows. Which steps those are is written on
 * the steps themselves (`STRETCH`), not read from their addresses: two steps can have the same one.
 */
function useGridVisit(
  filters: ColumnFilters | undefined,
  readFailed: boolean,
): { visit: number; inPlace: number; address: GridAddress; going: boolean } {
  const params = useSearchParams();
  const at = openingPart(params);
  const read = filters ? JSON.stringify(filters) : NO_FILTERS;
  const [drawn, setVisit] = useReducer(change, {
    visit: 0,
    inPlace: 0,
    read,
    at,
    nth: 0,
    unread: readFailed,
    granted: null,
  });
  // The last write the router has taken. The router takes an address in a transition of the moment it was written, and so
  // does this: the two are on show together. So the address on show is the grid's own when it is this write's, and one
  // the person went to when it is not — whatever was written before it and never shown, and even where the person went
  // back to the address the visit had before the write.
  const [written, setWritten] = useState<Written>({ nth: 0, at, visit: 0 });
  const writes = useRef(0);
  let now = drawn;
  const isNew = (visit: Visit) => written.visit === visit.visit && written.nth > visit.nth;
  if (isNew(now) && at === written.at) now = { ...now, at, nth: written.nth };
  // Going into a saved view or out of it, the router shows the address a beat before what its page gives: the filters are
  // still those of the page being left, and nothing is decided on them.
  const late = params.has(QUERY_WORD.view) !== (read === NO_FILTERS);
  // From one saved view to another the page gives no filters: the grid stays, and the region opens the view (row IA-3).
  if (!late && read === NO_FILTERS && now.read === NO_FILTERS)
    now = now.at === at && !isNew(now) ? now : { ...now, at, nth: written.nth };
  const moved = !late && at !== (isNew(now) ? written.at : now.at);
  // Until row BL-1 the grid stayed at such an address, so nothing typed was lost there: the person is asked first. A
  // link out of a saved view asks nothing, as before; deleting the view and saving one do, where they are pressed.
  const sudden = read !== now.read && !(at === PLAIN && now.read !== NO_FILTERS);
  // Where the page's own filters changed on the way the grid goes without a question.
  const asks = moved && now.granted !== at && !sudden;
  if (!late && !asks && (moved || read !== now.read))
    now =
      !moved && !(now.unread && !readFailed)
        ? { ...now, read }
        : {
            visit: now.visit + 1,
            inPlace: now.inPlace + (read === now.read && !now.unread ? 1 : 0),
            read,
            at,
            nth: written.nth,
            unread: readFailed,
            granted: null,
          };
  if (!asks && now.unread && !readFailed) now = { ...now, unread: false };
  if (now !== drawn) setVisit(now);

  const { visit } = now;
  // The whole address of this visit, to go back to while the question is open. Read from the window: the router does not
  // know the open record (`onRecordAddress`).
  const search = params.toString();
  const last = useRef(search);
  /** Where the step of this visit is, to go back to. */
  const index = useRef<number | undefined>(undefined);
  const stretch = useRef<Stretch | null>(null);
  const path = useRef<string | null>(null);
  /** The step the browser last went to that leaves the open record: the frame has asked about it, or found nothing to. */
  const freed = useRef("");
  useLayoutEffect(() => {
    watchSteps();
    path.current ??= window.location.pathname;
  }, []);
  /**
   * What this stretch said before the address told last, where that one is not of the step the window is at: a link still
   * on its way, or a step just made for it.
   */
  const before = useRef<string | null>(null);
  const state = useCallback(
    () => (stretch.current ? { [STRETCH]: stretch.current.name } : null),
    [],
  );
  const wrote = useCallback<GridAddress["wrote"]>(
    (search) => {
      const ahead =
        window.location.search !== search || stretchHere() !== (stretch.current?.name ?? null);
      before.current = ahead ? (before.current ?? last.current) : null;
      last.current = search;
      const next = openingPart(new URLSearchParams(search));
      const nth = ++writes.current;
      startTransition(() => setWritten({ nth, at: next, visit }));
    },
    [visit],
  );
  /** Notes which stretch the step the window is at is in. */
  const stand = useCallback((visit: number) => {
    stretch.current = stretchOf(visit, stretch.current);
    last.current = window.location.search;
    before.current = null;
    index.current = indexHere();
    look();
  }, []);
  /** The window came to another step: notes which, where the router shows nothing new and no draw reads it. */
  const come = useCallback(() => {
    if (stretch.current) stand(stretch.current.visit);
    else last.current = window.location.search;
  }, [stand]);
  /**
   * At a step of this stretch with other filters, gives it the ones the list has. Not those of an address the person went
   * away from before it came: the step gets what the list had until then, and the list opens that again.
   */
  const keeps = useCallback(() => {
    if (!stretch.current || stretchHere() !== stretch.current.name) return;
    const isAway = before.current !== null;
    const kept = filteredAs(window.location.search, before.current ?? last.current);
    replaceSearch(kept, state());
    come();
    if (!isAway) wrote(kept);
  }, [come, state, wrote]);
  // At every draw: the router gives the step a new state when the page is read again.
  useLayoutEffect(() => {
    // The step of the window is not the person's while the frame takes them back.
    if (isTakenBack()) return;
    // The window can be at a step the router does not show yet, and that one may not be this visit's.
    if (asks || late || written.nth !== writes.current) return;
    if (openingPart(new URLSearchParams(window.location.search)) !== at) return;
    if (window.location.pathname !== path.current) return;
    stand(visit);
  });
  // The router can show a step only once the frame is taking the person back from the next one: the question is about the
  // step they are taken back to, and waits for it.
  const [back, setBack] = useState(0);
  const waits = useRef(false);
  useLayoutEffect(() => {
    waits.current = asks && away;
    if (!asks || away) return;
    const came = stretchHere();
    const step = stepHere();
    let gone = false;
    let asking = false;
    const go = () => {
      // The person can have gone on from the step of the question with it still up: what they agreed to is over.
      if (asking && step !== stepHere()) return;
      gone = true;
      setVisit((s) => ({ ...s, granted: at }));
      // The step the person goes to after all is again the one it was.
      if (!asking) return;
      replaceSearch(search, came === null ? null : { [STRETCH]: came });
    };
    // What still asks in the list itself holds it, as it holds the type tabs (row BHH2): the person stays where they are.
    // Nobody chose it, so they are taken back to their step and the one they came to keeps what it says.
    if (document.querySelector(STILL_ASKS)) {
      const back = (index.current ?? NaN) - (indexHere() ?? NaN);
      if (back) return window.history.go(back);
    } else if (freed.current === spotHere()) go();
    else leaveOpenRecord(go);
    if (gone) return;
    asking = true;
    replaceSearch(last.current, state());
    // The person stays at the step of the question, and it is this stretch's from now on.
    look();
  }, [asks, at, back, search, state]);

  useEffect(() => {
    const popped = () => {
      // Back to another screen: its step is not the grid's to write on.
      if (window.location.pathname !== path.current) return;
      const [arrived, was] = [window.location.search, before.current ?? last.current].map(
        (search) => openingPart(new URLSearchParams(search)),
      );
      if (arrived === was) come();
      else keeps();
    };
    // The panel of a list that goes can still write its record at the step the person came to: that one is another visit's.
    const stop = onRecordAddress(() => {
      // Said while the frame takes the person back, it is of the step they are not at.
      if (isTakenBack()) return;
      const name = stretchHere();
      if (name === null || name === stretch.current?.name) come();
    });
    // Before the router, which draws the page for the step at once: it then finds the address the grid gives the step.
    // The frame hears first, so a step it takes the person back from is not told of here.
    let told = false;
    const steps = hearMovesFirst("address", () => {
      told = true;
      const was = { pathname: path.current ?? "", search: last.current };
      freed.current = openIn(window.location) === openIn(was) ? "" : spotHere();
      popped();
      return false;
    });
    // One more Back on the way can end at a step that opens the same record over another list. The frame takes that for the
    // person's own step and keeps it from everybody: it is told to them all again, the router among them.
    const kept = hearMovesFirst("step", () => {
      const wasAway = isTakenBack();
      told = false;
      queueMicrotask(() => {
        if (waits.current && !away) setBack((n) => n + 1);
        if (!wasAway || told || isTakenBack() || window.location.pathname !== path.current) return;
        if (seen?.step === stepHere() && window.location.search === last.current) return;
        window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
      });
      return false;
    });
    return () => {
      stop();
      steps();
      kept();
    };
  }, [come, keeps]);
  const address = useMemo(
    () => ({
      wrote,
      state,
      own: () =>
        window.location.pathname === path.current && window.location.search === last.current,
    }),
    [state, wrote],
  );
  return { visit, inPlace: now.inPlace, address, going: asks || late };
}

/** Puts a search part in the address without a new step of the history. */
function replaceSearch(search: string, state: Record<string, unknown> | null): void {
  const url = new URL(window.location.href);
  url.search = search;
  window.history.replaceState(state, "", url);
}

/** The stretch a visit is in. */
interface Stretch {
  visit: number;
  name: string;
}

/** The stretch of the step the window is at, written on it where it says none; `was` is the one noted before. */
function stretchOf(visit: number, was: Stretch | null): Stretch {
  const here = stretchHere();
  if (here !== null) return { visit, name: here };
  // No name: a new step, or one seen before whose page was read again.
  const known = (!was || was.visit === visit) && seen?.step === stepHere();
  const name = (known ? stretchIn(seen!.state) : null) ?? newStretch();
  // The router loads the page again at a step whose state is not its own: one with no state at all keeps having none.
  if (window.history.state !== null)
    window.history.replaceState({ ...window.history.state, [STRETCH]: name }, "");
  return { visit, name };
}

const AddressContext = createContext<GridAddress | undefined>(undefined);

/** The address the grid shares with its page; nothing outside a page. */
export const useGridAddress = () => useContext(AddressContext);

const GoingContext = createContext(false);

/** Whether the address on show is one the grid is not for: it is drawn there once more before the next one takes over. */
export const useGridGoing = () => useContext(GoingContext);

const InPlaceContext = createContext(0);

/** Goes up by one each time the grid opens another address itself, with the page it has. */
export const useOpenedInPlace = () => useContext(InPlaceContext);

/** The code typed in the add row, and what changes it. */
export const TypedCodeContext = createContext<
  readonly [string, Dispatch<SetStateAction<string>>] | null
>(null);

/**
 * Holds the grid of the inventory page: the same one when the page is read again for the address the grid wrote. When
 * the person goes to another address the page is a new one, and so is the grid; or it stays as it was, for the filters
 * picked in the list never reach the server: then the grid stays too, and opens the address in place as it opens a lit
 * entry pressed again. So what was saved in it, or is on its way, is not lost for the numbers the page was read with
 * (row BL-1, AC-7). The list itself is drawn anew either way; the code typed in its add row is kept here, with what the
 * row said and whether a unit is on its way.
 *
 * `filters` and `readFailed` are the ones the grid is given.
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
  const { visit, inPlace, address, going } = useGridVisit(filters, readFailed);
  const typed = useState("");
  const [addRow] = useState(newAddRowMemory);
  // A unit added a moment before would take the cursor to the row of the list the person went to.
  useLayoutEffect(() => {
    if (addRow.read().refocus) addRow.write({ ...addRow.read(), refocus: false });
  }, [addRow, visit]);
  return (
    <AddressContext value={address}>
      <GoingContext value={going}>
        <InPlaceContext value={inPlace}>
          <TypedCodeContext value={typed}>
            <AddRowMemoryContext value={addRow}>
              <PlaceReopened times={inPlace}>
                <Fragment key={visit - inPlace}>{children}</Fragment>
              </PlaceReopened>
            </AddRowMemoryContext>
          </TypedCodeContext>
        </InPlaceContext>
      </GoingContext>
    </AddressContext>
  );
}
