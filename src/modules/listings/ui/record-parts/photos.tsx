"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the cover photo and the photo strip at the top of the record.
// The frame wraps this slot: on a phone it runs edge to edge (no side padding), from 768 px it stays inside the body.
// Filled by row 15 `anh-va-san-sang-ban`. Only that row edits this file; the record frame reads it through ./order.ts.
// The frame calls this part as a plain function (PhotosPart): its hooks are always called in the same order, and it gives
// nothing while the list is read or when the listing has no shareable photo, so the record keeps no trace of it (AC-4).
import type { ReactNode } from "react";

import { PhotoHead } from "../photos/photo-head";
import { usePhotos } from "../photos/use-photos";

import type { RecordPartProps } from "./types";

export function RecordPhotos({ listing, data }: RecordPartProps): ReactNode {
  const { list, source } = usePhotos(listing.id);
  const shareable = list.photos.filter((p) => p.permission === "Public");
  if (list.status !== "ready" || shareable.length === 0) return null;
  return (
    <PhotoHead
      key={listing.id}
      photos={shareable}
      source={source}
      unitNumber={data.unit.unitNumber}
    />
  );
}
