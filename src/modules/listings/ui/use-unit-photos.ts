"use client";
// One read of a unit's photos shared by the two photo parts of the record (row 15): the cover and strip at the top and
// the photos section read the same list, and a change in one shows in the other at once. Keyed by listing id: the
// server finds the unit, so every listing of the unit reads the same photos.
import { useCallback, useEffect, useSyncExternalStore } from "react";

import { photoOrder } from "../photos/rules";

import type { PhotoDoor, PhotoListing } from "./photo-door";

type Entry = { state: "loading" } | { state: "failed" } | { state: "ready"; listing: PhotoListing };

const entries = new Map<string, Entry>();
const listeners = new Set<() => void>();
const inFlight = new Map<string, Promise<void>>();
const LOADING: Entry = { state: "loading" };

function set(id: string, entry: Entry) {
  entries.set(id, entry);
  for (const l of listeners) l();
}

function load(door: PhotoDoor, id: string): Promise<void> {
  const running = inFlight.get(id);
  if (running) return running;
  const p = door
    .list(id)
    .then((listing) =>
      set(
        id,
        listing
          ? { state: "ready", listing: { ...listing, photos: photoOrder(listing.photos) } }
          : { state: "failed" },
      ),
    )
    .finally(() => inFlight.delete(id));
  inFlight.set(id, p);
  return p;
}

/** The photos of the listing's unit, read once and shared; `reload` reads them again after a change. */
export function useUnitPhotos(door: PhotoDoor | null, listingId: string) {
  const entry = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => entries.get(listingId) ?? LOADING,
    () => LOADING,
  );
  useEffect(() => {
    if (door && !entries.has(listingId)) void load(door, listingId);
  }, [door, listingId]);
  const reload = useCallback(
    () => (door ? load(door, listingId) : Promise.resolve()),
    [door, listingId],
  );
  return { entry, reload };
}

/**
 * The cover the record last read for this listing's unit, without reading anything: the phone card shows it once the
 * record changed the cover; undefined while the record has not read the unit's photos.
 */
export function useSeenCover(listingId: string): string | null | undefined {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => {
      const e = entries.get(listingId);
      return e?.state === "ready"
        ? (e.listing.photos.find((p) => p.isCover)?.id ?? null)
        : undefined;
    },
    () => undefined,
  );
}

/** Forgets every read (tests). */
export function forgetUnitPhotos() {
  entries.clear();
  inFlight.clear();
}
