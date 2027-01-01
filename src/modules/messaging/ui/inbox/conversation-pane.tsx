"use client";

// One conversation (row ZL-2): who it is with and whether it is done, what was said, and the box to write in.
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  CheckIcon,
  HourglassIcon,
  PanelRightIcon,
  PhoneIcon,
  RotateCcwIcon,
  UserXIcon,
} from "lucide-react";
import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "cn";

import { OWN_PRESS_MS, useOwnPress } from "@/components/candidate/own-press";
import { TouchTarget } from "@/components/candidate/touch-target";
import { notifyResult } from "@/components/templates/notify";
import { Button } from "@/components/ui/button";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
  useMessageScroller,
} from "@/components/ui/message-scroller";
import { formatMoney, formatTime, statusLabel } from "@/lib/format";

import { BUYER_COPY } from "../../buyer-copy";
import {
  endsWithLookup,
  type ConversationView,
  type EntryView,
  type InboxView,
} from "../../conversation";
import { groupPhotos, type PhotoLine } from "../../photo-groups";
import { hasKeeper, isOnlyBuyer } from "../../places";
import { ASSIGN_COPY, assignedLine, claimLine, personName } from "./assign-copy";
import { PERSON_COPY } from "../person/copy";
import { ReplyBlock, ReplyPanel } from "../reply/reply-block";
import { useReply } from "../reply/use-reply";
import {
  BUYER_INBOX,
  blockSentence,
  dayName,
  INBOX_COPY,
  talkWith,
  unitsLine,
  unsureSentence,
  whoWrites,
  wroteMeanwhile,
} from "./copy";
import { Closed } from "./closed";
import { useTell } from "./drafts";
import { Entry } from "./entry";
import { Face } from "./face";
import { InChargeBox } from "./in-charge";
import { confirmedLine, lockSentence, STILL_THEM } from "./lock-copy";
import { InviteFoot, useInviting } from "./invite";
import { useKeptNames } from "./kept-names";
import { LeftWords } from "./left-words";
import type { Lookups } from "./lookup";
import { MergeNotice } from "./merge-notice";
import { Notice } from "./notice";
import { PhotoDoorsContext, type PhotoDoors } from "./photo-doors";
import { PhotoGroup } from "./photo-group";
import { nobodyKnows, type Ask } from "./press";
import type { Carried, Done } from "./use-inbox";
import { SenderStrip } from "./sender-strip";
import { SideMenu, SideTag, type Placed } from "./side-tag";
import type { ChosenCard } from "./unit-card";
import { Unlock } from "./unlock";
import { AlsoHere } from "./viewers";
import { WriteBox, type Cards } from "./write-box";

export type TalkActions = {
  /** For the calls that a block of the conversation makes itself. */
  ask: Ask;
  send: (text: string, card?: ChosenCard) => Promise<Done>;
  readCard: Cards["read"];
  photos: PhotoDoors;
  resend: (entryId: string, text: string, carried?: Carried) => Promise<Done>;
  saveNote: (text: string) => Promise<Done>;
  /** Which side of a deal a line belongs to (row ZL-8a). */
  place: (entryId: string, side: Placed) => Promise<Done>;
  finish: () => Promise<Done>;
  reopen: () => Promise<Done>;
  older: () => Promise<void>;
  refresh: () => Promise<void>;
};

/** Mounted once per conversation: its `key` is the conversation. */
export function ConversationPane({
  me,
  view,
  inbox,
  now,
  actions,
  lookups,
  onBack,
  unitsOpen,
  onUnits,
}: {
  me: string;
  view: ConversationView;
  inbox: InboxView | null;
  now: Date;
  actions: TalkActions;
  lookups: Lookups;
  onBack: () => void;
  /** The column of units stands beside this, where the window has room for it. */
  unitsOpen: boolean;
  onUnits: (open: boolean) => void;
}) {
  const kept = hasKeeper(view) && !view.sender;
  const name = personName(view);
  const claim = claimLine(view.sender);
  // The view stops offering a lookup once a number was looked up; it offers one again when there is another number, whoever wrote it.
  const { outdated } = lookups;
  const asksAgain = view.sender?.find === true || view.lock?.find !== undefined;
  useEffect(() => {
    if (asksAgain) outdated(view.id);
  }, [asksAgain, outdated, view.id]);
  return (
    <MessageScrollerProvider autoScroll defaultScrollPosition="end">
      <header className="flex flex-wrap items-center gap-2 border-b px-3 py-2 md:flex-nowrap">
        <BackButton onBack={onBack} />
        <Face name={view.name} />
        <div className="flex min-w-0 flex-1 flex-col">
          {/* What is said of the number of somebody unknown is never cut off. */}
          <h2 className={cn("text-sm font-medium", !claim && "truncate")} title={name}>
            {[name, claim].filter(Boolean).join(" · ")}
          </h2>
          <p className="truncate text-xs text-muted-foreground tabular-nums empty:hidden">
            {kept || view.units.length > 0 ? unitsLine(view.units) : null}
          </p>
        </div>
        {/* A line of its own on a phone, where the name and two buttons leave no room beside them. */}
        <span className="order-last flex w-full min-w-0 md:order-none md:w-auto md:max-w-1/2">
          <InChargeBox talk={view} ask={actions.ask} onChanged={actions.refresh} />
        </span>
        {/* «Xong» is of the lines this person reads (row ZL-8a): without one there is nothing to be done with. */}
        {view.entries.length > 0 ? <MarkButton view={view} actions={actions} /> : null}
        {view.sender || isOnlyBuyer(view) ? null : (
          <span className="hidden xl:block xl:in-data-record-beside:hidden">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={unitsOpen ? INBOX_COPY.closeUnits : INBOX_COPY.openUnits}
              aria-expanded={unitsOpen}
              onClick={() => onUnits(!unitsOpen)}
            >
              <PanelRightIcon aria-hidden />
            </Button>
          </span>
        )}
      </header>
      {/* The column these two open is away while a record stands beside the conversation (inbox-screen.tsx). */}
      <div className={unitsOpen ? "xl:hidden" : "xl:in-data-record-beside:hidden"}>
        <UnitStrip view={view} onOpen={() => onUnits(true)} />
      </div>
      <SenderStrip me={me} view={view} inbox={inbox} actions={actions} lookups={lookups} />
      {view.sender || kept || isOnlyBuyer(view) ? null : (
        <div className="border-b px-3 py-2">
          <Notice icon={UserXIcon}>{ASSIGN_COPY.noKeeper}</Notice>
        </div>
      )}
      {view.beingRead ? (
        <div className="border-b px-3 py-2">
          <Notice icon={HourglassIcon}>{BUYER_COPY["side-waits"]}</Notice>
        </div>
      ) : null}
      <PhotoDoorsContext value={actions.photos}>
        <Said view={view} now={now} actions={actions} />
      </PhotoDoorsContext>
      <Foot view={view} inbox={inbox} now={now} actions={actions} lookups={lookups} />
    </MessageScrollerProvider>
  );
}

export function BackButton({ onBack }: { onBack: () => void }) {
  return (
    <span className="md:hidden">
      <TouchTarget>
        <Button variant="ghost" size="icon-sm" aria-label={INBOX_COPY.back} onClick={onBack}>
          <ArrowLeftIcon aria-hidden />
        </Button>
      </TouchTarget>
    </span>
  );
}

function MarkButton({ view, actions }: { view: ConversationView; actions: TalkActions }) {
  const pressed = useRef(false);
  const done = view.status === "done";
  const press = async () => {
    if (pressed.current) return;
    pressed.current = true;
    const end = await (done ? actions.reopen : actions.finish)();
    pressed.current = false;
    if (end.ok) return;
    notifyResult({
      message: end.why === "conflict" ? wroteMeanwhile(whoWrites(view)) : INBOX_COPY.notMarked,
    });
  };
  return (
    <TouchTarget phoneOnly>
      <Button variant="outline" size="sm" onClick={() => void press()}>
        {done ? <RotateCcwIcon aria-hidden /> : <CheckIcon aria-hidden />}
        {done ? INBOX_COPY.reopen : INBOX_COPY.done}
      </Button>
    </TouchTarget>
  );
}

/** The units of the owner in one line, where their column has no room or is closed. */
function UnitStrip({ view, onOpen }: { view: ConversationView; onOpen: () => void }) {
  if (view.keptUnits.length === 0) return null;
  return (
    <div data-slot="unit-strip" className="flex gap-2 overflow-x-auto border-b px-3 py-2">
      {view.keptUnits.map((unit) => (
        <TouchTarget key={unit.listingId} phoneOnly>
          <Button variant="outline" size="xs" onClick={onOpen}>
            <span className="tabular-nums">{unit.unitCode || INBOX_COPY.noCode}</span>
            <span className="font-normal text-muted-foreground tabular-nums">
              {unit.listPrice === null ? INBOX_COPY.noPrice : formatMoney(unit.listPrice)} ·{" "}
              {statusLabel(unit.status)}
            </span>
          </Button>
        </TouchTarget>
      ))}
    </div>
  );
}

/** As they came: a group is drawn in the order its photos were picked. */
const inOrder = (lines: readonly PhotoLine[]) => lines.toSorted((a, b) => a.seq - b.seq);

const carriedBy = (entry: EntryView): Carried | undefined =>
  entry.kind !== "out"
    ? undefined
    : entry.cards?.length
      ? "units"
      : entry.ask || entry.card
        ? "again"
        : undefined;
const isPlaced = (side: EntryView["side"]): side is Placed => side === "list" || side === "buyer";
const writtenAt = (entry: EntryView) => (entry.kind === "in" ? entry.wroteAt : entry.at);

/** For how long a list whose height changes without a pause starts the wait of «Gửi lại» again; the last wait comes on top of it. */
const HELD_MS = 3 * OWN_PRESS_MS;

/** How high the list of messages and the frame around it are, and where each message ends in it, wherever it is scrolled to. */
const placesIn = (box: HTMLElement | null) => {
  const list = box?.querySelector<HTMLElement>("[data-slot=message-scroller-content]");
  const ends = [...(list?.children ?? [])].map((line) =>
    line instanceof HTMLElement ? line.offsetTop + line.offsetHeight : 0,
  );
  return [box?.offsetHeight, list?.offsetHeight, ...ends].join(" ");
};

function Said({ view, now, actions }: { view: ConversationView; now: Date; actions: TalkActions }) {
  // SP-3: «Gửi lại» of one message moves away as another goes, comes or ends, and that of the next is under the finger.
  const own = useOwnPress(
    [view.block, ...view.entries.map((e) => `${e.id} ${e.kind === "out" && e.delivery}`)].join(
      "\n",
    ),
  );
  // So it does as a line comes or goes under the list («… cũng đang mở cuộc trò chuyện này»): the list is lower, and moves up.
  const box = useRef<HTMLDivElement>(null);
  /** Where everything stood as it was looked at last. */
  const stood = useRef("");
  const moved = useCallback(() => {
    const was = stood.current;
    stood.current = placesIn(box.current);
    return was !== stood.current;
  }, []);
  const { shown } = own;
  useEffect(() => {
    if (!box.current || typeof ResizeObserver === "undefined") return;
    moved();
    const frame = new ResizeObserver(() => {
      moved();
      shown();
    });
    frame.observe(box.current);
    // And as anything among the messages comes, goes or gets another height. While that never ends, the wait starts again for
    // `HELD_MS` and no longer: a button that takes no press at all is of no use to anybody.
    let began = -Infinity;
    let last = -Infinity;
    const changed = () => {
      moved();
      const now = performance.now();
      if (now - last >= OWN_PRESS_MS) began = now;
      last = now;
      if (now - began < HELD_MS) shown();
    };
    const lines = new ResizeObserver(changed);
    // One line can get as much higher as another gets lower: the list keeps its height, and the button moves all the same.
    const words = new MutationObserver(() => {
      if (placesIn(box.current) !== stood.current) changed();
    });
    const list = box.current.querySelector("[data-slot=message-scroller-content]");
    if (list) {
      lines.observe(list);
      words.observe(list, { childList: true, characterData: true, subtree: true });
    }
    // Asked for its newest message, the list takes itself there: nothing gets another size, and a press on «Gửi lại» meanwhile
    // is on whatever comes by. Scrolled by the person, it goes where they take it.
    const view = box.current.querySelector("[data-slot=message-scroller-viewport]");
    const scrolled = () => {
      if (view?.hasAttribute("data-autoscrolling")) changed();
    };
    view?.addEventListener("scroll", scrolled, { capture: true, passive: true });
    return () => {
      frame.disconnect();
      lines.disconnect();
      words.disconnect();
      view?.removeEventListener("scroll", scrolled, { capture: true });
    };
  }, [moved, shown]);
  // The browser tells of a height once a frame: a press may come after the list moved and before the word of it.
  const beforeTold = () => {
    if (stood.current && moved()) shown();
  };
  const guard: typeof own.guard = {
    ...own.guard,
    onPointerDownCapture: (e) => {
      beforeTold();
      own.guard.onPointerDownCapture(e);
    },
    onClickCapture: (e) => {
      beforeTold();
      own.guard.onClickCapture(e);
    },
  };
  const resend = async (entry: EntryView, text: string) => {
    own.shown();
    const end = await actions.resend(entry.id, text, carriedBy(entry));
    own.shown();
    // What the message carried reads otherwise now: said under it (rows ZL-7 and ZL-8).
    if (end.ok) return undefined;
    if (end.units) return end.units;
    const attaches = (entry.kind === "out" && entry.card) || view.myUnits?.length;
    if (end.why === "card-moved" || (end.why === "has-units" && attaches)) return "card-moved";
    notifyResult({
      message: nobodyKnows(end)
        ? unsureSentence(end.why, INBOX_COPY.resentUnsure)
        : INBOX_COPY.notResent,
    });
  };
  const { here } = useInviting(view);
  const reply = useReply({ view, ask: actions.ask, onChanged: () => void actions.refresh() });
  const tell = useTell();
  /** Placed by the buttons of this screen: they stay, so a wrong press is put right at once. Later the line's menu does it. */
  const [placed, setPlaced] = useState<ReadonlySet<string>>(new Set());
  const place = async (entry: EntryView, side: Placed) => {
    const end = await actions.place(entry.id, side);
    if (end.ok) return true;
    tell({
      message: end.why === "not-unclear" ? INBOX_COPY.sideOfMachine : INBOX_COPY.notPlaced,
    });
    return false;
  };
  /** Photos that stand together are placed together; the first that is not placed says why, and the rest are left as they are. */
  const placeAll = async (lines: readonly EntryView[], side: Placed) => {
    for (const line of lines) if (!(await place(line, side))) return false;
    return true;
  };
  const tag = async (lines: readonly EntryView[], side: Placed) => {
    // Before the answer: the line is read again before the press is over, and the buttons would go for a moment and come back.
    setPlaced((all) => new Set([...all, ...lines.map((line) => line.id)]));
    await placeAll(lines, side);
  };
  /** What stands beside the hour of these lines, and what stands under them: they are all of one side. */
  const sideOf = (lines: readonly EntryView[]) => {
    const { side } = lines[0]!;
    const at = writtenAt(lines.at(-1)!);
    const here = lines.some((line) => placed.has(line.id));
    return {
      menu:
        view.bothSides && isPlaced(side) && !here ? (
          <SideMenu side={side} at={at} onTag={(to) => placeAll(lines, to)} />
        ) : null,
      tag:
        side === "unclear" || (isPlaced(side) && here) ? (
          <SideTag side={side} at={at} onTag={(to) => tag(lines, to)} />
        ) : null,
    };
  };
  // Sent again, or written again: the same words went out after it, and the last of them says what became of them.
  const last = new Map(view.entries.map((entry) => [entry.kind === "out" && entry.text, entry.id]));
  const drawn = groupPhotos(view.entries);
  const names = useKeptNames(drawn);
  const days = drawn.map((one) =>
    dayName(one.kind === "photos" ? one.lines[0]!.wroteAt : writtenAt(one.entry), now),
  );
  return (
    // The list is as high as what stands in it, also where that is less than the screen: or its height would say nothing.
    <div
      ref={box}
      className="min-h-0 flex-1 bg-muted [&_[data-slot=message-scroller-content]]:min-h-0"
    >
      <MessageScroller>
        <MessageScrollerViewport aria-label={talkWith(personName(view))}>
          <MessageScrollerContent aria-relevant="additions text">
            {view.more ? <Older onPress={actions.older} /> : null}
            {drawn.map((one, n) => (
              <Fragment key={names[n]}>
                {n === 0 || days[n] !== days[n - 1] ? (
                  <MessageScrollerItem>
                    <Centred>{days[n]}</Centred>
                  </MessageScrollerItem>
                ) : null}
                <MessageScrollerItem messageId={one.id}>
                  {one.kind === "photos" ? (
                    <div className="px-3">
                      <PhotoGroup
                        lines={one.lines}
                        units={view.myUnits ?? []}
                        menu={sideOf(one.lines).menu}
                      />
                      {sideOf(one.lines).tag}
                      {inOrder(one.lines).map(({ id, seq }) => (
                        <ReplyBlock key={id} reply={reply} under={seq} now={now} />
                      ))}
                    </div>
                  ) : one.entry.kind === "assign" ? (
                    <Centred>
                      {assignedLine(one.entry.author, one.entry.to)} · {formatTime(one.entry.at)}
                    </Centred>
                  ) : one.entry.kind === "confirm" ? (
                    <Centred>
                      {confirmedLine(one.entry.author)} · {formatTime(one.entry.at)}
                    </Centred>
                  ) : (
                    <div className="px-3">
                      <Entry
                        entry={one.entry}
                        who={whoWrites(view)}
                        locked={view.block !== null}
                        resent={
                          one.entry.kind === "out" && last.get(one.entry.text) !== one.entry.id
                        }
                        own={guard}
                        onResend={(text) => resend(one.entry, text)}
                        menu={sideOf([one.entry]).menu}
                      />
                      {sideOf([one.entry]).tag}
                      {one.entry.kind === "in" ? (
                        <ReplyBlock reply={reply} under={one.entry.seq} now={now} />
                      ) : null}
                    </div>
                  )}
                </MessageScrollerItem>
              </Fragment>
            ))}
            <div className="pb-3">
              {here ? (
                <Centred>{(isOnlyBuyer(view) ? BUYER_INBOX : INBOX_COPY).willWrite}</Centred>
              ) : null}
              {view.waiting ? <Centred>{INBOX_COPY.answeredElsewhere}</Centred> : null}
            </div>
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton>
          <ArrowDownIcon aria-hidden />
          <span className="sr-only">{INBOX_COPY.newest}</span>
        </MessageScrollerButton>
      </MessageScroller>
      <ReplyPanel reply={reply} />
    </div>
  );
}

function Centred({ children }: { children: ReactNode }) {
  return <p className="px-3 pt-3 text-center text-xs text-muted-foreground">{children}</p>;
}

function Older({ onPress }: { onPress: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const press = async () => {
    if (busy) return;
    setBusy(true);
    await onPress();
    setBusy(false);
  };
  return (
    <div className="flex justify-center pt-3">
      <TouchTarget phoneOnly>
        <Button variant="outline" size="sm" onClick={() => void press()}>
          {INBOX_COPY.older}
        </Button>
      </TouchTarget>
    </div>
  );
}

function Foot({
  view,
  inbox,
  now,
  actions,
  lookups,
}: {
  view: ConversationView;
  inbox: InboxView | null;
  now: Date;
  actions: TalkActions;
  lookups: Lookups;
}) {
  const { scrollToEnd } = useMessageScroller();
  const channel = inbox?.channel ?? { state: "connected" as const };
  // The lock a dialog was opened for stands until that dialog is closed, whatever a colleague did meanwhile.
  const [calling, setCalling] = useState<typeof view.lock>();
  const lock = calling ?? view.lock;
  const { here, greeting, left, unsure } = useInviting(view);
  const ofBuyer = isOnlyBuyer(view);
  // The block of the person says itself why nobody can be invited; a lookup opens the other two again.
  const stop = lock
    ? lockSentence(lock)
    : here && !endsWithLookup(view.block)
      ? null
      : blockSentence(view.block, channel, now, { ...view, ofBuyer });
  const numbers = inbox?.owners.find((o) => o.contactId === view.contactId)?.phones ?? 0;
  /** The person's own words are the last ones: show them. */
  const thenShow =
    <Said extends unknown[]>(act: (...said: Said) => Promise<Done>) =>
    async (...said: Said) => {
      const end = await act(...said);
      if (end.ok) scrollToEnd();
      return end;
    };
  return (
    <div className="flex flex-col gap-2 border-t bg-background p-3">
      <Closed
        view={{ ...view, ...(lock && { lock }) }}
        stop={stop}
        channel={channel}
        dayHasRoom={inbox?.dayHasRoom ?? true}
        buyers={inbox?.buyers}
        ofBuyer={ofBuyer}
        lookups={lookups}
        instead={
          lock?.call === "mine" ? (
            <Unlock
              conversationId={view.id}
              name={personName(view)}
              ask={actions.ask}
              now={now}
              offered={view.lock?.call === "mine"}
              onOpen={(open) => setCalling(open ? view.lock : undefined)}
              onChanged={() => void actions.refresh()}
            />
          ) : null
        }
      />
      {view.lateNumber ? <Notice icon={PhoneIcon}>{STILL_THEM}</Notice> : null}
      {view.merged ? <MergeNotice merge={view.merged} /> : null}
      <AlsoHere conversationId={view.id} ask={actions.ask} />
      {here ? <InviteFoot view={view} phones={numbers} /> : null}
      <LeftWords
        name={PERSON_COPY.greeting}
        why={unsure ? INBOX_COPY.leftUnsure : INBOX_COPY.leftWords}
        text={left}
      />
      {greeting ? null : (
        <WriteBox
          conversationId={view.id}
          name={personName(view)}
          who={whoWrites(view)}
          blocked={view.block !== null}
          cards={view.myUnits && { units: view.myUnits, read: actions.readCard }}
          onSend={thenShow(actions.send)}
          onNote={thenShow(actions.saveNote)}
        />
      )}
    </div>
  );
}
