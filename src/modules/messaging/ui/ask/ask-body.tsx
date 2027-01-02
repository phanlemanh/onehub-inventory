"use client";

// Inside the drawer that asks an owner (row ZL-5): what was said last, and the box to ask in, or why nothing can be written here.
import { ArrowDownIcon, PhoneIcon, UnplugIcon } from "lucide-react";
import { Fragment, useEffect, type ReactNode } from "react";

import { InDialog } from "@/components/candidate/form-dialog";
import { useOwnPress } from "@/components/candidate/own-press";
import { PaneState, PaneWaiting } from "@/components/candidate/pane-state";
import { TouchTarget } from "@/components/candidate/touch-target";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { Button } from "@/components/ui/button";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";

import type { AskView } from "../../ask";
import type { EntryView, Words } from "../../conversation";
import { Closed } from "../inbox/closed";
import { blockSentence, dayName, expired, INBOX_COPY, lost, talkWith } from "../inbox/copy";
import { useDraft } from "../inbox/drafts";
import { Entry } from "../inbox/entry";
import { LeftWords } from "../inbox/left-words";
import { lockSentence, STILL_THEM } from "../inbox/lock-copy";
import type { Lookup, Sought } from "../inbox/look-up";
import { useLookups } from "../inbox/lookup";
import { Notice } from "../inbox/notice";
import type { Ask } from "../inbox/press";
import type { Done } from "../inbox/use-inbox";
import { WriteBox } from "../inbox/write-box";
import { PERSON_COPY } from "../person/copy";
import { usePeople } from "../person/use-people";
import { ReplyBlock, ReplyPanel } from "../reply/reply-block";
import { useReply, type ReplyView } from "../reply/use-reply";
import { ASK_COPY, ownerLeft, refusedSentence } from "./copy";
import { OwnerBlock } from "./owner-block";
import { askBox, type Asked } from "./use-ask";

const isWords = (entry: EntryView): entry is Words =>
  entry.kind === "in" || entry.kind === "out" || entry.kind === "note";
const never = async () => undefined;

/** Why nothing goes now though it could a moment ago: said in the place of the button, under words that stay. */
function insteadOf({ channel, talk }: AskView, now: Date): string | null {
  // Whom nobody could write to with the connection either has no box that waits for it.
  if (!talk.waits) return null;
  if (talk.block === "lost") return lost(channel, now);
  return talk.block === "expired" ? expired(channel) : null;
}

/** The person may not write from here any more, whatever was read before. */
function endedBy(problem: Asked["problem"]): string | null {
  if (problem === "signed-out") return ASK_COPY.signedOut;
  if (problem === "forbidden") return ASK_COPY.forbidden;
  return problem === "not-found" ? INBOX_COPY.noLongerMine : null;
}

/** Whether the box for this owner is on the screen, with its button or with a line in its place. */
export function hasBox({ view, problem, others }: Asked, now: Date): boolean {
  if (view === null || others !== null) return false;
  return view.talk.block === null || (endedBy(problem) ?? insteadOf(view, now)) !== null;
}

/** Why this owner cannot be written to at all from here. */
function whyNot({ channel, talk }: AskView, now: Date): string {
  if (talk.block === "unit-moved") return INBOX_COPY.noLongerMine;
  if (talk.lock) return lockSentence(talk.lock);
  if (talk.conversationId === null && talk.block === "never-wrote") return INBOX_COPY.willWrite;
  return blockSentence(talk.block, channel, now, talk) ?? INBOX_COPY.cannotSend;
}

/** The suggestion under the owner's words (row ZL-6), as the drawer hears of it. */
export type Replying = {
  /** The doors of messages. */
  ask: Ask;
  /** Whether something of it is under way: a result on its way or not gone through, or the result panel open. */
  onBusy: (busy: boolean) => void;
};

export function AskBody({
  listingId,
  asked,
  replying,
  now,
  onSend,
  onSeek,
  onRetry,
  onGreeting,
}: {
  listingId: string;
  asked: Asked;
  replying: Replying | null;
  now: Date;
  /** `talk`: the conversation that is on the screen. */
  onSend: (contactId: string, talk: string | null, text: string) => Promise<Done>;
  /** Looks one number up for a conversation that was closed or locked. */
  onSeek: (what: Sought) => Promise<Lookup>;
  onRetry: () => void;
  /** A greeting was begun here, for this conversation. */
  onGreeting: (conversationId: string, contactId: string) => void;
}) {
  const { view, problem, others, numberless } = asked;
  const left = (name: string | null) =>
    ownerLeft(name, { others: others !== null && others.length > 0, numberless });
  const over = endedBy(problem);
  if (view === null) {
    if (others) return <Aside>{others.length > 0 ? left(null) : ASK_COPY.nobody}</Aside>;
    if (over) return <Aside>{problem === "signed-out" ? ASK_COPY.signIn : over}</Aside>;
    if (problem === null) return <PaneWaiting rows={2} />;
    return (
      <PaneState
        icon={UnplugIcon}
        title={INBOX_COPY.notFresh.title}
        action={
          <TouchTarget phoneOnly>
            <Button variant="outline" onClick={onRetry}>
              {FRAME_COPY.retry}
            </Button>
          </TouchTarget>
        }
      />
    );
  }
  const { talk, contactId } = view;
  const name = view.owners.find((owner) => owner.contactId === contactId)?.name ?? "";
  // What they wrote is no longer this person's to read here.
  if (others) return <Aside>{left(name)}</Aside>;
  const instead = over ?? insteadOf(view, now);
  const { conversationId, entries, replies } = talk;
  return (
    <>
      {conversationId !== null && replying ? (
        <LastWords
          key={conversationId}
          view={{ ...NO_REPLIES, ...replies, id: conversationId, entries }}
          about={listingId}
          replying={replying}
          onChanged={onRetry}
          name={name}
          now={now}
        />
      ) : null}
      <div className="flex flex-col gap-2 px-4">
        {view.shared ? <p className="text-xs text-muted-foreground">{ASK_COPY.shared}</p> : null}
        {talk.lateNumber ? <Notice icon={PhoneIcon}>{STILL_THEM}</Notice> : null}
        {hasBox(asked, now) ? (
          <WriteBox
            key={contactId}
            conversationId={askBox(listingId, contactId)}
            name={name}
            blocked={instead !== null}
            onSend={(text) => onSend(contactId, talk.conversationId, text)}
            ask={{
              ...{ instead, blank: ASK_COPY.blank, refused: refusedSentence },
              before: view.last?.delivery === "not-sent" ? view.last.text : undefined,
            }}
          />
        ) : null}
        <WayOn
          key={`way ${contactId}`}
          view={view}
          name={name}
          now={now}
          open={hasBox(asked, now)}
          onSeek={onSeek}
          onGreeting={onGreeting}
        />
      </div>
    </>
  );
}

/**
 * What there is instead of a box, or beside one the chat app would not take a message from any more: the lookup that opens a closed
 * conversation again, how the owner stands on the network and what one may do about it, or only why.
 */
function WayOn({
  view,
  name,
  now,
  open,
  onSeek,
  onGreeting,
}: {
  view: AskView;
  name: string;
  now: Date;
  open: boolean;
  onSeek: (what: Sought) => Promise<Lookup>;
  onGreeting: (conversationId: string, contactId: string) => void;
}) {
  const { talk, contactId, channel, zalo } = view;
  const lookups = useLookups(
    (of, phone) => onSeek({ contactId: of, phone }),
    (conversationId) => onSeek({ conversationId }),
  );
  const people = usePeople()?.[1];
  const box = people?.boxes[contactId];
  const greets = box?.conversationId;
  const [greeting] = useDraft(greets ?? "", "greeting");
  useEffect(() => {
    if (greets) onGreeting(greets, contactId);
  }, [greets, contactId, onGreeting]);

  const { block, lock, find } = talk;
  // As in the inbox: a lookup is offered again once there is another number, and what the last one came to is not about it.
  const { outdated } = lookups;
  const asksAgain = lock?.find !== undefined;
  const key = talk.conversationId ?? contactId;
  useEffect(() => {
    if (asksAgain) outdated(key);
  }, [asksAgain, outdated, key]);
  const closed = block === "locked" || block === "number-changed" || block === "old-account";
  // The chat app would not take the question, whoever wrote first: another look says how they stand now.
  const refused = view.last?.why === "refused";
  const known = Boolean(people?.offer && people.relations?.[contactId]);
  const shown = known && (open ? refused : !closed && block !== "unit-moved");
  let why: ReactNode = null;
  if (!open && closed)
    why = (
      <Closed
        view={{
          id: key,
          contactId,
          ...(lock && { lock }),
          ...(find && { find }),
        }}
        stop={whyNot(view, now)}
        channel={channel}
        dayHasRoom={zalo?.offer.lookRoom ?? true}
        lookups={lookups}
      />
    );
  else if (!open && !shown) why = <Notice icon={UnplugIcon}>{whyNot(view, now)}</Notice>;
  return (
    <>
      {why}
      {shown ? <OwnerBlock contactId={contactId} name={name} /> : null}
      <LeftWords
        name={PERSON_COPY.greeting}
        why={INBOX_COPY.leftWords}
        text={box && !box.sending && !shown && greeting !== box.opened ? greeting : ""}
      />
    </>
  );
}

function Aside({ children }: { children: string }) {
  return (
    <div className="px-4">
      <Notice icon={UnplugIcon}>{children}</Notice>
    </div>
  );
}

const NO_REPLIES = { keptUnits: [], recorded: [], unkept: [] };
const writtenAt = (entry: Words) => (entry.kind === "in" ? entry.wroteAt : entry.at);

/** What was said last, with the suggestion under the owner's words. Mounted once per conversation, as `useReply` asks. */
function LastWords({
  view,
  about,
  replying: { ask, onBusy },
  onChanged,
  name,
  now,
}: {
  view: ReplyView;
  /** The unit of the row. */
  about: string;
  replying: Replying;
  onChanged: () => void;
  name: string;
  now: Date;
}) {
  // No «Gửi lại» is drawn here, so there is nothing to hold.
  const { guard } = useOwnPress(null);
  const reply = useReply({ view, ask, about, onChanged });
  const { press, editing } = reply.state;
  const busy = press !== null || editing?.open === true;
  useEffect(() => {
    onBusy(busy);
    return () => onBusy(false);
  }, [busy, onBusy]);
  const entries = view.entries.filter(isWords);
  if (entries.length === 0) return null;
  const days = entries.map((entry) => dayName(writtenAt(entry), now));
  return (
    // What opens from here opens over the drawer, and brings the backdrop that a sheet over a sheet does not have.
    <InDialog value>
      {/* As high as a few messages on a phone, whose sheet has no height of its own; the rest of the panel beside a list.
          On a low screen it gives way first, down to a few lines, and then the drawer scrolls.
          The button back to the last words is as wide as a finger there (the rule of record-panel.tsx). */}
      <div className="h-60 min-h-24 border-y bg-muted max-md:[&_[data-slot=message-scroller-button]]:size-11 md:h-auto md:flex-1">
        <MessageScrollerProvider autoScroll defaultScrollPosition="end">
          <MessageScroller>
            <MessageScrollerViewport aria-label={talkWith(name)}>
              <MessageScrollerContent aria-relevant="additions text">
                {entries.map((entry, n) => (
                  <Fragment key={entry.id}>
                    {n === 0 || days[n] !== days[n - 1] ? (
                      <MessageScrollerItem>
                        <p className="px-3 pt-3 text-center text-xs text-muted-foreground">
                          {days[n]}
                        </p>
                      </MessageScrollerItem>
                    ) : null}
                    <MessageScrollerItem messageId={entry.id}>
                      <div className="px-3">
                        {/* The box under it is the one way to send from here. */}
                        <Entry entry={entry} locked={false} resent own={guard} onResend={never} />
                        {entry.kind === "in" ? (
                          <ReplyBlock reply={reply} under={entry.seq} now={now} />
                        ) : null}
                      </div>
                    </MessageScrollerItem>
                  </Fragment>
                ))}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton>
              <ArrowDownIcon aria-hidden />
              <span className="sr-only">{INBOX_COPY.newest}</span>
            </MessageScrollerButton>
          </MessageScroller>
        </MessageScrollerProvider>
      </div>
      <ReplyPanel reply={reply} />
    </InDialog>
  );
}
