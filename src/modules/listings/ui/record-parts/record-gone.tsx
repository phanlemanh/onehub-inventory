"use client";
// What stands in the frame once the open unit can no longer be read (row hom-nay-dung-khung-chung): it was taken off the
// inventory, or the person lost the right to see it, while they were in its record. Nothing of the unit is drawn any more.
// The words they had typed are theirs, and can no longer be saved: they stay to be copied, and are asked about before
// the frame closes on them.
import { useEffect, useRef, useState } from "react";

import { useRecordLeave } from "@/components/candidate/data-region";
import { useWordsLeft } from "@/components/candidate/list-record";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { Textarea } from "@/components/ui/textarea";

import { callStart, leaveCallMode, useHoldsCall } from "./call-mode-store";
import { RECORD_READING_COPY as C } from "./record-reading-copy";

const LINES = 8;

export function RecordGone() {
  const words = useWordsLeft();
  const root = useRef<HTMLDivElement>(null);
  const [from] = useState(() => callStart()?.message);
  useHoldsCall(from);
  useRecordLeave({
    dirty: words !== "",
    question: FRAME_COPY.discard.title,
    why: FRAME_COPY.discard.why,
    confirm: FRAME_COPY.discard.discard,
    stay: FRAME_COPY.discard.stay,
    settle: true,
    onLeave: leaveCallMode,
    typed: () => words,
  });
  // The field the person was in left the page with the record: the focus goes to its words, or to the sentence.
  useEffect(() => {
    if (document.activeElement !== document.body) return;
    (root.current?.querySelector("textarea") ?? root.current)?.focus();
  }, []);
  return (
    <div
      ref={root}
      tabIndex={-1}
      data-slot="record-gone"
      className="flex flex-col gap-4 outline-none"
    >
      <p role="alert" className="text-sm">
        {C.gone}
      </p>
      {words === "" ? null : (
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted-foreground">{C.typed}</span>
          <Textarea readOnly rows={Math.min(LINES, words.split("\n").length + 1)} value={words} />
        </label>
      )}
    </div>
  );
}
