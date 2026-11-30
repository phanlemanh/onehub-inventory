// Pure rules of a unit's photos (row 15, _acceptance/anh-va-san-sang-ban, design §5, §6, Hỏi-8): what a file is by its
// first bytes, how many a drawer takes, which photo is the cover. Browser-safe: the upload bar and the server share it.

export type PhotoDrawer = "Sendable" | "Internal";
export const PHOTO_DRAWERS: readonly PhotoDrawer[] = ["Sendable", "Internal"];

export type PhotoKind = "jpeg" | "png" | "webp";
export const PHOTO_MIME: Record<PhotoKind, string> = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

/** At most this many photos in one drawer of one unit (Hỏi-8); only a new upload is stopped. */
export const DRAWER_LIMIT = 30;
/** The browser shrinks a photo to this long side before it sends it (Hỏi-8). */
export const LONG_SIDE = 2048;
/** The thumbnail's long side. */
export const THUMB_SIDE = 480;
/** The largest body one upload sends (under the 4.5 MB a Vercel request takes). */
export const UPLOAD_LIMIT = 4 * 1024 * 1024;
/** A viewing link lives this many seconds (Hỏi-8, Quỹ hàng ADR-0014). */
export const LINK_SECONDS = 60;

const starts = (bytes: Uint8Array, at: number, sig: readonly number[]) =>
  sig.every((b, i) => bytes[at + i] === b);

/** Whether the first bytes are an ISO media file of the HEIF family (HEIC, HEIF, AVIF): «ftyp» at byte 4. */
export function isHeif(bytes: Uint8Array): boolean {
  return bytes.length >= 12 && starts(bytes, 4, [0x66, 0x74, 0x79, 0x70]);
}

/** What a file is by its first bytes, never by its name: JPEG, PNG or WebP, or null for anything else (HEIC, PDF). */
export function sniffImage(bytes: Uint8Array): PhotoKind | null {
  if (bytes.length >= 3 && starts(bytes, 0, [0xff, 0xd8, 0xff])) return "jpeg";
  if (bytes.length >= 8 && starts(bytes, 0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    return "png";
  if (
    bytes.length >= 12 &&
    starts(bytes, 0, [0x52, 0x49, 0x46, 0x46]) &&
    starts(bytes, 8, [0x57, 0x45, 0x42, 0x50])
  )
    return "webp";
  return null;
}

/** Why one file of an upload is not kept; the screen says it with the file's name. */
export type PhotoRefusal =
  "empty" | "not-image" | "unsupported-format" | "too-large" | "section-full";

/** Whether one file may be kept, before anything is written. `count` is the drawer's photos now. */
export function checkPhotoFile(
  bytes: Uint8Array,
  count: number,
): { ok: true; kind: PhotoKind } | { ok: false; why: PhotoRefusal } {
  if (bytes.length === 0) return { ok: false, why: "empty" };
  const kind = sniffImage(bytes);
  // A photo format the store does not take (HEIC from an iPhone) is told apart from a file that is no photo at all.
  if (!kind) return { ok: false, why: isHeif(bytes) ? "unsupported-format" : "not-image" };
  if (bytes.length > UPLOAD_LIMIT) return { ok: false, why: "too-large" };
  if (count >= DRAWER_LIMIT) return { ok: false, why: "section-full" };
  return { ok: true, kind };
}

/** The part of a photo the cover rule reads. */
export interface CoverPhoto {
  id: string;
  drawer: PhotoDrawer;
  seq: number;
  isCover: boolean;
}

/** Whether a drawer of a unit is full (Hỏi-8). */
export const drawerFull = (photos: readonly Pick<CoverPhoto, "drawer">[], drawer: PhotoDrawer) =>
  photos.filter((p) => p.drawer === drawer).length >= DRAWER_LIMIT;

/**
 * The cover once `leaving` is no longer a Sendable photo of the unit (removed, or moved to Internal): the photo stays
 * the cover unless it is the one leaving, else the next Sendable photo by upload order becomes it; no Sendable photo, no
 * cover. An Internal photo is never the cover.
 */
export function nextCover(photos: readonly CoverPhoto[], leaving: string): string | null {
  const sendable = photos
    .filter((p) => p.drawer === "Sendable" && p.id !== leaving)
    .sort((a, b) => a.seq - b.seq);
  return (sendable.find((p) => p.isCover) ?? sendable[0])?.id ?? null;
}

/** The photos as a screen lists them: Sendable with the cover first, then by upload order. */
export function photoOrder<T extends CoverPhoto>(photos: readonly T[]): T[] {
  return [...photos].sort((a, b) => Number(b.isCover) - Number(a.isCover) || a.seq - b.seq);
}
