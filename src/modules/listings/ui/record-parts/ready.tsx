"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the ready-to-list button at the head of the freshness and completeness part.
// Filled by row 15 `anh-va-san-sang-ban`. Only that row edits this file; the record frame reads it through ./order.ts and draws the
// button itself (an outline button, or a menu item), so the row chooses what the button does, never how it looks.
// The ready-to-list button (design §7, AC-8): on the newest open listing that is Incomplete or Hold, for whom activateListing lets.
// Pressed, it reads the one readiness rule (readyToList) on the listing as last saved: every part there, it writes the
// one move to Active through the grid's write (the server checks the same rule again); a part missing, it writes
// nothing and keeps the missing parts for the missing-parts line, until the listing in view changes.
import { useContext, useEffect, useState, useSyncExternalStore } from "react";

import { READY_FIELD, readyToList, type ReadyPart } from "../../ready";
import { DetailsEditContext } from "../listing-details-edit";
import { usePhotoWords } from "../photo-door";

import type { RecordAction, RecordPartProps } from "./types";

/** The statuses the moves table lets into Active from the record's button (Pending moves on through its own steps). */
const FROM = new Set(["Incomplete", "Hold"]);

// The missing parts of the last press, by listing id: read by the missing-parts line, dropped when another listing shows.
let lacking: { id: string; parts: ReadyPart[] } | null = null;
const listeners = new Set<() => void>();
const setLacking = (next: typeof lacking) => {
  lacking = next;
  for (const l of listeners) l();
};

/** The parts the last press of the ready-to-list button found missing on `listingId`; empty for any other listing. */
export function useReadyLacking(listingId: string): ReadyPart[] {
  const now = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => lacking,
    () => null,
  );
  return now?.id === listingId ? now.parts : [];
}

export function useReadyAction({
  listing,
  open,
  isNewest,
  keeper,
}: RecordPartProps): RecordAction | null {
  const api = useContext(DetailsEditContext);
  // The screen's words (the company's own, read by the page with label()); none passed, no button.
  const words = usePhotoWords();
  const lackingNow = useReadyLacking(listing.id);
  const [busy, setBusy] = useState(false);
  // Turning to another listing drops the previous listing's missing parts (Quỹ hàng kept it: lỗi đã biết).
  useEffect(() => {
    if (lacking && lacking.id !== listing.id) setLacking(null);
  }, [listing.id]);
  // The status as the grid last saved it: the record's own copy is the one the page read, so after this button's own
  // write it would still say Incomplete and keep the button.
  const status = api?.saved(listing.id)?.standardStatus ?? listing.standardStatus;
  if (!api || !words || !open || !isNewest || !FROM.has(status)) return null;
  const readyWord = listing.transaction === "lease" ? words.readyLease : words.ready;
  return {
    key: "ready",
    label: readyWord,
    permission: "activateListing",
    // Own scope of activateListing is the unit one keeps or one nobody keeps (keepers of the server, G-2911-142). On a
    // sample screen there is no keeper and the button follows the sample's rule, as the other sample buttons do.
    ...(keeper === undefined ? {} : { mine: keeper === null || keeper.kind === "viewer" }),
    busy,
    // Not the completeness line's «Còn thiếu» (row 3b's five parts): what this button needs to list, named as such.
    ...(lackingNow.length > 0
      ? {
          missing: {
            lead: `${readyWord} còn thiếu:`,
            items: lackingNow.map((part) => ({ key: READY_FIELD[part], label: words.parts[part] })),
          },
        }
      : {}),
    onSelect: () => {
      const saved = api.saved(listing.id) ?? api.read?.(listing.id);
      if (!saved) return;
      const ready = readyToList(saved);
      if (!ready.ready) {
        setLacking({ id: listing.id, parts: ready.missing });
        return;
      }
      setLacking(null);
      setBusy(true);
      void api
        .write(
          listing.id,
          { field: "standardStatus", standardStatus: "Active" },
          new Date().toISOString(),
        )
        .then((out) => {
          if (out === "saved") api.changed();
        })
        .finally(() => setBusy(false));
    },
  };
}
