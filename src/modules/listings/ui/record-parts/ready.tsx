"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the ready-to-list button at the head of the freshness and completeness part.
// Filled by row 15 `anh-va-san-sang-ban`. Only that row edits this file; the record frame reads it through ./order.ts and draws the
// button itself (an outline button, or a menu item), so the row chooses what the button does, never how it looks.
// The ready-to-list button (design §7, AC-8): on the newest open listing that is Incomplete or Hold, for whom activateListing lets.
// Pressed, it reads the one readiness rule (readyToList) on the listing as last saved: every part there, it writes the
// one move to Active through the grid's write (the server checks the same rule again); a part missing, it writes
// nothing and keeps the missing parts for the missing-parts line, until the listing in view changes.
import { useContext, useEffect, useState, useSyncExternalStore } from "react";

import { LABELS } from "../../../../generated/labels";

import { readyToList, type ReadyPart } from "../../ready";
import { DetailsEditContext } from "../listing-details-edit";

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

/** A concept's word from the generated label table (listings may not use company-config); the lease word when it has one. */
const word = (concept: keyof typeof LABELS, transaction?: "sale" | "lease"): string => {
  const entry = LABELS[concept] as { pref: string; lease?: string };
  return transaction === "lease" && entry.lease ? entry.lease : entry.pref;
};

/** The field each part is on, as the frame names a line it can take the person to. */
const FIELD: Record<ReadyPart, string> = {
  ListPrice: "listPrice",
  FeeInclusion: "feeInclusion",
  LegalStatus: "legalStatus",
  OccupantType: "occupantType",
};

export function useReadyAction({
  listing,
  open,
  isNewest,
  keeper,
}: RecordPartProps): RecordAction | null {
  const api = useContext(DetailsEditContext);
  const lackingNow = useReadyLacking(listing.id);
  const [busy, setBusy] = useState(false);
  // Turning to another listing drops the previous listing's missing parts (Quỹ hàng kept it: lỗi đã biết).
  useEffect(() => {
    if (lacking && lacking.id !== listing.id) setLacking(null);
  }, [listing.id]);
  if (!api || !open || !isNewest || !FROM.has(listing.standardStatus)) return null;
  return {
    key: "ready",
    label: word("ReadyToList", listing.transaction),
    permission: "activateListing",
    // Own scope of activateListing is the unit one keeps or one nobody keeps (keepers of the server, G-2911-142). On a
    // sample screen there is no keeper and the button follows the sample's rule, as the other sample buttons do.
    ...(keeper === undefined ? {} : { mine: keeper === null || keeper.kind === "viewer" }),
    busy,
    // Not the completeness line's «Còn thiếu» (row 3b's five parts): what this button needs to list, named as such.
    ...(lackingNow.length > 0
      ? {
          missing: {
            lead: `${word("ReadyToList", listing.transaction)} còn thiếu:`,
            items: lackingNow.map((part) => ({ key: FIELD[part], label: word(part) })),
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
