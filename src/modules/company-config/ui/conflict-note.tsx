"use client";

// «Someone else just saved this» (phi-va-truong-rieng-khong-de-len-nhau, AC-6): the sentence and the two buttons the
// fee schedule and the edit of a custom field show after a refused save, as the Contacts screen does. Nothing here
// decides: until one of the two is pressed, the next save is refused again.
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";

import { CONFLICT_COPY as C } from "./copy";

export function ConflictNote({
  why,
  saveAt,
  onKeepMine,
  onUseTheirs,
}: {
  /** Who saved, when if known, and that keeping one's own takes the place of what they saved. */
  why: string;
  /** The save button this note stands over: both choices take the note away, and the focus goes there, not to the page. */
  saveAt: string;
  onKeepMine: () => void;
  onUseTheirs: () => void;
}) {
  // It opens where the save button was, which may be the foot of the screen: it comes into sight by itself, with room left
  // under it for that button and, on a phone, for the bar.
  const note = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // In braces: a browser may answer with a promise, and an effect may return only its clean-up.
    note.current?.scrollIntoView?.({ block: "nearest" });
  }, [why]);
  const choose = (then: () => void) => () => {
    document.querySelector<HTMLElement>(saveAt)?.focus();
    then();
  };
  return (
    <div
      ref={note}
      role="alert"
      data-slot="conflict-note"
      className="flex w-full scroll-mb-12 flex-col gap-2 rounded-md border bg-background p-3 text-left text-sm text-foreground max-md:scroll-mb-28"
    >
      <p>{why}</p>
      <div className="flex flex-wrap gap-2 max-md:[&>button]:min-h-11">
        <Button type="button" variant="outline" size="sm" onClick={choose(onKeepMine)}>
          {C.keepMine}
        </Button>
        <Button type="button" size="sm" onClick={choose(onUseTheirs)}>
          {C.useTheirs}
        </Button>
      </div>
    </div>
  );
}
