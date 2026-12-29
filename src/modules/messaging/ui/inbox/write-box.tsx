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

import { LIMITS } from "../../service-protocol";
import { inTalkWith, INBOX_COPY, placeholder, sentFrom, unsureSentence } from "./copy";
import { useDraft, useDrafts, useUnsure, withoutSent, type Pane } from "./drafts";
import { nobodyKnows } from "./press";
import type { Done } from "./use-inbox";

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
  onSend: (text: string) => Promise<Done>;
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
  const [problems, setProblems] = useState<
    Partial<Record<Pane, { said: string; unsure: boolean }>>
  >({});
  const unsure = useUnsure(conversationId, ask ? "ask" : pane);
  // Of a question the answer that was lost may be read later (use-ask.ts): that nobody knows is said only as long as nobody does.
  const last = problems[pane];
  const problem = last && (!ask || unsure || !last.unsure) ? last.said : undefined;
  const setProblem = (said?: string, isUnsure = false) =>
    setProblems((now) => ({ ...now, [pane]: said ? { said, unsure: isUnsure } : undefined }));
  /** The pane in front of the person; null once they left the conversation. */
  const seen = useRef<Pane | null>(null);
  useEffect(() => {
    seen.current = pane;
    return () => void (seen.current = null);
  }, [pane]);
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
  // Not `!locked`: the button of a note comes by the person's own press on its tab, and never went away.
  const own = useOwnPress(!saving && left && draft.trim() !== "" ? pane : null, !blocked);

  const press = async () => {
    if (busy.current || locked) return;
    const text = draft.trim();
    if (!text || text.length > LIMITS.sendChars) {
      if (text) setProblem(note ? INBOX_COPY.tooLongNote : INBOX_COPY.tooLong);
      else setProblem(note ? INBOX_COPY.blankNote : (ask?.blank ?? INBOX_COPY.blank));
      box.current?.focus();
      return;
    }
    busy.current = true;
    setSaving(true);
    setLeft(true);
    setProblem();
    const done = await (note && onNote ? onNote : onSend)(text);
    busy.current = false;
    setSaving(false);
    if (done.ok) {
      setLeft(false);
      // What a question said leaves its box where it is stored, also when this one is gone by then (use-ask.ts): not a second time here.
      return ask ? undefined : setDraft(withoutSent(draft));
    }
    const isUnsure = nobodyKnows(done);
    const said = isUnsure
      ? unsureSentence(done.why, INBOX_COPY.unsure)
      : (ask?.refused(done.why) ?? INBOX_COPY.notStored);
    setProblem(said, isUnsure);
    // They look at something else by now, where nothing would say that it did not go.
    if (!asked && seen.current !== pane && drafts.held)
      notifyResult({ message: inTalkWith(name, said) });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter sends, as in the chat app itself. A word still being composed (Telex, VNI) keeps its Enter; Safari ends the
    // composition first and marks that Enter with key code 229.
    if (asked || event.key !== "Enter" || event.shiftKey) return;
    if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    event.preventDefault();
    if (!event.repeat) void press();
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
              {instead ? null : problem}
            </span>
            {instead ??
              (problem ? null : <Hint note={note} locked={locked} who={who} enter={!asked} />)}
          </span>
          {locked ? null : (
            <span className="contents" {...own.guard}>
              <TouchTarget phoneOnly>
                <InputGroupButton
                  size="sm"
                  variant={note || !draft.trim() ? "secondary" : "default"}
                  disabled={saving}
                  focusableWhenDisabled
                  onClick={() => void press()}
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
