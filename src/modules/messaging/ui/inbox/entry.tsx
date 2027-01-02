"use client";

// One entry of a conversation (row ZL-2). What the owner wrote is shown as text and nothing else: no markup, no link.
import { CircleAlertIcon, LockIcon, RotateCcwIcon, StickyNoteIcon } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";

import type { OwnPress } from "@/components/candidate/own-press";
import { Working } from "@/components/candidate/pane-state";
import { TouchTarget } from "@/components/candidate/touch-target";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import { Message, MessageContent, MessageFooter, MessageHeader } from "@/components/ui/message";
import { LABELS } from "@/generated/labels";
import { formatTime } from "@/lib/format";

import { usePermitted } from "@/modules/identity/ui";

import type { Words as WordsView } from "../../conversation";
import { CARD_WORDS } from "./card-copy";
import { CardLines, ComposeAgain, movedCodes } from "../sent/card-lines";
import { SENT_COPY } from "../sent/sent-copy";
import { useKnownPresses } from "../send/known-presses";
import {
  ASKED_ABOUT_GONE,
  askedByHolder,
  bodySentence,
  INBOX_COPY,
  notSentSentence,
  seeOnPhone,
} from "./copy";

// A message that did not go keeps the look of the others: red words on the store's red bubble are too faint to read here, and the
// sentence under it says what happened.
const LOOK = { in: "outline", out: "tinted", note: "outline" } as const;

export function Entry({
  entry,
  who,
  locked,
  resent,
  own,
  onResend,
  menu,
}: {
  entry: WordsView;
  /** Whoever writes, where a message has no words of its own; an owner when nothing is said. */
  who?: string | undefined;
  /** Nothing can be sent in this conversation now. */
  locked: boolean;
  /** The same words were sent again after this message. */
  resent: boolean;
  /** Of the whole list: what goes, or comes, moves the buttons of the others. */
  own: OwnPress["guard"];
  /**
   * The units of the message that are others now, when that kept it from going again (row ZL-8); «card-moved»: the unit an owner's
   * message carried is not what it was when this was written, so nothing went (row ZL-7).
   */
  onResend: (text: string) => Promise<readonly string[] | "card-moved" | undefined>;
  /** What else can be done with the line, beside its hour. */
  menu?: ReactNode;
}) {
  const [cardMoved, setCardMoved] = useState(false);
  const side = entry.kind === "in" ? "start" : "end";
  useKnownPresses(entry.kind === "out" ? [entry] : []);
  const failed =
    entry.kind === "out" && (entry.delivery === "not-sent" || entry.delivery === "unclear");
  const cards = (entry.kind === "out" && entry.cards) || [];
  const [others, setOthers] = useState<readonly string[]>([]);
  const asNow = cards.map((card) =>
    others.includes(card.listingId) ? { ...card, moved: "unit-changed" as const } : card,
  );
  // Nobody knows whether an unclear one went: its units are named only once the press found them changed.
  const moved = failed
    ? movedCodes(
        entry.delivery === "not-sent" ? asNow : asNow.filter((c) => others.includes(c.listingId)),
      )
    : [];
  const permitted = usePermitted();
  return (
    <Message align={side} data-kind={entry.kind}>
      <MessageContent>
        {entry.kind === "in" ? null : (
          <MessageHeader>
            <span className="flex min-w-0 items-center gap-1.5">
              {entry.kind === "note" ? (
                <>
                  <StickyNoteIcon className="size-3.5 shrink-0" aria-hidden />
                  <span className="shrink-0">{LABELS.InternalNote.pref} ·</span>
                </>
              ) : null}
              <span className="truncate" title={entry.author}>
                {entry.author}
              </span>
            </span>
          </MessageHeader>
        )}
        <Bubble align={side} variant={LOOK[entry.kind]}>
          <BubbleContent>
            <Words entry={entry} who={who} />
          </BubbleContent>
        </Bubble>
        <MessageFooter>
          <span className="flex items-center gap-1 tabular-nums">
            {formatTime(entry.kind === "in" ? entry.wroteAt : entry.at)}
            {entry.kind === "out" && entry.delivery === "sending" ? (
              <Working>{INBOX_COPY.sending}</Working>
            ) : null}
            {entry.kind === "out" && entry.delivery === "delivered"
              ? ` · ${INBOX_COPY.delivered}`
              : null}
          </span>
          {menu}
        </MessageFooter>
        {cards.length > 0 ? (
          <CardLines cards={cards} className="flex flex-col items-end gap-0.5 px-3 text-xs" />
        ) : null}
        {failed ? (
          <div className="flex max-w-5/6 flex-wrap items-center justify-end self-end gap-2 px-3 text-xs">
            <span className="flex items-start gap-1">
              <CircleAlertIcon className="mt-px size-3.5 shrink-0 text-destructive" aria-hidden />
              {[
                entry.delivery === "unclear" && INBOX_COPY.unclear,
                moved.length > 0 && SENT_COPY.moved(moved),
              ]
                .filter(Boolean)
                .join(" ") || notSentSentence(entry.why)}
            </span>
            {resent ? null : entry.ask && "gone" in entry.ask ? (
              <NotNow>{ASKED_ABOUT_GONE}</NotNow>
            ) : moved.length > 0 ? (
              // It would go with words that are no longer so: it is composed from what the units are now.
              <ComposeAgain entryId={entry.id} size="xs" />
            ) : entry.ask && "holder" in entry.ask ? (
              <NotNow>{askedByHolder(entry.ask.holder)}</NotNow>
            ) : cards.length > 0 && !permitted("sendListings") ? null : (
              <Resend
                locked={locked}
                own={own}
                onPress={async () => {
                  const end = await onResend(entry.text);
                  setCardMoved(end === "card-moved");
                  setOthers(end && end !== "card-moved" ? end : []);
                }}
              />
            )}
            {cardMoved && !resent ? (
              <p role="status" className="w-full text-right">
                {CARD_WORDS.stale}
              </p>
            ) : null}
          </div>
        ) : null}
      </MessageContent>
    </Message>
  );
}

function Words({ entry, who }: { entry: WordsView; who: string | undefined }) {
  if (entry.kind === "in" && entry.body !== "text")
    return (
      <span className="text-muted-foreground">
        {[bodySentence(entry.body, who), seeOnPhone(entry.body)].filter(Boolean).join(" ")}
      </span>
    );
  return (
    <>
      <span className="whitespace-pre-wrap">{entry.text}</span>
      {entry.kind === "in" && entry.cut ? (
        <span className="mt-1 block text-xs text-muted-foreground">{INBOX_COPY.cut}</span>
      ) : null}
    </>
  );
}

function NotNow({ children }: { children: string }) {
  return (
    <span className="flex items-start gap-1 text-muted-foreground">
      <LockIcon className="mt-px size-3.5 shrink-0" aria-hidden />
      {children}
    </span>
  );
}

function Resend({
  locked,
  own,
  onPress,
}: {
  locked: boolean;
  own: OwnPress["guard"];
  onPress: () => Promise<unknown>;
}) {
  const pressed = useRef(false);
  const [busy, setBusy] = useState(false);
  if (locked) return <NotNow>{INBOX_COPY.cannotResend}</NotNow>;
  const press = async () => {
    if (pressed.current) return;
    pressed.current = true;
    setBusy(true);
    try {
      await onPress();
    } finally {
      pressed.current = false;
      setBusy(false);
    }
  };
  return (
    <span className="contents" {...own}>
      <TouchTarget phoneOnly>
        <Button
          size="xs"
          variant="outline"
          disabled={busy}
          focusableWhenDisabled
          onClick={() => void press()}
        >
          <RotateCcwIcon aria-hidden />
          {INBOX_COPY.resend}
        </Button>
      </TouchTarget>
    </span>
  );
}
