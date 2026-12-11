// Hidden-block stripping of a stored photo (row 15, _acceptance/anh-va-san-sang-ban AC-3): the server removes EXIF
// (with the GPS position), XMP, IPTC, comments and text chunks from every rendition before it stores a byte, even when
// the browser already redrew the picture, because a direct POST skips the browser. Server use only; it stays plain
// TypeScript over Uint8Array so the tests run it as is. It copies the picture's own segments and chunks unchanged and
// never decodes or re-encodes pixels, so a clean file comes out byte for byte.

export class PhotoMetadataError extends Error {
  override readonly name = "PhotoMetadataError";
}

const fail = (what: string): never => {
  throw new PhotoMetadataError(what);
};

const ascii = (b: Uint8Array, from: number, length: number) =>
  String.fromCharCode(...b.subarray(from, from + length));

function join(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

// ---------- JPEG ----------

/** APP1…APP15 (Exif, XMP, ICC-less vendor data, IPTC in APP13) and COM. APP0 (JFIF) stays. */
const isHiddenJpegSegment = (marker: number) =>
  (marker >= 0xe1 && marker <= 0xef) || marker === 0xfe;
/** Markers with no length: TEM and RST0…RST7 (SOI and EOI are handled apart). */
const isStandalone = (marker: number) => marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7);

/** The end of entropy-coded data that starts at `at`: the first 0xFF not followed by 0x00 (stuffing) or a restart. */
function scanEnd(b: Uint8Array, at: number): number {
  for (let i = at; i + 1 < b.length; i++) {
    if (b[i] !== 0xff) continue;
    const next = b[i + 1]!;
    if (next === 0x00 || (next >= 0xd0 && next <= 0xd7)) {
      i += 1;
      continue;
    }
    return i;
  }
  return fail("JPEG scan has no end marker");
}

function stripJpeg(b: Uint8Array): Uint8Array {
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) fail("not a JPEG: no start of image");
  const keep: Uint8Array[] = [b.subarray(0, 2)];
  let at = 2;
  for (;;) {
    if (at >= b.length) fail("JPEG ends before its end of image");
    if (b[at] !== 0xff) fail(`JPEG has no marker at byte ${at}`);
    while (b[at + 1] === 0xff) at += 1; // fill bytes before a marker
    if (at + 1 >= b.length) fail("JPEG ends inside a marker");
    const marker = b[at + 1]!;
    if (marker === 0xd9) {
      keep.push(b.subarray(at, at + 2)); // end of image; anything after it is dropped
      return join(keep);
    }
    if (marker === 0xd8 || marker === 0x00) fail(`JPEG has a stray marker at byte ${at}`);
    if (isStandalone(marker)) {
      keep.push(b.subarray(at, at + 2));
      at += 2;
      continue;
    }
    if (at + 4 > b.length) fail("JPEG ends inside a segment length");
    const length = (b[at + 2]! << 8) | b[at + 3]!;
    const end = at + 2 + length;
    if (length < 2 || end > b.length) fail(`JPEG segment at byte ${at} runs past the end`);
    if (!isHiddenJpegSegment(marker)) keep.push(b.subarray(at, end));
    at = end;
    if (marker === 0xda) {
      const stop = scanEnd(b, at);
      keep.push(b.subarray(at, stop));
      at = stop;
    }
  }
}

// ---------- PNG ----------

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const HIDDEN_PNG_CHUNKS = new Set(["eXIf", "tEXt", "iTXt", "zTXt", "tIME"]);

function stripPng(b: Uint8Array): Uint8Array {
  if (b.length < 8 || !PNG_SIGNATURE.every((v, i) => b[i] === v)) fail("not a PNG: bad signature");
  const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const keep: Uint8Array[] = [b.subarray(0, 8)];
  let at = 8;
  for (;;) {
    if (at + 12 > b.length) fail("PNG ends before IEND");
    const length = view.getUint32(at);
    const end = at + 12 + length;
    if (end > b.length) fail(`PNG chunk at byte ${at} runs past the end`);
    const type = ascii(b, at + 4, 4);
    if (!HIDDEN_PNG_CHUNKS.has(type)) keep.push(b.subarray(at, end));
    at = end;
    if (type === "IEND") return join(keep); // anything after IEND is dropped
  }
}

// ---------- WebP ----------

const HIDDEN_WEBP_CHUNKS = new Set(["EXIF", "XMP "]);
const VP8X_EXIF = 0x08;
const VP8X_XMP = 0x04;

function stripWebp(b: Uint8Array): Uint8Array {
  if (b.length < 12 || ascii(b, 0, 4) !== "RIFF" || ascii(b, 8, 4) !== "WEBP")
    fail("not a WebP: bad RIFF header");
  const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const riffEnd = 8 + view.getUint32(4, true);
  if (riffEnd > b.length) fail("WebP RIFF size runs past the end");
  const keep: Uint8Array[] = [];
  let at = 12;
  while (at < riffEnd) {
    if (at + 8 > riffEnd) fail(`WebP chunk header at byte ${at} runs past the end`);
    const type = ascii(b, at, 4);
    const size = view.getUint32(at + 4, true);
    const end = at + 8 + size + (size % 2);
    if (end > riffEnd) fail(`WebP chunk ${type} runs past the end`);
    if (type === "VP8X") {
      if (size < 10) fail("WebP VP8X chunk is too short");
      const chunk = b.slice(at, end);
      chunk[8] = chunk[8]! & ~(VP8X_EXIF | VP8X_XMP);
      keep.push(chunk);
    } else if (!HIDDEN_WEBP_CHUNKS.has(type)) {
      keep.push(b.subarray(at, end));
    }
    at = end;
  }
  const body = join(keep);
  const out = new Uint8Array(12 + body.length);
  out.set(b.subarray(0, 12));
  new DataView(out.buffer).setUint32(4, 4 + body.length, true);
  out.set(body, 12);
  return out;
}

/**
 * The same picture without its hidden blocks. JPEG drops APP1…APP15 and COM (keeps APP0, tables, frame, scans); PNG
 * drops eXIf, tEXt, iTXt, zTXt, tIME; WebP drops EXIF and XMP, clears their flags in VP8X and fixes the RIFF size. Bytes
 * after the end of a JPEG or PNG are dropped too. Throws {@link PhotoMetadataError} for malformed bytes or another type.
 */
export function stripMetadata(bytes: Uint8Array, mime: string): Uint8Array {
  if (mime === "image/jpeg") return stripJpeg(bytes);
  if (mime === "image/png") return stripPng(bytes);
  if (mime === "image/webp") return stripWebp(bytes);
  return fail(`no metadata rule for ${mime}`);
}
