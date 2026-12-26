"use client";

// One conversation (row ZL-2): who it is with and whether it is done, what was said, and the box to write in.
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  CheckIcon,
  LockIcon,
  PanelRightIcon,
  PhoneIcon,
  RotateCcwIcon,
  UnplugIcon,
  UserXIcon,
} from "lucide-react";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "cn";

import { useOwnPress } from "@/components/candidate/own-press";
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

import {
  endsWithLookup,
  type ConversationView,
  type EntryView,
  type InboxView,
} from "../../conversation";
import { groupPhotos } from "../../photo-groups";
import { hasKeeper } from "../../places";
import { ASSIGN_COPY, assignedLine, claimLine, personName } from "./assign-copy";
import { PERSON_COPY } from "../person/copy";
import {
  blockSentence,
  dayName,
  INBOX_COPY,
  noFindSentence,
  talkWith,
  unitsLine,
  unsureSentence,
  whoWrites,
  wroteMeanwhile,
} from "./copy";
import { Entry } from "./entry";
import { Face } from "./face";
import { InChargeBox } from "./in-charge";
import { confirmedLine, lockSentence, STILL_THEM } from "./lock-copy";
import { InviteFoot, useInviting } from "./invite";
import { LeftWords } from "./left-words";
import { FindButton, FindStatus, type Lookups } from "./lookup";
import { Notice } from "./notice";
import { PhotoDoorsContext, type PhotoDoors } from "./photo-doors";
import { PhotoGroup } from "./photo-group";
import { nobodyKnows, type Ask } from "./press";
import type { Done } from "./use-inbox";
import { SenderStrip } from "./sender-strip";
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
  /** `carried`: the message carried the card of a unit, and so does this one. */
  resend: (entryId: string, text: string, carried: boolean) => Promise<Done>;
  saveNote: (text: string) => Promise<Done>;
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
        <MarkButton view={view} actions={actions} />
        {view.sender ? null : (
          <span className="hidden xl:block">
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
      <div className={unitsOpen ? "xl:hidden" : undefined}>
        <UnitStrip view={view} onOpen={() => onUnits(true)} />
      </div>
      <SenderStrip me={me} view={view} inbox={inbox} actions={actions} lookups={lookups} />
      {view.sender || kept ? null : (
        <div className="border-b px-3 py-2">
          <Notice icon={UserXIcon}>{ASSIGN_COPY.noKeeper}</Notice>
        </div>
      )}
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

const writtenAt = (entry: EntryView) => (entry.kind === "in" ? entry.wroteAt : entry.at);

function Said({ view, now, actions }: { view: ConversationView; now: Date; actions: TalkActions }) {
  // SP-3: «Gửi lại» of one message moves away as another goes, comes or ends, and that of the next is under the finger.
  const own = useOwnPress(
    [view.block, ...view.entries.map((e) => `${e.id} ${e.kind === "out" && e.delivery}`)].join(
      "\n",
    ),
  );
  const resend = async (entry: EntryView, text: string) => {
    own.shown();
    const carried = entry.kind === "out" && entry.card !== undefined;
    const end = await actions.resend(entry.id, text, carried);
    own.shown();
    // What the message carried reads otherwise now: said under it (row ZL-7).
    if (end.ok) return undefined;
    if (end.why === "card-moved" || end.why === "has-units") return "card-moved";
    notifyResult({
      message: nobodyKnows(end)
        ? unsureSentence(end.why, INBOX_COPY.resentUnsure)
        : INBOX_COPY.notResent,
    });
  };
  const { here } = useInviting(view);
  // Sent again, or written again: the same words went out after it, and the last of them says what became of them.
  const last = new Map(view.entries.map((entry) => [entry.kind === "out" && entry.text, entry.id]));
  const drawn = groupPhotos(view.entries);
  const days = drawn.map((one) =>
    dayName(one.kind === "photos" ? one.lines[0]!.wroteAt : writtenAt(one.entry), now),
  );
  return (
    <div className="min-h-0 flex-1 bg-muted">
      <MessageScroller>
        <MessageScrollerViewport aria-label={talkWith(personName(view))}>
          <MessageScrollerContent aria-relevant="additions text">
            {view.more ? <Older onPress={actions.older} /> : null}
            {drawn.map((one, n) => (
              <Fragment key={one.id}>
                {n === 0 || days[n] !== days[n - 1] ? (
                  <MessageScrollerItem>
                    <Centred>{days[n]}</Centred>
                  </MessageScrollerItem>
                ) : null}
                <MessageScrollerItem messageId={one.id}>
                  {one.kind === "photos" ? (
                    <div className="px-3">
                      <PhotoGroup lines={one.lines} units={view.myUnits ?? []} />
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
                        own={own.guard}
                        onResend={(text) => resend(one.entry, text)}
                      />
                    </div>
                  )}
                </MessageScrollerItem>
              </Fragment>
            ))}
            <div className="pb-3">
              {here ? <Centred>{INBOX_COPY.willWrite}</Centred> : null}
              {view.waiting ? <Centred>{INBOX_COPY.answeredElsewhere}</Centred> : null}
            </div>
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton>
          <ArrowDownIcon aria-hidden />
          <span className="sr-only">{INBOX_COPY.newest}</span>
        </MessageScrollerButton>
      </MessageScroller>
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
  // The block of the owner says itself why nobody can be invited; a lookup opens the other two again.
  const stop = lock
    ? lockSentence(lock)
    : here && !endsWithLookup(view.block)
      ? null
      : blockSentence(view.block, channel, now, view);
  // There when a new lookup opens the conversation again and this person may make it; whoever may not reads whom to ask instead.
  const findable = lock ? lock.find === "mine" : view.find !== undefined;
  const phones = lock ? 1 : (view.find?.phones ?? 0);
  const numbers = inbox?.owners.find((o) => o.contactId === view.contactId)?.phones ?? 0;
  const noFind = findable ? noFindSentence(channel, inbox?.dayHasRoom ?? true) : null;
  const search = lookups.of(lock ? view.id : (view.contactId ?? view.id));
  const offered = findable && !noFind && phones > 0;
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
      {stop ? (
        <Notice
          icon={UnplugIcon}
          action={
            offered ? (
              <FindButton
                search={search}
                onFind={() =>
                  void (lock || !view.contactId
                    ? lookups.lookUpHere(view.id)
                    : lookups.lookUp(view.contactId, phones))
                }
              />
            ) : lock?.call === "mine" ? (
              <Unlock
                conversationId={view.id}
                ask={actions.ask}
                now={now}
                offered={view.lock?.call === "mine"}
                onOpen={(open) => setCalling(open ? view.lock : undefined)}
                onChanged={() => void actions.refresh()}
              />
            ) : null
          }
        >
          {stop}
        </Notice>
      ) : null}
      {noFind ? (
        <Notice icon={LockIcon}>
          {noFind}
          {noFind === INBOX_COPY.dayFull ? ` ${INBOX_COPY.dayFullTomorrow}` : null}
        </Notice>
      ) : null}
      {findable && !noFind ? (
        <FindStatus
          search={search}
          phones={phones}
          offered={offered}
          instead={phones === 0 ? INBOX_COPY.noPhone : undefined}
        />
      ) : null}
      {view.lateNumber ? <Notice icon={PhoneIcon}>{STILL_THEM}</Notice> : null}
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
