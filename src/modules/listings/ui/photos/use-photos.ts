"use client";
// The photos of a listing as this page holds them (row 15): one list per listing and source, read once and shared by
// the photo at the head of the record (part 1) and the photo part (part 7), so a cover changed in one shows in both at
// once (AC-5). The page's memory only: nothing is written to the browser's storage (AC-8).
import { useCallback, useEffect, useSyncExternalStore } from "react";

import { usePhotoSource, type PhotoSource, type PhotoView } from "./source";

export type PhotoList =
  | { status: "loading"; photos: readonly PhotoView[] }
  | { status: "error"; photos: readonly PhotoView[] }
  | { status: "ready"; photos: readonly PhotoView[] };

const LOADING: PhotoList = { status: "loading", photos: [] };

const lists = new WeakMap<PhotoSource, Map<string, PhotoList>>();
const listeners = new Set<() => void>();
const loading = new WeakMap<PhotoSource, Map<string, Promise<void>>>();

function bookOf(source: PhotoSource): Map<string, PhotoList> {
  let book = lists.get(source);
  if (!book) {
    book = new Map();
    lists.set(source, book);
  }
  return book;
}

function put(source: PhotoSource, listingId: string, list: PhotoList) {
  bookOf(source).set(listingId, list);
  for (const l of listeners) l();
}

/** Reads the list from the source again; the photos shown stay until the answer comes. */
export function reloadPhotos(source: PhotoSource, listingId: string): Promise<void> {
  let running = loading.get(source);
  if (!running) {
    running = new Map();
    loading.set(source, running);
  }
  const busy = running.get(listingId);
  if (busy) return busy;
  const before = bookOf(source).get(listingId);
  if (!before) put(source, listingId, LOADING);
  const work = source
    .list(listingId)
    .then(
      (photos) => put(source, listingId, { status: "ready", photos }),
      () =>
        put(source, listingId, {
          status: before?.status === "ready" ? "ready" : "error",
          photos: before?.photos ?? [],
        }),
    )
    .finally(() => running.delete(listingId));
  running.set(listingId, work);
  return work;
}

/** Shows `photos` at once (a change the person just made, or the server's answer to it). */
export function showPhotos(source: PhotoSource, listingId: string, photos: readonly PhotoView[]) {
  put(source, listingId, { status: "ready", photos });
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

/** The photos of `listingId`, read on first use; `reload` reads them again. */
export function usePhotos(listingId: string): {
  list: PhotoList;
  source: PhotoSource;
  reload: () => void;
} {
  const source = usePhotoSource();
  const list = useSyncExternalStore(
    subscribe,
    () => bookOf(source).get(listingId) ?? LOADING,
    () => LOADING,
  );
  const known = bookOf(source).has(listingId);
  useEffect(() => {
    if (!known && listingId) void reloadPhotos(source, listingId);
  }, [known, listingId, source]);
  const reload = useCallback(() => void reloadPhotos(source, listingId), [source, listingId]);
  return { list, source, reload };
}

/** Cover first, then by place: the order the server answers in, kept after a change made on the page. */
export function inOrder(photos: readonly PhotoView[]): PhotoView[] {
  return photos
    .map((p, i) => ({ p, i }))
    .sort(
      (a, b) =>
        Number(b.p.isCover && b.p.permission === "Public") -
          Number(a.p.isCover && a.p.permission === "Public") || a.i - b.i,
    )
    .map(({ p }) => p);
}
