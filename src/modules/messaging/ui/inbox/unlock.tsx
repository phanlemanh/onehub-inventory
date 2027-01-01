"use client";

// The call that opens a locked conversation (row ZL-3, AC-12). The number to call and whether a call may open it are the database's to
// say, once when the dialog opens and once more at the press; pressing says that somebody was called, and sends nothing.
import { useRef, useState, type SyntheticEvent } from "react";

import { FormDialog } from "@/components/candidate/form-dialog";
import { useOpenings } from "@/components/candidate/late-answer";
import { useOwnPress } from "@/components/candidate/own-press";
import { Working } from "@/components/candidate/pane-state";
import { TouchTarget } from "@/components/candidate/touch-target";
import { Button } from "@/components/ui/button";
import { PermittedAction } from "@/modules/identity/ui";

import { inTalkWith } from "./copy";
import { useTell } from "./drafts";
import type { Answer } from "./inbox-api";
import { askSentence, callSentence, UNLOCK_COPY } from "./lock-copy";
import { settle, type Ask } from "./press";

type Card = { name: string; units: string[]; tail: string; number: string; wroteAt: string };
type Step =
  | { is: "reading" }
  | { is: "call"; card: Card }
  /** Nothing to confirm: what is so instead, and what to do next where there is something. */
  | { is: "over"; says: string; next?: string };
const over = (says: string, next?: string): Step => ({ is: "over", says, ...(next && { next }) });

/** `why`: the rule of ours that refused it, or what went wrong; `lost`: what to say when nobody answered. */
function stopped(why: string, lost: string): Step {
  switch (why) {
    case "no-sure-number":
      return over(UNLOCK_COPY.noSureNumber, UNLOCK_COPY.noSureNumberNext);
    case "forbidden":
    case "not-found":
      return over(UNLOCK_COPY.notAllowed);
    case "signed-out":
      return over(UNLOCK_COPY.signedOut);
    case "changed":
    case "look-first":
    case "another-person":
      return over(UNLOCK_COPY.changed);
    default:
      return over(lost);
  }
}
/** The same of a press whose dialog was closed meanwhile: there is nothing left to close, and nobody sees the step. */
function stoppedLater(why: string): string {
  switch (why) {
    case "no-sure-number":
      return UNLOCK_COPY.noSureNumber;
    case "forbidden":
    case "not-found":
      return UNLOCK_COPY.notAllowed;
    case "signed-out":
      return UNLOCK_COPY.signedOut;
    case "changed":
    case "look-first":
    case "another-person":
      return UNLOCK_COPY.notStoredLater;
    default:
      return UNLOCK_COPY.unsureLater;
  }
}
const cardStep = (answer: Answer<Card>): Step =>
  answer.ok
    ? { is: "call", card: answer.body }
    : stopped(answer.rule ?? answer.why, UNLOCK_COPY.unread);

type Props = {
  conversationId: string;
  /** Whose conversation it is, as the screen calls them. */
  name: string;
  ask: Ask;
  now: Date;
  /** A call would still open it: a colleague may have done so while the dialog is up. */
  offered: boolean;
  /** Whoever shows this keeps showing it until the dialog is closed. */
  onOpen: (open: boolean) => void;
  /** Reads the conversation again. */
  onChanged: () => void;
};

export const Unlock = (props: Props) => (
  <PermittedAction action="unlockConversation">
    {/* On a phone it stands under the sentence, on the left: there the dialog has the button that closes, not the one that confirms. */}
    <span className="flex max-sm:basis-full">
      <TouchTarget phoneOnly>
        <UnlockDialog {...props} />
      </TouchTarget>
    </span>
  </PermittedAction>
);

/** The dialog draws the button that answers, and only that one waits: the ways out of the dialog never do. */
const ofYes =
  <E extends SyntheticEvent>(held: (event: E) => void) =>
  (event: E) => {
    if (event.target instanceof Element && event.target.closest("[type=submit]")) held(event);
  };

function UnlockDialog({ conversationId, name, ask, now, offered, onOpen, onChanged }: Props) {
  const [open, setOpen] = useState(false);
  const [read, setStep] = useState<Step>({ is: "reading" });
  const [busy, setBusy] = useState(false);
  // An answer about an opening of the dialog that is over is of no use to the next one. It is over too when the page is left.
  const openings = useOpenings();
  const tell = useTell();
  const pressed = useRef(false);
  const path = `/conversations/${conversationId}/unlock`;

  const changeOpen = async (next: boolean) => {
    openings.turn();
    const still = openings.sent();
    setOpen(next);
    onOpen(next);
    if (!next) {
      setBusy(false);
      if (pressed.current) onChanged();
      pressed.current = false;
      return;
    }
    setStep({ is: "reading" });
    const answer = await ask<Card>(path);
    if (still()) setStep((was) => (was.is === "reading" ? cardStep(answer) : was));
  };

  const confirm = async (number: string) => {
    const still = openings.sent();
    const body = { requestId: crypto.randomUUID(), number };
    pressed.current = true;
    setBusy(true);
    const end = await settle({ again: false, over: () => {} }, () => ask(path, "POST", body));
    if (end.ok) tell({ message: UNLOCK_COPY.unlocked });
    if (!still()) {
      if (!end.ok) tell({ message: inTalkWith(name, stoppedLater(end.why)) });
      return onChanged();
    }
    setBusy(false);
    if (end.ok) return void changeOpen(false);
    setStep(stopped(end.why, UNLOCK_COPY.unsureStored));
  };

  // Of a press of one's own that is on its way, its answer says what became of it. Said once, it stays until the dialog is closed: a
  // conversation locked again would bring the button that confirms up over «Đóng».
  if (open && !offered && !busy && read.is !== "over") setStep(over(UNLOCK_COPY.changed));
  const step = read;
  const card = step.is === "call" ? step.card : null;
  const { guard } = useOwnPress(card?.number);
  return (
    <span
      className="contents"
      onPointerDownCapture={ofYes(guard.onPointerDownCapture)}
      onKeyDownCapture={ofYes(guard.onKeyDownCapture)}
      onClickCapture={ofYes(guard.onClickCapture)}
    >
      <FormDialog
        box={{
          exempt: "its own guard, just outside, holds the button for 0.6 seconds: nothing is typed",
        }}
        trigger={{ render: <Button variant="outline" size="sm" />, label: UNLOCK_COPY.open }}
        title={UNLOCK_COPY.open}
        description={
          card
            ? callSentence(card.name, card.tail)
            : step.is === "over"
              ? step.says
              : UNLOCK_COPY.reading
        }
        submitLabel={UNLOCK_COPY.yes}
        busyLabel={UNLOCK_COPY.saving}
        busy={busy}
        open={open}
        onOpenChange={(next) => void changeOpen(next)}
        onSubmit={() => card && void confirm(card.number)}
        closeLabel={card ? UNLOCK_COPY.unsure : UNLOCK_COPY.close}
        hideSubmit={step.is === "reading" ? "room" : card === null}
        sideBySide
        focusCancel
        askBeforeDiscard={false}
        slot="unlock"
      >
        {/* What changes in an open dialog is read aloud. */}
        <div role="status" className="text-sm empty:hidden">
          {card ? askSentence(card.units, card.wroteAt, now) : null}
          {step.is === "over" ? step.next : null}
          {step.is === "reading" ? <Working>{UNLOCK_COPY.reading}</Working> : null}
        </div>
      </FormDialog>
    </span>
  );
}
