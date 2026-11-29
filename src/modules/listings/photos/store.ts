// Where a photo's bytes live (row 15, design §4, Hỏi-1): one interface, two adapters. On a development machine, in CI
// and in a grading round the bytes sit in the table unit_photo_files, under the same row rules as the photo rows
// (storage-db.ts). The real environments keep them in the private Supabase Storage bucket `unit-photos`
// (storage-supabase.ts, the only file that reads the storage key). The path of a file is never taken from a request: it
// is built from the photo row, which was read through withCompany, so row level security already decided the caller
// may see it.
import type { DbClient } from "@/modules/identity/server";

export type PhotoSize = "original" | "thumb";
export const PHOTO_SIZES: readonly PhotoSize[] = ["original", "thumb"];

/** The photo row's part a store needs: its company and id make the path. */
export interface StoredPhoto {
  id: string;
  companyId: string;
  mime: string;
}

/** How one file reaches the browser: the bytes from our own route, or a link the server signed for a short while. */
export type PhotoRead =
  { kind: "bytes"; data: Uint8Array } | { kind: "link"; url: string } | { kind: "gone" };

export interface PhotoStore {
  /** Whether the store can be used at all; the real store without its key cannot (the screen says so). */
  ready: boolean;
  put(c: DbClient, photo: StoredPhoto, size: PhotoSize, data: Uint8Array): Promise<void>;
  /** Deletes both copies; throws when a copy could not be deleted, so the removal is not recorded. */
  remove(c: DbClient, photo: StoredPhoto): Promise<void>;
  read(c: DbClient, photo: StoredPhoto, size: PhotoSize): Promise<PhotoRead>;
}

/** The path of one file in the bucket: company, photo, size. */
export const photoPath = (photo: StoredPhoto, size: PhotoSize) =>
  `${photo.companyId}/${photo.id}/${size}`;
