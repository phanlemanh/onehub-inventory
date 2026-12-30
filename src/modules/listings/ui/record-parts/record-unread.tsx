"use client";
// What stands in place of a unit's details where the page could not read its record (row hom-nay-dung-khung-chung). The frame opens
// all the same, on what the list holds of the unit, so its call is recorded in the one place for it. Once it is read again
// the details come, and what is typed stays.
import { useEffect, useTransition } from "react";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import { Button } from "@/components/ui/button";

import { useReadAgain } from "./read-again";
import { RECORD_READING_COPY as C } from "./record-reading-copy";

/** The call's results, worked by keys, else the record's name. */
const nextFocus = () => {
  const frame = document.querySelector('[data-slot="record-panel"]');
  return (
    frame?.querySelector<HTMLElement>('[data-slot="call-result"]') ??
    frame?.querySelector<HTMLElement>('h2[tabindex="-1"]')
  );
};

export function RecordUnread({ calling = false }: { calling?: boolean }) {
  const readAgain = useReadAgain();
  const [busy, startReading] = useTransition();
  // The button leaves the page as the details come.
  useEffect(
    () => () => {
      if (document.activeElement === document.body) nextFocus()?.focus();
    },
    [],
  );
  return (
    <div data-slot="record-unread" className="flex flex-col items-start gap-2">
      <p className="text-sm text-muted-foreground">
        {calling ? `${C.unread} ${C.callAnyway}` : C.unread}
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={busy}
        focusableWhenDisabled
        aria-busy={busy ? true : undefined}
        onClick={() => startReading(readAgain)}
      >
        {FRAME_COPY.retry}
      </Button>
    </div>
  );
}
