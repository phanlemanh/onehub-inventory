// @vitest-environment jsdom
// Which file is kept (row 15, AC-2, eval E3): the file matrix written before the code, nine cases — a good JPEG, PNG and
// WebP; a PDF named .jpg; a HEIC; an empty file; a file still too big after the browser shrank it; the 31st photo of a
// drawer; and one batch of two good files and a PDF — each case compared on its code and on the sentence of the
// module's own words file (photos-copy.ts). The server reads the first bytes, never the name: a check by the name's
// ending is run on the same files and must fail with «pdf with .jpg name accepted». Cover order (AC-3) on the pure rule.
// The files are placeholders made for this test (tests/fixtures/anh-can/NGUON.md).
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  checkPhotoFile,
  DRAWER_LIMIT,
  drawerFull,
  nextCover,
  photoOrder,
  sniffImage,
  UPLOAD_LIMIT,
  type CoverPhoto,
  type PhotoKind,
  type PhotoRefusal,
} from "@/modules/listings";
import { label } from "@/modules/company-config";
import { PhotoDoorProvider, type PhotoDoor } from "@/modules/listings/ui/photo-door";
import { photosCopy, type PhotoWords } from "@/modules/listings/ui/photos-copy";
import { RecordPhotoManager } from "@/modules/listings/ui/record-parts/photo-manager";
import type { RecordPartProps } from "@/modules/listings/ui/record-parts/types";
import { forgetUnitPhotos } from "@/modules/listings/ui/use-unit-photos";

afterEach(() => {
  cleanup();
  forgetUnitPhotos();
});

const FIX = join(__dirname, "fixtures/anh-can");
const file = (name: string) => new Uint8Array(readFileSync(join(FIX, name)));
const JPEG = file("anh-mau.jpg");
const BIG = new Uint8Array(UPLOAD_LIMIT + 1);
BIG.set(JPEG.subarray(0, 3));

const WORDS: PhotoWords = {
  section: label("UnitPhoto"),
  cover: label("CoverPhoto"),
  sendable: label("PhotoDrawerSendable"),
  internal: label("PhotoDrawerInternal"),
  action: label("Action"),
  ready: label("ReadyToList"),
  readyLease: label("ReadyToList", { transaction: "lease" }),
  parts: {
    ListPrice: label("ListPrice"),
    FeeInclusion: label("FeeInclusion"),
    LegalStatus: label("LegalStatus"),
    OccupantType: label("OccupantType"),
  },
};
const C = photosCopy(WORDS);

type Check = (
  name: string,
  bytes: Uint8Array,
  count: number,
) => { ok: true; kind: PhotoKind } | { ok: false; why: PhotoRefusal };

/** The server's check: the first bytes, whatever the name. */
const BY_BYTES: Check = (_name, bytes, count) => checkPhotoFile(bytes, count);
/** The break: a check by the name's ending, as a file picker filter would do it. */
const BY_NAME: Check = (name, bytes, count) => {
  const ext = /\.(jpe?g|png|webp)$/i.exec(name)?.[1]?.toLowerCase();
  if (!ext) return { ok: false, why: "not-image" };
  if (bytes.length === 0) return { ok: false, why: "empty" };
  if (count >= DRAWER_LIMIT) return { ok: false, why: "section-full" };
  return { ok: true, kind: ext === "png" ? "png" : ext === "webp" ? "webp" : "jpeg" };
};

/** One case of the matrix: a file, the drawer's photos now, the code it gets, and what is said if it is wrong. */
const SINGLE: { name: string; bytes: Uint8Array; count: number; want: string; wrong: string }[] = [
  { name: "anh-mau.jpg", bytes: JPEG, count: 0, want: "jpeg", wrong: "jpeg refused" },
  {
    name: "anh-mau.png",
    bytes: file("anh-mau.png"),
    count: 0,
    want: "png",
    wrong: "png refused",
  },
  {
    name: "anh-mau.webp",
    bytes: file("anh-mau.webp"),
    count: 0,
    want: "webp",
    wrong: "webp refused",
  },
  {
    name: "so-do.jpg",
    bytes: file("so-do.jpg"),
    count: 0,
    want: "not-image",
    wrong: "pdf with .jpg name accepted",
  },
  {
    name: "IMG_0001.heic",
    bytes: file("IMG_0001.heic"),
    count: 0,
    want: "unsupported-format",
    wrong: "heic not told apart",
  },
  { name: "rong.jpg", bytes: new Uint8Array(), count: 0, want: "empty", wrong: "empty accepted" },
  { name: "to.jpg", bytes: BIG, count: 0, want: "too-large", wrong: "too large accepted" },
  {
    name: "thu-31.jpg",
    bytes: JPEG,
    count: DRAWER_LIMIT,
    want: "section-full",
    wrong: "31st photo accepted",
  },
];

/** The eight single cases under one check: the pinned message of every case that got the wrong code. */
function matrix(check: Check): string[] {
  return SINGLE.flatMap((c) => {
    const got = check(c.name, c.bytes, c.count);
    return (got.ok ? got.kind : got.why) === c.want ? [] : [c.wrong];
  });
}

/** The sentence the screen shows for one file: «đã lưu», or «không lưu: <why>» from the words file. */
const sentence = (name: string, code: string) =>
  ["jpeg", "png", "webp"].includes(code)
    ? C.saved(name)
    : C.notSaved(name, C.why(code as PhotoRefusal));

describe("anh-can-tep (E3)", () => {
  it("nine cases written before the code, each on its code and its sentence", async () => {
    expect(SINGLE.length + 1, "anh-can-tep: the matrix has nine cases").toBe(9);
    expect(matrix(BY_BYTES)).toEqual([]);
    const said = SINGLE.map((c) => {
      const got = checkPhotoFile(c.bytes, c.count);
      return sentence(c.name, got.ok ? got.kind : got.why);
    });
    expect(said).toEqual([
      "anh-mau.jpg — đã lưu",
      "anh-mau.png — đã lưu",
      "anh-mau.webp — đã lưu",
      "so-do.jpg — không lưu: không phải ảnh JPEG, PNG hay WebP",
      "IMG_0001.heic — không lưu: ảnh HEIC chưa nhận được, hãy lưu thành JPEG rồi tải lại",
      "rong.jpg — không lưu: tệp rỗng",
      "to.jpg — không lưu: ảnh vẫn quá nặng sau khi thu nhỏ",
      `thu-31.jpg — không lưu: ngăn đã đủ ${DRAWER_LIMIT} ảnh`,
    ]);
    expect(sniffImage(file("so-do.jpg"))).toBeNull();
    // The ninth case: one batch of two good files and a PDF, through the upload bar of the record.
    await batch();
  });

  it("break: a check by the name's ending lets the PDF named .jpg in", () => {
    expect(matrix(BY_NAME)).toContain("pdf with .jpg name accepted");
  });

  it("knows a full drawer at 30", () => {
    const thirty = Array.from({ length: DRAWER_LIMIT }, () => ({ drawer: "Sendable" as const }));
    expect(drawerFull(thirty, "Sendable")).toBe(true);
    expect(drawerFull(thirty, "Internal")).toBe(false);
  });
});

/** Two good files and a PDF in one pick: two saved, one refused with its name; the door runs the server's check. */
async function batch() {
  const saved: string[] = [];
  const door: PhotoDoor = {
    list: vi.fn(async () => ({
      photos: [],
      seesInternal: true,
      canChange: { Sendable: true, Internal: true },
      storeReady: true,
    })),
    upload: vi.fn(async (_l, _d, shrunk) => {
      const got = checkPhotoFile(new Uint8Array(await shrunk.original.arrayBuffer()), 0);
      if (!got.ok) return { kind: "refused" as const, why: got.why };
      saved.push(shrunk.name);
      return { kind: "saved" as const };
    }),
    cover: vi.fn(),
    move: vi.fn(),
    remove: vi.fn(),
    src: (l, p, s) => `/photo/${l}/${p}/${s}`,
  };
  const manager = createElement(RecordPhotoManager, {
    ...({ listing: { id: "l-1" } } as unknown as RecordPartProps),
  });
  const props = { live: true, words: WORDS, door } as Parameters<typeof PhotoDoorProvider>[0];
  render(createElement(PhotoDoorProvider, props, manager));
  const section = await screen.findByRole("region", { name: "Hình ảnh" });
  const input = within(section).getByLabelText("Tải ảnh — Gửi được") as HTMLInputElement;
  const pick = ["anh-mau.jpg", "so-do.jpg", "anh-mau.png"].map(
    (n) =>
      new File([Buffer.from(file(n))], n, { type: n.endsWith("png") ? "image/png" : "image/jpeg" }),
  );
  fireEvent.change(input, { target: { files: pick } });
  await waitFor(() =>
    expect(
      within(section)
        .getAllByRole("listitem")
        .map((l) => l.textContent),
      "anh-can-tep: lô hai tệp đúng và một PDF",
    ).toEqual([
      "anh-mau.jpg — đã lưu",
      "so-do.jpg — không lưu: không phải ảnh JPEG, PNG hay WebP",
      "anh-mau.png — đã lưu",
    ]),
  );
  expect(saved).toEqual(["anh-mau.jpg", "anh-mau.png"]);
}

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
