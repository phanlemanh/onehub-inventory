"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the cover photo and the photo strip at the top of the record.
// The frame wraps this slot: on a phone it runs edge to edge (no side padding), from 768 px it stays inside the body.
// Filled by row 15 `anh-va-san-sang-ban`. Only that row edits this file; the record frame reads it through ./order.ts.
// The owner's «A» (27/11): the cover large, the other Sendable photos in a strip under it; a unit without photos shows one
// low line (no photos) that does not push the figures down (AC-10). Only Sendable photos show here: Internal papers
// stay in the photos section for whom may see them. A press on the cover or a small photo opens the large photo viewer
// on that photo (the owner's «Lối 3», 30/11); closing it gives the focus back to the photo pressed.
import type { ReactNode } from "react";
import { useRef, useState } from "react";

import { Maximize2Icon } from "lucide-react";

import { PhotoViewer } from "@/components/candidate/photo-viewer";
import { Button } from "@/components/ui/button";

import { usePhotoDoor, usePhotoWords } from "../photo-door";
import { photosCopy } from "../photos-copy";
import { useUnitPhotos } from "../use-unit-photos";

import type { RecordPartProps } from "./types";

/** The cover and the strip; nothing on a page that lends no photo door, or while the photos are read. */
export function RecordPhotos({ listing }: RecordPartProps): ReactNode {
  const door = usePhotoDoor();
  const words = usePhotoWords();
  const { entry } = useUnitPhotos(door, listing.id);
  const [viewing, setViewing] = useState<number | null>(null);
  // The photo that opened the viewer: the focus goes back to it on closing (AC-10).
  const opener = useRef<HTMLElement | null>(null);
  const coverButton = useRef<HTMLButtonElement | null>(null);
  if (!door || !words || entry.state !== "ready") return null;
  const C = photosCopy(words);
  const photos = entry.listing.photos.filter((p) => p.drawer === "Sendable");
  if (photos.length === 0)
    return (
      <p
        data-slot="record-photos-none"
        className="flex items-center justify-between gap-2 px-4 py-2 text-sm text-muted-foreground md:px-0"
      >
        <span>{C.none}</span>
        {entry.listing.storeReady && entry.listing.canChange.Sendable ? (
          <Button
            variant="link"
            size="sm"
            onClick={() =>
              document
                .querySelector<HTMLElement>(
                  '[data-slot="record-photo-manager"] [data-slot="photo-upload"] button',
                )
                ?.focus()
            }
          >
            {C.upload}
          </Button>
        ) : null}
      </p>
    );
  const cover = photos[0]!;
  const name = (i: number) => C.photo(i + 1, photos.length);
  const open = (i: number, from: HTMLElement | null) => {
    opener.current = from;
    setViewing(i);
  };
  return (
    <div data-slot="record-cover" className="flex flex-col gap-1.5">
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element -- reason: the photo route answers bytes or a 302 to a link signed for 60 s, which next/image would cache past. A mouse opens the viewer on the cover itself, the keyboard through the «Xem ảnh» button in its corner */}
        <img
          src={door.src(listing.id, cover.id, "original")}
          alt={name(0)}
          onClick={() => open(0, coverButton.current)}
          className="aspect-video w-full cursor-zoom-in bg-muted object-cover md:rounded-md"
        />
        <span className="absolute right-2 bottom-2">
          <Button
            ref={coverButton}
            variant="secondary"
            size="icon-sm"
            aria-haspopup="dialog"
            aria-label={C.viewer}
            title={C.viewer}
            onClick={(e) => open(0, e.currentTarget)}
          >
            <Maximize2Icon aria-hidden="true" />
          </Button>
        </span>
      </div>
      {photos.length > 1 ? (
        <ul
          data-slot="record-photo-strip"
          className="flex gap-1.5 overflow-x-auto px-4 pb-1 md:px-0"
        >
          {photos.map((p, i) => (
            <li key={p.id} className="shrink-0">
              <Button
                variant="ghost"
                size="icon-lg"
                aria-haspopup="dialog"
                aria-label={name(i)}
                onClick={(e) => open(i, e.currentTarget)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- see the cover above */}
                <img
                  src={door.src(listing.id, p.id, "thumb")}
                  alt=""
                  className="size-full rounded-sm object-cover"
                />
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
      <PhotoViewer
        title={C.viewer}
        at={viewing}
        onClose={() => setViewing(null)}
        returnTo={() => opener.current}
        photos={photos.map((p, i) => ({
          id: p.id,
          src: door.src(listing.id, p.id, "original"),
          thumb: door.src(listing.id, p.id, "thumb"),
          alt: name(i),
        }))}
      />
    </div>
  );
}
