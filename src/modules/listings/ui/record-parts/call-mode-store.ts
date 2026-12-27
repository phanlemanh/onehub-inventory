"use client";
// Which listing's record is in its call mode (row 14a, AC-1). The button at the record's foot and the record's body are
// drawn apart by the frame, so the button tells the body through this one shared value, kept in memory only: nothing
// goes to the browser's storage, and a reload is back to reading the record.
import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
let calling: string | null = null;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

function set(next: string | null) {
  if (calling === next) return;
  calling = next;
  for (const listener of listeners) listener();
}

/** Turns the record of `listingId` to its call mode. */
export const enterCallMode = (listingId: string): void => set(listingId);

/** Turns the record back to reading. */
export const leaveCallMode = (): void => set(null);

/** The listing whose record is in its call mode at this press; null when none is. */
export const callModeNow = (): string | null => calling;

/** Whether the record of `listingId` is in its call mode. */
export function useCallModeOf(listingId: string): boolean {
  return useSyncExternalStore(
    subscribe,
    () => calling === listingId,
    () => false,
  );
}
