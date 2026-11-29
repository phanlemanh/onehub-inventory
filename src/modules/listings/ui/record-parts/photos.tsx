"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the cover photo and the photo strip at the top of the record.
// The frame wraps this slot: on a phone it runs edge to edge (no side padding), from 768 px it stays inside the body.
// Filled by row 15 `anh-va-san-sang-ban`. Only that row edits this file; the record frame reads it through ./order.ts.
// The owner's «A» (27/11): the cover large, the other Sendable photos in a strip under it; a unit without photos shows one
// low line (no photos) that does not push the figures down (AC-10). Only Sendable photos show here: Internal papers
// stay in the photos section for whom may see them.
import type { ReactNode } from "react";
import { useState } from "react";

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
  const [shown, setShown] = useState<string | null>(null);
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
  const big = photos.find((p) => p.id === shown) ?? photos[0]!;
  const at = photos.indexOf(big);
  return (
    <div data-slot="record-cover" className="flex flex-col gap-1.5">
      {/* eslint-disable-next-line @next/next/no-img-element -- the photo route answers bytes or a 302 to a link signed for 60 s; next/image would cache and re-serve it past that */}
      <img
        src={door.src(listing.id, big.id, "original")}
        alt={C.photo(at + 1, photos.length)}
        className="aspect-video w-full bg-muted object-cover md:rounded-md"
      />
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
                aria-pressed={p.id === big.id}
                aria-label={C.photo(i + 1, photos.length)}
                onClick={() => setShown(p.id)}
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
    </div>
  );
}
