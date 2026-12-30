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

import { focusInPlace } from "./focus-in-place";
import { useListAddress } from "./list-address";
import { RecordPanel, type RecordGuard, type RecordView } from "./record-panel";

// A record of a list that can no longer be shown says what was typed in it until then.
export { useWordsLeft } from "./record-panel";

/** What goes with a record that opens. */
export interface ListRecordOpening {
  /** Runs just before the record opens, once the parts shown until then have put their words away. */
  before?: () => void;
  /** What takes the focus as the frame opens, in place of the record's name: a state of the record worked by keys. */
  focus?: () => HTMLElement | null;
  /** The person already agreed to drop what is typed in the frame: nothing is asked again. */
  asked?: boolean;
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
  /** Runs `go`, a new reading of the page, so that it brings the open record too, though its row left the list. */
  reading: (go: () => void) => void;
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

const FILLS = "flex min-h-0 flex-1 flex-col";

/** A record drawn before something else, which keeps its place in the page and with it all that is typed there. */
const beforeIt = (behind: RecordView, record: RecordView | null): RecordView => ({
  ...behind,
  title: record?.title ?? behind.title,
  body: (
    <>
      <div className={record ? "hidden" : "contents"}>{behind.body}</div>
      {record?.body}
    </>
  ),
});

const InsteadOpen = createContext(false);

/**
 * The frame draws what it showed 150 ms longer, for its fade. What stands in place of a record leaves the page with the press
 * that closes it all the same: an answer that comes meanwhile must not be told to a box nobody sees, and opened again it
 * starts anew.
 */
function WhileOpen({ children }: { children: ReactNode }) {
  return useContext(InsteadOpen) ? children : null;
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
  front = null,
  fill = false,
  door,
  onOpen,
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
  /** The row whose record stands before what is shown `instead`: that stays behind it as it is, and is there again after. */
  front?: string | null;
  /** The list has the whole height of the page and scrolls inside itself, as a conversation does. */
  fill?: boolean;
  door?: Ref<ListRecordDoor>;
  /** Hears which record is open now, null for none. */
  onOpen?: (id: string | null) => void;
  /** The record's own menu asked for a new record (`?them=1`), which a list does not draft: the screen says where to go. */
  onDraft?: () => void;
  /** The list, and whatever the page shows with it. */
  children: ReactNode;
}) {
  const { openId, draftOpen, show, reading } = useListAddress();
  const view = openId === null ? null : render(openId);
  const closed = view === null;
  const guard = useRef<RecordGuard | null>(null);
  const insteadOpen = instead?.open === true;
  const closeInstead = instead?.onClose;
  const ask = useCallback((go: () => void) => {
    if (guard.current) guard.current(go);
    else go();
  }, []);
  const focus = useRef<ListRecordOpening["focus"]>(undefined);
  useImperativeHandle(
    door,
    () => ({
      ask,
      open: (id, how) => {
        const go = () => {
          if (insteadOpen) closeInstead?.();
          how?.before?.();
          focus.current = id === openId && !closed ? undefined : how?.focus;
          show(id);
        };
        if (how?.asked) go();
        else ask(go);
      },
      close: () => show(null),
      focus: focusFrame,
      reading,
    }),
    [ask, show, reading, openId, closed, insteadOpen, closeInstead],
  );
  useEffect(() => onOpen?.(openId), [openId, onOpen]);
  // After the frame's own effect, which gives the focus to the record's name.
  useEffect(() => {
    const take = focus.current;
    focus.current = undefined;
    take?.()?.focus();
  }, [openId, closed]);
  const focusAfter = useRef<ListRecordInstead["returnFocus"]>(undefined);
  useEffect(() => {
    // As it was while it stood there: a screen that closed it no longer knows whose row it was.
    if (insteadOpen) focusAfter.current = instead?.returnFocus;
  });
  const about = insteadOpen ? instead.about : null;
  const wasAbout = useRef<string | null>(null);
  useEffect(() => {
    const before = wasAbout.current;
    wasAbout.current = about;
    if (before === null) return;
    if (about === null && closed) focusInPlace(focusAfter.current?.());
    if (about !== null && about !== before) focusFrame();
  }, [about, closed]);
  useEffect(() => {
    if (draftOpen) onDraft?.();
  }, [draftOpen, onDraft]);
  const before = insteadOpen && front !== null ? render(front) : null;
  const standing = instead && {
    ...instead,
    render: () => {
      const its = beforeIt(instead.render(), before);
      return { ...its, body: <WhileOpen>{its.body}</WhileOpen> };
    },
  };
  return (
    <>
      {/* Before the list in page order, as before a grid: Tab from the record goes on into the list. */}
      <div className={insteadOpen && before === null ? FILLED : "contents"}>
        <InsteadOpen.Provider value={insteadOpen}>
          <RecordPanel
            ids={ids}
            openId={view === null ? null : openId}
            onNavigate={show}
            render={() => view as RecordView}
            returnFocus={returnFocus}
            draft={standing}
            guardRef={guard}
          />
        </InsteadOpen.Provider>
      </div>
      <div data-record-region className={`mr-(--record-pinned,0px) min-w-0 ${fill ? FILLS : ""}`}>
        <div
          data-record-clears
          className={`mr-(--record-float-clear,0px) min-w-0 ${fill ? FILLS : ""}`}
        >
          {children}
        </div>
      </div>
    </>
  );
}
