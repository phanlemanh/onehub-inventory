// @vitest-environment jsdom
// Row 15 (anh-va-san-sang-ban), AC-10 on the large photo viewer (the owner's «Lối 3», 30/11), drawn from the record's
// cover and strip with a fake photo door: a press on the cover or a small photo opens the viewer on that photo, the
// photo shows whole, ← → change it, a press on a small photo jumps to it, Esc closes and the focus goes back to the photo
// pressed; one photo alone has no strip. The swipe runs in the browser test (tests/e2e-db), jsdom has no layout.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { label } from "@/modules/company-config";
import type { PhotoWords } from "@/modules/listings/ui/photos-copy";
import {
  PhotoDoorProvider,
  type PhotoDoor,
  type PhotoListing,
} from "@/modules/listings/ui/photo-door";
import { RecordPhotos } from "@/modules/listings/ui/record-parts/photos";
import type { RecordPartProps } from "@/modules/listings/ui/record-parts/types";
import { forgetUnitPhotos } from "@/modules/listings/ui/use-unit-photos";

// jsdom draws nothing: the carousel measures slides by their offsets, so each slide is given a width and a place.
const WIDTH = 400;
const restore: (() => void)[] = [];
function stub<K extends keyof HTMLElement>(key: K, get: (el: HTMLElement) => number) {
  const before = Object.getOwnPropertyDescriptor(HTMLElement.prototype, key);
  Object.defineProperty(HTMLElement.prototype, key, {
    configurable: true,
    get(this: HTMLElement) {
      return get(this);
    },
  });
  restore.push(() => before && Object.defineProperty(HTMLElement.prototype, key, before));
}
const slideAt = (el: HTMLElement) =>
  el.dataset.slot === "carousel-item"
    ? Array.prototype.indexOf.call(el.parentElement?.children ?? [], el)
    : -1;

beforeAll(() => {
  stub("offsetWidth", () => WIDTH);
  stub("offsetHeight", () => 300);
  stub("offsetLeft", (el) => Math.max(slideAt(el), 0) * WIDTH);
  stub("offsetTop", () => 0);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    },
  );
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  }));
});
afterAll(() => {
  for (const r of restore) r();
  vi.unstubAllGlobals();
});
afterEach(() => {
  cleanup();
  forgetUnitPhotos();
});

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

const photo = (n: number) => ({
  id: `p${n}`,
  drawer: "Sendable" as const,
  seq: n,
  isCover: n === 1,
  width: 800,
  height: 600,
});

function draw(count: number) {
  const listing: PhotoListing = {
    photos: Array.from({ length: count }, (_, i) => photo(i + 1)),
    seesInternal: false,
    canChange: { Sendable: false, Internal: false },
    storeReady: true,
  };
  const door: PhotoDoor = {
    list: vi.fn(async () => listing),
    upload: vi.fn(),
    cover: vi.fn(),
    move: vi.fn(),
    remove: vi.fn(),
    src: (l, p, s) => `/photo/${l}/${p}/${s}`,
  };
  return render(
    <PhotoDoorProvider live words={WORDS} door={door}>
      <RecordPhotos {...({ listing: { id: "l-1" } } as unknown as RecordPartProps)} />
    </PhotoDoorProvider>,
  );
}

const viewer = () => screen.getByRole("dialog", { name: "Xem ảnh" });
const current = () =>
  within(viewer())
    .getAllByRole("button")
    .find((b) => b.getAttribute("aria-current") === "true")
    ?.getAttribute("aria-label");

describe("anh-can-xem (the large photo viewer)", () => {
  it("opens on the small photo pressed, the photo whole, the photo in view marked in the strip", async () => {
    draw(6);
    const strip = await screen.findByRole("list");
    fireEvent.click(within(strip).getByRole("button", { name: "Ảnh 3 / 6" }));
    await waitFor(() => expect(current()).toBe("Ảnh 3 / 6"));
    const big = within(viewer()).getAllByRole("img", { name: "Ảnh 3 / 6" })[0]!;
    expect(big.getAttribute("src")).toBe("/photo/l-1/p3/original");
    expect(big.className, "the large photo is never cropped").toContain("object-contain");
    await waitFor(() =>
      expect(document.activeElement?.getAttribute("aria-label")).toBe("Ảnh 3 / 6"),
    );
    expect(viewer().contains(document.activeElement)).toBe(true);
  });

  it("→ and ← change the photo, a small photo jumps to it, and the ends stay put", async () => {
    draw(6);
    fireEvent.click(await screen.findByRole("img", { name: "Ảnh 1 / 6" }));
    await waitFor(() => expect(current()).toBe("Ảnh 1 / 6"));
    fireEvent.keyDown(viewer(), { key: "ArrowLeft" });
    expect(current()).toBe("Ảnh 1 / 6");
    fireEvent.keyDown(viewer(), { key: "ArrowRight" });
    await waitFor(() => expect(current()).toBe("Ảnh 2 / 6"));
    fireEvent.keyDown(viewer(), { key: "ArrowRight" });
    await waitFor(() => expect(current()).toBe("Ảnh 3 / 6"));
    fireEvent.keyDown(viewer(), { key: "ArrowLeft" });
    await waitFor(() => expect(current()).toBe("Ảnh 2 / 6"));
    fireEvent.click(within(viewer()).getByRole("button", { name: "Ảnh 6 / 6" }));
    await waitFor(() => expect(current()).toBe("Ảnh 6 / 6"));
    fireEvent.keyDown(viewer(), { key: "ArrowRight" });
    expect(current()).toBe("Ảnh 6 / 6");
  });

  it("Esc closes it and the focus goes back to the photo pressed; ✕ closes it too", async () => {
    draw(6);
    const strip = await screen.findByRole("list");
    const opener = within(strip).getByRole("button", { name: "Ảnh 4 / 6" });
    opener.focus();
    fireEvent.click(opener);
    await screen.findByRole("dialog", { name: "Xem ảnh" });
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(opener));
    fireEvent.click(opener);
    fireEvent.click(
      within(await screen.findByRole("dialog")).getByRole("button", { name: "Đóng" }),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("one photo: the cover opens it, no strip; the cover's «Xem ảnh» button gets the focus back", async () => {
    draw(1);
    fireEvent.click(await screen.findByRole("img", { name: "Ảnh 1 / 1" }));
    const dialog = await screen.findByRole("dialog", { name: "Xem ảnh" });
    expect(dialog.querySelector('[data-slot="photo-viewer-strip"]')).toBeNull();
    expect(within(dialog).getByRole("img", { name: "Ảnh 1 / 1" })).toBeTruthy();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("button", { name: "Xem ảnh" })),
    );
  });
});
