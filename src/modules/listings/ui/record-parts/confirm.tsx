"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the confirmed-with-owner button at the head of the open listing part.
// Filled by row 3c `lich-su-cua-can`. Only that row edits this file; the record frame reads it through ./order.ts and draws the
// button itself (an outline button, or a menu item), so the row chooses what the button does, never how it looks.
// «Đã xác nhận với chủ nhà» (AC-6, scope gate Hỏi-2): on the newest open listing, for whom updateListing lets — the same
// permission as any edit (Gate 1.5, point a), company-wide for the three roles of the signed table, so no own scope and
// no `mine`. Pressed, it writes the one change { field: "ownerConfirmed" } through the grid's write: lastConfirmedAt
// becomes now and the history gets one event. The toast says it was written; a confirmation is not undone.
import { useContext, useState } from "react";

import { runDoorChange } from "@/components/candidate/use-change";

import { HISTORY_COPY as C } from "../history-copy";
import { DetailsEditContext } from "../listing-details-edit";

import { wordsOf } from "./history";
import type { RecordAction, RecordPartProps } from "./types";

export function useConfirmAction({
  view,
  listing,
  open,
  isNewest,
  words,
}: RecordPartProps): RecordAction | null {
  const api = useContext(DetailsEditContext);
  const [busy, setBusy] = useState(false);
  // Without the page's words (a sample screen) the slot asks for no button (G-3011-27).
  if (!api || !open || !isNewest || !words) return null;
  const w = wordsOf(words);
  return {
    key: "confirm",
    label: C.confirm,
    permission: "updateListing",
    busy,
    onSelect: () => {
      setBusy(true);
      void runDoorChange({
        done: C.confirmed(view.unitNumber),
        write: async () => {
          const out = await api.write(
            listing.id,
            { field: "ownerConfirmed" },
            new Date().toISOString(),
          );
          if (out === "saved") api.changed();
          return out;
        },
        undone: "",
        failed: (why) => C.confirmFailed(why, w),
        undoFailed: (why) => C.confirmFailed(why, w),
      }).finally(() => setBusy(false));
    },
  };
}
