"use client";

// «Someone else just saved this» (phi-va-truong-rieng-khong-de-len-nhau, AC-6): the sentence and the two buttons the
// fee schedule and the edit of a custom field show after a refused save, as the Contacts screen does. Nothing here
// decides: until one of the two is pressed, the next save is refused again.
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";

import { CONFLICT_COPY as C } from "./copy";

/** How long the two buttons leave a press alone: after the note opens, and after each press they did not take. */
const SETTLE_MS = 600;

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
  // The save button was pressed a moment ago and the note may slide a button of its own under that finger: a press that
  // comes that soon was meant for the save button, and choosing here can drop what the person typed.
  const quietUntil = useRef(Infinity);
  useEffect(() => {
    // In braces: a browser may answer with a promise, and an effect may return only its clean-up.
    note.current?.scrollIntoView?.({ block: "nearest" });
    quietUntil.current = performance.now() + SETTLE_MS;
  }, [why]);
  const choose = (then: () => void) => () => {
    if (performance.now() < quietUntil.current) {
      quietUntil.current = performance.now() + SETTLE_MS;
      return;
    }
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
