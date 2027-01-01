"use client";

import { ChevronLeftIcon, ChevronRightIcon, PinIcon, PinOffIcon, XIcon } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MutableRefObject,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { Badge } from "@/components/reui/badge";
import { Frame, FramePanel } from "@/components/reui/frame";
import { Button } from "@/components/ui/button";
import {
  Dialog as KitDialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { usePanelRef } from "react-resizable-panels";
import { groupedSearch } from "@/components/templates/app-shell/second-column";
import { useIsMobile } from "@/hooks/use-mobile";
import { Dialog } from "@base-ui/react/dialog";

import { GRID_COPY } from "./grid-copy";
import { isAwayFromPage, useAskBeforeLeavingPage, type PlaceOf } from "./leave-page";
import { InDialog } from "./form-dialog";
import { useOwnPress } from "./own-press";
import { useHeightVar } from "./height-var";
import { RECORD_FOOTER_VAR } from "./record-footer";
import { askBeforeLeaving, askOpenRecord } from "./record-leave";
import {
  PIN_DEFAULT_SHARE,
  PIN_MAX_SHARE,
  PIN_MIN_WIDTH,
  clampPinWidth,
  pinAvailable,
  widestPin,
  useRecordPin,
  recordWidth,
  useRecordWidthHold,
  regionRoom,
  type PinState,
  RECORD_CLEARS,
  RECORD_REGION,
} from "./record-pin";

/** The record's footer, measured into RECORD_FOOTER_VAR (./record-footer.ts) while it is shown (row 3g). */
export function RecordFooter({ children }: { children: ReactNode }) {
  const ref = useHeightVar(RECORD_FOOTER_VAR);
  return (
    <div ref={ref} data-slot="record-panel-footer">
      {children}
    </div>
  );
}

/** How long a closing record fades (VP11-2, AC-7). */
const LEAVE_MS = 150;

/** The record as it was when it closed: what its fade draws. */
interface Leaving {
  key: string;
  view: RecordView;
  draft: boolean;
}

/** The address parameter that names the open record (design/behaviors.md: the record panel has its own address). */
export const RECORD_PARAM = "record";

/**
 * The address parameter of a new record being drafted (VP10-4, design.md §2): the add button opens the panel as a draft
 * at `?them=1`, an address of its own like an open record's.
 */
export const DRAFT_PARAM = "them";

/**
 * Row 16 (gui-link): with DRAFT_PARAM, the address of the send panel — a second kind of draft in the same panel, «Gửi
 * cho khách» for the units ticked on the grid. Every other address of the panel drops it: one panel at a time.
 */
export const SEND_PARAM = "gui";

/**
 * Row 12b (them-can-tren-luoi): the address parameter of a unit code the draft opens with — the code typed in the
 * grid's add row when Enter cannot add the unit alone. The draft fills its code input with it and searches it.
 */
export const DRAFT_SEED_PARAM = "code";

/** Said on the window when the page itself moved the record's address, so every reader of it reads again. */
const ADDRESS_EVENT = "record-address";

/**
 * The address of the same page with the draft open: the page's other parameters kept, no record open. A parameter that
 * repeats is gathered (`groupedSearch`), so the add button's link is the same on the server and in the page (row BL-1).
 */
export function draftHref(pathname: string, search: string): string {
  const next = new URLSearchParams(groupedSearch(new URLSearchParams(search)));
  next.delete(RECORD_PARAM);
  next.delete(SEND_PARAM);
  next.delete(DRAFT_SEED_PARAM);
  next.set(DRAFT_PARAM, "1");
  return `${pathname}?${next}`;
}

/** Row 16: the address of the same page with the send panel open (a draft of the second kind). */
export function sendHref(pathname: string, search: string): string {
  const next = new URLSearchParams(draftHref(pathname, search).slice(pathname.length));
  next.set(SEND_PARAM, "1");
  return `${pathname}?${next}`;
}

/** Row 16: whether the open draft of `search` is the send panel. */
export function sendOpenIn(search: string): boolean {
  const next = new URLSearchParams(search);
  return next.get(DRAFT_PARAM) === "1" && next.get(SEND_PARAM) === "1";
}

/** Row 12b: the address of the draft opened with a code (DRAFT_SEED_PARAM); an empty code is the plain draft. */
export function seededDraftHref(pathname: string, search: string, seed: string): string {
  const href = draftHref(pathname, search);
  if (seed.trim() === "") return href;
  const next = new URLSearchParams(href.slice(href.indexOf("?")));
  next.set(DRAFT_SEED_PARAM, seed.trim());
  return `${pathname}?${next}`;
}

/**
 * The address of the same page with one record open (VP11-2, AC-2): what the unit code links to, so a modified click
 * opens a new tab on the same page — status shortcut, saved view, place, search kept; the draft dropped. A link sent to
 * someone else stays «Chép đường dẫn» (the record only).
 */
export function recordHref(pathname: string, search: string, id: string): string {
  const next = new URLSearchParams(search);
  next.delete(DRAFT_PARAM);
  next.delete(SEND_PARAM);
  next.delete(DRAFT_SEED_PARAM);
  next.set(RECORD_PARAM, id);
  return `${pathname}?${next}`;
}

/** `recordHref` on the page's current address, read through the router so the server draws the same link. */
export function useRecordHref(): (id: string) => string {
  // The address as the page reads it, like the panel does (window, not the router): a render after any navigation
  // reads it again; the server and the first client render give a link that keeps the page and adds the record.
  const address = useSyncExternalStore(subscribeAddress, addressNow, () => "");
  return useCallback(
    (id: string) => {
      const at = address.indexOf("?");
      return at < 0
        ? recordHref("", "", id)
        : recordHref(address.slice(0, at), address.slice(at), id);
    },
    [address],
  );
}

/** The page's path and query, one string so the store compares it by value. */
function readAddress(): string {
  return `${window.location.pathname}?${window.location.search.replace(/^\?/, "")}`;
}

function subscribeAddress(change: () => void): () => void {
  window.addEventListener("popstate", change);
  window.addEventListener(ADDRESS_EVENT, change);
  return () => {
    window.removeEventListener("popstate", change);
    window.removeEventListener(ADDRESS_EVENT, change);
  };
}

/** The panel's own moves between records; apart from ADDRESS_EVENT, which makes the panel read the address again. */
const MOVE_EVENT = "record-move";

/**
 * Calls `change` after each address the panel writes, and returns what stops it. The router does not hear of these: the
 * panel writes them with the router's own state, so `useSearchParams` still tells the address without the record.
 */
export function onRecordAddress(change: () => void): () => void {
  window.addEventListener(ADDRESS_EVENT, change);
  window.addEventListener(MOVE_EVENT, change);
  return () => {
    window.removeEventListener(ADDRESS_EVENT, change);
    window.removeEventListener(MOVE_EVENT, change);
  };
}

/**
 * `read` of the page's address, for whoever draws from it. What is drawn while the browser is only on its way back to the
 * page's own entry (leave-page.ts) would read the address of another page, so until it is there the last one read holds.
 */
function heldWhileAway<T>(read: () => T): () => T {
  let last: { value: T } | null = null;
  return () => {
    if (last === null || !isAwayFromPage()) last = { value: read() };
    return last.value;
  };
}

const addressNow = heldWhileAway(readAddress);

/** The code the draft is open with (DRAFT_SEED_PARAM), trimmed; empty for the plain draft. */
const draftSeedNow = heldWhileAway((): string =>
  (new URLSearchParams(window.location.search).get(DRAFT_SEED_PARAM) ?? "").trim(),
);

/**
 * Row 12b: the code the draft is open with, read again whenever the page moves its address — the add row stays usable
 * beside the open draft, and Enter there on another code gives the open draft that code.
 */
export function useDraftSeed(): string {
  return useSyncExternalStore(subscribeAddress, draftSeedNow, () => "");
}

/**
 * Runs `go` through the question of the record panel on the page (row NQ-B): what is typed in the open record, draft or
 * send panel is asked about first. At once when nothing is open there or nothing is typed. Whatever opens over the
 * record from outside it goes this way.
 */
export function leaveOpenRecord(go: () => void): void {
  askOpenRecord(go);
}

/** Whether the draft of a new record is open now; the send panel stands in the same slot but is not that draft. */
const draftOpenNow = (): boolean =>
  new URLSearchParams(window.location.search).get(DRAFT_PARAM) === "1" &&
  !sendOpenIn(window.location.search);

/** What an address opens: its page, and the record, the draft or the send panel it names there. */
export const placeOf: PlaceOf = ({ pathname, search }) => {
  const named = new URLSearchParams(search);
  return [pathname, ...[RECORD_PARAM, DRAFT_PARAM, SEND_PARAM].map((it) => named.get(it))].join(
    " ",
  );
};

/** Moves the address in place with a new history entry, so the browser's back closes what it opens. */
function pushAddress(href: string): void {
  window.history.pushState(window.history.state, "", `${href}${window.location.hash}`);
  window.dispatchEvent(new Event(ADDRESS_EVENT));
}

/**
 * Opens the draft in place (the add button, VP10-4), asking first about what is typed in the open record. A draft
 * already open stays with its words, so nothing is asked then.
 */
export function openDraftAddress(): void {
  const go = () => pushAddress(draftHref(window.location.pathname, window.location.search));
  if (draftOpenNow()) go();
  else leaveOpenRecord(go);
}

/** Row 16: opens the send panel in place, asking first about what is typed in the open record. */
export function openSendAddress(): void {
  leaveOpenRecord(() => pushAddress(sendHref(window.location.pathname, window.location.search)));
}

/**
 * Row 12b: opens the draft in place with the code typed in the add row, as openDraftAddress opens the plain one; a draft
 * already open takes the code and keeps its words. `onOpen` runs just before the address moves, never when the person
 * chose to stay.
 */
export function openSeededDraftAddress(seed: string, onOpen?: () => void): void {
  const go = () => {
    onOpen?.();
    pushAddress(seededDraftHref(window.location.pathname, window.location.search, seed));
  };
  if (draftOpenNow()) go();
  else leaveOpenRecord(go);
}

/**
 * Row 16: closes the send panel once its message left, or when the address opens it with nothing ticked (a reload):
 * the entry becomes the page without the panel, so the browser's back does not open the finished send again.
 */
export function closeSendAddress(): void {
  const next = new URLSearchParams(window.location.search);
  next.delete(DRAFT_PARAM);
  next.delete(SEND_PARAM);
  const query = next.toString();
  window.history.replaceState(
    window.history.state,
    "",
    `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
  );
  window.dispatchEvent(new Event(ADDRESS_EVENT));
}

/**
 * Row 18b: closes the record `id` in place, once what it showed is gone (a listing removed from its own «…»): the entry
 * becomes the page without the record, so the browser's back does not open a record that no longer exists. Nothing moves
 * when another record, or none, is open by the time the removal is answered: that one stays, with what is typed in it.
 */
export function closeRecordAddress(id: string): void {
  if (recordIdIn(window.location.search) !== id) return;
  const next = new URLSearchParams(window.location.search);
  next.delete(RECORD_PARAM);
  const query = next.toString();
  window.history.replaceState(
    window.history.state,
    "",
    `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
  );
  window.dispatchEvent(new Event(ADDRESS_EVENT));
}

const sendOpenNow = heldWhileAway(() => sendOpenIn(window.location.search));
const sendClosedOnServer = () => false;

/** Row 16: whether the address has the send panel open, read again on every move of the page's address. */
export function useSendOpen(): boolean {
  return useSyncExternalStore(subscribeAddress, sendOpenNow, sendClosedOnServer);
}

/** Opens a record in place of what the panel shows, asking first about what is typed there. */
export function openRecordAddress(id: string): void {
  leaveOpenRecord(() => replaceWithRecord(id));
}

/**
 * Opens a record for a box that stands in it, once the question has been asked (way-back.ts asks it): asked again here
 * it would come twice. The record that is open already stays as it is.
 */
export function openRecordAsked(id: string): void {
  if (recordIdIn(window.location.search) !== id) replaceWithRecord(id);
}

/**
 * Opens a record in place of the draft once the draft is saved (row 12, AC-1), or from inside the draft: the draft's
 * history entry becomes the record's, so the same panel shows the record and the browser's back goes where the person
 * was before the draft. Nothing is asked: the draft's words are saved, or its own answer says the unit has a record.
 * False, and nothing moves, when the draft is not open any more: the person went elsewhere before the save answered.
 */
export function openSavedRecordAddress(id: string): boolean {
  if (!draftOpenNow()) return false;
  replaceWithRecord(id);
  return true;
}

function replaceWithRecord(id: string): void {
  window.history.replaceState(
    window.history.state,
    "",
    `${recordHref(window.location.pathname, window.location.search, id)}${window.location.hash}`,
  );
  window.dispatchEvent(new Event(ADDRESS_EVENT));
}

/** The element that opened the draft (the add button at the page head): focus goes back to it when the draft closes. */
export const DRAFT_OPENER = "[data-record-new]";

/**
 * What leaving a record in its current state would drop (VP10-4: a draft with something typed, an edit with a changed
 * field), in the screen's words. The panel asks before Đóng, Esc, Trước, Sau and opening another row while `dirty`.
 */
export interface RecordLeave {
  dirty: boolean;
  /**
   * Nothing is asked though something is typed: it is on its way to the server, whose answer is told wherever the person
   * is by then, or the server said this role may not save it (decision:leave-unsaved-asks). `typed` still gives the words.
   * Asked at the press: an answer that failed may be in, and told only here, before this is drawn again.
   */
  letGo?: () => boolean;
  question: string;
  why: string;
  /** The words of the button that leaves and drops what was typed. */
  confirm: string;
  /** The words of the button that stays, everything typed kept. */
  stay: string;
  /**
   * Called once the record is left, before the panel moves on: at once when nothing was typed, else after the person
   * chose to drop it. The body ends its state there (the edit state goes back to reading).
   */
  onLeave?: () => void;
  /** What was typed, as words to copy: read while the part is still there, once the record itself can no longer be. */
  typed?: () => string;
  /**
   * The press that asked never answers: the button that drops is held as the question comes up (own-press.ts). Each place
   * says it, so one that would drop typed words to a double click is not left out unseen (row NQ-B).
   */
  settle: boolean;
}

/** Leaves the open record through `go`, asking first when something is typed; `onStay` runs when the person stays. */
export type RecordGuard = (go: () => void, onStay?: () => void) => void;

/** What a record's body may ask of the panel around it (VP10-4: the draft and the edit state). */
interface RecordFrame {
  /** Where a state of the record draws its own foot instead of the record's footer. */
  foot: HTMLElement | null;
  takeFoot: (taken: boolean) => void;
  /**
   * Keeps what leaving the record now would drop from one part of it, under that part's own key: the unit's edit and
   * the owner part may both be typed in, and one never forgets the other.
   */
  setLeave: (part: string, leave: RecordLeave | null) => void;
  /** Runs `go` at once, or after the person chose to drop what `leave` would lose; without `leave`, every part. */
  ask: (go: () => void, leave?: RecordLeave | null) => void;
  /** What is typed in every part and not saved, as words to copy. */
  typed: () => string;
  /** One more sheet stands over the record, until the answer is called. */
  hold: () => () => void;
}

const RecordFrameContext = createContext<RecordFrame | null>(null);

/**
 * While a sheet stands over the record, the record keeps the frame it has: past 768 px the other frame was drawn after the
 * sheet, over it, and out of reach went what was typed there (row NQ-E). It changes frame once the sheet is gone.
 */
export function useHoldsRecordFrame(open: boolean): void {
  const hold = useContext(RecordFrameContext)?.hold;
  useLayoutEffect(() => (open ? hold?.() : undefined), [open, hold]);
}

/**
 * Tells the panel what leaving the record now would drop from this part of it; null when nothing. The part calls it on
 * every render, so the panel always asks about the latest state, and each part is remembered apart from the others.
 */
export function useRecordLeave(leave: RecordLeave | null): void {
  const setLeave = useContext(RecordFrameContext)?.setLeave;
  const part = useId();
  useEffect(() => {
    setLeave?.(part, leave);
  });
  useEffect(() => () => setLeave?.(part, null), [setLeave, part]);
}

/**
 * What was typed in the body this one takes the place of, for a record that can no longer be shown. Read as this body is first
 * drawn: the parts before it are still there, and take their words along as they leave.
 */
export function useWordsLeft(): string {
  const typed = useContext(RecordFrameContext)?.typed;
  const [words] = useState(() => typed?.() ?? "");
  return words;
}

/** The fields whose typing a leave keeps: text, and the trigger of a choice or a suggestion input. */
const FIELD_SELECTOR = "input, textarea, [role=combobox]";

/** What a question stands over: the last sheet or dialog opened, else the name of the open record. */
const UNDER_QUESTION = '[role="dialog"][data-open], h2[tabindex="-1"]';
const underQuestion = () => [...document.querySelectorAll<HTMLElement>(UNDER_QUESTION)].at(-1);

/**
 * The question before leaving with something typed, and the dialog that asks it (shared by the panel and a body).
 * `about` names what is open here now, null when nothing is. A question still waiting goes when that changes some other
 * way than its answer (the browser's Back): kept, it would come up over the next thing opened and close that one.
 */
export function useLeaveAsk(about: string | null, nested = false) {
  const [asking, setAsking] = useState<{
    leave: RecordLeave;
    go: () => void;
    onStay?: () => void;
  } | null>(null);
  const [askedAbout, setAskedAbout] = useState(about);
  if (askedAbout !== about) {
    setAskedAbout(about);
    setAsking(null);
  }
  const lastField = useRef<HTMLElement | null>(null);
  /** Where the person was as the question came up. */
  const askedAt = useRef<HTMLElement | null>(null);
  /** Leaves through `go`, asking first when `leave` is dirty; `onStay` runs when the person stays. */
  const ask = useCallback((go: () => void, leave?: RecordLeave | null, onStay?: () => void) => {
    if (!leave?.dirty || leave.letGo?.()) {
      leave?.onLeave?.();
      go();
      return;
    }
    // The field noted inside wins: a question raised from the grid's add row still gives focus back to what was typed.
    const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!lastField.current?.isConnected && active?.matches(FIELD_SELECTOR))
      lastField.current = active;
    askedAt.current = active;
    setAsking({ leave, go, onStay });
  }, []);
  /** Remembers the last field the person was in, so staying gives focus back to it. */
  const noteField = useCallback((target: EventTarget | null) => {
    if (target instanceof HTMLElement && target.matches(FIELD_SELECTOR)) lastField.current = target;
  }, []);
  const stay = () => {
    asking?.onStay?.();
    setAsking(null);
    // The field may have left the page since, as the price's does once nobody answered: then back to where they were.
    const back = lastField.current?.isConnected ? lastField.current : askedAt.current;
    lastField.current = null;
    requestAnimationFrame(() => {
      // Nothing had the focus as the question came up, or what had it is gone: never left on the page behind.
      const isThere = back?.isConnected && back !== document.body;
      (isThere ? back : underQuestion())?.focus();
    });
  };
  const drop = () => {
    const now = asking;
    setAsking(null);
    lastField.current = null;
    now?.leave.onLeave?.();
    now?.go();
  };
  const own = useOwnPress(asking?.leave.settle);
  const held = asking?.leave.settle ? own.guard : undefined;
  const dialog = (
    <KitDialog open={asking !== null} onOpenChange={(next) => (next ? undefined : stay())}>
      {nested ? (
        <DialogPortal>
          <DialogOverlay forceRender data-slot="record-leave-backdrop" />
        </DialogPortal>
      ) : null}
      <DialogContent showCloseButton={false} role="alertdialog" data-slot="record-leave">
        <DialogHeader>
          <DialogTitle>{asking?.leave.question}</DialogTitle>
          <DialogDescription>{asking?.leave.why}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            type="button"
            variant="destructive"
            data-slot="record-leave-drop"
            {...held}
            onClick={drop}
          >
            {asking?.leave.confirm}
          </Button>
          <Button type="button" autoFocus data-slot="record-leave-stay" onClick={stay}>
            {asking?.leave.stay}
          </Button>
        </DialogFooter>
      </DialogContent>
    </KitDialog>
  );
  return { ask, noteField, dialog, asking: asking !== null };
}

/**
 * The record's own foot for a state of its body (the edit state's «Thôi» and «Lưu»): drawn at the panel's foot in place
 * of the record's footer, or right where it stands when the body is shown without the panel.
 */
export function RecordFoot({ children }: { children: ReactNode }) {
  const frame = useContext(RecordFrameContext);
  const take = frame?.takeFoot;
  useEffect(() => {
    if (!take) return;
    take(true);
    return () => take(false);
  }, [take]);
  if (!frame) return <div data-slot="record-foot-inline">{children}</div>;
  return frame.foot ? createPortal(<RecordFooter>{children}</RecordFooter>, frame.foot) : null;
}

/** Asks before a body's own way out (the edit state's «Thôi»): the panel's question, or the body's own outside it. */
export function useRecordAsk(): {
  /** Without `leave`, every part of the record is asked about. */
  ask: (go: () => void, leave?: RecordLeave | null) => void;
  dialog: ReactNode;
} {
  const frame = useContext(RecordFrameContext);
  // Outside the panel the body is drawn for one record alone, and its question leaves the page with it.
  const local = useLeaveAsk(null);
  return frame ? { ask: frame.ask, dialog: null } : { ask: local.ask, dialog: local.dialog };
}

/** What a screen says about one record: its name and its content. The frame around it is not the screen's. */
export interface RecordView {
  title: string;
  /**
   * «draft»: a new record not saved yet (VP10-4): the head keeps only «Đóng», no walking, pin or record actions, and a
   * badge after the title says so.
   */
  mode?: "read" | "draft";
  /** A word after the title (the draft's badge, label DraftBadge). */
  badge?: string;
  body: ReactNode;
  /** The record's actions, usually a RecordActions (row 9e): at the head, before «Trước», «Sau» and «Đóng». */
  actions?: ReactNode;
  /**
   * One button stuck to the foot of the record, outside the scrolling body: the next step with a person (row 3e,
   * the ask-the-listing-agent button). Absent, the record looks as before.
   */
  footer?: ReactNode;
}

/** The selector of the button that opened a record, so focus can go back to the row it came from. */
export function recordOpenSelector(id: string): string {
  return `[data-record-open="${typeof CSS !== "undefined" ? CSS.escape(id) : id}"]`;
}

/** The record named by an address query, or null. */
export function recordIdIn(search: string, param: string = RECORD_PARAM): string | null {
  return new URLSearchParams(search).get(param);
}

/**
 * The open record kept in the page address. The panel holds the open id itself and writes it to the address
 * (`?record=<id>`, a new history entry, so the browser's back closes it and the address can be shared); it reads the
 * address once after mounting and again on back and forward. It does not wait for the router to read the address
 * back, so walking from row to row never closes the panel for a frame. The draft of a new record (`?them=1`, VP10-4)
 * is kept the same way; opening a record closes the draft.
 *
 * `onMove` (stable) hears every change of the open record where it is made — a walk, an open, back and forward — so a
 * caller that shows the record elsewhere moves along in the same render, not one render later (VP11-2).
 */
export function useRecordAddress(
  param: string = RECORD_PARAM,
  onMove?: (openId: string | null, draftOpen: boolean) => void,
) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [draftOpen, setDraftOpen] = useState(false);
  useEffect(() => {
    const read = () => {
      const id = recordIdIn(window.location.search, param);
      const draft = new URLSearchParams(window.location.search).get(DRAFT_PARAM) === "1";
      setOpenId(id);
      setDraftOpen(draft);
      onMove?.(id, draft);
    };
    read();
    window.addEventListener("popstate", read);
    window.addEventListener(ADDRESS_EVENT, read);
    return () => {
      window.removeEventListener("popstate", read);
      window.removeEventListener(ADDRESS_EVENT, read);
    };
  }, [param, onMove]);
  const write = useCallback((change: (next: URLSearchParams) => void, replace = false) => {
    const next = new URLSearchParams(window.location.search);
    change(next);
    const query = next.toString();
    if (query === new URLSearchParams(window.location.search).toString()) return;
    const url = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
    if (replace) window.history.replaceState(window.history.state, "", url);
    else window.history.pushState(window.history.state, "", url);
    window.dispatchEvent(new Event(MOVE_EVENT));
  }, []);
  /**
   * Opens `id` (null closes). A new history entry, so the browser's back goes to where the person was; with `replace`
   * the address changes in place — the record following the selected row (VP11-2, Hỏi-1): back then closes the record.
   * An address that already says this writes nothing, so two doors opening the same row make one entry.
   */
  const navigate = useCallback(
    (id: string | null, how?: { replace?: boolean }) => {
      setOpenId(id);
      setDraftOpen(false);
      onMove?.(id, false);
      write((next) => {
        next.delete(DRAFT_PARAM);
        next.delete(SEND_PARAM);
        next.delete(DRAFT_SEED_PARAM);
        if (id === null) next.delete(param);
        else next.set(param, id);
      }, how?.replace);
    },
    [param, write, onMove],
  );
  const closeDraft = useCallback(() => {
    setDraftOpen(false);
    write((next) => {
      next.delete(DRAFT_PARAM);
      next.delete(SEND_PARAM);
      next.delete(DRAFT_SEED_PARAM);
    });
  }, [write]);
  return { openId, navigate, draftOpen, closeDraft };
}

/**
 * The panel's header, one line on every width (owner, BH session 2026-11-27: «đóng, tiếp, lùi… thường nằm ở góc phải
 * trên cùng», after the two lines of 2026-11-13): the record's name on the left, then at the top right the record's
 * actions, the pin, «Trước» and «Sau» in the grid's order and «Đóng». The walking and closing buttons show their icons
 * only, each with its name for assistive tech and as a hint on hover, so the line fits from 320 px.
 */
function PanelHeader({
  title,
  previous,
  next,
  onNavigate,
  close,
  actions,
  pin,
  draft = false,
}: {
  title: ReactNode;
  /** A draft (VP10-4): only «Đóng» at the head. */
  draft?: boolean;
  actions?: ReactNode;
  /** The frame's pin button (row 3a): after the record's actions, before «Trước»; absent on a phone. */
  pin?: ReactNode;
  previous: string | undefined;
  next: string | undefined;
  onNavigate: (id: string | null) => void;
  close: ReactNode;
}) {
  return (
    <div
      data-slot="record-panel-header"
      className="flex items-center justify-between gap-2 border-b p-4"
    >
      {title}
      <div data-slot="record-panel-actions" className="flex shrink-0 items-center gap-1">
        {draft ? null : (
          <>
            {actions}
            {pin}
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={GRID_COPY.record.previous}
              title={GRID_COPY.record.previous}
              disabled={previous === undefined}
              onClick={() => previous !== undefined && onNavigate(previous)}
            >
              <ChevronLeftIcon aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={GRID_COPY.record.next}
              title={GRID_COPY.record.next}
              disabled={next === undefined}
              onClick={() => next !== undefined && onNavigate(next)}
            >
              <ChevronRightIcon aria-hidden="true" />
            </Button>
          </>
        )}
        {close}
      </div>
    </div>
  );
}

/**
 * On a phone, every button at the record's head, at a section's head and at the record's foot is at least 44 px to
 * press (owner, BH session 2026-11-27, «Duyệt cả ba câu», point 3); the desktop keeps its 28 px. The head stays one
 * line: its padding shrinks so the taller buttons fit the same 61 px.
 */
// Each class written out in full: Tailwind reads class names from the source text, so a name built from a constant is
// never generated (VP10: the section head's buttons stayed 28 px on a phone; lane R found it, ruling G-2811-11).
const PHONE_HIT_AREA = [
  "[&_[data-slot=record-panel-header]]:py-2",
  "[&_[data-slot=record-panel-header]_button]:size-11",
  "[&_[data-slot=record-section-header]_button]:min-h-11",
  // VP10-4: the head of the body, where the record's one edit button stands.
  "[&_[data-slot=record-edit-bar]_button]:min-h-11",
  "[&_[data-slot=record-panel-footer]_button]:min-h-11",
].join(" ");

const TITLE_CLASS = "min-w-0 flex-1 truncate text-lg font-semibold";

/** Where the kept body stands now, and the field it was typed in when the frame around it changed. */
interface KeptBody {
  /** The frame's own place for the body: the one drawn last takes it. */
  slot: (el: HTMLElement | null) => void;
  /** The field of the body that had the focus before its frame was drawn again; null when none did. */
  typedIn: () => HTMLElement | null;
}

/**
 * The record's body, one for the full screen of a phone and for the column beside the grid. The two frames are two trees,
 * and a body drawn inside each would start afresh when the width goes past 768 px (a tablet turned, a window made
 * narrow): words typed in it were gone without a question. So it is drawn once, always at the same place of the React
 * tree, into an element of its own, and only that element moves between the frames. React hands what happens in
 * it to the panel, not to the frame it stands in, so the panel listens on the body itself.
 */
function useKeptBody(): KeptBody & {
  host: HTMLElement | null;
  note: (el: Element | null) => void;
} {
  const [host] = useState(() => {
    if (typeof document === "undefined") return null;
    const el = document.createElement("div");
    el.className = "contents";
    return el;
  });
  const field = useRef<HTMLElement | null>(null);
  const slot = useCallback(
    (el: HTMLElement | null) => {
      // Already here (a ref given twice): moving it again would only take the focus from the field.
      if (el && host && host.parentNode !== el) el.append(host);
    },
    [host],
  );
  const typedIn = useCallback(() => (field.current?.isConnected ? field.current : null), []);
  const note = useCallback((el: Element | null) => {
    field.current = el instanceof HTMLElement && el.matches(FIELD_SELECTOR) ? el : null;
  }, []);
  return { host, slot, typedIn, note };
}

/**
 * The one record panel of the app (design/behaviors.md, open the record panel; owner's choice at row 3's scope gate:
 * a floating panel is the app's one way to show a row's detail). From 768 px it floats over the right of the rows,
 * below the region's toolbar, two fifths wide: the grid does not move, its toolbar and the App Shell's top bar stay in
 * view, and the rows on its left stay usable. On a phone it is the whole screen. Esc or «Đóng» closes it and focus goes back to the row that
 * opened it; «Trước» and «Sau» walk the rows in the order the grid shows them, inside the same frame. The panel knows
 * nothing about listings or people: the screen gives `render`.
 */
export function RecordPanel({
  ids,
  openId,
  onNavigate,
  render,
  returnFocus,
  draft,
  guardRef,
}: {
  /** The rows in the order the grid shows them now (after search). */
  ids: readonly string[];
  openId: string | null;
  onNavigate: (id: string | null) => void;
  render: (id: string) => RecordView;
  /**
   * Where focus goes when the panel closes, when the screen knows better than the row's open button: a sheet grid
   * puts it on the row's cell so its keys work at once. Returns false to fall back to the button.
   */
  returnFocus?: (id: string) => boolean;
  /** A new record being drafted (VP10-4): shown in the same frame, as a draft, while `open`. */
  draft?: { open: boolean; render: () => RecordView; onClose: () => void };
  /**
   * Filled by the panel: runs a way out from outside it (the grid opening another row) once the person agreed to drop
   * what the record would lose.
   */
  guardRef?: MutableRefObject<RecordGuard | null>;
}) {
  const draftOpen = draft?.open === true;
  const shownKey = draftOpen ? DRAFT_KEY : openId;
  // The record last shown: closing clears `openId`, and focus then goes to this row.
  const lastShown = useRef<string | null>(openId);
  // Whether the last thing shown was the draft: closing it gives focus back to the add button.
  const lastWasDraft = useRef(false);
  useEffect(() => {
    if (openId !== null && !draftOpen) lastShown.current = openId;
    if (shownKey !== null) lastWasDraft.current = draftOpen;
  }, [openId, draftOpen, shownKey]);
  const returnFocusRef = useRef(returnFocus);
  useEffect(() => {
    returnFocusRef.current = returnFocus;
  });
  const narrow = useIsMobile();
  const [sheets, setSheets] = useState(0);
  const hold = useCallback(() => {
    setSheets((n) => n + 1);
    // A frame later: the sheet first gives the focus back to what opened it, and that is what the other frame carries on.
    return () => void requestAnimationFrame(() => setSheets((n) => n - 1));
  }, []);
  // Which of the two frames: the one of the screen's width, but never changed under an open sheet (useHoldsRecordFrame).
  // The width is read after the first drawing only, and a sheet may be open by then: that first reading always counts.
  const [read, setRead] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setRead(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  const [layout, setLayout] = useState({ isPhone: narrow, read });
  const { isPhone } = layout;
  if ((sheets === 0 || !layout.read) && (isPhone !== narrow || layout.read !== read))
    setLayout({ isPhone: narrow, read });
  // On a phone the record fills the screen: the App Shell's bottom bar steps aside while it is open (navigation-in-frame).
  const fullScreen = isPhone && shownKey !== null;
  useEffect(() => {
    if (!fullScreen) return;
    document.body.setAttribute("data-record-full", "");
    return () => document.body.removeAttribute("data-record-full");
  }, [fullScreen]);
  const phoneTitle = useRef<HTMLHeadingElement>(null);
  const { host, slot, typedIn, note } = useKeptBody();
  const pin = useRecordPin();
  const index = draftOpen || openId === null ? -1 : ids.indexOf(openId);
  const view = draftOpen ? draft.render() : openId === null ? null : render(openId);
  const previous = index > 0 ? ids[index - 1] : undefined;
  const next = index >= 0 && index < ids.length - 1 ? ids[index + 1] : undefined;
  // Leaving with something typed asks first (VP10-4): each part of the body says what would be lost, the panel asks once
  // for all of them, in the words of the first one typed in (row NQ-B).
  const parts = useRef(new Map<string, RecordLeave>());
  // Set while an action goes on: what it opens in turn is already agreed to.
  const going = useRef(false);
  // The send panel stands where the draft stands, under the draft's key: to the question they are two things.
  const sendOpen = useSendOpen();
  const leaveAsk = useLeaveAsk(draftOpen && sendOpen ? SEND_PARAM : shownKey, isPhone);
  const { ask } = leaveAsk;
  const askFor = useCallback(
    (go: () => void, leave?: RecordLeave | null, onStay?: () => void) => {
      if (going.current) return go();
      const goOn = () => {
        going.current = true;
        try {
          if (leave === undefined) for (const part of [...parts.current.values()]) part.onLeave?.();
          go();
        } finally {
          going.current = false;
        }
      };
      if (leave !== undefined) return ask(goOn, leave, onStay);
      const typed = [...parts.current.values()].find((part) => part.dirty && !part.letGo?.());
      ask(goOn, typed ? { ...typed, onLeave: undefined } : null, onStay);
    },
    [ask],
  );
  const setLeave = useCallback((part: string, leave: RecordLeave | null) => {
    if (leave) parts.current.set(part, leave);
    else parts.current.delete(part);
  }, []);
  const typed = useCallback(
    () =>
      [...parts.current.values()]
        .flatMap((part) => (part.dirty && part.typed ? [part.typed()] : []))
        .join("\n"),
    [],
  );
  // A record that closed is still drawn while it fades: its words are gone already, so nothing is asked about them.
  const isOpen = shownKey !== null;
  const tryLeave = useCallback<RecordGuard>(
    (go, onStay) => (isOpen ? askFor(go, undefined, onStay) : go()),
    [askFor, isOpen],
  );
  useEffect(() => {
    if (!isOpen) return;
    return askBeforeLeaving(tryLeave);
  }, [isOpen, tryLeave]);
  useEffect(() => {
    if (!guardRef) return;
    guardRef.current = tryLeave;
    return () => {
      guardRef.current = null;
    };
  }, [guardRef, tryLeave]);
  // The page itself is left by a link of the shell or the browser's back, which know nothing of the record.
  useAskBeforeLeavingPage(isOpen && !leaveAsk.asking ? tryLeave : null, placeOf);
  const draftClose = draft?.onClose;
  const walk = useCallback((id: string) => tryLeave(() => onNavigate(id)), [tryLeave, onNavigate]);
  // The record as it was when it closed, drawn 150 ms more for its fade (VP11-2, AC-7).
  const [leaving, setLeaving] = useState<Leaving | null>(null);
  const leavingTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(leavingTimer.current), []);
  const close = useCallback(
    () =>
      tryLeave(() => {
        if (shownKey !== null && view !== null) {
          clearTimeout(leavingTimer.current);
          setLeaving({ key: shownKey, view, draft: draftOpen });
          leavingTimer.current = setTimeout(() => setLeaving(null), LEAVE_MS);
        }
        if (draftOpen) draftClose?.();
        else onNavigate(null);
      }),
    [tryLeave, draftOpen, draftClose, onNavigate, shownKey, view],
  );
  // The way the last switch went: the index of the new record against the one before it.
  const [walkSeen, setWalkSeen] = useState<{ id: string | null; walked: "down" | "up" }>({
    id: openId,
    walked: "down",
  });
  if (walkSeen.id !== openId) {
    const from = walkSeen.id === null ? -1 : ids.indexOf(walkSeen.id);
    const to = openId === null ? -1 : ids.indexOf(openId);
    setWalkSeen({ id: openId, walked: to >= 0 && from >= 0 && to < from ? "up" : "down" });
  }
  const [foot, setFoot] = useState<HTMLElement | null>(null);
  const [footTaken, setFootTaken] = useState(false);
  const frame = useMemo<RecordFrame>(
    () => ({
      foot,
      takeFoot: setFootTaken,
      setLeave,
      ask: askFor,
      typed,
      hold,
    }),
    [foot, setLeave, askFor, typed, hold],
  );
  const focusRow = useCallback(() => {
    if (lastWasDraft.current) {
      document.querySelector<HTMLElement>(DRAFT_OPENER)?.focus();
      return;
    }
    const id = lastShown.current;
    if (id === null) return;
    if (returnFocusRef.current?.(id)) return;
    // Closing a pinned record widens the grid, which may redraw its rows (row 3a): while the row that took focus is
    // replaced and focus falls back to the page, give it to the new row, for a few frames at most.
    let tries = 0;
    const attempt = () => {
      const opener = document.querySelector<HTMLElement>(recordOpenSelector(id));
      opener?.focus();
      watch(opener);
    };
    // Only a replaced row gets focus again: focus that someone moved away, even to the page, stays where it went.
    const watch = (opener: HTMLElement | null) => {
      if (tries++ >= 30) return;
      requestAnimationFrame(() => {
        if (opener && !opener.isConnected && document.activeElement === document.body) attempt();
        else if (opener?.isConnected) watch(opener);
      });
    };
    attempt();
  }, []);
  /** The button of the foot that has the focus, by its slot: the other frame draws the foot anew, and gives it back. */
  const inFoot = useRef<{ record: string | null; slot: string } | null>(null);
  // A record that closes takes the focused button along with no blur to hear: opened again, it starts at its name.
  useEffect(() => () => void (inFoot.current = null), [shownKey]);
  const standing = useCallback(
    () =>
      typedIn() ??
      (inFoot.current?.record === shownKey
        ? document.querySelector<HTMLElement>(
            `[data-slot="record-panel-foot"] [data-slot="${inFoot.current.slot}"]`,
          )
        : null),
    [typedIn, shownKey],
  );
  /** The record's foot: its own footer, unless a state of its body drew its own there (VP10-4, the edit state). */
  const footer = (
    <div
      ref={setFoot}
      data-slot="record-panel-foot"
      className="contents"
      onFocusCapture={(event) => {
        leaveAsk.noteField(event.target);
        const own = event.target.dataset["slot"];
        inFoot.current = own ? { record: shownKey, slot: own } : null;
      }}
      onBlurCapture={(event) => {
        if (event.target.isConnected) inFoot.current = null;
      }}
    >
      {view?.footer && !footTaken ? <RecordFooter>{view.footer}</RecordFooter> : null}
    </div>
  );
  const titleOf = (v: RecordView | null) =>
    v?.badge ? (
      <>
        <span className="truncate">{v.title}</span>
        <Badge variant="secondary" data-slot="record-draft-badge" className="shrink-0">
          {v.badge}
        </Badge>
      </>
    ) : (
      v?.title
    );

  const closing = shownKey === null && leaving !== null;
  const drawn = closing ? leaving.view : view;
  const drawnBody = (isPhone ? view : drawn)?.body;
  const body =
    host && drawnBody !== undefined
      ? createPortal(
          // One body per record (VP11-2): walking fast never shows a row already passed. A switch keeps the frame still and
          // brings the new body in, 150 ms, 8 px from the way walked; with reduced motion the body changes at once (AC-7).
          <div
            key={closing ? leaving.key : shownKey}
            data-slot="record-panel-content"
            className={
              isPhone
                ? "contents"
                : `animate-in fade-in-0 duration-150 ease-reui motion-reduce:animate-none ${walkSeen.walked === "down" ? "slide-in-from-bottom-2" : "slide-in-from-top-2"}`
            }
            onFocusCapture={(event) => {
              leaveAsk.noteField(event.target);
              note(event.target);
            }}
            onBlurCapture={(event) => event.target.isConnected && note(null)}
            onKeyDown={(event) => {
              if (!isPhone) closeOnEscape(event, close);
            }}
          >
            {/* Always inside the panel's own dialog root, so what opens from here draws its own backdrop (row 3g). */}
            <InDialog value>{drawnBody}</InDialog>
          </div>,
          host,
        )
      : null;
  const column = (
    <RecordColumn
      pin={pin.state}
      onPin={pin.set}
      openId={closing ? leaving.key : shownKey}
      closing={closing}
      draft={closing ? leaving.draft : draftOpen}
      view={drawn}
      title={titleOf(drawn)}
      previous={previous}
      next={next}
      onWalk={walk}
      onClose={close}
      focusRow={focusRow}
      slot={slot}
      typedIn={standing}
      footer={footer}
      leaveDialog={leaveAsk.dialog}
    />
  );

  // On a phone: Base UI's Dialog rather than the kit's Sheet, because the Sheet's width is fixed at three quarters
  // there and takes no classes, while design/behaviors.md asks for the whole screen.
  // The body stands in this root at every width, open or not: outside it, a press on what it opens would close the record.
  return (
    <RecordFrameContext.Provider value={frame}>
      {isPhone ? null : column}
      <Dialog.Root
        open={isPhone && shownKey !== null}
        onOpenChange={(open) => {
          if (!open) close();
        }}
        onOpenChangeComplete={(open) => {
          // Closed because the screen grew wide, the record is still open in its column.
          if (!open && shownKey === null) focusRow();
        }}
      >
        {isPhone ? (
          <Dialog.Portal>
            <Dialog.Popup
              data-slot="record-panel"
              data-record-layout="screen"
              data-record-mode={draftOpen ? "draft" : undefined}
              data-record-id={draftOpen ? undefined : (openId ?? undefined)}
              // Focus goes back once the panel has closed (onOpenChangeComplete), to the row last shown.
              finalFocus={false}
              // On opening, focus goes to the record's name, never to the first button (owner, 27/11, question (f):
              // «tiêu điểm vào tên căn, chưa phím tắt Trước/Sau»); a draft opens on its first field (VP10-4).
              // A field typed in while the screen went narrow keeps the focus.
              initialFocus={() =>
                standing() ??
                (draftOpen
                  ? document.querySelector<HTMLElement>(
                      `[data-slot="record-panel-body"] :is(${FIELD_SELECTOR})`,
                    )
                  : null) ??
                phoneTitle.current
              }
              // On a phone the record is the whole screen: it only fades, 200 ms in and 150 ms out (VP11-2, AC-7).
              className={`fixed inset-y-0 right-0 z-50 flex h-full w-full flex-col bg-popover text-sm text-popover-foreground outline-none data-open:animate-in data-open:fade-in-0 data-open:duration-200 data-open:ease-reui data-closed:animate-out data-closed:fade-out-0 data-closed:duration-150 ${PHONE_HIT_AREA}`}
            >
              <PanelHeader
                draft={draftOpen}
                title={
                  <Dialog.Title
                    ref={phoneTitle}
                    tabIndex={-1}
                    className={`${TITLE_CLASS} ${view?.badge ? "flex items-center gap-2" : ""} outline-none`}
                  >
                    {titleOf(view)}
                  </Dialog.Title>
                }
                previous={previous}
                next={next}
                onNavigate={(id) => id !== null && walk(id)}
                // What the head's «…» opens is nested in this one too (row NQ-B).
                actions={<InDialog value>{view?.actions}</InDialog>}
                close={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={GRID_COPY.record.close}
                    title={GRID_COPY.record.close}
                    data-slot="record-panel-close"
                    onClick={close}
                  >
                    <XIcon aria-hidden="true" />
                  </Button>
                }
              />
              <div
                ref={slot}
                data-slot="record-panel-body"
                className="min-h-0 flex-1 overflow-y-auto p-4"
              />
              {/* So is one opened from the foot (row NQ-A): without a backdrop a press outside it did nothing. */}
              <InDialog value>{footer}</InDialog>
              {leaveAsk.dialog}
            </Dialog.Popup>
          </Dialog.Portal>
        ) : null}
        {body}
      </Dialog.Root>
    </RecordFrameContext.Provider>
  );
}

/** The key the panel shows the draft under: never a row's id. */
const DRAFT_KEY = "__draft";

/** The record column's inner box: no clipping, so the floating record's shadow shows on the grid. */
// eslint-disable-next-line shadcn/no-inline-styles -- reason: react-resizable-panels sets overflow:auto inline on the panel's inner box; only its style prop, merged after, overrides it without !important
const RECORD_COLUMN_BOX: CSSProperties = { overflow: "visible" };

/** The App Shell's top bar and work area, by their slots; a page without the App Shell uses the whole window. */
const TOP_BAR = '[data-slot="app-shell-top-bar"]';
const WORK_AREA = '[data-slot="sidebar-inset"]';
/** The data region's toolbar: it ends 16 px short of the floating record (owner, BH session 2026-11-27). */
const REGION_TOOLS = RECORD_CLEARS;

/**
 * Where the floating panel stands: from just under the App Shell's top bar to the bottom of the work area, flush with
 * its right edge (owner's choice at row 3's scope gate, «Trừ thanh trên»). Measured, not fixed in a class, because the
 * top bar hides in full screen (row 2a) and the panel then runs the whole height.
 */
/** The data region whose width the pinned column takes: the grid must keep 480 px of it (row 3a, D-1411-5). */
const DATA_REGION = RECORD_REGION;

function useWorkAreaBounds(open: boolean) {
  const [bounds, setBounds] = useState({
    top: 0,
    room: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: 0,
    window: 0,
  });
  useEffect(() => {
    if (!open) return;
    const measure = () => {
      const bar = document.querySelector<HTMLElement>(TOP_BAR);
      const area = document.querySelector<HTMLElement>(WORK_AREA)?.getBoundingClientRect();
      const barRect = bar && bar.offsetParent !== null ? bar.getBoundingClientRect() : null;
      setBounds({
        // No top bar (full screen): the panel runs the whole height, from the top of the window.
        top: Math.max(0, barRect ? barRect.bottom : 0),
        room: regionRoom(),
        right: area ? Math.max(0, window.innerWidth - area.right) : 0,
        bottom: area ? Math.max(0, window.innerHeight - area.bottom) : 0,
        left: area ? Math.max(0, area.left) : 0,
        width: area ? area.width : window.innerWidth,
        window: window.innerWidth,
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.documentElement);
    // The work area and the data region change size without the window when the App Shell's sidebar opens or folds.
    for (const selector of [WORK_AREA, DATA_REGION]) {
      const el = document.querySelector(selector);
      if (el) observer.observe(el);
    }
    window.addEventListener("resize", measure);
    // The page scrolls under the sticky top bar: the bar's bottom and the work area's bottom move with it.
    window.addEventListener("scroll", measure, { passive: true });
    document.addEventListener("fullscreenchange", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
      document.removeEventListener("fullscreenchange", measure);
    };
  }, [open]);
  return bounds;
}

/** The frame's pin button: an icon named for what a press does, pressed while the record is a column (row 3a). */
function PinButton({ pinned, onToggle }: { pinned: boolean; onToggle: () => void }) {
  const name = pinned ? GRID_COPY.record.unpin : GRID_COPY.record.pin;
  return (
    <Button
      variant={pinned ? "secondary" : "ghost"}
      size="icon-sm"
      aria-label={name}
      title={name}
      aria-pressed={pinned}
      data-slot="record-pin"
      onClick={onToggle}
    >
      {pinned ? <PinOffIcon aria-hidden="true" /> : <PinIcon aria-hidden="true" />}
    </Button>
  );
}

/** The floating record's width: two fifths of the window, between 320 and 512 px, as row 3 built it. */
function floatWidth(windowWidth: number): number {
  return Math.min(512, Math.max(PIN_MIN_WIDTH, windowWidth * PIN_DEFAULT_SHARE));
}

/** Esc closes the record from inside it. A popup opened from the record handles its own Esc: it stands outside it. */
function closeOnEscape(event: ReactKeyboardEvent, onClose: () => void) {
  if (event.key !== "Escape") return;
  if (!(event.target as Element).closest('[data-slot="record-panel"]')) return;
  event.stopPropagation();
  onClose();
}

/**
 * The record beside the grid, from 768 px. Floating, it lies over the right of the work area (decision 0024). Pinned
 * (row 3a, decision 0031), it is a column flush with the work area's right edge with a divider to drag (ReUI
 * app-shell-11, Resizable), and the data region gives up the same width (`--record-pinned`) so no row and no column
 * hides under it. Both shapes are one tree — only classes and the column's size change — so pinning keeps the record's
 * scroll and the focus on the pin button. It does not hold focus: the grid beside it stays in the tab order. Opening it
 * from a closed state moves focus to its title; walking to another row leaves focus where it is. Esc closes it only
 * from inside the record.
 */
function RecordColumn({
  openId,
  draft,
  view,
  title,
  previous,
  next,
  onWalk,
  onClose,
  focusRow,
  slot,
  typedIn,
  footer,
  leaveDialog,
  pin,
  onPin,
  closing,
}: {
  openId: string | null;
  /**
   * The record just closed, still drawn for its 150 ms fade (VP11-2, AC-7): nothing in it takes a click, and the rest
   * of the page already acts as closed (focus back on the row, the grid at its full width).
   */
  closing: boolean;
  /** The draft of a new record (VP10-4): only «Đóng» at the head, focus on its first field. */
  draft: boolean;
  view: RecordView | null;
  title: ReactNode;
  previous: string | undefined;
  next: string | undefined;
  onWalk: (id: string) => void;
  onClose: () => void;
  focusRow: () => void;
  /** Where the record's body stands: the panel draws it, once for this frame and the phone's. */
  slot: KeptBody["slot"];
  typedIn: KeptBody["typedIn"];
  footer: ReactNode;
  leaveDialog: ReactNode;
  pin: PinState;
  onPin: (next: PinState, fallbackWidth: number) => void;
}) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const takeBody = useCallback(
    (el: HTMLDivElement | null) => {
      bodyRef.current = el;
      slot(el);
    },
    [slot],
  );
  const panelRef = usePanelRef();
  const bounds = useWorkAreaBounds(openId !== null && !closing);
  const wasOpen = useRef(false);
  const wasDraft = useRef(false);
  useEffect(() => {
    const open = openId !== null && !closing;
    if (open && (!wasOpen.current || wasDraft.current !== draft)) {
      const field = draft ? bodyRef.current?.querySelector<HTMLElement>(FIELD_SELECTOR) : null;
      (typedIn() ?? field ?? titleRef.current)?.focus();
    }
    if (!open && wasOpen.current) focusRow();
    wasOpen.current = open;
    wasDraft.current = draft;
  }, [openId, draft, focusRow, closing, typedIn]);
  const canPin = pinAvailable(bounds.room);
  const shown = openId !== null && view !== null && !closing;
  const pinned = pin.pinned && canPin && shown;
  const area = bounds.width;
  // Unpinned before, the column keeps the floating record's width, so pinning does not reflow the record.
  const pinnedWidth = clampPinWidth(pin.width ?? floatWidth(bounds.window), area, bounds.room);
  // Row 14a: the call mode holds the column at its own width; letting go gives back the width it had.
  const held = useRecordWidthHold().held && shown;
  const width = recordWidth({
    held,
    pinned,
    pinnedWidth,
    floatingWidth: floatWidth(bounds.window),
    area,
    room: bounds.room,
  });
  // The column follows the state: pinned width from the cookie, the float's own width otherwise.
  useEffect(() => {
    if (!shown || area === 0) return;
    panelRef.current?.resize(width);
  }, [shown, area, width, panelRef]);
  // The data region makes room for the pinned column; nothing to make room for when it floats or is closed.
  useEffect(() => {
    const root = document.documentElement;
    if (pinned) root.style.setProperty("--record-pinned", `${width}px`);
    else root.style.removeProperty("--record-pinned");
    return () => {
      root.style.removeProperty("--record-pinned");
    };
  }, [pinned, width]);
  // While the record is open beside the grid, floating or pinned, the region's toolbar buttons drop their words and
  // keep their icon, name and hover hint (owner, BH session 2026-11-27, and scope gate of khung-luoi-va-ngan-chi-tiet,
  // Hỏi-7: pinned too, so the toolbar stays on one line).
  useEffect(() => {
    if (!shown) return;
    const root = document.documentElement;
    root.dataset["recordBeside"] = "";
    return () => {
      delete root.dataset["recordBeside"];
    };
  }, [shown]);
  // Floating, the record lies over the right of the region: the region's toolbar ends before the record's edge, with
  // 16 px to spare (owner, BH session 2026-11-27), so no button is cut in half.
  const floating = shown && !pinned;
  useEffect(() => {
    const root = document.documentElement;
    if (!floating) return;
    const place = () => {
      const tools = document.querySelector<HTMLElement>(REGION_TOOLS)?.parentElement;
      if (!tools) return;
      const box = tools.getBoundingClientRect();
      const end = box.right - (parseFloat(getComputedStyle(tools).paddingRight) || 0);
      const edge = window.innerWidth - bounds.right - width;
      root.style.setProperty("--record-float-clear", `${Math.max(0, end - edge + 16)}px`);
    };
    root.dataset["recordFloat"] = "";
    place();
    return () => {
      delete root.dataset["recordFloat"];
      root.style.removeProperty("--record-float-clear");
    };
  }, [floating, width, bounds.right, bounds.window]);
  if (view === null || openId === null) return null;
  const titleId = `record-panel-title-${openId}`;
  return (
    <div
      data-slot="record-panel-layer"
      style={
        {
          // Floating or pinned, the record runs from just under the App Shell's top bar to the bottom (owner, BH
          // session 2026-11-27, «Chốt cả bốn»: back to decision 0024's «Trừ thanh trên», no longer under the region's
          // toolbar as row 3a's AC-4 had it); floating, it lies over the content below and the toolbar clears it.
          "--record-top": `${bounds.top}px`,
          "--record-right": `${bounds.right}px`,
          "--record-bottom": `${bounds.bottom}px`,
          "--record-left": `${bounds.left}px`,
        } as CSSProperties
      }
      // The layer lets clicks through to the grid; only the record and, when pinned, the divider take them. The vendor
      // parts take no classes, so the layer styles them by their slots.
      className={`pointer-events-none fixed top-(--record-top) right-(--record-right) bottom-(--record-bottom) left-(--record-left) [&_[data-slot=resizable-panel]:has(aside)]:pointer-events-auto ${pinned ? "z-40 [&_[data-slot=resizable-handle]]:pointer-events-auto" : "z-50 [&_[data-slot=resizable-handle]]:hidden"}`}
    >
      <ResizablePanelGroup
        orientation="horizontal"
        disabled={!pinned || held}
        onLayoutChanged={(layout, meta) => {
          if (!pinned || held || !meta.isUserInteraction) return;
          // The new layout, as shares of the work area: the panel's own size may still be the old one here.
          const share = layout["record-column"];
          if (share === undefined) return;
          const size = clampPinWidth((share / 100) * area, area, bounds.room);
          onPin({ pinned: true, width: size }, size);
        }}
      >
        <ResizablePanel id="record-grid" minSize={`${100 - PIN_MAX_SHARE * 100}`} />
        <ResizableHandle withHandle aria-label={GRID_COPY.record.resize} />
        <ResizablePanel
          id="record-column"
          panelRef={panelRef}
          // The panel's inner box scrolls by default (an inline style of the library), which clips the floating record's
          // shadow; the record scrolls its own body, so the box lets the shadow fall onto the grid (owner 2026-11-27, Q3).
          style={RECORD_COLUMN_BOX}
          defaultSize={width}
          minSize={PIN_MIN_WIDTH}
          // The grid's 480 px floor binds the pinned column only; the floating record keeps row 3's width.
          maxSize={
            pinned && area > 0
              ? `${(widestPin(area, bounds.room) / area) * 100}`
              : `${PIN_MAX_SHARE * 100}`
          }
        >
          {/* A non-modal dialog: it has its own name and «Đóng», and the grid beside it stays usable. */}
          <aside
            // A record fading out is gone for everyone but the eye: no dialog, out of reach, not the record panel.
            role={closing ? undefined : "dialog"}
            aria-modal={closing ? undefined : "false"}
            aria-labelledby={closing ? undefined : titleId}
            aria-hidden={closing || undefined}
            inert={closing || undefined}
            data-closing={closing || undefined}
            // Opening fades in and slides 8 px from the right in 200 ms on the ReUI curve; closing fades out in 150 ms;
            // with reduced motion only the fade is left (VP11-2, AC-7, the owner's motion A of 2026-12-04).
            className={`flex h-full flex-col ${pinned || (closing && pin.pinned) ? "bg-background" : "border-l bg-popover text-popover-foreground shadow-record-float"} ${closing ? "pointer-events-none animate-out fill-mode-forwards fade-out-0 duration-150" : "animate-in fade-in-0 slide-in-from-right-2 duration-200 ease-reui motion-reduce:slide-in-from-right-0"}`}
            onKeyDown={(event) => closeOnEscape(event, onClose)}
          >
            <Frame
              data-slot={closing ? "record-panel-leaving" : "record-panel"}
              data-record-layout={pinned ? "pinned" : "float"}
              data-record-id={draft || closing ? undefined : openId}
              data-record-mode={draft && !closing ? "draft" : undefined}
              className="min-h-0 flex-1 rounded-none border-0 bg-transparent p-0 text-sm shadow-none"
            >
              <FramePanel className="flex min-h-0 flex-1 flex-col rounded-none border-0 bg-transparent p-0 shadow-none">
                <PanelHeader
                  draft={draft}
                  title={
                    <h2
                      id={titleId}
                      ref={titleRef}
                      tabIndex={-1}
                      className={`${TITLE_CLASS} ${view.badge ? "flex items-center gap-2" : ""} outline-none`}
                    >
                      {title}
                    </h2>
                  }
                  previous={previous}
                  next={next}
                  onNavigate={(id) => id !== null && onWalk(id)}
                  actions={view.actions}
                  pin={
                    canPin ? (
                      <PinButton
                        pinned={pinned}
                        onToggle={() => onPin({ pinned: !pinned, width: pin.width }, pinnedWidth)}
                      />
                    ) : null
                  }
                  close={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={GRID_COPY.record.close}
                      title={GRID_COPY.record.close}
                      data-slot="record-panel-close"
                      onClick={onClose}
                    >
                      <XIcon aria-hidden="true" />
                    </Button>
                  }
                />
                {/* The body scrolls when the record is taller than its column: keyboard users reach it with Tab. */}
                <div
                  ref={takeBody}
                  data-slot="record-panel-body"
                  role="region"
                  aria-labelledby={titleId}
                  tabIndex={0}
                  className="min-h-0 flex-1 overflow-y-auto p-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                {footer}
                {leaveDialog}
              </FramePanel>
            </Frame>
          </aside>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
