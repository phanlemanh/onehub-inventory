"use client";

// The one record frame of the app (decision 0024) beside a list that is not a grid. DataRegion joins the frame to a grid;
// this joins it to a framed list, so such a screen never builds a panel of its own (tests/behavior-guard.test.ts): the
// open record in the page address, the question before typed words are dropped, the rows on the left still usable. The
// list gives up the width of a pinned record and ends 16 px short of a floating one, as a grid and its toolbar do.
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useRef,
  type ReactNode,
  type Ref,
} from "react";

import { useAskBeforeLinks } from "./leave-by-link";
import {
  RecordPanel,
  recordHref,
  recordIdIn,
  useRecordAddress,
  type RecordGuard,
  type RecordView,
} from "./record-panel";

/** What goes with a record that opens. */
export interface ListRecordOpening {
  /** Runs just before the record opens, once the parts shown until then have put their words away. */
  before?: () => void;
  /** What takes the focus as the frame opens, in place of the record's name: a state of the record worked by keys. */
  focus?: () => HTMLElement | null;
}

/** How the screen moves the frame beside its list. */
export interface ListRecordDoor {
  /** Opens a row's record once the person agreed to drop what is typed in the frame. One open already stays open. */
  open: (id: string, how?: ListRecordOpening) => void;
  /** Runs `go` once the person agreed to drop what is typed in the frame. */
  ask: (go: () => void) => void;
  /** Closes the record and asks nothing: what was typed in it is saved. */
  close: () => void;
  /** Takes the focus into the open frame: its first field, or its name while it has none. */
  focus: () => void;
}

/** Something else of a row, shown in the same frame in place of its record: the question to its owner on Today. */
export interface ListRecordInstead {
  open: boolean;
  /** The row it is of. Another one coming in its place takes the focus to the frame, as an opening frame does. */
  about: string;
  /** Its body has the whole height of the frame and scrolls inside itself. */
  render: () => RecordView;
  onClose: () => void;
  /** Where the focus goes once the frame closes on it. */
  returnFocus?: () => HTMLElement | null;
}

/**
 * The frame's body takes no class, so the join styles it by its slots: what stands in place of a record is a column of the
 * frame's own height, where a record is as long as it is and scrolls.
 */
const FILLED = [
  "contents",
  "[&_[data-slot=record-panel-body]]:flex",
  "[&_[data-slot=record-panel-body]]:flex-col",
  "[&_[data-slot=record-panel-content]]:flex",
  "[&_[data-slot=record-panel-content]]:min-h-0",
  "[&_[data-slot=record-panel-content]]:flex-1",
  "[&_[data-slot=record-panel-content]]:flex-col",
].join(" ");

const InsteadOpen = createContext(false);

/**
 * The frame draws what it showed 150 ms longer, for its fade. What stands in place of a record leaves the page with the press
 * that closes it all the same: an answer that comes meanwhile must not be told to a box nobody sees, and opened again it
 * starts anew.
 */
function WhileOpen({ children }: { children: ReactNode }) {
  return useContext(InsteadOpen) ? children : null;
}

/**
 * The open record in the page address. A list is worked through: record after record opens and is closed by the screen once
 * what was typed in it is saved. Each opening makes an entry of the browser's history, and a closed one is taken over by the
 * next record, so back leaves the list in one step however many were worked through. An entry no record made is never
 * written over: back would leave the page in place of closing the record.
 */
function useListAddress() {
  const entry = useRef<"page" | "record" | "closed">("page");
  const onMove = useCallback(() => {
    entry.current = "page";
  }, []);
  const { openId, navigate, draftOpen } = useRecordAddress(undefined, onMove);
  const go = useCallback(
    (id: string | null, replace = false) => {
      const was = entry.current;
      const at = window.location.search;
      navigate(id, { replace });
      entry.current = !replace && window.location.search !== at ? "record" : was;
    },
    [navigate],
  );
  const open = useCallback(
    (id: string) => {
      const over = entry.current === "closed";
      go(id, over);
      if (over) entry.current = "record";
    },
    [go],
  );
  const close = useCallback(() => {
    go(null, true);
    if (entry.current === "record") entry.current = "closed";
  }, [go]);
  return { openId, draftOpen, go, open, close };
}

/** Where the frame's own opening puts the focus: the first field of its body, else its name. */
function focusFrame(): void {
  const frame = document.querySelector<HTMLElement>('[data-slot="record-panel"]');
  const field = frame?.querySelector<HTMLElement>(
    '[data-slot="record-panel-body"] :is(input, textarea, [role=combobox])',
  );
  (field ?? frame?.querySelector<HTMLElement>('h2[tabindex="-1"]'))?.focus();
}

export function ListRecord({
  ids,
  render,
  returnFocus,
  instead,
  door,
  onDraft,
  children,
}: {
  /** The rows in the order the list shows them: «Trước» and «Sau» walk them. */
  ids: readonly string[];
  /** The record of a row; null for one the page has no record of, and the frame stays closed. */
  render: (id: string) => RecordView | null;
  /** Gives the focus back when the record closes; false when the row has nothing to take it. */
  returnFocus?: (id: string) => boolean;
  instead?: ListRecordInstead;
  door?: Ref<ListRecordDoor>;
  /** The record's own menu asked for a new record (`?them=1`), which a list does not draft: the screen says where to go. */
  onDraft?: () => void;
  /** The list, and whatever the page shows with it. */
  children: ReactNode;
}) {
  const { openId, draftOpen, go: navigate, open, close } = useListAddress();
  const view = openId === null ? null : render(openId);
  const guard = useRef<RecordGuard | null>(null);
  const insteadOpen = instead?.open === true;
  const closeInstead = instead?.onClose;
  const ask = useCallback((go: () => void) => {
    if (guard.current) guard.current(go);
    else go();
  }, []);
  useAskBeforeLinks(ask);
  const focus = useRef<ListRecordOpening["focus"]>(undefined);
  useImperativeHandle(
    door,
    () => ({
      ask,
      open: (id, how) =>
        ask(() => {
          if (insteadOpen) closeInstead?.();
          how?.before?.();
          focus.current = id === openId ? undefined : how?.focus;
          open(id);
        }),
      close,
      focus: focusFrame,
    }),
    [ask, open, close, openId, insteadOpen, closeInstead],
  );
  // After the frame's own effect, which gives the focus to the record's name.
  useEffect(() => {
    const take = focus.current;
    focus.current = undefined;
    take?.()?.focus();
  }, [openId]);
  const focusAfter = useRef<ListRecordInstead["returnFocus"]>(undefined);
  useEffect(() => {
    // As it was while it stood there: a screen that closed it no longer knows whose row it was.
    if (insteadOpen) focusAfter.current = instead?.returnFocus;
  });
  const closed = openId === null || view === null;
  // Once a new reading of the page is on the screen the router writes the address it knows, which names no record.
  useEffect(() => {
    const { pathname, search, hash } = window.location;
    if (closed || recordIdIn(search) !== null) return;
    window.history.replaceState(
      window.history.state,
      "",
      `${recordHref(pathname, search, openId)}${hash}`,
    );
  });
  const about = insteadOpen ? instead.about : null;
  const wasAbout = useRef<string | null>(null);
  useEffect(() => {
    const before = wasAbout.current;
    wasAbout.current = about;
    if (before === null) return;
    if (about === null && closed) focusAfter.current?.()?.focus();
    if (about !== null && about !== before) focusFrame();
  }, [about, closed]);
  useEffect(() => {
    if (draftOpen) onDraft?.();
  }, [draftOpen, onDraft]);
  const standing = instead && {
    ...instead,
    render: () => {
      const its = instead.render();
      return { ...its, body: <WhileOpen>{its.body}</WhileOpen> };
    },
  };
  return (
    <>
      {/* Before the list in page order, as before a grid: Tab from the record goes on into the list. */}
      <div className={insteadOpen ? FILLED : "contents"}>
        <InsteadOpen.Provider value={insteadOpen}>
          <RecordPanel
            ids={ids}
            openId={view === null ? null : openId}
            onNavigate={navigate}
            render={() => view as RecordView}
            returnFocus={returnFocus}
            draft={standing}
            guardRef={guard}
          />
        </InsteadOpen.Provider>
      </div>
      <div data-record-region className="mr-(--record-pinned,0px) min-w-0">
        <div data-record-clears className="mr-(--record-float-clear,0px) min-w-0">
          {children}
        </div>
      </div>
    </>
  );
}
