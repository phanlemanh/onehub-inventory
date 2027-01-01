"use client";
// Where the photos of a listing come from (row 15): the real doors of /api/v1 on a company with a database, or the
// sample photos on the sample company (no database, development only; ./sample-source.ts). The record never knows
// which: the grid lends its source through PhotoSourceProvider, as it lends its write to the record (row 3g).
// Nothing here is kept outside the page: no id, list or address of a photo goes to localStorage, sessionStorage,
// IndexedDB or Cache Storage (AC-8); the bytes come back with «private, no-store».
import { createContext, createElement, useContext, type ReactNode } from "react";

import type { WriteOutcome } from "@/components/candidate/use-change";
import { failureOfStatus, writeFetch, WriteRefused } from "@/lib/write-failure";
import { hearRefusal, isTabOver, markFor, TAB_OWNER } from "@/modules/identity";

export type PhotoTab = "Public" | "Private";

/** One photo as the doors answer it (photos-server.ts, ListingPhotoView). */
export interface PhotoView {
  id: string;
  permission: PhotoTab;
  isCover: boolean;
  width: number;
  height: number;
  thumbWidth: number;
  thumbHeight: number;
  addedAt: string;
}

/** A change of one photo, as PATCH /api/v1/listing-photos/[photoId] takes it. */
export type PhotoChange =
  | { action: "cover" }
  | { action: "move"; tab: PhotoTab }
  | { action: "remove" }
  | { action: "restore" };

/** How one upload went. A refusal the server names by code stays on the tile with its words. */
export type UploadOutcome =
  | { kind: "added" }
  | { kind: "rejected"; reason: "type" | "too-large-stored" | "too-many" }
  | { kind: "failed"; why: "offline" | "expired" | "refused" | "fault" };

export interface PhotoSource {
  /** The photos of a listing the person may see, cover first then by place; throws when they cannot be read. */
  list(listingId: string): Promise<PhotoView[]>;
  /** Where the page reads one rendition's bytes. */
  href(photoId: string, variant: "full" | "thumb"): string;
  /** Sends one photo's two renditions to `tab`; `progress` gets the share sent, 0 to 1. */
  upload(
    listingId: string,
    tab: PhotoTab,
    parts: { full: Blob; thumb: Blob },
    progress: (share: number) => void,
  ): Promise<UploadOutcome>;
  /**
   * Changes one photo; on success, the listing's photos as the server keeps them now. `again`: an undo found the same
   * picture back in the listing, added again from where it came (row ZL-7).
   */
  change(
    photoId: string,
    change: PhotoChange,
  ): Promise<{ outcome: WriteOutcome; photos?: PhotoView[]; again?: true }>;
}

const PHOTO_CODES: Readonly<
  Record<string, Extract<UploadOutcome, { kind: "rejected" }>["reason"]>
> = {
  "photo-type": "type",
  "photo-too-large": "too-large-stored",
  "photo-too-many": "too-many",
};

/** The doors of /api/v1 (photos-http.ts). */
export const HTTP_PHOTO_SOURCE: PhotoSource = {
  async list(listingId) {
    const response = await fetch(`/api/v1/listings/${encodeURIComponent(listingId)}/photos`, {
      cache: "no-store",
    });
    if (!response.ok) throw new Error(`photos ${response.status}`);
    const body = (await response.json()) as { photos?: PhotoView[] };
    return body.photos ?? [];
  },
  href: (photoId, variant) => `/api/v1/listing-photos/${encodeURIComponent(photoId)}/${variant}`,
  upload(listingId, tab, parts, progress) {
    const form = new FormData();
    form.append("tab", tab);
    form.append("full", parts.full, "full");
    form.append("thumb", parts.thumb, "thumb");
    // XMLHttpRequest, not fetch: it is the browser's one way to report how much of a body went up (the tile's bar).
    return new Promise<UploadOutcome>((resolve) => {
      const address = `/api/v1/listings/${encodeURIComponent(listingId)}/photos`;
      const request = new XMLHttpRequest();
      request.open("POST", address);
      // The mark every other write gets from the frame, which sees fetch alone (record trang-cu-khong-ghi-nham).
      const mark = markFor(address, "POST");
      if (mark !== null) request.setRequestHeader(TAB_OWNER, mark);
      request.upload.onprogress = (event) => {
        if (event.lengthComputable && event.total > 0) progress(event.loaded / event.total);
      };
      request.onerror = () => resolve({ kind: "failed", why: "offline" });
      request.onabort = () => resolve({ kind: "failed", why: "offline" });
      request.onload = async () => {
        if (mark !== null) await hearRefusal(request.status, mark);
        if (request.status === 201) {
          progress(1);
          resolve({ kind: "added" });
          return;
        }
        let code = "";
        try {
          code = String((JSON.parse(request.responseText) as { error?: unknown }).error ?? "");
        } catch {
          // an answer that is not JSON reads by its status only
        }
        const reason = PHOTO_CODES[code];
        if (reason) {
          resolve({ kind: "rejected", reason });
          return;
        }
        const why = failureOfStatus(request.status);
        resolve({
          kind: "failed",
          why: why === "expired" || why === "refused" ? why : "fault",
        });
      };
      if (!isTabOver()) request.send(form);
    });
  },
  async change(photoId, change) {
    // One write door of the screens (src/lib/write-failure.ts): a thrown failure is read by the caller's door.
    let response: Response;
    try {
      response = await writeFetch(`/api/v1/listing-photos/${encodeURIComponent(photoId)}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(change),
      });
    } catch (failure) {
      // 409 is «photo-again» alone here (photos-http.ts); a photo that is gone answers 404.
      if (failure instanceof WriteRefused && failure.status === 409)
        return { outcome: "conflict", again: true };
      throw failure;
    }
    const body = (await response.json().catch(() => null)) as { photos?: PhotoView[] } | null;
    return body?.photos ? { outcome: "saved", photos: body.photos } : { outcome: "fault" };
  },
};

const PhotoSourceContext = createContext<PhotoSource>(HTTP_PHOTO_SOURCE);

/** Lends a photo source to every record under it; without one, the record reads /api/v1. */
export function PhotoSourceProvider({
  source,
  children,
}: {
  source: PhotoSource | null;
  children: ReactNode;
}) {
  return createElement(
    PhotoSourceContext.Provider,
    { value: source ?? HTTP_PHOTO_SOURCE },
    children,
  );
}

export function usePhotoSource(): PhotoSource {
  return useContext(PhotoSourceContext);
}
