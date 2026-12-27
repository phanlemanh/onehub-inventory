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
import { useDraft, useDrafts, type Pane } from "./drafts";
import { nobodyKnows } from "./press";
import type { Done } from "./use-inbox";

/** What went out leaves the box; words added while it was being stored stay. */
const without = (sent: string) => (now: string) =>
  now.startsWith(sent) ? now.slice(sent.length).trimStart() : now;

/** Mounted once per conversation: its `key` is the conversation. */
export function WriteBox({
  conversationId,
  name,
  who,
  blocked,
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
  onSend: (text: string) => Promise<Done>;
  onNote: (text: string) => Promise<Done>;
}) {
  const [pane, setPane] = useState<Pane>("reply");
  const [draft, setDraft] = useDraft(conversationId, pane);
  const drafts = useDrafts();
  const [problems, setProblems] = useState<Partial<Record<Pane, string>>>({});
  const problem = problems[pane];
  const setProblem = (said?: string) => setProblems((now) => ({ ...now, [pane]: said }));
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
  // Not `!locked`: the button of a note comes by the person's own press on its tab, and never went away.
  const own = useOwnPress(!saving && left && draft.trim() !== "" ? pane : null, !blocked);

  const press = async () => {
    if (busy.current || locked) return;
    const text = draft.trim();
    if (!text || text.length > LIMITS.sendChars) {
      if (text) setProblem(note ? INBOX_COPY.tooLongNote : INBOX_COPY.tooLong);
      else setProblem(note ? INBOX_COPY.blankNote : INBOX_COPY.blank);
      box.current?.focus();
      return;
    }
    busy.current = true;
    setSaving(true);
    setLeft(true);
    setProblem();
    const done = await (note ? onNote : onSend)(text);
    busy.current = false;
    setSaving(false);
    if (done.ok) {
      setLeft(false);
      return setDraft(without(draft));
    }
    const said = nobodyKnows(done)
      ? unsureSentence(done.why, INBOX_COPY.unsure)
      : INBOX_COPY.notStored;
    setProblem(said);
    // They look at something else by now, where nothing would say that it did not go.
    if (seen.current !== pane && drafts.held) notifyResult({ message: inTalkWith(name, said) });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter sends, as in the chat app itself. A word still being composed (Telex, VNI) keeps its Enter; Safari ends the
    // composition first and marks that Enter with key code 229.
    if (event.key !== "Enter" || event.shiftKey) return;
    if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    event.preventDefault();
    if (!event.repeat) void press();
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
              {problem}
            </span>
            {problem ? null : <Hint note={note} locked={locked} who={who} />}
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
