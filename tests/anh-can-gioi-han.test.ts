// Row 15 AC-2 (E2), the browser-side file rule and the byte sniff: which files a pick takes, and what a file is by its
// first bytes, never by its name or declared type (Review Focus 4: a `.jpg` whose bytes are a PDF or a HEIC is refused).
// The matrix is written up front; each case pins its reason code.
import { describe, expect, it } from "vitest";

import {
  checkPick,
  PHOTO_LIMITS,
  type PhotoRejectReason,
  sniffImage,
} from "../src/modules/listings";
import {
  gif,
  heic,
  jpeg,
  pdf,
  png,
  webpExtended,
  webpLossyHead,
  webpSimple,
} from "./fixtures/anh/sinh-anh";

const MB = 1024 ** 2;
const file = (name: string, type: string, size = 200_000) => ({ name, size, type });
const jpg = (n = 1) => file(`anh-${n}.jpg`, "image/jpeg");
const none = { Public: 0, Private: 0 };

type Verdict = "ok" | PhotoRejectReason;
const verdicts = (r: ReturnType<typeof checkPick>): Verdict[] =>
  r.map((v) => (v.ok ? "ok" : v.reason));

describe("PHOTO_LIMITS", () => {
  it("pins the limits the scope gate approved", () => {
    expect(PHOTO_LIMITS).toEqual({
      maxFileBytes: 20 * MB,
      maxStoredBytes: 4 * MB,
      fullEdge: 2560,
      thumbEdge: 480,
      quality: 0.85,
      maxPublic: 30,
      maxPrivate: 20,
      maxPerPick: 20,
    });
  });
});

describe("checkPick: one file at a time (E2 browser matrix)", () => {
  const cases: [string, { name: string; size: number; type: string }, Verdict][] = [
    ["a JPEG is taken", file("a.jpg", "image/jpeg"), "ok"],
    ["a PNG is taken", file("a.png", "image/png"), "ok"],
    ["a WebP is taken", file("a.webp", "image/webp"), "ok"],
    ["a HEIC by type is refused as HEIC", file("IMG_0001.HEIC", "image/heic"), "heic"],
    ["a HEIF by type is refused as HEIC", file("a.heif", "image/heif"), "heic"],
    [
      "a HEIC dragged from a computer with no type is refused as HEIC",
      file("IMG_0002.heic", ""),
      "heic",
    ],
    ["a GIF is refused by type", file("a.gif", "image/gif"), "type"],
    ["a PDF is refused by type", file("a.pdf", "application/pdf"), "type"],
    ["an empty file is refused by type", file("a.jpg", "image/jpeg", 0), "type"],
    ["exactly 20 MB is taken", file("a.jpg", "image/jpeg", 20 * MB), "ok"],
    ["20 MB + 1 byte is too large", file("a.jpg", "image/jpeg", 20 * MB + 1), "too-large"],
    ["a JPEG with no declared type is read by its extension", file("a.jpeg", ""), "ok"],
    ["a file with neither type nor known extension is refused", file("a.bin", ""), "type"],
  ];
  for (const [name, f, verdict] of cases) {
    it(name, () => {
      expect(verdicts(checkPick([f], none, "Public"))).toEqual([verdict]);
    });
  }
});

describe("checkPick: room in the tab and in one pick", () => {
  it("the 31st Gửi được photo is too many", () => {
    expect(verdicts(checkPick([jpg()], { Public: 30, Private: 0 }, "Public"))).toEqual([
      "too-many",
    ]);
    expect(verdicts(checkPick([jpg(1), jpg(2)], { Public: 29, Private: 0 }, "Public"))).toEqual([
      "ok",
      "too-many",
    ]);
  });

  it("the 21st Nội bộ photo is too many", () => {
    expect(verdicts(checkPick([jpg()], { Public: 0, Private: 20 }, "Private"))).toEqual([
      "too-many",
    ]);
    expect(verdicts(checkPick([jpg(1), jpg(2)], { Public: 0, Private: 19 }, "Private"))).toEqual([
      "ok",
      "too-many",
    ]);
  });

  it("each tab counts only its own photos", () => {
    expect(verdicts(checkPick([jpg()], { Public: 30, Private: 0 }, "Private"))).toEqual(["ok"]);
    expect(verdicts(checkPick([jpg()], { Public: 0, Private: 20 }, "Public"))).toEqual(["ok"]);
  });

  it("21 files in one pick: the 21st is too many", () => {
    const pick = Array.from({ length: 21 }, (_, i) => jpg(i));
    const result = verdicts(checkPick(pick, none, "Public"));
    expect(result.slice(0, 20)).toEqual(new Array(20).fill("ok"));
    expect(result[20]).toBe("too-many");
  });

  it("a mixed pick: only the files over a limit fail, the others go in", () => {
    const pick = [
      jpg(1),
      file("IMG_0003.HEIC", "image/heic"),
      file("b.png", "image/png"),
      file("c.jpg", "image/jpeg", 20 * MB + 1),
      file("d.gif", "image/gif"),
      file("e.webp", "image/webp"),
      jpg(7),
    ];
    // 27 already in Gửi được: room for 3, taken by the first three good files in pick order
    expect(verdicts(checkPick(pick, { Public: 27, Private: 0 }, "Public"))).toEqual([
      "ok",
      "heic",
      "ok",
      "too-large",
      "type",
      "ok",
      "too-many",
    ]);
  });

  it("a refused file does not take room", () => {
    const pick = [file("x.heic", "image/heic"), ...Array.from({ length: 20 }, (_, i) => jpg(i))];
    expect(verdicts(checkPick(pick, none, "Public"))).toEqual([
      "heic",
      ...new Array(20).fill("ok"),
    ]);
  });
});

describe("sniffImage: what a file is by its first bytes (Review Focus 4)", () => {
  it("reads a JPEG's size from its frame header", () => {
    expect(sniffImage(jpeg(24, 16))).toEqual({ mime: "image/jpeg", width: 24, height: 16 });
    expect(sniffImage(jpeg(2561, 3))).toEqual({ mime: "image/jpeg", width: 2561, height: 3 });
  });

  it("reads a PNG's size from IHDR", () => {
    expect(sniffImage(png(5, 3))).toEqual({ mime: "image/png", width: 5, height: 3 });
  });

  it("reads a WebP's size from VP8X, VP8L and VP8", () => {
    expect(sniffImage(webpExtended(7, 4))).toEqual({ mime: "image/webp", width: 7, height: 4 });
    expect(sniffImage(webpSimple(300, 200))).toEqual({
      mime: "image/webp",
      width: 300,
      height: 200,
    });
    expect(sniffImage(webpLossyHead(640, 480))).toEqual({
      mime: "image/webp",
      width: 640,
      height: 480,
    });
  });

  it("a .jpg whose bytes are a PDF is not an image", () => {
    expect(sniffImage(pdf())).toBeNull();
  });

  it("a HEIC (ftyp heic) is not an accepted image", () => {
    expect(sniffImage(heic())).toBeNull();
  });

  it("a GIF, empty bytes and cut headers are not accepted images", () => {
    expect(sniffImage(gif())).toBeNull();
    expect(sniffImage(new Uint8Array())).toBeNull();
    expect(sniffImage(jpeg(8, 8).subarray(0, 40))).toBeNull(); // cut before the frame header
    expect(sniffImage(png(2, 2).subarray(0, 20))).toBeNull();
    expect(sniffImage(webpSimple(3, 3).subarray(0, 18))).toBeNull();
  });
});
