"use client";

// Where a person writes to an owner, or a note for the brokerage (row ZL-2). One press is one message (SP-3); what was
// written is never lost, and the text of one pane is never in the other.
import { LockIcon, SendHorizontalIcon, StickyNoteIcon } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { useOwnPress } from "@/components/candidate/own-press";
import { TouchTarget } from "@/components/candidate/touch-target";
import { notifyResult } from "@/components/templates/notify";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LABELS } from "@/generated/labels";
import { withCard } from "@/modules/sharing";

import { LIMITS } from "../../service-protocol";
import { CARD_WORDS, goneSentence, goneWhy, reasonOf } from "./card-copy";
import { inTalkWith, INBOX_COPY, placeholder, sentFrom, unsureSentence } from "./copy";
import { useCard, useComingCard, useDraft, useDrafts, useLostPress, type Pane } from "./drafts";
import { nobodyKnows } from "./press";
import { AttachUnit, CardOnBox, type CardUnit, type ChosenCard } from "./unit-card";
import type { Done } from "./use-inbox";

/** The units whose card a person may put beside the words, and how one is read (row ZL-7). */
export type Cards = {
  units: CardUnit[];
  read: (listingId: string) => Promise<{ ok: true; card: ChosenCard } | { ok: false; why: string }>;
};

/** What went out leaves the box; words added while it was being stored stay. */
const without = (sent: string) => (now: string) =>
  now.startsWith(sent) ? now.slice(sent.length).trimStart() : now;

/** Mounted once per conversation: its `key` is the conversation. */
export function WriteBox({
  conversationId,
  name,
  who,
  blocked,
  cards,
  onSend,
  onNote,
}: {
  conversationId: string;
  /** Who reads the message. */
  name: string;
  /** The same person in a word: an owner when nothing is said. */
  who?: string | undefined;
  /** Nothing can be sent now; notes still can be written. */
  blocked: boolean;
  /** Absent, or without a unit: the person keeps none of this owner. */
  cards?: Cards | undefined;
  onSend: (text: string, card?: ChosenCard) => Promise<Done>;
  onNote: (text: string) => Promise<Done>;
}) {
  const [pane, setPane] = useState<Pane>("reply");
  const [draft, setDraft] = useDraft(conversationId, pane);
  const drafts = useDrafts();
  const [problems, setProblems] = useState<Partial<Record<Pane, string>>>({});
  const setProblem = (said?: string) => setProblems((now) => ({ ...now, [pane]: said }));
  /** The pane in front of the person; null once they left the conversation. */
  const seen = useRef<Pane | null>(null);
  useEffect(() => {
    seen.current = pane;
    return () => void (seen.current = null);
  }, [pane]);
  const [chosen, choose] = useCard(conversationId);
  const attach = useRef<HTMLButtonElement>(null);
  const onBox = useRef<HTMLDivElement>(null);
  const [saving, setSaving] = useState(false);
  /** The words that are here were left here, as the box opened or by a press that did not go: they are read before they go. */
  const [left, setLeft] = useState(true);
  const busy = useRef(false);
  const box = useRef<HTMLTextAreaElement>(null);
  const note = pane === "note";
  const locked = blocked && !note;

  const card = note ? null : chosen;
  const awaited = useComingCard(conversationId);
  const coming = note ? null : awaited;
  /** How many times a card went away that the person did not put away: what is left is another message. */
  const [gone, setGone] = useState(0);
  // What would go now and has to be seen first, also by who is writing. The words being written are no part of it.
  const unseen = card
    ? `${card.listingId} ${card.text}`
    : !note && gone > 0
      ? `no card ${gone}`
      : null;
  const words = left && draft.trim() !== "" ? pane : null;
  // Not `!locked`: the button of a note comes by the person's own press on its tab, and never went away.
  const own = useOwnPress(saving || coming ? null : (unseen ?? words), !blocked);
  // The card came, or is not wanted any more: there is nothing left to wait for.
  const problem = problems[pane] === CARD_WORDS.notYet && !coming ? undefined : problems[pane];
  const lost = useLostPress(conversationId);
  /** Said for as long as nobody knows, also when the person comes back to the conversation. */
  const unsure =
    note || locked || !lost
      ? undefined
      : { same: INBOX_COPY.unsure, other: CARD_WORDS.lost, words: CARD_WORDS.lostWords }[lost];
  const shown = problem ?? (saving ? undefined : unsure);

  /** They look at something else by now, where nothing would say it. */
  const tellAway = (said: string) => {
    if (seen.current !== pane && drafts.held) notifyResult({ message: inTalkWith(name, said) });
  };
  const pick = async (listingId: string) => {
    const mine = drafts.awaitCard(conversationId, listingId);
    setProblem();
    const read = await cards!.read(listingId);
    if (!mine.here()) return;
    if (read.ok) return choose(read.card);
    // What stood over the words goes, and the focus would go with it.
    if (!drafts.cardOf(conversationId) && onBox.current?.contains(document.activeElement))
      attach.current?.focus();
    setGone((n) => n + 1);
    const why = goneWhy(read.why);
    const said = why ? `${reasonOf(why)}.` : CARD_WORDS.notRead;
    setProblem(said);
    tellAway(said);
  };
  const dropCard = () => {
    drafts.dropCard(conversationId);
    setGone(0);
    // Their own press, as typing is: the words that stay are no longer some that were only left here.
    setLeft(false);
    setProblem();
    attach.current?.focus();
  };

  const codeOf = (listingId: string) =>
    cards?.units.find((unit) => unit.listingId === listingId)?.unitCode || INBOX_COPY.noCode;

  const sendDraft = async () => {
    if (busy.current || locked) return;
    // A card was asked for and nobody saw it yet: neither the words alone nor the card go.
    if (coming) return setProblem(CARD_WORDS.notYet);
    const text = draft.trim();
    const tooLong = (card ? withCard(text, card.text) : text).length > LIMITS.sendChars;
    if (tooLong || (!text && !card)) {
      if (card) setProblem(CARD_WORDS.tooLong);
      else if (text) setProblem(note ? INBOX_COPY.tooLongNote : INBOX_COPY.tooLong);
      else setProblem(note ? INBOX_COPY.blankNote : INBOX_COPY.blank);
      box.current?.focus();
      return;
    }
    busy.current = true;
    setSaving(true);
    setLeft(true);
    setProblem();
    const done = await (note ? onNote(text) : card ? onSend(text, card) : onSend(text));
    busy.current = false;
    setSaving(false);
    const still = card !== null && drafts.cardOf(conversationId) === card;
    if (done.ok) {
      setLeft(false);
      setDraft(without(draft));
      if (still) choose(null);
      if (!note) {
        setGone(0);
        drafts.readLost(conversationId);
      }
      return;
    }
    const why = goneWhy(done.why);
    const moved = done.why === "unit-changed";
    // The card a person looked at is not what would go now: they see the new one before they press again.
    if (still && (why || moved)) {
      const next = (moved && done.card) || null;
      choose(next);
      if (!next) setGone((n) => n + 1);
    }
    const said = why
      ? goneSentence(why)
      : moved
        ? CARD_WORDS.moved
        : done.why === "has-units"
          ? CARD_WORDS.stale
          : nobodyKnows(done)
            ? unsureSentence(done.why, INBOX_COPY.unsure)
            : INBOX_COPY.notStored;
    setProblem(said);
    tellAway(said);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter sends, as in the chat app itself. A word still being composed (Telex, VNI) keeps its Enter; Safari ends the
    // composition first and marks that Enter with key code 229.
    if (event.key !== "Enter" || event.shiftKey) return;
    if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    event.preventDefault();
    if (event.repeat || (unseen && own.key(event))) return;
    void sendDraft();
  };

  return (
    <div className="flex flex-col gap-2">
      <Tabs value={pane} onValueChange={(value) => setPane(value === "note" ? "note" : "reply")}>
        <TabsList variant="line">
          <TabsTrigger value="reply">{INBOX_COPY.reply}</TabsTrigger>
          <TabsTrigger value="note">
            <StickyNoteIcon aria-hidden />
            {LABELS.InternalNote.pref}
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <InputGroup>
        {coming ? (
          <CardOnBox row={onBox} coming={codeOf(coming)} onDrop={dropCard} />
        ) : card ? (
          <CardOnBox row={onBox} card={card} onDrop={dropCard} />
        ) : null}
        <div className="max-h-40 w-full overflow-y-auto">
          <InputGroupTextarea
            ref={box}
            rows={2}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              setLeft(false);
              setProblem();
            }}
            onKeyDown={onKeyDown}
            aria-label={note ? LABELS.InternalNote.pref : INBOX_COPY.message}
            placeholder={placeholder(pane, name)}
          />
        </div>
        <InputGroupAddon align="block-end">
          <span className="min-w-0 flex-1 text-xs font-normal">
            <span role="status" className="text-destructive">
              {shown}
            </span>
            {shown ? null : <Hint note={note} locked={locked} who={who} />}
          </span>
          {locked || note || !cards ? null : (
            <AttachUnit button={attach} units={cards.units} onPick={(id) => void pick(id)} />
          )}
          {locked ? null : (
            <span className="contents" {...own.guard}>
              <TouchTarget phoneOnly>
                <InputGroupButton
                  size="sm"
                  variant={note || (!draft.trim() && !card) ? "secondary" : "default"}
                  disabled={saving}
                  focusableWhenDisabled
                  onClick={() => void sendDraft()}
                >
                  {note ? <StickyNoteIcon aria-hidden /> : <SendHorizontalIcon aria-hidden />}
                  {note ? INBOX_COPY.saveNote : INBOX_COPY.send}
                </InputGroupButton>
              </TouchTarget>
            </span>
          )}
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}

function Hint({ note, locked, who }: { note: boolean; locked: boolean; who: string | undefined }) {
  if (note) return INBOX_COPY.insideOnly;
  if (locked)
    return (
      <span className="flex items-center gap-1.5">
        <LockIcon className="size-3.5 shrink-0" aria-hidden />
        {INBOX_COPY.cannotSend}
      </span>
    );
  return (
    <>
      {sentFrom(who)}
      <span className="max-lg:hidden"> {INBOX_COPY.enter}</span>
    </>
  );
}
