// @vitest-environment jsdom
// Row 15 (anh-va-san-sang-ban), AC-2, AC-3, AC-10 on the two photo slots, with a fake photo door: what each viewer sees,
// the low «Chưa có ảnh» line, the cover first, every uploaded file ending saved or not saved with its reason, the store
// not ready, a failed read with «Thử lại», and nothing at all on a page that lends no door (the sample page).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { label } from "@/modules/company-config";
import type { PhotoWords } from "@/modules/listings/ui/photos-copy";
import {
  PhotoDoorProvider,
  type PhotoDoor,
  type PhotoListing,
} from "@/modules/listings/ui/photo-door";
import { RecordPhotoManager } from "@/modules/listings/ui/record-parts/photo-manager";
import { RecordPhotos } from "@/modules/listings/ui/record-parts/photos";
import type { RecordPartProps } from "@/modules/listings/ui/record-parts/types";
import { forgetUnitPhotos, useSeenCover } from "@/modules/listings/ui/use-unit-photos";

afterEach(() => {
  cleanup();
  forgetUnitPhotos();
});

const PROPS = { listing: { id: "l-1" } } as unknown as RecordPartProps;

/** The words the inventory page passes, read with label() like the page does; `section` overridable. */
const wordsOf = (over: Partial<PhotoWords> = {}): PhotoWords => ({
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
  ...over,
});
const photo = (id: string, drawer: "Sendable" | "Internal", seq: number, isCover = false) => ({
  id,
  drawer,
  seq,
  isCover,
  width: 800,
  height: 600,
});

function fakeDoor(listing: PhotoListing | null, over: Partial<PhotoDoor> = {}): PhotoDoor {
  return {
    list: vi.fn(async () => listing),
    upload: vi.fn(async () => ({ kind: "saved" as const })),
    cover: vi.fn(async () => ({ kind: "saved" as const })),
    move: vi.fn(async () => ({ kind: "saved" as const })),
    remove: vi.fn(async () => ({ kind: "saved" as const })),
    src: (l, p, s) => `/photo/${l}/${p}/${s}`,
    ...over,
  };
}

const KEEPER: Omit<PhotoListing, "photos"> = {
  seesInternal: true,
  canChange: { Sendable: true, Internal: true },
  storeReady: true,
};
const BUYER: Omit<PhotoListing, "photos"> = {
  seesInternal: false,
  canChange: { Sendable: false, Internal: false },
  storeReady: true,
};

function Both({ door, words = wordsOf() }: { door: PhotoDoor | undefined; words?: PhotoWords }) {
  return (
    <PhotoDoorProvider live={door !== undefined} words={words} {...(door ? { door } : {})}>
      <RecordPhotos {...PROPS} />
      <RecordPhotoManager {...PROPS} />
    </PhotoDoorProvider>
  );
}

describe("anh-can-man", () => {
  it("draws nothing on a page that lends no photo door", () => {
    const { container } = render(<Both door={undefined} />);
    expect(container.innerHTML).toBe("");
  });

  it("leaves no trace at the top while the photos are read (no frame, no title, no space)", () => {
    const list = vi.fn(() => new Promise<PhotoListing | null>(() => {}));
    const { container } = render(
      <PhotoDoorProvider live words={wordsOf()} door={fakeDoor(null, { list })}>
        <RecordPhotos {...PROPS} />
      </PhotoDoorProvider>,
    );
    expect(container.innerHTML).toBe("");
  });

  it("shows the low line «Chưa có ảnh» with «Tải ảnh» for whom may upload, and both drawers for a keeper", async () => {
    render(<Both door={fakeDoor({ photos: [], ...KEEPER })} />);
    expect(await screen.findByText("Chưa có ảnh")).toBeTruthy();
    const section = screen.getByRole("region", { name: "Hình ảnh" });
    expect(
      within(section)
        .getAllByRole("heading", { level: 4 })
        .map((h) => h.textContent),
    ).toEqual(["Gửi được · 0", "Nội bộ · 0"]);
    expect(within(section).getAllByRole("button", { name: "Tải ảnh" })).toHaveLength(2);
  });

  it("shows a buyer agent one drawer, no upload and no menu, and the cover first at the top", async () => {
    const photos = [photo("a", "Sendable", 1), photo("b", "Sendable", 2, true)];
    const { container } = render(<Both door={fakeDoor({ photos, ...BUYER })} />);
    await screen.findByRole("region", { name: "Hình ảnh" });
    const top = container.querySelector<HTMLElement>('[data-slot="record-cover"]')!;
    const cover = within(top).getByRole("img", { name: "Ảnh 1 / 2" });
    expect(cover.getAttribute("src")).toBe("/photo/l-1/b/original");
    const section = screen.getByRole("region", { name: "Hình ảnh" });
    expect(
      within(section)
        .getAllByRole("heading", { level: 4 })
        .map((h) => h.textContent),
    ).toEqual(["Gửi được · 2"]);
    expect(within(section).queryByRole("button", { name: "Tải ảnh" })).toBeNull();
    expect(within(section).queryByRole("button", { name: /với ảnh/ })).toBeNull();
    expect(within(section).getByText("Ảnh bìa")).toBeTruthy();
  });

  it("ends every uploaded file saved or not saved with its reason", async () => {
    const upload = vi
      .fn()
      .mockResolvedValueOnce({ kind: "saved" })
      .mockResolvedValueOnce({ kind: "refused", why: "not-image" });
    render(<Both door={fakeDoor({ photos: [], ...KEEPER }, { upload })} />);
    const section = await screen.findByRole("region", { name: "Hình ảnh" });
    const input = within(section).getByLabelText("Tải ảnh — Gửi được") as HTMLInputElement;
    const files = [
      new File(["a"], "a.jpg", { type: "image/jpeg" }),
      new File(["b"], "so.jpg", { type: "image/jpeg" }),
    ];
    fireEvent.change(input, { target: { files } });
    await waitFor(() =>
      expect(
        within(section)
          .getAllByRole("listitem")
          .map((l) => l.textContent),
      ).toEqual(["a.jpg — đã lưu", "so.jpg — không lưu: không phải ảnh JPEG, PNG hay WebP"]),
    );
  });

  it("a file the network dropped says «Không lưu được — Thử lại», and «Thử lại» sends the same file again", async () => {
    const upload = vi
      .fn()
      .mockResolvedValueOnce({ kind: "refused", why: "fault" })
      .mockResolvedValueOnce({ kind: "saved" });
    render(<Both door={fakeDoor({ photos: [], ...KEEPER }, { upload })} />);
    const section = await screen.findByRole("region", { name: "Hình ảnh" });
    const input = within(section).getByLabelText("Tải ảnh — Gửi được") as HTMLInputElement;
    fireEvent.change(input, {
      target: { files: [new File(["a"], "a.jpg", { type: "image/jpeg" })] },
    });
    const again = await within(section).findByRole("button", { name: "Thử lại" });
    expect(within(section).getByRole("listitem").textContent).toBe(
      "a.jpg — Không lưu được — Thử lại",
    );
    fireEvent.click(again);
    await waitFor(() =>
      expect(within(section).getByRole("listitem").textContent).toBe("a.jpg — đã lưu"),
    );
    expect(upload).toHaveBeenCalledTimes(2);
    expect(upload.mock.calls[1]![2]).toBe(upload.mock.calls[0]![2]);
  });

  it("tells the phone card the cover the record read, and nothing before it read one", async () => {
    const seen: (string | null | undefined)[] = [];
    function Card() {
      seen.push(useSeenCover("l-1"));
      return null;
    }
    const photos = [photo("a", "Sendable", 1), photo("b", "Sendable", 2, true)];
    render(
      <>
        <Card />
        <Both door={fakeDoor({ photos, ...BUYER })} />
      </>,
    );
    await screen.findByRole("region", { name: "Hình ảnh" });
    expect(seen[0], "anh-can-man: thẻ có bìa trước khi đọc").toBeUndefined();
    expect(seen.at(-1)).toBe("b");
  });

  it("says «Kho ảnh chưa sẵn sàng» and offers no upload when the store is not ready", async () => {
    render(<Both door={fakeDoor({ photos: [], ...KEEPER, storeReady: false })} />);
    expect(await screen.findByText("Kho ảnh chưa sẵn sàng")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Tải ảnh" })).toBeNull();
  });

  it("says the photos could not be read, and «Thử lại» reads them again", async () => {
    const list = vi
      .fn()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ photos: [], ...BUYER });
    render(<Both door={fakeDoor(null, { list })} />);
    fireEvent.click(await screen.findByRole("button", { name: "Thử lại" }));
    expect(await screen.findByText("Chưa có ảnh")).toBeTruthy();
    expect(list).toHaveBeenCalledTimes(2);
  });

  it("shows the company's own word when it changed the label (the page passes it down)", async () => {
    render(
      <Both door={fakeDoor({ photos: [], ...KEEPER })} words={wordsOf({ section: "Ảnh căn" })} />,
    );
    expect(await screen.findByRole("region", { name: "Ảnh căn" })).toBeTruthy();
  });

  it("draws nothing when no page passed the words", async () => {
    const { container } = render(
      <PhotoDoorProvider live door={fakeDoor({ photos: [], ...KEEPER })}>
        <RecordPhotos {...PROPS} />
        <RecordPhotoManager {...PROPS} />
      </PhotoDoorProvider>,
    );
    await new Promise((r) => setTimeout(r, 0));
    expect(container.innerHTML).toBe("");
  });

  it("no UI file of the listings module reads the generated label table for words it shows", () => {
    const dir = join(__dirname, "../src/modules/listings/ui");
    const files = (d: string): string[] =>
      readdirSync(d).flatMap((n) => {
        const p = join(d, n);
        return statSync(p).isDirectory()
          ? files(p)
          : /\.tsx?$/.test(n) && !/\.test\./.test(n)
            ? [p]
            : [];
      });
    const readers = files(dir).filter((f) => /generated\/labels/.test(readFileSync(f, "utf8")));
    expect(readers.map((f) => f.slice(f.indexOf("src/")))).toEqual([]);
  });
});
