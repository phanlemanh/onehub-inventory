"use client";

// Inside the drawer that asks an owner (row ZL-5): what was said last, and the box to ask in, or why nothing can be written here.
import { ArrowDownIcon, PhoneIcon, UnplugIcon } from "lucide-react";
import { Fragment } from "react";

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
import { blockSentence, dayName, expired, INBOX_COPY, lost, talkWith } from "../inbox/copy";
import { Entry } from "../inbox/entry";
import { lockSentence, STILL_THEM } from "../inbox/lock-copy";
import { Notice } from "../inbox/notice";
import type { Done } from "../inbox/use-inbox";
import { WriteBox } from "../inbox/write-box";
import { ASK_COPY, ownerLeft, refusedSentence } from "./copy";
import { askBox, type Asked } from "./use-ask";

const isWords = (entry: EntryView): entry is Words =>
  entry.kind === "in" || entry.kind === "out" || entry.kind === "note";
const never = async () => {};

/** Why nothing goes now though it could a moment ago: said in the place of the button, under words that stay. */
function insteadOf({ channel, talk }: AskView, now: Date): string | null {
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

export function AskBody({
  listingId,
  asked,
  now,
  onSend,
  onRetry,
}: {
  listingId: string;
  asked: Asked;
  now: Date;
  onSend: (contactId: string, text: string) => Promise<Done>;
  onRetry: () => void;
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
  return (
    <>
      <LastWords entries={talk.entries.filter(isWords)} name={name} now={now} />
      <div className="flex flex-col gap-2 px-4">
        {view.shared ? <p className="text-xs text-muted-foreground">{ASK_COPY.shared}</p> : null}
        {talk.lateNumber ? <Notice icon={PhoneIcon}>{STILL_THEM}</Notice> : null}
        {hasBox(asked, now) ? (
          <WriteBox
            key={contactId}
            conversationId={askBox(listingId, contactId)}
            name={name}
            blocked={instead !== null}
            onSend={(text) => onSend(contactId, text)}
            ask={{ instead, blank: ASK_COPY.blank, refused: refusedSentence }}
          />
        ) : (
          <Notice icon={UnplugIcon}>{whyNot(view, now)}</Notice>
        )}
      </div>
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

const writtenAt = (entry: Words) => (entry.kind === "in" ? entry.wroteAt : entry.at);

function LastWords({ entries, name, now }: { entries: Words[]; name: string; now: Date }) {
  if (entries.length === 0) return null;
  const days = entries.map((entry) => dayName(writtenAt(entry), now));
  return (
    // As high as a few messages on a phone, whose sheet has no height of its own; the rest of the panel beside a list.
    <div className="h-60 min-h-0 border-y bg-muted md:h-auto md:flex-1">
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
                      <Entry entry={entry} locked={false} resent onResend={never} />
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
  );
}
