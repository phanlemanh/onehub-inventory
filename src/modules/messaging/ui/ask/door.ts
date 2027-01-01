"use client";

import { use, useMemo } from "react";

import { DraftsContext } from "../inbox/drafts";
import { askFor, type Ask } from "../inbox/press";

/** How a screen outside the inbox asks the doors of messages, as the person it was drawn for; null outside the App Shell. */
export function useAskDoor(): Ask | null {
  const drafts = use(DraftsContext);
  return useMemo(() => drafts && askFor(drafts, () => {}), [drafts]);
}
