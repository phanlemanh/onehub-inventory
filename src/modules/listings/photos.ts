// Photo rules of a listing (row 15, _acceptance/anh-va-san-sang-ban AC-2): the limits, what a file is by its first
// bytes, and which files of one pick go in. Pure and browser-safe: the «Hình ảnh» section checks a pick with these
// before it uploads, and the server door sniffs the bytes again with the same function, whatever the browser did.
// Reasons are codes; the words a person sees come from ontology/labels.yaml.

/** Limits approved at the scope gate (plan 2026-12-05-anh-va-san-sang-ban, Global Constraints). */
export const PHOTO_LIMITS = {
  /** A file picked on the device. */
  maxFileBytes: 20 * 1024 ** 2,
  /** One stored rendition the server accepts. */
  maxStoredBytes: 4 * 1024 ** 2,
  /** Long edge of the full rendition, in pixels. */
  fullEdge: 2560,
  /** Long edge of the thumbnail, in pixels. */
  thumbEdge: 480,
  /** Encoder quality of both renditions. */
  quality: 0.85,
  /** Photos of the Public tab (Gửi được) per listing. */
  maxPublic: 30,
  /** Photos of the Private tab (Nội bộ) per listing. */
  maxPrivate: 20,
  /** Files taken from one pick. */
  maxPerPick: 20,
} as const;

export type PhotoRejectReason = "type" | "heic" | "too-large" | "too-many";

type PhotoMime = "image/jpeg" | "image/png" | "image/webp";

type SniffedImage = { mime: PhotoMime; width: number; height: number };

const ACCEPTED: readonly string[] = ["image/jpeg", "image/png", "image/webp"];
const HEIC_TYPES: readonly string[] = [
  "image/heic",
  "image/heif",
  "image/heic-sequence",
  "image/heif-sequence",
];
const BY_EXTENSION: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
  heif: "image/heif",
};

const ascii = (bytes: Uint8Array, from: number, length: number): string =>
  from + length > bytes.length ? "" : String.fromCharCode(...bytes.subarray(from, from + length));
const u16be = (b: Uint8Array, at: number) => (b[at]! << 8) | b[at + 1]!;
const u16le = (b: Uint8Array, at: number) => b[at]! | (b[at + 1]! << 8);
const u24le = (b: Uint8Array, at: number) => b[at]! | (b[at + 1]! << 8) | (b[at + 2]! << 16);
const u32be = (b: Uint8Array, at: number) =>
  ((b[at]! << 24) | (b[at + 1]! << 16) | (b[at + 2]! << 8) | b[at + 3]!) >>> 0;

/** Start-of-frame markers that carry the picture's size (SOF0…SOF15 but DHT, JPG and DAC). */
const isSof = (marker: number) =>
  marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;

function sniffJpeg(b: Uint8Array): SniffedImage | null {
  let at = 2;
  while (at + 4 <= b.length) {
    if (b[at] !== 0xff) return null;
    const marker = b[at + 1]!;
    if (marker === 0xff) {
      at += 1; // fill byte
      continue;
    }
    if (marker === 0xd9 || marker === 0xda) return null; // end or scan before any frame header
    const length = u16be(b, at + 2);
    if (length < 2) return null;
    if (isSof(marker)) {
      if (at + 9 > b.length) return null;
      const height = u16be(b, at + 5);
      const width = u16be(b, at + 7);
      return width > 0 && height > 0 ? { mime: "image/jpeg", width, height } : null;
    }
    at += 2 + length;
  }
  return null;
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function sniffPng(b: Uint8Array): SniffedImage | null {
  if (b.length < 24 || ascii(b, 12, 4) !== "IHDR") return null;
  const width = u32be(b, 16);
  const height = u32be(b, 20);
  return width > 0 && height > 0 ? { mime: "image/png", width, height } : null;
}

/** Width and height of a WebP from its first chunk: VP8X canvas, VP8L header or VP8 frame header. */
function webpSize(b: Uint8Array): [number, number] | null {
  const chunk = ascii(b, 12, 4);
  const data = 20;
  if (chunk === "VP8X") {
    if (b.length < data + 10) return null;
    return [u24le(b, data + 4) + 1, u24le(b, data + 7) + 1];
  }
  if (chunk === "VP8L") {
    if (b.length < data + 5 || b[data] !== 0x2f) return null;
    const bits =
      (b[data + 1]! | (b[data + 2]! << 8) | (b[data + 3]! << 16) | (b[data + 4]! << 24)) >>> 0;
    return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1];
  }
  if (chunk === "VP8 ") {
    if (
      b.length < data + 10 ||
      b[data + 3] !== 0x9d ||
      b[data + 4] !== 0x01 ||
      b[data + 5] !== 0x2a
    )
      return null;
    return [u16le(b, data + 6) & 0x3fff, u16le(b, data + 8) & 0x3fff];
  }
  return null;
}

function sniffWebp(b: Uint8Array): SniffedImage | null {
  const size = webpSize(b);
  if (!size || size[0] <= 0 || size[1] <= 0) return null;
  return { mime: "image/webp", width: size[0], height: size[1] };
}

/**
 * What a file is by its first bytes, never by its name or declared type: JPEG, PNG or WebP with its width and height,
 * or `null` for anything else (a PDF named `.jpg`, a HEIC, a GIF, a cut header).
 */
export function sniffImage(bytes: Uint8Array): SniffedImage | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)
    return sniffJpeg(bytes);
  if (bytes.length >= 8 && PNG_SIGNATURE.every((v, i) => bytes[i] === v)) return sniffPng(bytes);
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP") return sniffWebp(bytes);
  return null;
}

type PickedFile = { name: string; size: number; type: string };
type PickVerdict = { ok: true } | { ok: false; reason: PhotoRejectReason };
type PhotoTab = "Public" | "Private";

function declaredType(file: PickedFile): string {
  if (file.type) return file.type.toLowerCase();
  const dot = file.name.lastIndexOf(".");
  return dot < 0 ? "" : (BY_EXTENSION[file.name.slice(dot + 1).toLowerCase()] ?? "");
}

const isHeic = (file: PickedFile) =>
  HEIC_TYPES.includes(file.type.toLowerCase()) || /\.(heic|heif)$/i.test(file.name);

/**
 * Which files of one pick go into `tab`, in pick order. A HEIC (by type or extension) is «heic»; another type that is
 * not JPEG, PNG or WebP, or an empty file, is «type»; over 20 MB is «too-large». Files that pass take the room left in
 * the tab and in the pick (20) in order; a file past either is «too-many». A refused file takes no room. The server
 * checks again by bytes: this only spares the person an upload that cannot succeed.
 */
export function checkPick(
  files: PickedFile[],
  counts: Record<PhotoTab, number>,
  tab: PhotoTab,
): PickVerdict[] {
  const tabMax = tab === "Public" ? PHOTO_LIMITS.maxPublic : PHOTO_LIMITS.maxPrivate;
  const room = Math.min(Math.max(0, tabMax - counts[tab]), PHOTO_LIMITS.maxPerPick);
  let taken = 0;
  return files.map((file): PickVerdict => {
    if (isHeic(file)) return { ok: false, reason: "heic" };
    if (!ACCEPTED.includes(declaredType(file)) || file.size <= 0)
      return { ok: false, reason: "type" };
    if (file.size > PHOTO_LIMITS.maxFileBytes) return { ok: false, reason: "too-large" };
    if (taken >= room) return { ok: false, reason: "too-many" };
    taken += 1;
    return { ok: true };
  });
}
