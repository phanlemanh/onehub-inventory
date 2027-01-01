"use client";

// The greeting of one invitation (row ZL-4): it opens with a sentence, the person reads or changes it, and one press sends it to
// the one owner it was opened for (SP-3). Only leaving through its own button or Escape drops words, and it asks first.
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import { useRecordAsk } from "@/components/candidate/data-region";
import { useOwnPress } from "@/components/candidate/own-press";
import { TouchTarget } from "@/components/candidate/touch-target";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";

import { greetingProblem } from "../../greeting";
import { LIMITS } from "../../service-protocol";
import { useDraft } from "../inbox/drafts";
import { PERSON_COPY } from "./copy";
import { Locked } from "./locked";

export function GreetingBox({
  conversationId,
  opened,
  sending,
  from,
  problem,
  locked,
  main = false,
  onSend,
  onCancel,
}: {
  conversationId: string;
  /** The words it opened with: leaving asks only when something differs. */
  opened: string;
  sending: boolean;
  /** Whom it goes from, and what they do not see. */
  from: string;
  /** Why the last press did not go. */
  problem?: string | undefined;
  /** Nobody can be invited now: said in place of the button, the words stay. */
  locked?: string | undefined;
  /** Its send is the main button of the place; a record has another one. */
  main?: boolean;
  onSend: (greeting: string) => void;
  /** The box closes and nothing is sent. */
  onCancel: () => void;
}) {
  const [kept, keep] = useDraft(conversationId, "greeting");
  // The box holds its own words and keeps a copy for the next time it opens: emptied, it stays empty.
  const [words, setWords] = useState(kept);
  /** The words that were pressed though something is wrong with them, or that did not go. */
  const [pressed, setPressed] = useState(false);
  const [edited, setEdited] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);
  const whole = useRef<HTMLDivElement>(null);
  const { ask, dialog } = useRecordAsk();
  // SP-3: the greeting is there to be read before it is sent, as it opens and as it comes back when it did not go.
  // Its button comes back with the connection, where «Thôi» stood till then.
  const press = useOwnPress(sending || edited ? null : conversationId, !locked);

  const wrong = greetingProblem(words);
  const said = pressed && wrong ? PERSON_COPY[wrong] : edited ? undefined : problem;
  // Its button and what went wrong are read without scrolling, also where the box opens at the foot of the record.
  useEffect(() => {
    whole.current?.scrollIntoView?.({ block: "nearest" });
  }, [said, locked]);
  const dirty = words !== opened && !sending;
  const leave = {
    dirty,
    question: FRAME_COPY.discard.title,
    why: FRAME_COPY.discard.why,
    confirm: FRAME_COPY.discard.discard,
    stay: FRAME_COPY.discard.stay,
    settle: true,
    onLeave: () => {
      if (dirty) keep("");
    },
  };
  const cancel = () => ask(onCancel, leave);
  const send = () => {
    if (sending || locked) return;
    setPressed(true);
    if (wrong) return box.current?.focus();
    setEdited(false);
    onSend(words);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    // Escape closes this box, not the record around it. One that ends a word being composed (Telex, VNI) does neither.
    if (event.key !== "Escape" || event.nativeEvent.isComposing) return;
    event.stopPropagation();
    if (!sending) cancel();
  };

  return (
    <>
      <div
        ref={whole}
        data-slot="zalo-greeting"
        className="flex flex-col gap-2"
        onKeyDown={onKeyDown}
      >
        <InputGroup>
          <InputGroupTextarea
            // Opened by a press on the button that gives it its place: the words are what the person came for.
            autoFocus
            ref={box}
            rows={3}
            aria-label={PERSON_COPY.greeting}
            aria-invalid={said ? true : undefined}
            value={words}
            readOnly={sending}
            // Enter still held from the button that opened the box is no line of the greeting.
            onKeyDown={(event) => {
              if (!edited && !event.nativeEvent.isComposing && press.key(event))
                event.preventDefault();
            }}
            onChange={(event) => {
              setWords(event.target.value);
              keep(event.target.value);
              setPressed(false);
              setEdited(true);
            }}
          />
          <InputGroupAddon align="block-end">
            <div className="flex w-full flex-wrap items-center justify-end gap-2">
              <span className="mr-auto text-xs font-normal whitespace-nowrap tabular-nums">
                {words.length}/{LIMITS.greetingChars}
              </span>
              <TouchTarget phoneOnly>
                <InputGroupButton
                  size="sm"
                  variant="ghost"
                  disabled={sending}
                  focusableWhenDisabled
                  onClick={cancel}
                >
                  {PERSON_COPY.cancel}
                </InputGroupButton>
              </TouchTarget>
              {locked ? null : (
                <span className="contents" data-sends-out {...press.guard}>
                  <TouchTarget phoneOnly>
                    <InputGroupButton
                      size="sm"
                      variant={main ? "default" : "secondary"}
                      disabled={sending}
                      focusableWhenDisabled
                      onClick={send}
                    >
                      {sending ? PERSON_COPY.sending : PERSON_COPY.send}
                    </InputGroupButton>
                  </TouchTarget>
                </span>
              )}
            </div>
          </InputGroupAddon>
        </InputGroup>
        {locked ? <Locked>{locked}</Locked> : null}
        {said ? (
          <p role="alert" className="text-sm text-destructive">
            {said}
          </p>
        ) : locked ? null : (
          <p className="text-xs text-muted-foreground">{from}</p>
        )}
      </div>
      {/* Beside the box, not in it: an Escape in the question is not an Escape in the box. */}
      {dialog}
    </>
  );
}
