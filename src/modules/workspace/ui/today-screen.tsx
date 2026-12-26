"use client";

// The Today screen (row 14, hom-nay), the reference screen of the «Trang chủ» page family (design/patterns/trang-chu.md):
// the fresh-stock line above the «Gọi chỉnh giá» frame, one row per unit to call, and the call result panel of the
// listings module. Saving a result works the list out again with the list's own rule, so the line and the frame's count
// move together (AC-12).
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { TouchTarget } from "@/components/candidate/touch-target";
import { usePhoneLayout } from "@/components/candidate/use-phone-layout";
import {
  FramedList,
  type FramedListEmpty,
  type FramedListRow,
} from "@/components/candidate/framed-list";
import { notifyResult } from "@/components/templates/notify";
import { PageHeader } from "@/components/templates/page-header";
import { PageState } from "@/components/templates/page-state";
import { Button } from "@/components/ui/button";
import type { ConceptCode } from "@/generated/labels";
import type { Listing } from "@/generated/ontology";
import { label } from "@/modules/company-config";
import { useOwnerDoor } from "@/modules/contacts/ui";
import { PermittedAction } from "@/modules/identity/ui";
import {
  vnDay,
  type ListingSaveDoor,
  type TodayData,
  type TodayItem,
  type TodayQueue,
  type TodayReminder,
} from "@/modules/listings";
import { CallResultPanel, useLastCalls, type CallOutcome } from "@/modules/listings/ui";

import type { AsksView } from "@/modules/messaging";
import { AskPanel, type AskDoor } from "@/modules/messaging/ui";

import { byAsk } from "../ask-order";
import { askSentenceFor } from "../ask-sentences";
import { forgetCall, keepCall, keptCall, useKeptCall, type CallChoice } from "./call-session";
import { TODAY_COPY as C, resultLine, waitingLine, waitingReason, type Word } from "./today-copy";
import { dialInBrowser, startCall, useOnline } from "./today-phone";
import { todayRow, unitNameOf } from "./today-row";
import { afterReminderCall, afterReveal, afterSave } from "./today-state";
import { useAsks, type AskEnd } from "./use-asks";

/** What the page gives the screen: the list, a person who is not a list agent, a read that failed, or one on its way. */
export type TodayState =
  | { kind: "ready"; data: TodayData }
  | { kind: "not-list-agent" }
  | { kind: "unreadable" }
  | { kind: "loading" };

/** Rows of the waiting frame (ST-today-loading): five, in the list's own place. */
/** The type of the result line, shared with its invisible stand-in in the waiting frame. */
const RESULT_TYPE = "text-sm font-medium text-foreground";
const WAITING_ROWS = 5;

/**
 * The waiting frame: the list's frame with five grey rows, shown only after a second (design/states.md). Above it an
 * invisible line of the result's own type keeps the frame where the list will stand, so nothing moves when it arrives.
 */
function Waiting({ title }: { title: string }) {
  return (
    <div className="onehub-reveal-after-1s flex flex-col gap-6" aria-hidden="true">
      <p className={`invisible ${RESULT_TYPE}`}>&nbsp;</p>
      <FramedList slot="today-waiting" title={title} rows={[]} waiting={WAITING_ROWS} />
    </div>
  );
}

export interface TodayScreenProps {
  state: TodayState;
  /** The company's own words for concepts (row 7e). */
  overrides?: Partial<Record<ConceptCode, string>>;
  /** Where the empty state's link to the inventory goes. */
  inventoryHref?: string;
  /** The save door of the call result panel; tests pass a fake one. */
  door?: ListingSaveDoor;
  /** Where «Gọi» sends the tel: link; the browser's own unless a test gives another. */
  dial?: (href: string) => void;
  /**
   * Row ZL-5: what became of the questions sent from here, and which units can be written about. Null when the page could not
   * read it; absent on the sample company, which has no messages.
   */
  asks?: AsksView | null | undefined;
  /** The brokerage's name, for the question already written. */
  company?: string | undefined;
}

/** The unit whose owner is being written to, kept with the session it was opened in. */
type Messaged = {
  door: AskDoor | null;
  id: string;
  /** As its row said it last, and where that stood: the drawer stays with what is typed in it when the unit leaves the list. */
  last?: TodayItem | TodayReminder;
  place?: number;
};

function reasonOf(item: TodayItem): string {
  return item.reason === "never-confirmed" ? C.neverConfirmed : C.priceHeld(item.heldDays ?? 0);
}

/** What an empty frame says: what happened, then why with the one link out (design/language.md). */
function emptyOf(title: string, why: string, href: string, w: Word): FramedListEmpty {
  return {
    title,
    why: (
      <>
        {why} <Link href={href}>{C.openInventory(w)}</Link>
      </>
    ),
  };
}

export function TodayScreen({
  state,
  overrides,
  inventoryHref = "/inventory",
  door,
  dial = dialInBrowser,
  asks: first,
  company = "",
}: TodayScreenProps) {
  const router = useRouter();
  const w: Word = useMemo(() => (code: ConceptCode) => label(code, { overrides }), [overrides]);
  const [queue, setQueue] = useState(state.kind === "ready" ? state.data.queue : null);
  const [from, setFrom] = useState(state);
  const calls = useLastCalls();
  const [active, setActive] = useState<Listing | null>(null);
  // DT-3: which frame the open panel was opened from, so its save is worked out by that frame's own rule.
  const [fromReminders, setFromReminders] = useState(false);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const focusTo = useRef<string | null>(null);
  // The phone (below 768, AC-7): «Gọi» reveals and dials; the call in progress is kept for the tab (call-session.ts).
  const phone = usePhoneLayout();
  const online = useOnline();
  const owners = useOwnerDoor();
  const [noPhone, setNoPhone] = useState<ReadonlySet<string>>(() => new Set());
  const [calling, setCalling] = useState<string | null>(null);
  const [callProblem, setCallProblem] = useState<string | null>(null);
  const [firstChoice, setFirstChoice] = useState<CallChoice | null>(null);
  // Row ZL-5: what became of the questions, and the unit whose owner is being written to.
  const messageButtons = useRef(new Map<string, HTMLButtonElement>());
  const [opened, setOpened] = useState<Messaged | null>(null);
  /** No row says how the question about this unit ended. */
  const ended = (unitCode: string, end: AskEnd) => {
    if (end !== "went") notifyResult({ message: C[end](unitCode, w) });
    router.refresh();
  };
  const asks = useAsks(first, ended);
  // Row ZL-6: where the row stood whose drawer recorded something, for the focus when a new read takes it off the list.
  const recordedAt = useRef<{ id: string; place: number } | null>(null);
  /** The drawer of another person, or of another brokerage, is nobody's here. */
  const messaging = opened?.door === asks.door ? opened : null;
  const session = useRef(asks.door);
  useEffect(() => void (session.current = asks.door), [asks.door]);
  const asked = useRef(new Set<string>());
  const revealed = useRef<{ id: string; at: string } | null>(null);

  // A new read from the server (a refresh) replaces what the screen holds.
  if (from !== state) {
    setFrom(state);
    setQueue(state.kind === "ready" ? state.data.queue : null);
  }

  // The list as it stands when an answer comes, not as it was when its call was sent.
  const queueNow = useRef(queue);
  useEffect(() => {
    queueNow.current = queue;
  }, [queue]);

  // After the panel closes, the focus goes back to the row's button, or to the next row when the unit left the list.
  useEffect(() => {
    if (active !== null || focusTo.current === null) return;
    buttons.current.get(focusTo.current)?.focus();
    focusTo.current = null;
  }, [active, queue]);

  useEffect(() => {
    const from = recordedAt.current;
    if (from === null || queue === null) return;
    recordedAt.current = null;
    // Whoever is somewhere else by now stays there.
    if (document.activeElement !== null && document.activeElement !== document.body) return;
    const rows = document.querySelectorAll<HTMLElement>("[data-listing]");
    const next = rows[Math.min(from.place, rows.length - 1)]?.dataset.listing ?? "";
    (
      messageButtons.current.get(from.id) ??
      messageButtons.current.get(next) ??
      buttons.current.get(next) ??
      document.querySelector("main")
    )?.focus();
  }, [queue]);

  // A call kept by this tab opens its panel again after a reload, with the choice made so far (AC-7). Checked once,
  // when the tab's storage can first be read; later the panel's own open and close decide.
  const kept = useKeptCall();
  const [restored, setRestored] = useState(false);
  if (!restored && kept !== undefined && queue !== null) {
    setRestored(true);
    const item = kept ? queue.items.find((i) => i.listing.id === kept.listingId) : undefined;
    const reminder = kept
      ? queue.reminders?.items.find((i) => i.listing.id === kept.listingId)
      : undefined;
    setFromReminders(!item && reminder !== undefined);
    if (item ?? reminder) {
      setFirstChoice(kept?.choice ?? null);
      setActive((item ?? reminder)!.listing);
    }
  }

  // On a phone, whether each unit has an owner's number, so its card says so before the tap (ST-today-chua-co-so). The
  // owners' list gives the last digits only: nothing is revealed and no number reaches the page.
  useEffect(() => {
    if (phone !== true || owners === null || queue === null) return;
    for (const item of [...queue.items, ...(queue.reminders?.items ?? [])]) {
      const id = item.listing.id;
      if (asked.current.has(id)) continue;
      asked.current.add(id);
      void owners.list(id).then((read) => {
        if (read !== null && read !== "forbidden" && read.owners.length === 0)
          setNoPhone((s) => new Set(s).add(id));
      });
    }
  }, [phone, owners, queue]);

  const header = <PageHeader title={w("Today")} />;

  if (state.kind === "loading")
    return (
      <div className="flex flex-col gap-6" data-state="loading" aria-busy="true">
        {header}
        <Waiting title={C.list} />
      </div>
    );

  if (state.kind === "unreadable")
    return (
      <div className="flex flex-col gap-6" data-state="error">
        {header}
        <PageState kind="error" onRetry={() => router.refresh()} />
      </div>
    );

  if (state.kind === "not-list-agent" || queue === null)
    return (
      <div className="flex flex-col gap-6" data-state="not-list-agent">
        {header}
        <FramedList
          slot="today-list"
          title={C.list}
          rows={[]}
          empty={emptyOf(C.notListAgent(w), C.notListAgentWhy, inventoryHref, w)}
        />
      </div>
    );

  const line = resultLine(queue.held, queue.due, w);

  /**
   * The list once a call is saved, worked out from the one on the screen when the answer comes: another call may have been
   * saved since, or the page read again (row NQ-B). The unit is the one the sheet sent, not the one open by now, and the
   * focus moves only while that sheet is open.
   */
  function done(outcome: CallOutcome, still?: boolean) {
    if (outcome.kind === "no-answer") return;
    void asks.again();
    const today = vnDay(new Date());
    // DT-3: a call saved from the reminder frame has one outcome of the unit's status; a call nobody answered leaves the
    // unit where it is (Hỏi-3).
    const reminder = outcome.kind === "called";
    const after = (q: TodayQueue) =>
      outcome.kind === "called"
        ? afterReminderCall(q, outcome.listing, outcome.outcome !== "NoAnswer", today)
        : afterSave(q, outcome.listing, today);
    setQueue((q) => q && after(q));
    if (!still || queueNow.current === null) return;
    const rows = (q: TodayQueue) => (reminder ? (q.reminders?.items ?? []) : q.items);
    const { id } = outcome.listing;
    const at = rows(queueNow.current).findIndex((i) => i.listing.id === id);
    const next = rows(after(queueNow.current));
    const stays = next.some((i) => i.listing.id === id);
    focusTo.current = (stays ? id : next[Math.min(at, next.length - 1)]?.listing.id) ?? null;
  }

  async function call(l: Listing, reminder = false) {
    setFromReminders(reminder);
    setCallProblem(null);
    keepCall({ listingId: l.id, choice: null });
    if (!noPhone.has(l.id)) {
      setCalling(l.id);
      const started = await startCall(l.id, {
        door: owners,
        online: () => navigator.onLine,
        dial,
        now: () => new Date(),
      });
      setCalling(null);
      if (started.kind === "offline") return forgetCall();
      if (started.kind === "no-phone") setNoPhone((s) => new Set(s).add(l.id));
      if (started.kind === "failed") setCallProblem(C.revealFailed);
      if (started.kind === "dialled") revealed.current = { id: l.id, at: started.at };
    }
    setFirstChoice(null);
    setActive(l);
  }

  function closed(l: Listing) {
    focusTo.current ??= l.id;
    forgetCall();
    // A number revealed from this card: the card takes its mark and moves down as the panel closes (AC-11).
    const shown = revealed.current;
    revealed.current = null;
    if (shown !== null && shown.id === l.id)
      setQueue((q) => (q === null ? q : afterReveal(q, shown.id, shown.at, vnDay(new Date()))));
    setActive(null);
  }

  const phoneButton = (l: Listing, name: string, reminder = false) => {
    const none = noPhone.has(l.id);
    const text = !online ? C.needNetwork : none ? C.noPhone(w) : C.call;
    // The row's one button, outline as on the wide screen: a list of solid buttons breaks the one main button of a
    // screen (the rule «hai nut chinh» of tests/e2e/may-giu-nut.spec.ts; the family's slot one-button, trang-chu.md).
    // A finger's 44 px spill past the button, so the row is no taller for them.
    return (
      <TouchTarget spill>
        <Button
          variant="outline"
          size="sm"
          aria-label={`${text} · ${name}`}
          disabled={!online || calling !== null}
          aria-busy={calling === l.id || undefined}
          ref={(el) => {
            if (el) buttons.current.set(l.id, el);
            else buttons.current.delete(l.id);
          }}
          onClick={() => void call(l, reminder)}
        >
          {text}
        </Button>
      </TouchTarget>
    );
  };

  const wideButton = (l: Listing, name: string, reminder = false) => (
    <Button
      variant="outline"
      size="sm"
      aria-label={`${C.record(w)} · ${name}`}
      ref={(el) => {
        if (el) buttons.current.set(l.id, el);
        else buttons.current.delete(l.id);
      }}
      onClick={() => {
        setFromReminders(reminder);
        setFirstChoice(null);
        setActive(l);
      }}
    >
      {C.record(w)}
    </Button>
  );

  const marks = asks.view?.marks ?? {};
  const reach = asks.view?.zalo ? asks.view.reach : [];

  const messageButton = (l: Listing, name: string) => (
    <PermittedAction action="sendMessage">
      <TouchTarget spill>
        <Button
          variant="outline"
          size="sm"
          aria-label={`${C.message} · ${name}`}
          ref={(el) => {
            if (el) messageButtons.current.set(l.id, el);
            else messageButtons.current.delete(l.id);
          }}
          onClick={() => setOpened({ door: asks.door, id: l.id })}
        >
          {C.message}
        </Button>
      </TouchTarget>
    </PermittedAction>
  );

  const rowControl = (l: Listing, reminder = false) => {
    const name = unitNameOf(l);
    const present = (
      <PermittedAction action="updateListing">
        {phone === true ? phoneButton(l, name, reminder) : wideButton(l, name, reminder)}
      </PermittedAction>
    );
    if (reach.length === 0) return present;
    const message = reach.includes(l.id) ? messageButton(l, name) : null;
    // As wide on every row, so that the reasons keep one column whether a row has the second button or not.
    return (
      <span className="flex items-center gap-2 @2xl:min-w-44 @2xl:justify-end">
        {phone === true ? present : message}
        {phone === true ? message : present}
      </span>
    );
  };

  const rows: FramedListRow[] = byAsk(queue.items, marks).map((item) =>
    todayRow({
      ask: marks[item.listing.id],
      listing: item.listing,
      why: reasonOf(item),
      tone: item.reason === "never-confirmed" ? "secondary" : "warning-light",
      revealedAt: item.revealedAt,
      phone: phone === true,
      control: rowControl(item.listing),
      w,
    }),
  );

  // DT-3: the reminder frame's rows, in the same shape as the list's: the unit, why it is here, one button.
  const reminderRows: FramedListRow[] = byAsk<TodayReminder>(
    queue.reminders?.items ?? [],
    marks,
  ).map((item) =>
    todayRow({
      ask: marks[item.listing.id],
      listing: item.listing,
      why: waitingReason(item.status, item.days, w),
      tone: "warning-light",
      revealedAt: item.revealedAt,
      phone: phone === true,
      control: rowControl(item.listing, true),
      w,
    }),
  );
  const drawn = [
    ...byAsk(queue.items, marks),
    ...byAsk<TodayReminder>(queue.reminders?.items ?? [], marks),
  ];
  const place = drawn.findIndex((item) => item.listing.id === messaging?.id);
  const listed = drawn[place];
  if (messaging && listed && (listed !== messaging.last || place !== messaging.place))
    setOpened({ ...messaging, last: listed, place });
  const messaged = listed ?? messaging?.last ?? null;
  /** Its own row's button; that of the row that took its place, once the unit left the list; the first thing to press on the page when none is left. */
  const afterMessage = (id: string) => {
    const next = drawn[Math.min(messaging?.place ?? 0, drawn.length - 1)]?.listing.id ?? "";
    return (
      messageButtons.current.get(id) ??
      messageButtons.current.get(next) ??
      buttons.current.get(next) ??
      document.querySelector("main")
    );
  };
  const codeOf = (l: Listing) => l.unitNumber ?? unitNameOf(l);
  /** How a press ended whose answer comes to the drawer: also once it is closed, and never in another session. */
  const told = (end: AskEnd) => {
    if (messaged && session.current === asks.door) ended(codeOf(messaged.listing), end);
  };

  const waiting = queue.reminders
    ? waitingLine(queue.reminders.kept, queue.reminders.asked, w)
    : null;

  return (
    <div className="flex flex-col gap-6" data-state={queue.due > 0 ? "ready" : "empty"}>
      {header}
      {line || waiting ? (
        // One row at the head (trang-chu.md, result-line): the reminder measure stands beside the fresh-stock line, so
        // the list stays where the waiting frame kept its place.
        <div className="flex flex-wrap items-baseline gap-x-2">
          {line ? (
            <p data-slot="today-result" className={RESULT_TYPE}>
              {line}
            </p>
          ) : null}
          {line && waiting ? (
            <span aria-hidden="true" className="text-sm text-muted-foreground">
              ·
            </span>
          ) : null}
          {waiting ? (
            <p data-slot="today-waiting-result" className={RESULT_TYPE}>
              {waiting}
            </p>
          ) : null}
        </div>
      ) : null}
      {callProblem ? (
        <p data-slot="today-call-problem" role="status" className="text-sm text-destructive">
          {callProblem}
        </p>
      ) : null}
      <FramedList
        slot="today-list"
        title={C.list}
        count={C.count(queue.due, w)}
        rows={rows}
        controlWidth={reach.length > 0 ? "fit" : "fixed"}
        empty={emptyOf(C.empty(w), C.emptyWhy, inventoryHref, w)}
      />
      {reminderRows.length > 0 ? (
        <FramedList
          slot="today-reminders"
          title={C.waitingList(w)}
          count={C.count(reminderRows.length, w)}
          rows={reminderRows}
          controlWidth={reach.length > 0 ? "fit" : "fixed"}
        />
      ) : null}
      {active ? (
        <PermittedAction action="updateListing">
          <CallResultPanel
            listing={active}
            unitName={unitNameOf(active)}
            words={w}
            open
            door={door}
            calls={calls}
            // The reminder frame saves a call with the outcomes of the unit's status (DT-2's table); «Gọi chỉnh giá»
            // keeps row 14's four choices.
            writes={fromReminders ? "call" : "change"}
            side={phone === true ? "bottom" : "right"}
            initialChoice={firstChoice}
            onChoice={(choice) => {
              if (keptCall()?.listingId === active.id) keepCall({ listingId: active.id, choice });
            }}
            onClose={() => closed(active)}
            onDone={done}
          />
        </PermittedAction>
      ) : null}
      {messaged ? (
        <AskPanel
          key={messaged.listing.id}
          listing={{
            id: messaged.listing.id,
            name: codeOf(messaged.listing),
            why:
              "status" in messaged
                ? waitingReason(messaged.status, messaged.days, w)
                : reasonOf(messaged),
          }}
          // No stored listing says yet that it is let: every unit is asked about as one for sale (decision 0104).
          sentence={askSentenceFor(messaged, company, "sale")}
          side={phone === true ? "bottom" : "right"}
          // An answer may come after the drawer was closed, when another unit has it.
          onClose={() => setOpened((now) => (now?.id === messaged.listing.id ? null : now))}
          onSent={(mark, press) => {
            const { listing: l } = messaged;
            asks.sent(l.id, mark, { listingId: l.id, unitCode: codeOf(l), ...press });
          }}
          onMoved={() => told("moved")}
          onRefused={() => told("notSent")}
          onPressed={() => {
            if (session.current !== asks.door) return;
            recordedAt.current = { id: messaged.listing.id, place: messaging?.place ?? 0 };
            router.refresh();
          }}
          returnFocus={() => afterMessage(messaged.listing.id)}
        />
      ) : null}
    </div>
  );
}
