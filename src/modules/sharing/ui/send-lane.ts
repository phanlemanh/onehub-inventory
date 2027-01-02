"use client";

// The second lane of the send drawer (row ZL-8): another module draws it, and the page puts it in, so that sharing never knows who sends.
// Both lanes speak of one draft: the units in the order ticked and the person's words, held by the drawer.
import { createContext, use, type ReactNode } from "react";

import type { PublicUnitField } from "../public-unit";

/**
 * One unit as the drawer holds it: `copyText` is the text of the redaction rule, the only one a customer gets. `heldBack`: the
 * fields that rule left out, by name; the lane tells the sender.
 */
export type DraftUnit = {
  id: string;
  code: string;
  copyText: string;
  heldBack?: readonly PublicUnitField[] | undefined;
};
export type SendDraft = {
  /**
   * Another number each time the drawer comes up, also by the browser's own way forward. A lane is drawn afresh on every change of
   * lanes, so being drawn is not coming up.
   */
  opening: number;
  /** In the order ticked. */
  units: readonly DraftUnit[];
  words: string;
  /** The words are not the ones the drawer opened with. */
  edited: boolean;
  setWords: (words: string) => void;
  /**
   * Back to the words the drawer opens with; what was written can still be taken back there. `only`: these words and no others, for a
   * message that ended after the press: what stands there by now may have been typed since.
   */
  resetWords: (only?: string) => void;
  /** The field of the words, with everything it says of them: drawn once, by the drawer. */
  wordsField: ReactNode;
  drop: (id: string) => void;
  /** The server has a newer text of this unit, with the fields left out of that one. */
  replaceText: (id: string, copyText: string, heldBack?: readonly PublicUnitField[]) => void;
  toCopy: () => void;
};
export type SendLane = {
  label: string;
  body: ReactNode;
  foot: ReactNode;
  opensFirst: boolean;
};

export const SendDraftContext = createContext<SendDraft | null>(null);
export function useSendDraft(): SendDraft {
  const draft = use(SendDraftContext);
  if (!draft) throw new Error("a lane needs the send drawer around it");
  return draft;
}
