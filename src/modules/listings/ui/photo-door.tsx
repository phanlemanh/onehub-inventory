"use client";
// The browser's door to a unit's photos (row 15): the calls of /api/v1/listings/[id]/photos, each answered with one
// outcome the photo parts of the record can show. Lent by the inventory page through PhotoDoorProvider only when the page
// reads the database; the sample page lends none, and the photo parts then draw nothing.
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import type { PhotoDrawer, PhotoRefusal } from "../photos/rules";

import type { PhotoWords } from "./photos-copy";

/** One photo as the server lists it (no uploader, no file path). */
export interface PhotoItem {
  id: string;
  drawer: PhotoDrawer;
  isCover: boolean;
  seq: number;
  width: number;
  height: number;
}

export interface PhotoListing {
  photos: PhotoItem[];
  seesInternal: boolean;
  canChange: Record<PhotoDrawer, boolean>;
  storeReady: boolean;
}

export type PhotoWrite =
  | { kind: "saved"; photo?: PhotoItem }
  | { kind: "refused"; why: PhotoRefusal | "forbidden" | "store-not-ready" | "offline" | "fault" };

export interface PhotoDoor {
  list(listingId: string): Promise<PhotoListing | null>;
  upload(
    listingId: string,
    drawer: PhotoDrawer,
    file: { original: Blob; thumb: Blob; width: number; height: number; name: string },
  ): Promise<PhotoWrite>;
  cover(listingId: string, photoId: string): Promise<PhotoWrite>;
  move(listingId: string, photoId: string, to: PhotoDrawer): Promise<PhotoWrite>;
  remove(listingId: string, photoId: string): Promise<PhotoWrite>;
  /** Where the browser reads one copy of a photo (our route: bytes, or a link signed for 60 seconds). */
  src(listingId: string, photoId: string, size: "thumb" | "original"): string;
}

const base = (listingId: string) => `/api/v1/listings/${encodeURIComponent(listingId)}/photos`;

async function outcome(res: Response): Promise<PhotoWrite> {
  if (res.ok) {
    const body = (await res.json().catch(() => ({}))) as { photo?: PhotoItem };
    return { kind: "saved", ...(body.photo ? { photo: body.photo } : {}) };
  }
  const body = (await res.json().catch(() => ({}))) as { error?: string; why?: PhotoRefusal };
  if (res.status === 403) return { kind: "refused", why: "forbidden" };
  if (body.error === "store-not-ready") return { kind: "refused", why: "store-not-ready" };
  if (body.error === "refused" && body.why) return { kind: "refused", why: body.why };
  return { kind: "refused", why: "fault" };
}

/** The real door, over /api/v1. Offline, nothing is sent (AGENTS.md: no writes while offline). */
export function httpPhotoDoor(
  deps: { fetch?: typeof fetch; online?: () => boolean } = {},
): PhotoDoor {
  const call = deps.fetch ?? ((input, init) => fetch(input, init));
  const online = deps.online ?? (() => typeof navigator === "undefined" || navigator.onLine);
  const write = async (url: string, init: RequestInit): Promise<PhotoWrite> => {
    if (!online()) return { kind: "refused", why: "offline" };
    try {
      return await outcome(await call(url, init));
    } catch {
      return { kind: "refused", why: "fault" };
    }
  };
  const json = (method: string, body?: unknown): RequestInit => ({
    method,
    headers: { "content-type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  return {
    async list(listingId) {
      try {
        const res = await call(base(listingId), { cache: "no-store" });
        return res.ok ? ((await res.json()) as PhotoListing) : null;
      } catch {
        return null;
      }
    },
    upload(listingId, drawer, file) {
      const form = new FormData();
      form.set("drawer", drawer);
      form.set("width", String(file.width));
      form.set("height", String(file.height));
      form.set("name", file.name);
      form.set("original", file.original);
      form.set("thumb", file.thumb);
      return write(base(listingId), { method: "POST", body: form });
    },
    cover: (listingId, photoId) =>
      write(`${base(listingId)}/${photoId}`, json("PATCH", { cover: true })),
    move: (listingId, photoId, to) =>
      write(
        `${base(listingId)}/${photoId}`,
        json("PATCH", { drawer: to, ...(to === "Sendable" ? { confirmPublish: true } : {}) }),
      ),
    remove: (listingId, photoId) => write(`${base(listingId)}/${photoId}`, json("DELETE")),
    src: (listingId, photoId, size) => `${base(listingId)}/${photoId}/file?size=${size}`,
  };
}

interface PhotoContext {
  door: PhotoDoor | null;
  words: PhotoWords | null;
}

const PhotoDoorContext = createContext<PhotoContext>({ door: null, words: null });

/**
 * Lends the photo door and the screen's label words to every record below it. `live` false (the sample page) lends no
 * door; `words` absent (no page passed them) lends none, and the row's slots then draw nothing.
 */
export function PhotoDoorProvider({
  live,
  door,
  words,
  children,
}: {
  live: boolean;
  /** A door of the tests; otherwise the real one when `live`. */
  door?: PhotoDoor;
  /** The label words the page reads with label() (photos-copy.ts). */
  words?: PhotoWords | undefined;
  children: ReactNode;
}) {
  // One real door for the life of the page, so the photo parts do not read again on every render.
  const [real] = useState(() => httpPhotoDoor());
  const value = useMemo(
    () => ({ door: door ?? (live ? real : null), words: words ?? null }),
    [door, live, real, words],
  );
  return <PhotoDoorContext.Provider value={value}>{children}</PhotoDoorContext.Provider>;
}

export const usePhotoDoor = (): PhotoDoor | null => useContext(PhotoDoorContext).door;
export const usePhotoWords = (): PhotoWords | null => useContext(PhotoDoorContext).words;
