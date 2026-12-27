"use client";
// The one draft of a new unit (roadmap row 12, them-can), shared by the four draft slots. The draft's body and its foot
// are separate React trees (listingDraftView: body and footer), so a context in the body could not reach the save
// button: the slots read one small store instead (useSyncExternalStore). Every change replaces the state with a new one
// built by the pure steps of draft-rules.ts. The unit slot empties it when the draft opens and when it closes.
import { useSyncExternalStore } from "react";

import { openSavedRecordAddress } from "@/components/candidate/data-region";

import { EMPTY_DRAFT, startOf, type DraftState } from "./draft-rules";

let current: DraftState = EMPTY_DRAFT;
/** The draft as it opened: empty, or with the unit the add row named. What was put in is told from it (row NQ-C). */
let start: DraftState = EMPTY_DRAFT;
/** Counts the drafts opened and closed: a save belongs to the one it left from. */
let opening = 0;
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
  opening += 1;
  start = EMPTY_DRAFT;
  updateDraft(() => EMPTY_DRAFT);
}

/** The add row put a unit in the draft: from here on that unit is where the draft starts, not something typed. */
export function draftStartsHere(): void {
  start = startOf(current);
  for (const listener of listeners) listener();
}

/**
 * Called at the save. The function it gives says whether the draft open now is still the one that sent (the rule of
 * src/components/candidate/late-answer.ts, for a draft kept outside React).
 */
export function draftSent(): () => boolean {
  const from = opening;
  return () => from === opening;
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

const readStart = (): DraftState => start;

/** The draft as it opened, for the rules that ask what was put in since (draft-rules.ts draftTyped). */
export function useDraftStart(): DraftState {
  return useSyncExternalStore(subscribe, readStart, serverDraft);
}

/**
 * After a save: the page reads its rows again, so the grid has the new one, and the same panel turns into the record of
 * the new listing — the draft's history entry replaced by the record's address (VP10-4: the panel switches records only
 * through its address). False when the draft has left the address meanwhile: nothing opens then.
 */
export function openSavedRecord(id: string, refresh: () => void): boolean {
  refresh();
  return openSavedRecordAddress(id);
}
