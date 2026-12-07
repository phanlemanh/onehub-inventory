"use client";
// The one draft of a new unit (roadmap row 12, them-can), shared by the four draft slots. The draft's body and its foot
// are separate React trees (listingDraftView: body and footer), so a context in the body could not reach the save
// button: the slots read one small store instead (useSyncExternalStore). Every change replaces the state with a new one
// built by the pure steps of draft-rules.ts. The unit slot empties it when the draft opens and when it closes.
import { useSyncExternalStore } from "react";

import { openRecordAddress } from "@/components/candidate/data-region";

import { EMPTY_DRAFT, type DraftState } from "./draft-rules";

let current: DraftState = EMPTY_DRAFT;
const listeners = new Set<() => void>();

/** The draft as it stands now. */
export function readDraft(): DraftState {
  return current;
}

/** Replaces the draft with what `step` builds from it; every slot reads the new one. */
export function updateDraft(step: (draft: DraftState) => DraftState): void {
  const next = step(current);
  if (next === current) return;
  current = next;
  for (const listener of listeners) listener();
}

/** Back to an empty draft (the draft opened or closed). */
export function resetDraft(): void {
  updateDraft(() => EMPTY_DRAFT);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const serverDraft = (): DraftState => EMPTY_DRAFT;

/** The draft, read by a slot; the slot draws again whenever it changes. */
export function useDraft(): DraftState {
  return useSyncExternalStore(subscribe, readDraft, serverDraft);
}

/**
 * After a save: the page reads its rows again, so the grid has the new one, and the same panel turns into the record of
 * the new listing — the draft's history entry replaced by the record's address (VP10-4: the panel switches records only
 * through its address).
 */
export function openSavedRecord(id: string, refresh: () => void): void {
  refresh();
  openRecordAddress(id);
}
