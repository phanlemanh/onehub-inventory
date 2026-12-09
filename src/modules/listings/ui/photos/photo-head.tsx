"use client";
// The photo at the head of the unit record (row 15, part 1, Hỏi-1 «lối A» after ReUI product-detail-5): one large picture
// at 4:3 with its place («1/8») in the corner, and the small pictures in one strip right under it; pressing a small one
// shows it large. Only the shareable tab is shown here; the cover comes first. On a phone the record frame runs it edge to
// edge, from 768 px it stays inside the body's padding (listing-record-full.tsx, PhotosPart).
// Plain <img>, not next/image: the bytes come back «private, no-store», and the image optimiser would keep a copy of them
// on the server's disk (AC-8).
import { useState } from "react";

import { Badge } from "@/components/reui/badge";
import { cn } from "cn";

import { PHOTO_COPY } from "./copy";
import type { PhotoSource, PhotoView } from "./source";

export function PhotoHead({
  photos,
  source,
  unitNumber,
}: {
  /** The shareable photos, cover first. */
  photos: readonly PhotoView[];
  source: PhotoSource;
  unitNumber: string;
}) {
  const [shownId, setShownId] = useState<string | null>(null);
  const at = Math.max(
    0,
    photos.findIndex((p) => p.id === shownId),
  );
  const shown = photos[at];
  if (!shown) return null;
  const of = photos.length;
  return (
    <div data-slot="photo-head" className="flex flex-col gap-2">
      <div className="relative aspect-4/3 w-full overflow-hidden bg-muted md:rounded-md">
        {/* eslint-disable-next-line @next/next/no-img-element -- the bytes are «private, no-store»; the image optimiser would keep them on disk (AC-8) */}
        <img
          data-slot="photo-head-image"
          data-photo-id={shown.id}
          src={source.href(shown.id, "full")}
          alt={PHOTO_COPY.alt(unitNumber, at + 1, of)}
          className="size-full object-cover"
          decoding="async"
        />
        <Badge
          variant="invert"
          data-slot="photo-head-place"
          className="absolute right-2 bottom-2 tabular-nums"
        >
          {PHOTO_COPY.place(at + 1, of)}
        </Badge>
      </div>
      {of > 1 ? (
        <ul
          data-slot="photo-head-strip"
          aria-label={PHOTO_COPY.section}
          className="-mx-0.5 flex gap-2 overflow-x-auto p-0.5 max-md:mx-0 max-md:px-4"
        >
          {photos.map((photo, i) => (
            <li key={photo.id} className="shrink-0">
              {/* eslint-disable-next-line onehub-ui/no-raw-controls -- the small picture is the control (lối A of
                  product-detail-5); Button's sizes are for icons and words, not for a picture. */}
              <button
                type="button"
                data-slot="photo-head-thumb"
                data-photo-id={photo.id}
                aria-label={PHOTO_COPY.show(i + 1)}
                aria-current={i === at ? "true" : undefined}
                onClick={() => setShownId(photo.id)}
                className={cn(
                  "block size-14 overflow-hidden rounded-md bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  i === at
                    ? "ring-2 ring-primary"
                    : "opacity-80 transition-opacity hover:opacity-100",
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- the bytes are «private, no-store»; the image optimiser would keep them on disk (AC-8) */}
                <img
                  src={source.href(photo.id, "thumb")}
                  alt=""
                  className="size-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
