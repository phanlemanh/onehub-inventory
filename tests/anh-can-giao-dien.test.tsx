// @vitest-environment jsdom
// Row 15 (_acceptance/anh-va-san-sang-ban): the browser side of the photos, below the browser checks — the words of the
// part, the sample source that stands in for the server on the sample company (it must keep the server's cover rules),
// the doors of /api/v1 as the record calls them, the redraw that keeps the original on the device, and the grid.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import { Toaster } from "@/components/ui/sonner";
import { LABELS } from "@/generated/labels";
import { PHOTO_LIMITS } from "@/modules/listings/photos";
import { sampleId, SAMPLE_ID_KIND } from "@/modules/listings/sample";
import {
  conditionWord,
  PHOTO_COPY,
  READY_COPY,
  READY_STATUSES,
} from "@/modules/listings/ui/photos/copy";
import { PhotoGrid } from "@/modules/listings/ui/photos/photo-grid";
import { PhotoPart } from "@/modules/listings/ui/photos/photo-part";
import { PhotoHead } from "@/modules/listings/ui/photos/photo-head";
import { fitEdge, redraw } from "@/modules/listings/ui/photos/redraw";
import { samplePhotoSource } from "@/modules/listings/ui/photos/sample-source";
import {
  HTTP_PHOTO_SOURCE,
  PhotoSourceProvider,
  usePhotoSource,
  type PhotoSource,
  type PhotoView,
} from "@/modules/listings/ui/photos/source";

const listingNo = (n: number) => sampleId(SAMPLE_ID_KIND.listing, n);
const blob = (size: number, type = "image/webp") => new Blob([new Uint8Array(size)], { type });

beforeEach(() => {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("the words of the photo part", () => {
  it("joins the label table's concepts, never words of its own for them", () => {
    expect(PHOTO_COPY.tab("Public")).toBe(LABELS.PhotoPublic.pref);
    expect(PHOTO_COPY.tab("Private")).toBe(LABELS.PhotoPrivate.pref);
    expect(PHOTO_COPY.moveTo("Private")).toBe(
      `${LABELS.MovePhotoToTab.pref} ${LABELS.PhotoPrivate.pref}`,
    );
    expect(PHOTO_COPY.alt("1202", 3, 8)).toBe(`${LABELS.ListingPhoto.pref} 1202 · 3/8`);
    expect(PHOTO_COPY.more(3)).toBe("Việc với ảnh 3");
    expect(PHOTO_COPY.show(2)).toBe("Xem ảnh 2");
    expect(PHOTO_COPY.place(3, 8)).toBe("3/8");
    expect(PHOTO_COPY.sending("a.jpg")).toBe("Đang tải lên a.jpg");
    expect(PHOTO_COPY.moved("Public")).toBe(
      `Đã chuyển ảnh sang ngăn ${LABELS.PhotoPublic.pref.toLocaleLowerCase("vi")}`,
    );
  });

  it("names each refusal of a picked file with its limit", () => {
    expect(PHOTO_COPY.rejected("heic", "Public")).toContain("HEIC");
    expect(PHOTO_COPY.rejected("type", "Public")).toContain("JPEG, PNG hoặc WebP");
    expect(PHOTO_COPY.rejected("too-large", "Public")).toContain("20 MB");
    expect(PHOTO_COPY.rejected("too-large-stored", "Public")).toContain("4 MB");
    expect(PHOTO_COPY.rejected("too-many", "Public")).toContain(`${PHOTO_LIMITS.maxPublic} ảnh`);
    expect(PHOTO_COPY.rejected("too-many", "Private")).toContain(`${PHOTO_LIMITS.maxPrivate} ảnh`);
  });

  it("speaks the ready-to-list line in the transaction's words", () => {
    expect(conditionWord("listPrice")).toBe(LABELS.ListPrice.pref);
    expect(conditionWord("legalStatus")).toBe(LABELS.LegalStatus.pref);
    expect(conditionWord("occupantType")).toBe(LABELS.OccupantType.pref);
    expect(conditionWord("unitNumber").toLocaleLowerCase("vi")).toContain(
      LABELS.Unit.pref.toLocaleLowerCase("vi"),
    );
    expect(READY_COPY.ready("sale")).toBe(LABELS.ReadyToList.pref);
    expect(READY_COPY.notReady(undefined)).toBe(LABELS.NotReadyToList.pref);
    expect(READY_COPY.lacking(["legalStatus", "occupantType"])).toBe(
      `thiếu ${LABELS.LegalStatus.pref.toLocaleLowerCase("vi")}, ${LABELS.OccupantType.pref.toLocaleLowerCase("vi")}`,
    );
    expect(READY_COPY.button("sale")).toContain(LABELS.MoveToStatus.pref);
    expect(READY_COPY.done("1202", "sale")).toContain("1202");
    expect(READY_COPY.refused("sale", ["listPrice"])).toContain(LABELS.ListPrice.pref);
    const whys = (["offline", "conflict", "expired", "fault"] as const).map((w) =>
      READY_COPY.failed("lease", w),
    );
    expect(new Set(whys).size).toBe(4);
    expect(READY_STATUSES).toEqual(["Incomplete", "Hold"]);
  });
});

describe("the sample photos keep the photo server's rules", () => {
  const covers = (photos: PhotoView[]) => photos.filter((p) => p.isCover).map((p) => p.id);

  it("seeds unit 1202 with eight shareable and two internal photos, the cover first", async () => {
    const source = samplePhotoSource();
    const photos = await source.list(listingNo(3));
    expect(photos.filter((p) => p.permission === "Public")).toHaveLength(8);
    expect(photos.filter((p) => p.permission === "Private")).toHaveLength(2);
    expect(photos[0]!.isCover).toBe(true);
    expect(covers(photos)).toHaveLength(1);
    expect(source.href(photos[0]!.id, "thumb")).toMatch(/^data:image\/svg\+xml/);
    expect(source.href("none", "full")).toBe("");
    expect(await source.list(listingNo(6))).toHaveLength(3);
    expect(await source.list(listingNo(4))).toEqual([]);
    expect(await source.list("not-a-sample")).toEqual([]);
  });

  it("moves the cover, hands it on when it leaves, and puts a returning photo last", async () => {
    const source = samplePhotoSource();
    const id = listingNo(3);
    const [cover, second, third] = await source.list(id);
    const set = await source.change(third!.id, { action: "cover" });
    expect(set.outcome).toBe("saved");
    expect(covers(set.photos!)).toEqual([third!.id]);
    expect(set.photos![0]!.id).toBe(third!.id);

    // The cover moved to the internal tab: the oldest shareable photo left takes it.
    const moved = await source.change(third!.id, { action: "move", tab: "Private" });
    expect(covers(moved.photos!)).toEqual([cover!.id]);
    const back = await source.change(third!.id, { action: "move", tab: "Public" });
    const shareable = back.photos!.filter((p) => p.permission === "Public");
    expect(shareable.at(-1)!.id).toBe(third!.id);

    // An internal photo is never the cover; a missing photo is a conflict.
    const internal = back.photos!.find((p) => p.permission === "Private")!;
    expect((await source.change(internal.id, { action: "cover" })).outcome).toBe("fault");
    expect((await source.change("gone", { action: "remove" })).outcome).toBe("conflict");

    const removed = await source.change(cover!.id, { action: "remove" });
    expect(removed.photos!.some((p) => p.id === cover!.id)).toBe(false);
    expect(covers(removed.photos!)).toEqual([second!.id]);
    const restored = await source.change(cover!.id, { action: "restore" });
    expect(restored.photos!.some((p) => p.id === cover!.id)).toBe(true);
  });

  it("adds a photo with its progress, makes the first shareable one the cover, and refuses past the limits", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: vi.fn(() => "blob:mau") }));
    const source = samplePhotoSource();
    const id = listingNo(4);
    const shares: number[] = [];
    const going = source.upload(id, "Public", { full: blob(3), thumb: blob(3) }, (s) =>
      shares.push(s),
    );
    await vi.runAllTimersAsync();
    expect(await going).toEqual({ kind: "added" });
    expect(shares).toEqual([0.3, 0.7, 1]);
    const [added] = await source.list(id);
    expect(added!.isCover).toBe(true);
    expect(source.href(added!.id, "full")).toBe("blob:mau");

    const big = blob(PHOTO_LIMITS.maxStoredBytes + 1);
    expect(await source.upload(id, "Private", { full: big, thumb: blob(3) }, () => {})).toEqual({
      kind: "rejected",
      reason: "too-large-stored",
    });
    const full = listingNo(3);
    for (let i = 0; i < PHOTO_LIMITS.maxPrivate - 2; i++) {
      const p = source.upload(full, "Private", { full: blob(3), thumb: blob(3) }, () => {});
      await vi.runAllTimersAsync();
      await p;
    }
    expect(
      await source.upload(full, "Private", { full: blob(3), thumb: blob(3) }, () => {}),
    ).toEqual({ kind: "rejected", reason: "too-many" });
  });
});

/** A stand-in for XMLHttpRequest that answers with `status` and `body`, or fails as the network does. */
function fakeRequest(answer: { status: number; body: string } | "error" | "abort") {
  const sent: { method?: string; url?: string; form?: FormData } = {};
  class FakeRequest {
    status = 0;
    responseText = "";
    upload: { onprogress: ((e: ProgressEvent) => void) | null } = { onprogress: null };
    onerror: (() => void) | null = null;
    onabort: (() => void) | null = null;
    onload: (() => void) | null = null;
    open(method: string, url: string) {
      sent.method = method;
      sent.url = url;
    }
    send(form: FormData) {
      sent.form = form;
      this.upload.onprogress?.({ lengthComputable: true, loaded: 1, total: 2 } as ProgressEvent);
      this.upload.onprogress?.({ lengthComputable: false, loaded: 0, total: 0 } as ProgressEvent);
      if (answer === "error") return this.onerror?.();
      if (answer === "abort") return this.onabort?.();
      this.status = answer.status;
      this.responseText = answer.body;
      this.onload?.();
    }
  }
  vi.stubGlobal("XMLHttpRequest", FakeRequest);
  return sent;
}

describe("the doors of /api/v1 as the record calls them", () => {
  const parts = { full: blob(3), thumb: blob(2) };

  it("lists a listing's photos without a stored copy, and throws when they cannot be read", async () => {
    const photos = [{ id: "p1" }];
    const fetch = vi.fn(async () => new Response(JSON.stringify({ photos }), { status: 200 }));
    vi.stubGlobal("fetch", fetch);
    expect(await HTTP_PHOTO_SOURCE.list("a b")).toEqual(photos);
    expect(fetch).toHaveBeenCalledWith("/api/v1/listings/a%20b/photos", { cache: "no-store" });
    fetch.mockResolvedValueOnce(new Response("{}", { status: 200 }));
    expect(await HTTP_PHOTO_SOURCE.list("x")).toEqual([]);
    fetch.mockResolvedValueOnce(new Response("", { status: 403 }));
    await expect(HTTP_PHOTO_SOURCE.list("x")).rejects.toThrow("photos 403");
    expect(HTTP_PHOTO_SOURCE.href("p/1", "thumb")).toBe("/api/v1/listing-photos/p%2F1/thumb");
  });

  it("sends a change by PATCH and reads the photos back, or a fault without them", async () => {
    const fetch = vi.fn(async () => new Response(JSON.stringify({ photos: [] }), { status: 200 }));
    vi.stubGlobal("fetch", fetch);
    expect(await HTTP_PHOTO_SOURCE.change("p1", { action: "cover" })).toEqual({
      outcome: "saved",
      photos: [],
    });
    expect(fetch).toHaveBeenCalledWith(
      "/api/v1/listing-photos/p1",
      expect.objectContaining({ method: "PATCH", body: '{"action":"cover"}' }),
    );
    fetch.mockResolvedValueOnce(new Response("not json", { status: 200 }));
    expect(await HTTP_PHOTO_SOURCE.change("p1", { action: "remove" })).toEqual({
      outcome: "fault",
    });
    fetch.mockResolvedValueOnce(new Response("", { status: 403 }));
    await expect(HTTP_PHOTO_SOURCE.change("p1", { action: "restore" })).rejects.toBeTruthy();
  });

  it("a photo whose source has another photo in use answers «again», not a thrown failure (row ZL-7)", async () => {
    const answer = (status: number) =>
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => new Response('{"error":"photo-again"}', { status })),
      );
    answer(409);
    expect(await HTTP_PHOTO_SOURCE.change("p1", { action: "restore" })).toEqual({
      outcome: "conflict",
      again: true,
    });
    answer(404);
    await expect(HTTP_PHOTO_SOURCE.change("p1", { action: "restore" })).rejects.toBeTruthy();
  });

  it("uploads both renditions with progress and reads every answer", async () => {
    const sent = fakeRequest({ status: 201, body: "{}" });
    const shares: number[] = [];
    expect(await HTTP_PHOTO_SOURCE.upload("l1", "Private", parts, (s) => shares.push(s))).toEqual({
      kind: "added",
    });
    expect(sent).toMatchObject({ method: "POST", url: "/api/v1/listings/l1/photos" });
    expect(sent.form!.get("tab")).toBe("Private");
    expect(sent.form!.get("full")).toBeInstanceOf(Blob);
    expect(shares).toEqual([0.5, 1]);

    const answers: [Parameters<typeof fakeRequest>[0], unknown][] = [
      [
        { status: 400, body: '{"error":"photo-type"}' },
        { kind: "rejected", reason: "type" },
      ],
      [
        { status: 413, body: '{"error":"photo-too-large"}' },
        { kind: "rejected", reason: "too-large-stored" },
      ],
      [
        { status: 409, body: '{"error":"photo-too-many"}' },
        { kind: "rejected", reason: "too-many" },
      ],
      [
        { status: 401, body: "" },
        { kind: "failed", why: "expired" },
      ],
      [
        { status: 403, body: "{}" },
        { kind: "failed", why: "refused" },
      ],
      [
        { status: 500, body: "<html>" },
        { kind: "failed", why: "fault" },
      ],
      ["error", { kind: "failed", why: "offline" }],
      ["abort", { kind: "failed", why: "offline" }],
    ];
    for (const [answer, outcome] of answers) {
      fakeRequest(answer);
      expect(await HTTP_PHOTO_SOURCE.upload("l1", "Public", parts, () => {})).toEqual(outcome);
    }
  });

  it("lends a source to the record, and reads /api/v1 without one", () => {
    const seen: PhotoSource[] = [];
    function Probe() {
      seen.push(usePhotoSource());
      return null;
    }
    const sample = samplePhotoSource();
    render(<Probe />);
    render(
      <PhotoSourceProvider source={sample}>
        <Probe />
      </PhotoSourceProvider>,
    );
    render(
      <PhotoSourceProvider source={null}>
        <Probe />
      </PhotoSourceProvider>,
    );
    expect(seen).toEqual([HTTP_PHOTO_SOURCE, sample, HTTP_PHOTO_SOURCE]);
  });
});

describe("the redraw keeps the original on the device", () => {
  it("fits the long edge and never enlarges", () => {
    expect(fitEdge(4000, 3000, 2560)).toEqual({ w: 2560, h: 1920 });
    expect(fitEdge(3000, 4000, 480)).toEqual({ w: 360, h: 480 });
    expect(fitEdge(800, 600, 2560)).toEqual({ w: 800, h: 600 });
    expect(fitEdge(10000, 1, 480)).toEqual({ w: 480, h: 1 });
  });

  function canvas(answers: (string | null)[], context: boolean) {
    const close = vi.fn();
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn(async () => ({ width: 4000, height: 3000, close })),
    );
    const drawImage = vi.fn();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
      () => (context ? { drawImage } : null) as never,
    );
    let i = 0;
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((done) => {
      const type = answers[i++ % answers.length];
      done(type === null || type === undefined ? null : blob(1, type));
    });
    return { close, drawImage };
  }

  it("draws two WebP renditions at 2560 and 480 px and lets the picture go", async () => {
    const { close, drawImage } = canvas(["image/webp"], true);
    const r = await redraw(blob(10, "image/jpeg"));
    expect(r.ok).toBe(true);
    if (r.ok) expect([r.full.type, r.thumb.type]).toEqual(["image/webp", "image/webp"]);
    expect(drawImage.mock.calls.map((c) => [c[3], c[4]])).toEqual([
      [2560, 1920],
      [480, 360],
    ]);
    expect(close).toHaveBeenCalledOnce();
  });

  it("falls back to JPEG where the browser cannot encode WebP", async () => {
    canvas(["image/png", "image/jpeg"], true);
    const r = await redraw(blob(10, "image/jpeg"));
    expect(r.ok && [r.full.type, r.thumb.type]).toEqual(["image/jpeg", "image/jpeg"]);
  });

  it("answers not drawn for a file that is not a picture, or without a canvas", async () => {
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn(async () => {
        throw new Error("not a picture");
      }),
    );
    expect(await redraw(blob(10, "text/plain"))).toEqual({ ok: false });
    const { close } = canvas(["image/webp"], false);
    expect(await redraw(blob(10, "image/jpeg"))).toEqual({ ok: false });
    expect(close).toHaveBeenCalledOnce();
  });
});

describe("the grid of one tab", () => {
  const photo = (id: string, isCover = false): PhotoView => ({
    id,
    permission: "Public",
    isCover,
    width: 2560,
    height: 1920,
    thumbWidth: 480,
    thumbHeight: 360,
    addedAt: "2026-11-20T09:00:00.000Z",
  });
  const source = { ...HTTP_PHOTO_SOURCE, href: (id: string) => `/thumb/${id}` };

  it("marks the cover, names each picture, and has no «…» for a person who only views", () => {
    render(
      <PhotoGrid
        photos={[photo("a", true), photo("b")]}
        tab="Public"
        source={source}
        unitNumber="1202"
      />,
    );
    expect(screen.getByAltText(PHOTO_COPY.alt("1202", 1, 2)).getAttribute("src")).toBe("/thumb/a");
    expect(screen.getByText(PHOTO_COPY.cover)).toBeTruthy();
    expect(screen.queryByRole("button", { name: PHOTO_COPY.more(1) })).toBeNull();
  });

  it("gives each photo a «…» when one entry is permitted, and draws pending and refused uploads", () => {
    const retry = vi.fn();
    const onDismiss = vi.fn();
    render(
      <PhotoGrid
        photos={[photo("a", true), photo("b")]}
        tab="Private"
        source={source}
        unitNumber="1202"
        menu={{ remove: vi.fn() }}
        uploads={[
          { key: "u1", name: "x.jpg", state: "pending", share: 0.4 },
          { key: "u2", name: "y.heic", state: "refused", reason: "HEIC", retry },
        ]}
        onDismiss={onDismiss}
      />,
    );
    // The internal tab has no cover mark even for a photo marked cover.
    expect(screen.queryByText(PHOTO_COPY.cover)).toBeNull();
    expect(screen.getByRole("button", { name: PHOTO_COPY.more(2) })).toBeTruthy();
    expect(screen.getByLabelText(PHOTO_COPY.sending("x.jpg"))).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("HEIC");
    fireEvent.click(screen.getByRole("button", { name: PHOTO_COPY.dismiss }));
    expect(onDismiss).toHaveBeenCalledWith("u2");
    fireEvent.click(screen.getByRole("button", { name: /thử lại/i }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it("offers the permitted entries in each photo's «…», the cover only on a shareable photo not already the cover", async () => {
    const setCover = vi.fn();
    const move = vi.fn();
    const remove = vi.fn();
    render(
      <PhotoGrid
        photos={[photo("a", true), photo("b")]}
        tab="Public"
        source={source}
        unitNumber="1202"
        menu={{ setCover, move, remove }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: PHOTO_COPY.more(2) }));
    fireEvent.click(await screen.findByText(PHOTO_COPY.setCover));
    expect(setCover).toHaveBeenCalledWith(expect.objectContaining({ id: "b" }));
    fireEvent.click(screen.getByRole("button", { name: PHOTO_COPY.more(2) }));
    fireEvent.click(await screen.findByText(PHOTO_COPY.moveTo("Private")));
    expect(move).toHaveBeenCalledWith(expect.objectContaining({ id: "b" }), "Private");
    fireEvent.click(screen.getByRole("button", { name: PHOTO_COPY.more(1) }));
    expect(await screen.findByText(PHOTO_COPY.remove)).toBeTruthy();
    expect(screen.queryByText(PHOTO_COPY.setCover)).toBeNull();
    fireEvent.click(screen.getByText(PHOTO_COPY.remove));
    expect(remove).toHaveBeenCalledWith(expect.objectContaining({ id: "a" }));
  });
});

describe("the photo at the head of the record", () => {
  const photo = (id: string): PhotoView => ({
    id,
    permission: "Public",
    isCover: id === "a",
    width: 2560,
    height: 1920,
    thumbWidth: 480,
    thumbHeight: 360,
    addedAt: "2026-11-20T09:00:00.000Z",
  });
  const source = { ...HTTP_PHOTO_SOURCE, href: (id: string, v: string) => `/${v}/${id}` };

  it("shows the cover large with its place, and a small picture pressed shows it large", () => {
    render(
      <PhotoHead photos={[photo("a"), photo("b"), photo("c")]} source={source} unitNumber="1202" />,
    );
    const large = () => document.querySelector('[data-slot="photo-head-image"]')!;
    expect(large().getAttribute("src")).toBe("/full/a");
    expect(screen.getByText(PHOTO_COPY.place(1, 3))).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: PHOTO_COPY.show(3) }));
    expect(large().getAttribute("src")).toBe("/full/c");
    expect(screen.getByText(PHOTO_COPY.place(3, 3))).toBeTruthy();
    expect(
      screen.getByRole("button", { name: PHOTO_COPY.show(3) }).getAttribute("aria-current"),
    ).toBe("true");
  });

  it("draws nothing without a photo, and no strip for one photo", () => {
    const { container } = render(<PhotoHead photos={[]} source={source} unitNumber="1202" />);
    expect(container.innerHTML).toBe("");
    render(<PhotoHead photos={[photo("a")]} source={source} unitNumber="1202" />);
    expect(screen.queryByRole("button", { name: PHOTO_COPY.show(1) })).toBeNull();
  });
});

const photo = (id: string, permission: PhotoView["permission"] = "Public"): PhotoView => ({
  id,
  permission,
  isCover: false,
  width: 64,
  height: 48,
  thumbWidth: 32,
  thumbHeight: 24,
  addedAt: "2026-12-25T00:00:00.000Z",
});

describe("a link that opens the record at one photo (row ZL-7, AC-8)", () => {
  const scrolled = vi.fn();
  beforeEach(() => {
    Element.prototype.scrollIntoView = scrolled;
    scrolled.mockClear();
  });
  afterEach(() => window.history.replaceState(null, "", "/"));

  async function open(query: string, internal = true) {
    window.history.replaceState(null, "", `/inventory?${query}`);
    const all = [photo("p1"), photo("p2"), photo("rieng", "Private")];
    const source: PhotoSource = {
      ...HTTP_PHOTO_SOURCE,
      href: () => "data:,",
      list: async () => (internal ? all : all.slice(0, 2)),
    };
    render(
      <PhotoSourceProvider source={source}>
        <PhotoPart
          listingId="can-zl7"
          unitNumber="1202"
          can={{ add: false, update: false, remove: false }}
          internal={internal}
          frame={(_head, body) => body}
        />
      </PhotoSourceProvider>,
    );
    await vi.waitFor(() =>
      expect(document.querySelector('[data-slot="photo-tile"]')).not.toBeNull(),
    );
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  }
  const focused = () => document.activeElement?.getAttribute("data-photo-id");
  const tab = () => document.querySelector('[role="tab"][aria-selected="true"]')?.textContent;

  it.each([
    ["p2", LABELS.PhotoPublic.pref],
    ["rieng", LABELS.PhotoPrivate.pref],
  ])(
    "%s: its tab is open, it has the focus and is in view; the address forgets it",
    async (id, name) => {
      await open(`record=can-zl7&photo=${id}&status=Hold`);
      expect(focused()).toBe(id);
      expect(tab()).toContain(name);
      expect(scrolled).toHaveBeenCalledOnce();
      expect(window.location.search).toBe("?record=can-zl7&status=Hold");
    },
  );

  it("the photo is not there any more, or not for this person: the record opens as it does", async () => {
    await open("record=can-zl7&photo=rieng", false);
    expect(focused()).toBeFalsy();
    expect(tab()).toContain(LABELS.PhotoPublic.pref);
    expect(window.location.search).toBe("?record=can-zl7");
  });

  it("no photo asked for, or one of another record: nothing moves", async () => {
    await open("record=can-khac&photo=p2");
    expect(focused()).toBeFalsy();
    expect(window.location.search).toBe("?record=can-khac&photo=p2");
  });
});

describe("an undo of a photo that is back in the unit another way (row ZL-7, AC-6)", () => {
  it("says the photo is there, offers no «Thử lại», and reads the photos again", async () => {
    let kept = [photo("cu"), photo("khac")];
    const source: PhotoSource = {
      ...HTTP_PHOTO_SOURCE,
      href: () => "data:,",
      list: vi.fn(async () => kept),
      change: vi.fn(async (_id, change) => {
        if (change.action === "restore")
          return { outcome: "conflict" as const, again: true as const };
        kept = [photo("khac")];
        return { outcome: "saved" as const, photos: kept };
      }),
    };
    render(
      <PhotoSourceProvider source={source}>
        <Toaster />
        <PhotoPart
          listingId="can-zl7"
          unitNumber="1202"
          can={{ add: false, update: false, remove: true }}
          internal
          frame={(head, body) => (
            <>
              {head}
              {body}
            </>
          )}
        />
      </PhotoSourceProvider>,
    );
    fireEvent.click(await screen.findByRole("button", { name: PHOTO_COPY.more(1) }));
    fireEvent.click(await screen.findByRole("menuitem", { name: PHOTO_COPY.remove }));
    const undo = await screen.findByRole("button", { name: FRAME_COPY.undo });
    // The same picture was added again from the chat meanwhile.
    kept = [photo("khac"), photo("moi")];
    const reads = vi.mocked(source.list).mock.calls.length;
    fireEvent.click(undo);
    expect(await screen.findByText("Ảnh này đã có lại trong căn.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: FRAME_COPY.retry })).toBeNull();
    expect(screen.queryByText(PHOTO_COPY.removeUndoFailed)).toBeNull();
    expect(vi.mocked(source.list).mock.calls.length).toBe(reads + 1);
    await vi.waitFor(() =>
      expect(document.querySelectorAll('[data-slot="photo-tile"]')).toHaveLength(2),
    );
  });
});
