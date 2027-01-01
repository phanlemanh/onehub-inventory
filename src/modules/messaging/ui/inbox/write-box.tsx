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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LABELS } from "@/generated/labels";
import { withCard } from "@/modules/sharing";

import { LIMITS } from "../../service-protocol";
import { CARD_WORDS, goneSentence, goneWhy, reasonOf } from "./card-copy";
import { inTalkWith, INBOX_COPY, placeholder, sentFrom, unsureSentence } from "./copy";
import {
  useCard,
  useComingCard,
  useDraft,
  useDrafts,
  useLostPress,
  useTell,
  useUnsure,
  withoutSent,
  type Pane,
} from "./drafts";
import { nobodyKnows } from "./press";
import { AttachUnit, CardOnBox, type CardUnit, type ChosenCard } from "./unit-card";
import type { Done } from "./use-inbox";

/** The units whose card a person may put beside the words, and how one is read (row ZL-7). */
export type Cards = {
  units: CardUnit[];
  read: (listingId: string) => Promise<{ ok: true; card: ChosenCard } | { ok: false; why: string }>;
};

/**
 * Whether the person is busy outside the frame the box stands in: beside a list the frame leaves the list to them, and the box comes
 * only once it was read whether they may write.
 */
function worksElsewhere(field: HTMLElement): boolean {
  const at = document.activeElement;
  if (at === null || at === document.body) return false;
  return !field.closest('[role="dialog"]')?.contains(at);
}

/** Mounted once per conversation: its `key` is the conversation. */
export function WriteBox({
  conversationId,
  name,
  who,
  blocked,
  cards,
  onSend,
  onNote,
  ask,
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
  /** Without it the box holds no notes. */
  onNote?: (text: string) => Promise<Done>;
  /**
   * A question asked from Today (row ZL-5): its words were written by the machine, so Enter only makes a new line, and they go
   * with a press of the button. `instead`: why nothing can be sent now, in the place of the button; `refused`: why a press was
   * not stored; `before`: what did not go, which the same words send again.
   */
  ask?: {
    instead: string | null;
    blank: string;
    refused: (why: string) => string;
    before?: string | undefined;
  };
}) {
  const [pane, setPane] = useState<Pane>("reply");
  const [draft, setDraft] = useDraft(conversationId, ask ? "ask" : pane);
  const drafts = useDrafts();
  const tell = useTell();
  const [problems, setProblems] = useState<
    Partial<Record<Pane, { said: string; unsure: boolean }>>
  >({});
  const unsure = useUnsure(conversationId, ask ? "ask" : pane);
  // Of a question the answer that was lost may be read later (use-ask.ts): that nobody knows is said only as long as nobody does.
  const last = problems[pane];
  const stands = last && (!ask || unsure || !last.unsure) ? last.said : undefined;
  const setProblem = (said?: string, isUnsure = false) =>
    setProblems((now) => ({ ...now, [pane]: said ? { said, unsure: isUnsure } : undefined }));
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
  const asked = ask !== undefined;
  // Why nothing goes now says more than that the last press did not.
  const instead = locked ? (ask?.instead ?? null) : null;
  useEffect(() => {
    const field = box.current;
    if (!asked || !field || worksElsewhere(field)) return;
    field.focus();
    field.setSelectionRange(field.value.length, field.value.length);
  }, [asked]);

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
  const problem = stands === CARD_WORDS.notYet && !coming ? undefined : stands;
  const lost = useLostPress(conversationId);
  /** Said for as long as nobody knows, also when the person comes back to the conversation. */
  const lostSays =
    note || locked || !lost
      ? undefined
      : { same: INBOX_COPY.unsure, other: CARD_WORDS.lost, words: CARD_WORDS.lostWords }[lost];
  const shown = problem ?? (saving ? undefined : lostSays);

  /** They look at something else by now, where nothing would say it. */
  const tellAway = (said: string) => {
    if (!asked && seen.current !== pane) tell({ message: inTalkWith(name, said) });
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
      else setProblem(note ? INBOX_COPY.blankNote : (ask?.blank ?? INBOX_COPY.blank));
      box.current?.focus();
      return;
    }
    busy.current = true;
    setSaving(true);
    setLeft(true);
    setProblem();
    const done = await (note && onNote ? onNote(text) : card ? onSend(text, card) : onSend(text));
    busy.current = false;
    setSaving(false);
    const still = card !== null && drafts.cardOf(conversationId) === card;
    if (done.ok) {
      setLeft(false);
      // What a question said leaves its box where it is stored, also when this one is gone by then (use-ask.ts): not a second time here.
      if (ask) return;
      setDraft(withoutSent(draft));
      if (still) choose(null);
      if (!note) {
        setGone(0);
        drafts.readLost(conversationId);
      }
      return;
    }
    const why = ask ? null : goneWhy(done.why);
    const moved = !ask && done.why === "unit-changed";
    // The card a person looked at is not what would go now: they see the new one before they press again.
    if (still && (why || moved)) {
      const next = (moved && done.card) || null;
      choose(next);
      if (!next) setGone((n) => n + 1);
    }
    const stale = !ask && done.why === "has-units" && cards?.units.length;
    const isUnsure = !why && !moved && !stale && nobodyKnows(done);
    const said = why
      ? goneSentence(why)
      : moved
        ? CARD_WORDS.moved
        : stale
          ? CARD_WORDS.stale
          : isUnsure
            ? unsureSentence(done.why, INBOX_COPY.unsure)
            : (ask?.refused(done.why) ??
              (done.why === "has-units" ? INBOX_COPY.hasUnits : INBOX_COPY.notStored));
    setProblem(said, isUnsure);
    tellAway(said);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter sends, as in the chat app itself. A word still being composed (Telex, VNI) keeps its Enter; Safari ends the
    // composition first and marks that Enter with key code 229.
    if (asked || event.key !== "Enter" || event.shiftKey) return;
    if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    event.preventDefault();
    if (event.repeat || (unseen && own.key(event))) return;
    void sendDraft();
  };

  return (
    <div className="flex flex-col gap-2">
      {onNote ? (
        <Tabs value={pane} onValueChange={(value) => setPane(value === "note" ? "note" : "reply")}>
          <TabsList variant="line">
            <TabsTrigger value="reply">{INBOX_COPY.reply}</TabsTrigger>
            <TabsTrigger value="note">
              <StickyNoteIcon aria-hidden />
              {LABELS.InternalNote.pref}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      ) : null}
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
              {instead ? null : shown}
            </span>
            {instead ??
              (shown ? null : <Hint note={note} locked={locked} who={who} enter={!asked} />)}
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
                  {note
                    ? INBOX_COPY.saveNote
                    : draft.trim() && draft.trim() === ask?.before && !unsure
                      ? INBOX_COPY.resend
                      : INBOX_COPY.send}
                </InputGroupButton>
              </TouchTarget>
            </span>
          )}
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}

function Hint({
  note,
  locked,
  who,
  enter,
}: {
  note: boolean;
  locked: boolean;
  who: string | undefined;
  /** Enter sends here. */
  enter: boolean;
}) {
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
      {enter ? <span className="max-lg:hidden"> {INBOX_COPY.enter}</span> : null}
    </>
  );
}
