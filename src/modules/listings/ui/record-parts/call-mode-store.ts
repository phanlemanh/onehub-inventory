"use client";
// Which listing's record is in its call mode (row 14a, AC-1). The button at the record's foot and the record's body are
// drawn apart by the frame, so the button tells the body through this one shared value, kept in memory only: nothing
// goes to the browser's storage, and a reload is back to reading the record.
import { useEffect, useSyncExternalStore } from "react";

import type { Listing } from "@/generated/ontology";

import type { CallPick, FromMessage } from "./call-mode-rules";
import type { CallDoor, CallTyped } from "./call-result";

/** What a call opens with, where it was begun somewhere else: the result picked there, or what an owner wrote. */
export interface CallStart {
  outcome: CallPick | null;
  message?: MessageCall;
}

/** A call opened on what an owner wrote (row ZL-6): filled in, and sent through the place it was opened from. */
export interface MessageCall {
  offered: FromMessage;
  /** The unit as it stood for the offer: the server worked it out after the page read the record. */
  standing: Pick<Listing, "version" | "listPrice" | "standardStatus">;
  /** Its code and what it is offered for: enough, with the above, for a record the page has not read yet. */
  unit: { unitCode: string; transaction?: "sale" | "lease" | undefined };
  door: CallDoor;
  /** Told what the person wrote, as it changes, by a screen that may have to close under them. */
  onTyped: (typed: CallTyped) => void;
  /**
   * The call mode is gone, by whichever way but its own place (`putAwayCall`). `dropped`: the person let go of what was
   * typed; else the browser took it away, and the words are still theirs.
   */
  onLeft: (dropped: boolean) => void;
}

const listeners = new Set<() => void>();
let calling: string | null = null;
let begun: CallStart | undefined;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

function set(next: string | null, start?: CallStart) {
  const left = begun?.message;
  // The call of a message that is there already stays the call of that message.
  if (calling === next && left) return;
  begun = start;
  if (calling === next) return;
  calling = next;
  for (const listener of listeners) listener();
  left?.onLeft(true);
}

/** Turns the record of `listingId` to its call mode; with `start`, to a call begun somewhere else. */
export const enterCallMode = (listingId: string, start?: CallStart): void => set(listingId, start);

/** Turns the record back to reading. */
export const leaveCallMode = (): void => set(null);

/** What the call that is open was begun with; absent for one begun in its record. */
export const callStart = (): CallStart | undefined => begun;

/** Takes the call opened on `message` off the screen, if it is there yet: its place is gone, and nobody is told. */
export function putAwayCall(message: MessageCall): void {
  if (begun?.message !== message) return;
  begun = undefined;
  set(null);
}

/** What draws the call of a message, its record or the sentence that the record is gone. */
let places = 0;

/** Holds the call opened on `message` while this is on the page; it left by the browser's Back when nothing does any more. */
export function useHoldsCall(message: MessageCall | undefined): void {
  useEffect(() => {
    if (!message) return;
    places += 1;
    return () => {
      places -= 1;
      // Not on the spot: an effect that runs twice is back at once, and a record that goes leaves its place to what says so.
      queueMicrotask(() => {
        if (places > 0 || begun?.message !== message) return;
        putAwayCall(message);
        message.onLeft(false);
      });
    };
  }, [message]);
}

/** The listing whose call was opened on a message; null when none is. */
export const useCallFromMessage = (): string | null =>
  useSyncExternalStore(
    subscribe,
    () => (begun?.message ? calling : null),
    () => null,
  );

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
