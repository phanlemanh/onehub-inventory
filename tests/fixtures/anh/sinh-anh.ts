// Test images built in code (row 15, Task 3): no real photo enters the repository. Each encoding is the smallest valid
// one written by hand — a baseline grey JPEG whose Huffman tables hold one code each, a grey PNG with a stored deflate
// block and real CRCs, a lossless WebP whose prefix codes hold one symbol each — so the bytes decode in a browser and the
// tests can say which hidden block they carry. The GPS position is a made-up point, not anyone's address.

// ---------- bytes ----------

export function concat(...parts: (Uint8Array | number[])[]): Uint8Array {
  const total = parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(total);
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

export const ascii = (text: string): Uint8Array => new TextEncoder().encode(text);
const u16be = (n: number) => [(n >> 8) & 0xff, n & 0xff];
const u32be = (n: number) => [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff];
const u32le = (n: number) => [n & 0xff, (n >>> 8) & 0xff, (n >>> 16) & 0xff, (n >>> 24) & 0xff];
const u24le = (n: number) => [n & 0xff, (n >>> 8) & 0xff, (n >>> 16) & 0xff];

// ---------- an Exif block (TIFF) with a GPS IFD ----------

/**
 * A big-endian TIFF: IFD0 holds one entry, GPSInfo (0x8825), pointing at a GPS IFD with GPSLatitudeRef and
 * GPSLatitude. This is what a phone writes when location is on.
 */
export function tiffWithGps(): Uint8Array {
  const gpsAt = 8 + 2 + 12 + 4; // header, IFD0 count, one entry, next-IFD offset
  const rationalsAt = gpsAt + 2 + 2 * 12 + 4;
  return concat(
    ascii("MM"),
    u16be(42),
    u32be(8),
    // IFD0: GPSInfo → GPS IFD
    u16be(1),
    [...u16be(0x8825), ...u16be(4), ...u32be(1), ...u32be(gpsAt)],
    u32be(0),
    // GPS IFD: GPSLatitudeRef "N", GPSLatitude 10/1 46/1 0/1
    u16be(2),
    [...u16be(0x0001), ...u16be(2), ...u32be(2), 0x4e, 0, 0, 0],
    [...u16be(0x0002), ...u16be(5), ...u32be(3), ...u32be(rationalsAt)],
    u32be(0),
    [...u32be(10), ...u32be(1), ...u32be(46), ...u32be(1), ...u32be(0), ...u32be(1)],
  );
}

const XMP_PACKET =
  "<x:xmpmeta xmlns:x='adobe:ns:meta/'><rdf:RDF xmlns:rdf='http://www.w3.org/1999/02/22-rdf-syntax-ns#'>" +
  "<rdf:Description xmlns:exif='http://ns.adobe.com/exif/1.0/' exif:GPSLatitude='10,46.0N'/></rdf:RDF></x:xmpmeta>";

// ---------- JPEG ----------

function segment(marker: number, payload: Uint8Array): Uint8Array {
  return concat([0xff, marker], u16be(payload.length + 2), payload);
}

/** APP1 Exif: "Exif\0\0" then the TIFF. */
export const exifApp1 = (): Uint8Array => segment(0xe1, concat(ascii("Exif\0\0"), tiffWithGps()));
/** APP1 XMP: the Adobe namespace then the packet. */
export const xmpApp1 = (): Uint8Array =>
  segment(0xe1, concat(ascii("http://ns.adobe.com/xap/1.0/\0"), ascii(XMP_PACKET)));
/** APP13 Photoshop IRB (IPTC lives here). */
export const photoshopApp13 = (): Uint8Array =>
  segment(0xed, concat(ascii("Photoshop 3.0\0"), ascii("8BIM"), u16be(0x0404), [0, 0], u32be(0)));
/** COM: a free-text comment. */
export const commentSegment = (): Uint8Array => segment(0xfe, ascii("written by the test camera"));

/**
 * A baseline greyscale JPEG of `width` × `height`, every pixel mid grey. The DC and AC tables each hold one code of
 * length 1 ("0"), so each 8×8 block is two zero bits: DC difference 0, then end of block.
 */
export function jpeg(width: number, height: number, meta: Uint8Array[] = []): Uint8Array {
  const app0 = segment(0xe0, concat(ascii("JFIF\0"), [1, 1, 0], u16be(1), u16be(1), [0, 0]));
  const dqt = segment(0xdb, concat([0x00], new Array<number>(64).fill(1)));
  const sof0 = segment(0xc0, concat([8], u16be(height), u16be(width), [1, 1, 0x11, 0]));
  const oneCode = (tableClass: number) =>
    segment(0xc4, concat([tableClass << 4], [1, ...new Array<number>(15).fill(0)], [0x00]));
  const sos = segment(0xda, new Uint8Array([1, 1, 0x00, 0, 63, 0]));
  const blocks = Math.ceil(width / 8) * Math.ceil(height / 8);
  const bits = blocks * 2;
  const scan = new Uint8Array(Math.ceil(bits / 8));
  const pad = scan.length * 8 - bits;
  if (pad > 0) scan[scan.length - 1] = (1 << pad) - 1; // pad the last byte with ones
  return concat(
    [0xff, 0xd8],
    app0,
    ...meta,
    dqt,
    sof0,
    oneCode(0),
    oneCode(1),
    sos,
    scan,
    [0xff, 0xd9],
  );
}

// ---------- PNG ----------

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function adler32(bytes: Uint8Array): number {
  let a = 1;
  let b = 0;
  for (const x of bytes) {
    a = (a + x) % 65521;
    b = (b + a) % 65521;
  }
  return ((b << 16) | a) >>> 0;
}

/** A zlib stream of one stored (uncompressed) deflate block. */
function zlibStored(data: Uint8Array): Uint8Array {
  const len = data.length;
  return concat(
    [0x78, 0x01, 0x01],
    [len & 0xff, len >> 8, ~len & 0xff, (~len >> 8) & 0xff],
    data,
    u32be(adler32(data)),
  );
}

export function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const typed = concat(ascii(type), data);
  return concat(u32be(data.length), typed, u32be(crc32(typed)));
}

export type PngMeta = "eXIf" | "tEXt" | "iTXt" | "zTXt" | "tIME";

/** A greyscale 8-bit PNG of `width` × `height` with the given hidden chunks before IDAT. */
export function png(width: number, height: number, meta: PngMeta[] = []): Uint8Array {
  const ihdr = pngChunk("IHDR", concat(u32be(width), u32be(height), [8, 0, 0, 0, 0]));
  const raw = new Uint8Array(height * (width + 1)).fill(0x80);
  for (let y = 0; y < height; y++) raw[y * (width + 1)] = 0; // filter byte: none
  const blocks: Record<PngMeta, () => Uint8Array> = {
    eXIf: () => pngChunk("eXIf", tiffWithGps()),
    tEXt: () => pngChunk("tEXt", ascii("Comment\0written by the test camera")),
    iTXt: () =>
      pngChunk(
        "iTXt",
        concat(ascii("XML:com.adobe.xmp\0"), [0, 0], ascii("\0\0"), ascii(XMP_PACKET)),
      ),
    zTXt: () => pngChunk("zTXt", concat(ascii("Comment\0"), [0], zlibStored(ascii("hidden note")))),
    tIME: () => pngChunk("tIME", concat(u16be(2026), [12, 5, 9, 30, 0])),
  };
  return concat(
    [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
    ihdr,
    ...meta.map((m) => blocks[m]()),
    pngChunk("IDAT", zlibStored(raw)),
    pngChunk("IEND", new Uint8Array()),
  );
}

// ---------- WebP ----------

function riffChunk(fourcc: string, data: Uint8Array): Uint8Array {
  return concat(ascii(fourcc), u32le(data.length), data, data.length % 2 ? [0] : []);
}

/**
 * A lossless (VP8L) bitstream of `width` × `height`: no transform, no colour cache, five prefix codes of one symbol
 * each, so every pixel costs zero bits and the image is one flat colour.
 */
export function vp8l(width: number, height: number): Uint8Array {
  const out: number[] = [];
  let acc = 0;
  let used = 0;
  const put = (value: number, n: number) => {
    for (let i = 0; i < n; i++) {
      acc |= ((value >> i) & 1) << used;
      if (++used === 8) {
        out.push(acc);
        acc = 0;
        used = 0;
      }
    }
  };
  put(width - 1, 14);
  put(height - 1, 14);
  put(0, 1); // alpha_is_used
  put(0, 3); // version
  put(0, 1); // no transform
  put(0, 1); // no colour cache
  put(0, 1); // no meta prefix codes
  for (const symbol of [0x80, 0x80, 0x80, 0xff]) {
    put(1, 1); // simple code
    put(0, 1); // one symbol
    put(1, 1); // 8-bit symbol
    put(symbol, 8);
  }
  put(1, 1); // distance: simple code
  put(0, 1); // one symbol
  put(0, 1); // 1-bit symbol
  put(0, 1);
  if (used > 0) out.push(acc);
  return concat([0x2f], out);
}

export type WebpMeta = "EXIF" | "XMP ";

/** A simple-format lossless WebP: RIFF, WEBP, one VP8L chunk. */
export function webpSimple(width: number, height: number): Uint8Array {
  const body = concat(ascii("WEBP"), riffChunk("VP8L", vp8l(width, height)));
  return concat(ascii("RIFF"), u32le(body.length), body);
}

/** An extended-format WebP: VP8X with the EXIF and XMP flags set for the blocks it carries, then VP8L, then the blocks. */
export function webpExtended(width: number, height: number, meta: WebpMeta[] = []): Uint8Array {
  const flags = (meta.includes("EXIF") ? 0x08 : 0) | (meta.includes("XMP ") ? 0x04 : 0);
  const vp8x = riffChunk("VP8X", concat([flags, 0, 0, 0], u24le(width - 1), u24le(height - 1)));
  const blocks = meta.map((m) =>
    m === "EXIF" ? riffChunk("EXIF", tiffWithGps()) : riffChunk("XMP ", ascii(XMP_PACKET)),
  );
  const body = concat(ascii("WEBP"), vp8x, riffChunk("VP8L", vp8l(width, height)), ...blocks);
  return concat(ascii("RIFF"), u32le(body.length), body);
}

/**
 * The first bytes of a lossy (VP8) WebP: frame tag, start code, 14-bit width and height. Enough to read the size; the
 * picture itself is not encoded, so it is only for reading dimensions.
 */
export function webpLossyHead(width: number, height: number): Uint8Array {
  const frame = concat(
    [0x10, 0x02, 0x00],
    [0x9d, 0x01, 0x2a],
    [width & 0xff, width >> 8],
    [height & 0xff, height >> 8],
  );
  const body = concat(ascii("WEBP"), riffChunk("VP8 ", frame));
  return concat(ascii("RIFF"), u32le(body.length), body);
}

// ---------- not images ----------

/** A PDF, to be offered under a `.jpg` name. */
export const pdf = (): Uint8Array =>
  ascii("%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n");

/** The head of a HEIC: an `ftyp` box with brand `heic`. */
export const heic = (): Uint8Array =>
  concat(u32be(24), ascii("ftypheic"), u32be(0), ascii("mif1heic"));

/** The head of a GIF. */
export const gif = (): Uint8Array => concat(ascii("GIF89a"), [3, 0, 2, 0, 0, 0, 0], [0x3b]);

// ---------- a reader of JPEG hidden blocks, for the door tests (Task 5) ----------

/**
 * The JPEG segments before the scan that may hide data — APP1…APP15 and COM (APP0 is the JFIF header) — each with
 * whether it is an APP1 Exif block whose IFD0 points at a GPS IFD.
 */
export function jpegHiddenSegments(bytes: Uint8Array): { marker: number; gps: boolean }[] {
  const out: { marker: number; gps: boolean }[] = [];
  let at = 2;
  while (at + 4 <= bytes.length && bytes[at] === 0xff) {
    const marker = bytes[at + 1]!;
    if (marker === 0xda || marker === 0xd9) break;
    const length = (bytes[at + 2]! << 8) | bytes[at + 3]!;
    const payload = bytes.subarray(at + 4, at + 2 + length);
    at += 2 + length;
    if (!((marker >= 0xe1 && marker <= 0xef) || marker === 0xfe)) continue;
    let gps = false;
    if (
      marker === 0xe1 &&
      new TextDecoder("latin1").decode(payload.subarray(0, 6)) === "Exif\0\0"
    ) {
      const tiff = payload.subarray(6);
      const view = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength);
      const little = tiff[0] === 0x49;
      const ifd0 = view.getUint32(4, little);
      for (let i = 0; i < view.getUint16(ifd0, little); i++)
        if (view.getUint16(ifd0 + 2 + i * 12, little) === 0x8825) gps = true;
    }
    out.push({ marker, gps });
  }
  return out;
}

// ---------- the set the tests walk ----------

export type HiddenBlock = "gps" | "exif" | "xmp" | "app13" | "com" | "png-text" | "png-time";

export type Fixture = {
  name: string;
  mime: "image/jpeg" | "image/png" | "image/webp";
  width: number;
  height: number;
  bytes: Uint8Array;
  /** What the test's own reader must find before stripping. Empty for a clean file. */
  carries: HiddenBlock[];
};

export function fixtures(): Fixture[] {
  return [
    {
      name: "jpeg-exif-gps.jpg",
      mime: "image/jpeg",
      width: 24,
      height: 16,
      bytes: jpeg(24, 16, [exifApp1()]),
      carries: ["exif", "gps"],
    },
    {
      name: "jpeg-xmp.jpg",
      mime: "image/jpeg",
      width: 17,
      height: 9,
      bytes: jpeg(17, 9, [xmpApp1(), photoshopApp13(), commentSegment()]),
      carries: ["xmp", "app13", "com"],
    },
    {
      name: "png-exif-text.png",
      mime: "image/png",
      width: 5,
      height: 3,
      bytes: png(5, 3, ["eXIf", "tEXt", "iTXt", "zTXt", "tIME"]),
      carries: ["exif", "gps", "png-text", "xmp", "png-time"],
    },
    {
      name: "webp-exif-xmp.webp",
      mime: "image/webp",
      width: 7,
      height: 4,
      bytes: webpExtended(7, 4, ["EXIF", "XMP "]),
      carries: ["exif", "gps", "xmp"],
    },
    {
      name: "jpeg-clean.jpg",
      mime: "image/jpeg",
      width: 8,
      height: 8,
      bytes: jpeg(8, 8),
      carries: [],
    },
    {
      name: "png-clean.png",
      mime: "image/png",
      width: 2,
      height: 2,
      bytes: png(2, 2),
      carries: [],
    },
    {
      name: "webp-clean.webp",
      mime: "image/webp",
      width: 3,
      height: 3,
      bytes: webpExtended(3, 3),
      carries: [],
    },
  ];
}
