"use client";
// What the inventory's add row hands to the draft beside the text in the address (row DT-6, AC-1): the project or tower
// picked there, or the unit a team lead picked. The address keeps the typed text alone, so the draft takes this only
// while its text is the one it was picked with; after a reload only the text comes back, and it is searched again.
import { useSyncExternalStore } from "react";

import type { FoundUnit, UnitKeeper } from "../../unit-search-types";

import type { PlaceAt } from "./draft-rules";

/** A place to start the three fields from, or a unit already picked. */
export type DraftStart =
  | { kind: "place"; at: PlaceAt }
  | { kind: "unit"; unit: FoundUnit; code: string; keeper: UnitKeeper | null };

let current: { seed: string; start: DraftStart } | null = null;
const listeners = new Set<() => void>();

/** Keeps what was picked for the draft about to open with this text; null when only the text goes. */
export function seedPlace(seed: string, start: DraftStart | null): void {
  current = start && { seed, start };
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** What was picked with this very text, or null. */
export function usePlaceSeed(seed: string): DraftStart | null {
  const kept = useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
  return seed !== "" && kept?.seed === seed ? kept.start : null;
}
