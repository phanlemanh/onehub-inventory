"use client";

// Asking an owner from a row of Today (row ZL-5, decision 0104): the inbox's own box, beside the list in the record frame of the app
// (decision 0024) and on a phone in a sheet from the bottom. The question stands written; a person reads it, changes it and presses
// once. What was typed is asked about before it is dropped.
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";

import { BottomSheet, BottomSheetBody, BottomSheetFoot } from "@/components/candidate/bottom-sheet";
import { useLeaveAsk, useRecordLeave } from "@/components/candidate/data-region";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import type { AskMark } from "../../ask";
import { useDrafts, useTell } from "../inbox/drafts";
import { INBOX_COPY } from "../inbox/copy";
import { LeftResults, LeftWords, useLeftResults } from "../inbox/left-words";
import type { Ask } from "../inbox/press";
import { PERSON_COPY } from "../person/copy";
import { ZaloPeople } from "../person/people";
import { AskBody, hasBox, type Replying } from "./ask-body";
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
  /**
   * «frame»: in the record frame, which has the name, «Đóng» and the question before typed words are dropped. «sheet»: a sheet of its
   * own, on a phone.
   */
  place: "frame" | "sheet";
  /** Told its name, once the owner is known: the frame shows it. */
  onTitle?: (title: string) => void;
  onClose: () => void;
  /** With its task the message is stored and the drawer closes; without one nobody knows, and it stays. */
  onSent: (mark: AskMark, press: Placed) => void;
  /** The unit is no longer this person's, and nothing was stored. */
  onMoved: (tell: Tell) => void;
  /** Nothing was stored, and the drawer does not show it: it was closed, or is with another owner. */
  onRefused: (tell: Tell) => void;
  /** A suggestion was pressed (row ZL-6), so the row may be done: told once the drawer is gone, never while it is open. */
  onPressed: () => void;
  /** Where the focus goes when the sheet closes; the frame gives it back itself. */
  returnFocus: () => HTMLElement | null;
}

const RECORDS = /\/reply\/record$/;
/**
 * The doors of messages, with an ear at the one that records a result. The answer may come after the drawer was closed, when the
 * suggestion that asked says nothing any more, and Today has to know of it all the same; never the Today of another session.
 */
function useHeard(door: Ask | null, onPressed: () => void): Ask | null {
  const drafts = useDrafts();
  const drawer = useRef({ open: false, pressed: false });
  // As it was when the drawer opened: what it tells is told to the session it was opened in.
  const [tell] = useState(() => () => {
    if (drafts.held) onPressed();
  });
  useEffect(() => {
    const now = drawer.current;
    now.open = true;
    return () => {
      now.open = false;
      if (now.pressed) tell();
      now.pressed = false;
    };
  }, [tell]);
  return useMemo(() => {
    if (!door) return null;
    return async (path, method, body, outlives) => {
      const answer = await door<never>(path, method, body, outlives);
      if (RECORDS.test(path)) {
        if (drawer.current.open) drawer.current.pressed = true;
        else tell();
      }
      return answer;
    };
  }, [door, tell]);
}

/**
 * In the record frame its parts reach the edges as in the sheet, whose body has none of the padding of a record; above and below it
 * keeps the room of the ring around a control in focus, as the sheet's body does.
 */
const IN_FRAME = "-mx-4 -my-1 flex min-h-0 flex-1 flex-col overflow-y-auto py-1";

/** Mounted while it is open; its `key` is the unit. */
export function AskPanel({
  listing,
  sentence,
  place,
  onTitle,
  onClose,
  onSent,
  onMoved,
  onRefused,
  onPressed,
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
  /** A result is being changed over the drawer, or is on its way: closing the drawer would close that too. */
  const recording = useRef(false);
  const onBusy = useCallback((busy: boolean) => void (recording.current = busy), []);
  /**
   * Words are being typed about this unit, here or in a drawer opened since: they stay, and so does it. `but`: the owner whose words
   * were pressed and are of no use any more.
   */
  const typing = (but?: string) =>
    recording.current ||
    greets() ||
    drafts
      .left()
      .some(
        ({ key, unsure }) =>
          key.startsWith(`ask ${askBox(listing.id, "")}`) &&
          key !== `ask ${askBox(listing.id, but ?? "")}` &&
          !unsure,
      );
  const { asked, door, send, seek, choose, again } = useAsk(listing.id, {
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

  const heard = useHeard(door, onPressed);
  const replying = useMemo<Replying | null>(() => heard && { ask: heard, onBusy }, [heard, onBusy]);

  const { view, others } = asked;
  const contactId = view?.contactId ?? null;
  if (contactId && !owners.includes(contactId)) setOwners([...owners, contactId]);
  const words = view?.last?.text ?? sentence;
  useEffect(() => {
    if (contactId) drafts.renew(askBox(listing.id, contactId), "ask", words);
  }, [drafts, listing.id, contactId, words]);

  /** What closing now would drop, looked up as it is asked: a word typed draws nothing again here. */
  const typed = {
    get dirty() {
      return owners.some((owner) => drafts.loses(askBox(listing.id, owner), "ask")) || greets();
    },
    settle: true,
    question: FRAME_COPY.discard.title,
    why: FRAME_COPY.discard.why,
    confirm: FRAME_COPY.discard.discard,
    stay: FRAME_COPY.discard.stay,
    onLeave: putAway,
  };
  // The frame asks it for each way out of it, and there alone it is heard; the sheet asks for itself.
  useRecordLeave(typed);
  const close = () => ask(onClose, typed);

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
  /** What was changed in a suggestion of a conversation that is not to be read here any more. */
  const closedTalk = (others !== null && view?.talk.conversationId) || "";
  const leftResults = useLeftResults(closedTalk);
  /** Whom one can choose; one owner alone is chosen already, unless the drawer was with somebody else. */
  const choices = others ?? (view && view.owners.length > 1 ? view.owners : []);

  const name = view?.owners.find((owner) => owner.contactId === contactId)?.name;
  const title = name ? `${listing.name} · ${name}` : listing.name;
  const entitle = useEffectEvent((its: string) => onTitle?.(its));
  useEffect(() => entitle(title), [title]);
  const Body = place === "frame" ? "div" : BottomSheetBody;
  const body = (
    <Body
      data-slot="ask-panel"
      data-sends-out
      className={`gap-3 ${place === "frame" ? IN_FRAME : ""}`}
      onFocusCapture={(event) => noteField(event.target)}
    >
      <p className="px-4 text-xs text-muted-foreground">{listing.why}</p>
      {choices.length > 0 ? (
        <div className="shrink-0 overflow-x-auto px-4">
          <Tabs value={others ? null : contactId} onValueChange={(value) => choose(String(value))}>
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
          replying={replying}
          now={now}
          onSend={send}
          onSeek={seek}
          onRetry={() => void again()}
          onGreeting={onGreeting}
        />
      </ZaloPeople>
      {left.length + leftGreetings.length + leftResults.length > 0 ? (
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
          <LeftResults conversationId={closedTalk} />
        </div>
      ) : null}
    </Body>
  );
  if (place === "frame") return body;
  return (
    <BottomSheet open onClose={close} title={title} returnFocus={returnFocus}>
      {body}
      <BottomSheetFoot>
        <Button type="button" variant="outline" onClick={close}>
          {ASK_COPY.close}
        </Button>
      </BottomSheetFoot>
      {dialog}
    </BottomSheet>
  );
}
