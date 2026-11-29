// Which file is kept (row 15, AC-2, eval E3): the file matrix written before the code — a PDF renamed .jpg, a HEIC, an
// empty file, a file still too big after the browser shrank it, the 31st photo of a drawer — and good JPEG, PNG, WebP.
// The server reads the first bytes, never the name. Cover order (AC-3) on the pure rule.
import { describe, expect, it } from "vitest";

import {
  checkPhotoFile,
  DRAWER_LIMIT,
  drawerFull,
  nextCover,
  photoOrder,
  sniffImage,
  UPLOAD_LIMIT,
  type CoverPhoto,
} from "@/modules/listings";

const bytes = (...b: number[]) => new Uint8Array([...b, ...new Array(32).fill(0)]);
const JPEG = bytes(0xff, 0xd8, 0xff, 0xe0);
const PNG = bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
const WEBP = bytes(0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50);
const PDF = bytes(0x25, 0x50, 0x44, 0x46, 0x2d); // «%PDF-», whatever the file is called
const HEIC = bytes(0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x68, 0x65, 0x69, 0x63); // «ftypheic»
const BIG = new Uint8Array(UPLOAD_LIMIT + 1);
BIG.set([0xff, 0xd8, 0xff]);

describe("anh-can-tep", () => {
  it("keeps or refuses each file of the written matrix, by its bytes", () => {
    const CASES: [string, Uint8Array, number, string][] = [
      ["ảnh.jpg (JPEG)", JPEG, 0, "jpeg"],
      ["ảnh.png (PNG)", PNG, 0, "png"],
      ["ảnh.webp (WebP)", WEBP, 0, "webp"],
      ["so-do.jpg (a PDF renamed)", PDF, 0, "not-image"],
      ["IMG_0001.heic", HEIC, 0, "not-image"],
      ["rong.jpg (0 bytes)", new Uint8Array(), 0, "empty"],
      ["to.jpg (too big after shrinking)", BIG, 0, "too-big"],
      ["thu-31.jpg (the 31st of a drawer)", JPEG, DRAWER_LIMIT, "drawer-full"],
      ["thu-30.jpg (the 30th of a drawer)", JPEG, DRAWER_LIMIT - 1, "jpeg"],
    ];
    expect(CASES).toHaveLength(9);
    for (const [name, file, count, want] of CASES) {
      const got = checkPhotoFile(file, count);
      expect(got.ok ? got.kind : got.why, `anh-can-tep: ${name}`).toBe(want);
    }
    expect(sniffImage(PDF)).toBeNull();
  });

  it("knows a full drawer at 30", () => {
    const thirty = Array.from({ length: DRAWER_LIMIT }, () => ({ drawer: "Sendable" as const }));
    expect(drawerFull(thirty, "Sendable")).toBe(true);
    expect(drawerFull(thirty, "Internal")).toBe(false);
  });
});

describe("cover", () => {
  const p = (
    id: string,
    seq: number,
    drawer: CoverPhoto["drawer"],
    isCover = false,
  ): CoverPhoto => ({
    id,
    seq,
    drawer,
    isCover,
  });

  it("gives the cover to the next Sendable photo when the cover leaves, never to an Internal one", () => {
    const photos = [p("a", 1, "Sendable", true), p("i", 2, "Internal"), p("b", 3, "Sendable")];
    expect(nextCover(photos, "a")).toBe("b");
    expect(nextCover(photos, "b")).toBe("a");
    expect(nextCover([p("a", 1, "Sendable", true), p("i", 2, "Internal")], "a")).toBeNull();
  });

  it("lists the cover first, then by upload order", () => {
    const photos = [p("a", 1, "Sendable"), p("b", 2, "Sendable", true), p("c", 3, "Sendable")];
    expect(photoOrder(photos).map((x) => x.id)).toEqual(["b", "a", "c"]);
  });
});
