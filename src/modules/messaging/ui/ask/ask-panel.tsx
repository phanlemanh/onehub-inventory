"use client";

// Asking an owner from a row of Today (row ZL-5, decision 0104): the frame of the call result panel with the inbox's own box inside. The
// question stands written; a person reads it, changes it and presses once. What was typed is asked about before it is dropped.
import { type CSSProperties, useCallback, useEffect, useState } from "react";

import { BottomSheet, BottomSheetFoot } from "@/components/candidate/bottom-sheet";
import { useLeaveAsk } from "@/components/candidate/data-region";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import type { AskMark } from "../../ask";
import { useDrafts, useTell } from "../inbox/drafts";
import { INBOX_COPY } from "../inbox/copy";
import { LeftWords } from "../inbox/left-words";
import { PERSON_COPY } from "../person/copy";
import { ZaloPeople } from "../person/people";
import { AskBody, hasBox } from "./ask-body";
import { ASK_COPY } from "./copy";
import { askBox, useAsk, type Placed } from "./use-ask";

const MINUTE_MS = 60_000;

/** Says how a press ended to whoever pressed, and to nobody once the session is another one: the answer may come after that. */
type Tell = ReturnType<typeof useTell>;

export interface AskPanelProps {
  /** `why`: what brought the unit to Today, as its row says it. */
  listing: { id: string; name: string; why: string };
  /** The question as the row's task writes it; the box follows it until a person changes a word. */
  sentence: string;
  /** «bottom» on a phone, «right» from 768. */
  side: "right" | "bottom";
  onClose: () => void;
  /** With its task the message is stored and the drawer closes; without one nobody knows, and it stays. */
  onSent: (mark: AskMark, press: Placed) => void;
  /** The unit is no longer this person's, and nothing was stored. */
  onMoved: (tell: Tell) => void;
  /** Nothing was stored, and the drawer does not show it: it was closed, or is with another owner. */
  onRefused: (tell: Tell) => void;
  /** Where the focus goes when the drawer closes. */
  returnFocus: () => HTMLElement | null;
}

/**
 * What a low screen has left between the name of the sheet, two lines of it, and its foot. The shared sheet of a phone grows with
 * what is in it, up past the top of the screen; from here on this part scrolls instead. With large text on a phone held sideways
 * nothing is left: then a few lines, and the name goes.
 */
const ASK_ROOM = { "--ask-room": "max(8rem, calc(100dvh - 12rem))" } as CSSProperties;

/** Mounted while it is open; its `key` is the unit. */
export function AskPanel({
  listing,
  sentence,
  side,
  onClose,
  onSent,
  onMoved,
  onRefused,
  returnFocus,
}: AskPanelProps) {
  const drafts = useDrafts();
  const tell = useTell();
  const [owners, setOwners] = useState<string[]>([]);
  const [greetings, setGreetings] = useState(() => drafts.greetingsOf(listing.id));
  const onGreeting = useCallback(
    (id: string, owner: string) => {
      drafts.greeted(listing.id, id, owner);
      setGreetings(drafts.greetingsOf(listing.id));
    },
    [drafts, listing.id],
  );
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), MINUTE_MS);
    return () => clearInterval(timer);
  }, []);
  const { ask, noteField, dialog } = useLeaveAsk(listing.id, true);

  /** Every box of this unit is put away; what nobody knows to be stored stays for the next time. */
  const putAway = () => {
    for (const owner of owners) drafts.close(askBox(listing.id, owner), "ask");
    for (const id of drafts.greetingsOf(listing.id).keys()) drafts.close(id, "greeting");
  };
  const leave = () => {
    putAway();
    onClose();
  };
  const greets = () =>
    [...drafts.greetingsOf(listing.id).keys()].some((id) => drafts.loses(id, "greeting"));
  /**
   * Words are being typed about this unit, here or in a drawer opened since: they stay, and so does it. `but`: the owner whose words
   * were pressed and are of no use any more.
   */
  const typing = (but?: string) =>
    greets() ||
    drafts
      .left()
      .some(
        ({ key, unsure }) =>
          key.startsWith(`ask ${askBox(listing.id, "")}`) &&
          key !== `ask ${askBox(listing.id, but ?? "")}` &&
          !unsure,
      );
  const { asked, send, seek, choose, again } = useAsk(listing.id, {
    onSent: (mark, press) => {
      onSent(mark, press);
      if (press.taskId && !typing()) leave();
    },
    // The drawer stays: nobody pressed anything, and the message stands in it.
    onHeard: onSent,
    onMoved: (to) => {
      onMoved(tell);
      if (!typing(to)) leave();
    },
    onRefused: () => onRefused(tell),
  });

  const { view, others } = asked;
  const contactId = view?.contactId ?? null;
  if (contactId && !owners.includes(contactId)) setOwners([...owners, contactId]);
  const words = view?.last?.text ?? sentence;
  useEffect(() => {
    if (contactId) drafts.renew(askBox(listing.id, contactId), "ask", words);
  }, [drafts, listing.id, contactId, words]);

  const close = () =>
    ask(leave, {
      dirty: owners.some((owner) => drafts.loses(askBox(listing.id, owner), "ask")) || greets(),
      settle: true,
      question: FRAME_COPY.discard.title,
      why: FRAME_COPY.discard.why,
      confirm: FRAME_COPY.discard.discard,
      stay: FRAME_COPY.discard.stay,
    });

  // Typed for somebody whose box is not on the screen and cannot be opened: theirs, to copy.
  const reachable = new Set((others ?? view?.owners ?? []).map((owner) => owner.contactId));
  if (contactId) reachable.delete(contactId);
  const left = owners.filter(
    (owner) =>
      (view !== null || others !== null) &&
      !reachable.has(owner) &&
      !(owner === contactId && hasBox(asked, now)) &&
      drafts.loses(askBox(listing.id, owner), "ask"),
  );
  // A greeting stands with its owner as long as they own the unit.
  const leftGreetings = [...greetings].filter(
    ([id, owner]) =>
      (view !== null || others !== null) &&
      !reachable.has(owner) &&
      !(owner === contactId && others === null) &&
      drafts.loses(id, "greeting"),
  );
  /** Whom one can choose; one owner alone is chosen already, unless the drawer was with somebody else. */
  const choices = others ?? (view && view.owners.length > 1 ? view.owners : []);

  const name = view?.owners.find((owner) => owner.contactId === contactId)?.name;
  return (
    <BottomSheet
      open
      onClose={close}
      title={name ? `${listing.name} · ${name}` : listing.name}
      side={side}
      returnFocus={returnFocus}
    >
      <div
        data-slot="ask-panel"
        data-sends-out
        className="flex min-h-0 -mb-1 flex-1 flex-col gap-3 overflow-y-auto pb-1 max-md:max-h-(--ask-room)"
        style={ASK_ROOM}
        onFocusCapture={(event) => noteField(event.target)}
      >
        <p className="px-4 text-xs text-muted-foreground">{listing.why}</p>
        {choices.length > 0 ? (
          <div className="shrink-0 overflow-x-auto px-4">
            <Tabs
              value={others ? null : contactId}
              onValueChange={(value) => choose(String(value))}
            >
              <TabsList variant="line">
                {choices.map((owner) => (
                  <TabsTrigger key={owner.contactId} value={owner.contactId}>
                    {owner.name}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
        ) : null}
        <ZaloPeople people={view?.zalo ?? null}>
          <AskBody
            listingId={listing.id}
            asked={asked}
            now={now}
            onSend={send}
            onSeek={seek}
            onRetry={() => void again()}
            onGreeting={onGreeting}
          />
        </ZaloPeople>
        {left.length + leftGreetings.length > 0 ? (
          <div className="flex flex-col gap-3 px-4 text-sm">
            {left.map((owner) => (
              <LeftWords
                key={owner}
                name={INBOX_COPY.message}
                why={INBOX_COPY.leftWords}
                text={drafts.read(`ask ${askBox(listing.id, owner)}`)}
              />
            ))}
            {leftGreetings.map(([id]) => (
              <LeftWords
                key={id}
                name={PERSON_COPY.greeting}
                why={INBOX_COPY.leftWords}
                text={drafts.read(`greeting ${id}`)}
              />
            ))}
          </div>
        ) : null}
      </div>
      <BottomSheetFoot>
        <Button type="button" variant="outline" onClick={close}>
          {ASK_COPY.close}
        </Button>
      </BottomSheetFoot>
      {dialog}
    </BottomSheet>
  );
}
