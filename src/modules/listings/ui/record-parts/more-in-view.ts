"use client";
// The listing in view of each open record, for the record head's «…» (row 12, decision -54). The record body
// (listing-record-full.tsx) turns to an earlier listing when the person picks it; the head's «…» is another React tree,
// so it cannot read the body's state: the body writes the pick here and the slot reads it (useSyncExternalStore), like
// the draft's store (draft-state.ts). Keyed by the record's view id; a record that closes forgets its pick.
import { useSyncExternalStore } from "react";

import { OPEN_STATUSES } from "../../sample";
import type { RecordPartProps } from "./types";

let picks: ReadonlyMap<string, string> = new Map();
const listeners = new Set<() => void>();

function publish(next: ReadonlyMap<string, string>): void {
  picks = next;
  for (const listener of listeners) listener();
}

/** The body turned record `viewId` to listing `listingId`. */
export function setPickedListing(viewId: string, listingId: string): void {
  if (picks.get(viewId) === listingId) return;
  publish(new Map(picks).set(viewId, listingId));
}

/** The record closed: its next opening starts at the newest listing again. */
export function forgetPickedListing(viewId: string): void {
  if (!picks.has(viewId)) return;
  const next = new Map(picks);
  next.delete(viewId);
  publish(next);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The listing id the body of record `viewId` shows, or undefined while it shows the newest. */
export function usePickedListingId(viewId: string): string | undefined {
  return useSyncExternalStore(
    subscribe,
    () => picks.get(viewId),
    () => undefined,
  );
}

/**
 * The frame's props turned to the listing in view: the picked one when the body turned to it, else what the frame gave
 * (the newest). An id the unit no longer lists falls back to the frame's.
 */
export function inViewProps(props: RecordPartProps, pickedId: string | undefined): RecordPartProps {
  const newest = props.data.listings[0];
  const listing = props.data.listings.find((l) => l.id === pickedId);
  if (!listing || listing.id === props.listing?.id) return props;
  return {
    ...props,
    listing,
    isNewest: listing.id === newest?.id,
    open: OPEN_STATUSES.includes(listing.standardStatus),
    // An earlier listing has its own holder; the frame's is the one of the listing it opened on (row 18b, AC-9).
    ...(props.keepers ? { keeper: props.keepers[listing.id] ?? null } : {}),
  };
}
