// Row 15 AC-3 (E3): the server's stripper removes every hidden block — EXIF, the GPS position inside it, XMP, IPTC
// (APP13), comments, PNG text and time — and leaves the picture whole. The matrix is written up front: every generated
// file × stripMetadata. A positive control reads each block with this file's own reader before stripping, so a reader
// that sees nothing cannot pass the test by accident.
import { describe, expect, it } from "vitest";

import { sniffImage } from "../src/modules/listings";
import { PhotoMetadataError, stripMetadata } from "../src/modules/listings/photo-metadata";
import {
  ascii,
  concat,
  fixtures,
  type HiddenBlock,
  jpeg,
  png,
  webpExtended,
} from "./fixtures/anh/sinh-anh";

// ---------- the test's own block reader ----------

const text = (bytes: Uint8Array, from: number, to: number) =>
  new TextDecoder("latin1").decode(bytes.subarray(from, to));
const startsWith = (bytes: Uint8Array, prefix: string) => text(bytes, 0, prefix.length) === prefix;

/** Does this TIFF (Exif payload) point at a GPS IFD from IFD0? */
function tiffHasGps(tiff: Uint8Array): boolean {
  const view = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength);
  const little = text(tiff, 0, 2) === "II";
  const ifd0 = view.getUint32(4, little);
  const count = view.getUint16(ifd0, little);
  for (let i = 0; i < count; i++) {
    if (view.getUint16(ifd0 + 2 + i * 12, little) === 0x8825) return true;
  }
  return false;
}

function exifBlocks(tiff: Uint8Array): HiddenBlock[] {
  return tiffHasGps(tiff) ? ["exif", "gps"] : ["exif"];
}

function jpegBlocks(bytes: Uint8Array): HiddenBlock[] {
  const found: HiddenBlock[] = [];
  let at = 2;
  while (at + 4 <= bytes.length && bytes[at] === 0xff) {
    const marker = bytes[at + 1]!;
    if (marker === 0xda || marker === 0xd9) break; // the scan: no metadata after it in these files
    const length = (bytes[at + 2]! << 8) | bytes[at + 3]!;
    const payload = bytes.subarray(at + 4, at + 2 + length);
    if (marker === 0xe1 && startsWith(payload, "Exif\0\0"))
      found.push(...exifBlocks(payload.subarray(6)));
    else if (marker === 0xe1 && startsWith(payload, "http://ns.adobe.com/xap/1.0/"))
      found.push("xmp");
    else if (marker === 0xed) found.push("app13");
    else if (marker === 0xfe) found.push("com");
    else if (marker >= 0xe1 && marker <= 0xef) found.push("exif"); // any other APPn counts as hidden data
    at += 2 + length;
  }
  return found;
}

function pngBlocks(bytes: Uint8Array): HiddenBlock[] {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const found: HiddenBlock[] = [];
  let at = 8;
  while (at + 8 <= bytes.length) {
    const length = view.getUint32(at);
    const type = text(bytes, at + 4, at + 8);
    const data = bytes.subarray(at + 8, at + 8 + length);
    if (type === "eXIf") found.push(...exifBlocks(data));
    else if (type === "iTXt" && startsWith(data, "XML:com.adobe.xmp")) found.push("xmp");
    else if (type === "tEXt" || type === "zTXt" || type === "iTXt") found.push("png-text");
    else if (type === "tIME") found.push("png-time");
    at += 12 + length;
  }
  return found;
}

function webpChunks(bytes: Uint8Array): { type: string; data: Uint8Array }[] {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const out: { type: string; data: Uint8Array }[] = [];
  let at = 12;
  while (at + 8 <= bytes.length) {
    const size = view.getUint32(at + 4, true);
    out.push({ type: text(bytes, at, at + 4), data: bytes.subarray(at + 8, at + 8 + size) });
    at += 8 + size + (size % 2);
  }
  return out;
}

function webpBlocks(bytes: Uint8Array): HiddenBlock[] {
  const found: HiddenBlock[] = [];
  for (const { type, data } of webpChunks(bytes)) {
    if (type === "EXIF")
      found.push(...exifBlocks(startsWith(data, "Exif\0\0") ? data.subarray(6) : data));
    else if (type === "XMP ") found.push("xmp");
  }
  return found;
}

function hiddenBlocks(bytes: Uint8Array, mime: string): HiddenBlock[] {
  if (mime === "image/jpeg") return jpegBlocks(bytes);
  if (mime === "image/png") return pngBlocks(bytes);
  return webpBlocks(bytes);
}

// ---------- the matrix ----------

describe("stripMetadata × every generated file (E3)", () => {
  for (const f of fixtures()) {
    describe(f.name, () => {
      const before = hiddenBlocks(f.bytes, f.mime);

      it("positive control: the test's reader finds the blocks the file carries", () => {
        expect(new Set(before)).toEqual(new Set(f.carries));
      });

      it("after stripping no hidden block is left", () => {
        const after = hiddenBlocks(stripMetadata(f.bytes, f.mime), f.mime);
        expect(after.includes("gps"), "GPS block survived").toBe(false);
        expect(after.includes("exif"), "EXIF block survived").toBe(false);
        expect(after.includes("xmp"), "XMP block survived").toBe(false);
        expect(after, "a hidden block survived").toEqual([]);
      });

      it("the picture still reads: same type, width and height", () => {
        const sniffed = sniffImage(stripMetadata(f.bytes, f.mime));
        expect(sniffed).toEqual({ mime: f.mime, width: f.width, height: f.height });
        expect(sniffImage(f.bytes)).toEqual(sniffed);
      });

      if (f.carries.length === 0) {
        it("a clean file passes through byte for byte", () => {
          expect(stripMetadata(f.bytes, f.mime)).toEqual(f.bytes);
        });
      } else {
        it("stripping removes bytes and stripping twice changes nothing more", () => {
          const once = stripMetadata(f.bytes, f.mime);
          expect(once.length).toBeLessThan(f.bytes.length);
          expect(stripMetadata(once, f.mime)).toEqual(once);
        });
      }
    });
  }
});

describe("what stripping keeps", () => {
  it("a JPEG keeps APP0, tables, frame, scan and end: only the hidden segments go", () => {
    const clean = jpeg(24, 16);
    const dirty = fixtures().find((f) => f.name === "jpeg-exif-gps.jpg")!.bytes;
    expect(stripMetadata(dirty, "image/jpeg")).toEqual(clean);
  });

  it("a PNG keeps IHDR, IDAT and IEND and the chunks' CRCs", () => {
    expect(stripMetadata(png(5, 3, ["eXIf", "tEXt", "iTXt", "zTXt", "tIME"]), "image/png")).toEqual(
      png(5, 3),
    );
  });

  it("a WebP clears the EXIF and XMP flags in VP8X and its RIFF size matches its length", () => {
    const out = stripMetadata(webpExtended(7, 4, ["EXIF", "XMP "]), "image/webp");
    expect(out).toEqual(webpExtended(7, 4));
    const vp8x = webpChunks(out).find((c) => c.type === "VP8X")!;
    expect(vp8x.data[0]! & 0x0c).toBe(0);
    expect(new DataView(out.buffer, out.byteOffset).getUint32(4, true)).toBe(out.length - 8);
  });

  it("a JPEG with fill bytes and a restart marker in the scan keeps its scan whole", () => {
    const base = jpeg(8, 8);
    const sos = base.findIndex((b, i) => b === 0xff && base[i + 1] === 0xda);
    // scan bytes: a stuffed 0xFF 0x00 and a restart marker, then one fill byte before EOI (the fill byte is dropped)
    const withScan = concat(
      base.subarray(0, sos + 10),
      [0x3f, 0xff, 0x00, 0xff, 0xd0, 0x3f, 0xff, 0xff, 0xd9],
    );
    expect(stripMetadata(withScan, "image/jpeg")).toEqual(
      concat(withScan.subarray(0, withScan.length - 3), [0xff, 0xd9]),
    );
  });

  it("bytes after the end of a JPEG or PNG are dropped (data hidden past the picture)", () => {
    const tail = ascii("Exif\0\0hidden after the end");
    expect(stripMetadata(concat(jpeg(8, 8), tail), "image/jpeg")).toEqual(jpeg(8, 8));
    expect(stripMetadata(concat(png(2, 2), tail), "image/png")).toEqual(png(2, 2));
  });
});

describe("malformed input is refused with a named error", () => {
  const cases: [string, Uint8Array, string][] = [
    ["a PDF named .jpg", ascii("%PDF-1.4\n%%EOF\n"), "image/jpeg"],
    ["a JPEG cut in a segment", jpeg(8, 8).subarray(0, 30), "image/jpeg"],
    ["a JPEG without its end", jpeg(8, 8).subarray(0, jpeg(8, 8).length - 2), "image/jpeg"],
    ["a PNG without IEND", png(2, 2).subarray(0, png(2, 2).length - 12), "image/png"],
    ["a PNG with a bad signature", concat([0], png(2, 2).subarray(1)), "image/png"],
    ["a WebP whose chunk runs past the end", webpExtended(3, 3).subarray(0, 30), "image/webp"],
    ["a RIFF that is not WebP", concat(ascii("RIFF"), [4, 0, 0, 0], ascii("WAVE")), "image/webp"],
    ["an unsupported type", jpeg(8, 8), "image/gif"],
  ];
  for (const [name, bytes, mime] of cases) {
    it(name, () => {
      expect(() => stripMetadata(bytes, mime)).toThrow(PhotoMetadataError);
      try {
        stripMetadata(bytes, mime);
      } catch (error) {
        expect((error as Error).name).toBe("PhotoMetadataError");
      }
    });
  }
});
