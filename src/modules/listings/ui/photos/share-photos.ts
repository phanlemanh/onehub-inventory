"use client";
// The photos that go with a unit sent to a customer (row 16a, _acceptance/chep-cho-khach E3, E12): the one door the
// sharing module asks. A real company asks the server, which runs the public photo rule after its query; the sample
// company runs the very same rule over its drawn photos. Only order and bytes leave this door — no tab, no id kept.
import { publicPhotoOrder, type PhotoRow } from "../../public-photo-order";

import { samplePhotoRows } from "./sample-source";

export type SharePhoto = { order: number; href: string };

/** Where the sample company's photos come from; tests pass their own rows. */
export type SampleRows = (listingId: string) => {
  rows: readonly PhotoRow[];
  href(photoId: string): string;
};

export async function sharePhotos(
  listingId: string,
  live: boolean,
  sampleRows: SampleRows = samplePhotoRows,
): Promise<SharePhoto[]> {
  if (live) {
    const res = await fetch(`/api/v1/listings/${listingId}/photos?for=share`);
    if (!res.ok) throw new Error("photos");
    return ((await res.json()) as { photos: SharePhoto[] }).photos;
  }
  const { rows, href } = sampleRows(listingId);
  return publicPhotoOrder(rows, href).map(({ order, href: h }) => ({ order, href: h }));
}
