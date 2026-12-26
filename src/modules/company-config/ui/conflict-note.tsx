"use client";

// «Someone else just saved this» (phi-va-truong-rieng-khong-de-len-nhau, AC-6): the sentence and the two buttons the
// fee schedule and the edit of a custom field show after a refused save, as the Contacts screen does. Nothing here
// decides: until one of the two is pressed, the next save is refused again.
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
  const choose = (then: () => void) => () => {
    document.querySelector<HTMLElement>(saveAt)?.focus();
    then();
  };
  return (
    <div
      role="alert"
      data-slot="conflict-note"
      className="flex w-full flex-col gap-2 rounded-md border bg-background p-3 text-left text-sm text-foreground"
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
