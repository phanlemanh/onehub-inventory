"use client";

// Under the text a customer will get, before the buttons that send it: which fields of the unit were left out of it, and why
// (row chep-1-o-gui-khach, AC-4). One note for the copy panel, the card in a chat and the message of many units.
import type { PublicUnitField } from "../public-unit";

import { heldBackSentences } from "./copy-text";

/** `code`: of which unit, where several units stand in one text. */
export function HeldBackNote({
  heldBack,
  code,
}: {
  heldBack: readonly PublicUnitField[] | undefined;
  code?: string | undefined;
}) {
  if (!heldBack?.length) return null;
  return (
    <div data-slot="held-back" className="flex flex-col gap-1 text-sm text-warning-foreground">
      {heldBackSentences(heldBack).map((sentence) => (
        <p key={sentence}>
          {code ? <span className="font-medium tabular-nums">{code}. </span> : null}
          {sentence}
        </p>
      ))}
    </div>
  );
}
