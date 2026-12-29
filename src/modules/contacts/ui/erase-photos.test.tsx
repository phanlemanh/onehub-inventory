// @vitest-environment jsdom
// The photos a person sent, in the box that erases them (row ZL-7, _acceptance/the-can-va-anh-chu-gui AC-8, E8, E9): what the
// part says in each state of the approved table, and what the box does with it. The same in a browser with the real doors:
// tests/e2e-db/the-can-anh-hop-xoa.ts.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OWN_PRESS_MS } from "@/components/candidate/own-press";
import { LABELS } from "@/generated/labels";

import { pressesKeepTime } from "../../../../tests/event-clock";

import type { ContactRow, SentPhotos } from "../contacts";

import { CONTACTS_COPY as C } from "./contacts-copy";
import type { ContactErased, ContactsDoor } from "./contacts-door";
import { EraseDialog } from "./erase-dialog";
import { ErasePhotos, SentPhotosProvider, type ReadSentPhotos } from "./erase-photos";

vi.mock("@/components/templates/notify", () => ({ notifyResult: vi.fn() }));

pressesKeepTime();
/**
 * The clock stands still until it is told to go on, so how busy the machine is decides nothing: a press right after
 * something came up is right after it. What came up is drawn first.
 */
function standingClock() {
  let now = 1000;
  vi.spyOn(performance, "now").mockImplementation(() => now);
  return async (ms: number) => {
    await act(async () => void (await new Promise((drawn) => requestAnimationFrame(drawn))));
    now += ms;
  };
}

const photo = (n: number, unitCode = "S1.01-0905") => ({
  photoId: `p${n}`,
  unitCode,
  href: `/inventory?record=u${n}&photo=p${n}`,
  thumb: `/api/v1/listing-photos/p${n}/thumb`,
});
const NONE: SentPhotos = { internal: 0, kept: [] };
const SOME: SentPhotos = { internal: 2, kept: [photo(1)] };
const PRIVATE = LABELS.PhotoPrivate.pref;
const PUBLIC = LABELS.PhotoPublic.pref;
const part = () => document.querySelector('[data-slot="erase-photos"]');

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("what the part says", () => {
  const show = (photos: SentPhotos | null | "reading", onRetry = vi.fn()) => {
    render(<ErasePhotos photos={photos} onRetry={onRetry} />);
    return onRetry;
  };

  it("reading: a waiting line and no photo", () => {
    show("reading");
    expect(screen.getByRole("status").textContent).toContain("Đang đọc ảnh người này gửi…");
    expect(document.querySelector("img")).toBeNull();
  });

  it("not read: the sentence, and «Thử lại» reads once more", () => {
    const onRetry = show(null);
    expect(part()?.textContent).toContain("Chưa đọc được ảnh người này gửi.");
    fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("the session ended: that is said, and not that the photos cannot be read", () => {
    const onRetry = vi.fn();
    render(<ErasePhotos photos="expired" onRetry={onRetry} />);
    expect(part()?.textContent).toContain(C.erase.expired);
    expect(part()?.textContent).not.toContain(C.erase.photos.failed);
    fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("none at all: nothing is drawn", () => {
    show(NONE);
    expect(document.body.textContent).toBe("");
  });

  it("some of each: how many go, how many stay, and each that stays with its unit, in a tab of its own", () => {
    show(SOME);
    const words = part()?.textContent;
    expect(words).toContain(`Ảnh người này gửi qua ${LABELS.LeadSourceSocialZalo.pref}`);
    expect(words).toContain(`2 ảnh ${PRIVATE}: xoá hẳn.`);
    expect(words).toContain(`1 ảnh ${PUBLIC}: giữ lại, vì căn đang dùng.`);
    const link = screen.getByRole("link", { name: "Mở ảnh ở căn S1.01-0905" });
    expect(link.getAttribute("href")).toBe("/inventory?record=u1&photo=p1");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(screen.getByRole("img").getAttribute("src")).toBe("/api/v1/listing-photos/p1/thumb");
  });

  it("only one kind: nothing is said of the other; a unit without a code says so", () => {
    show({ internal: 0, kept: [photo(1), photo(2, "")] });
    expect(part()?.textContent).not.toContain(PRIVATE);
    expect(part()?.textContent).toContain(`2 ảnh ${PUBLIC}: giữ lại, vì căn đang dùng.`);
    expect(screen.getAllByRole("img")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Mở ảnh ở căn chưa có mã" })).toBeTruthy();
    cleanup();
    show({ internal: 1, kept: [] });
    expect(part()?.textContent).not.toContain(PUBLIC);
  });
});

describe("the box waits for the list", () => {
  const WORDS = {
    erase: LABELS.EraseContactPersonalData.pref,
    requestedOn: LABELS.EraseRequestedOn.pref,
  };
  const ROW = {
    id: "c-1",
    fullName: "[Tên] Chủ 01",
    phoneTail: "011",
    phoneCount: 1,
    version: 3,
    ownerOf: [],
  } as unknown as ContactRow;
  const erase = vi.fn<NonNullable<ContactsDoor["erase"]>>();
  const checkErased = vi.fn<NonNullable<ContactsDoor["checkErased"]>>();
  const read = vi.fn<ReadSentPhotos>();
  const props = { onClose: vi.fn(), onErased: vi.fn(), onAlready: vi.fn() };
  beforeEach(() => {
    vi.resetAllMocks();
    erase.mockResolvedValue({ kind: "erased" } as ContactErased);
    checkErased.mockResolvedValue("not-erased");
    read.mockResolvedValue(SOME);
  });

  function show(row = ROW, lent: ReadSentPhotos | null = read) {
    const box = (
      <EraseDialog
        words={WORDS}
        row={row}
        door={{ erase, checkErased } as unknown as ContactsDoor}
        today="2026-12-26"
        {...props}
      />
    );
    render(lent ? <SentPhotosProvider read={lent}>{box}</SentPhotosProvider> : box);
  }
  const button = () => screen.queryByRole("button", { name: WORDS.erase });
  const ready = () => waitFor(() => expect(button()).not.toBeNull());
  /** What stands in the foot of the box, whether it shows or not. */
  const foot = () =>
    [...document.querySelectorAll('[data-slot="dialog-footer"] button')].map((b) => b.textContent);
  /** With a finger or a mouse, which a press that comes too soon is told by; `click` alone is a screen reader's. */
  const tap = (on: HTMLElement) =>
    act(async () => {
      fireEvent.pointerDown(on);
      fireEvent.click(on, { detail: 1 });
    });
  const press = async () => act(async () => fireEvent.click(button()!));
  const enter = () =>
    act(async () => {
      fireEvent.submit(screen.getByLabelText(WORDS.requestedOn).closest("form")!);
    });
  const said = () => screen.getByRole("dialog").textContent;
  const back = () => act(async () => document.dispatchEvent(new Event("visibilitychange")));

  it("nobody lends the photos: the box of before, to the letter", async () => {
    show(ROW, null);
    await screen.findByRole("dialog");
    const alone = screen.getByRole("dialog").textContent;
    expect(button()).not.toBeNull();
    cleanup();
    read.mockResolvedValue(NONE);
    show();
    await ready();
    expect(screen.getByRole("dialog").textContent, "none sent: the same box").toBe(alone);
    expect(part()).toBeNull();
  });

  it("reading: no erase button, only its room, so that «Thôi» does not move when the list is there", async () => {
    let answer: (list: SentPhotos) => void = () => {};
    read.mockImplementationOnce(() => new Promise((done) => (answer = done)));
    show();
    await screen.findByRole("dialog");
    expect(button(), "erase before the list is read").toBeNull();
    const before = foot();
    expect(before, "«Thôi» moves when the button comes").toEqual(["Thôi", WORDS.erase]);
    // The room of the longest list, from the start: the box only ever becomes lower, and the button never comes to where
    // «Thôi» stood. Measured in a browser by tests/e2e/the-can-anh.spec.ts.
    const [reading] = part()!.className.match(/(?<=(?:^| )min-h-)\d+/) ?? [0];
    await act(async () => answer(SOME));
    const [photos] =
      part()!
        .querySelector("ul")!
        .className.match(/(?<=(?:^| )max-h-)\d+/) ?? [];
    expect(photos).toBeTruthy();
    expect(Number(reading), "the box grows when the list comes").toBeGreaterThan(Number(photos));
    expect(part()!.className, "a short list keeps the room of a long one").not.toContain("min-h-");
    expect(button()).not.toBeNull();
    expect(foot()).toEqual(before);
  });

  it.each([
    ["the list comes", SOME],
    ["nobody sent any", NONE],
  ])(
    "%s: a finger on its way to «Thôi» erases nothing, one after a moment does",
    async (_, list) => {
      const pass = standingClock();
      let answer: (list: SentPhotos) => void = () => {};
      read.mockResolvedValue(list);
      read.mockImplementationOnce(() => new Promise((done) => (answer = done)));
      show();
      await screen.findByRole("dialog");
      await pass(OWN_PRESS_MS);
      await act(async () => answer(list));
      await tap(button()!);
      expect(erase, "erased by a tap that was meant for «Thôi»").not.toHaveBeenCalled();
      expect(read, "the tap was taken").toHaveBeenCalledOnce();
      await pass(OWN_PRESS_MS);
      await tap(button()!);
      expect(erase).toHaveBeenCalledOnce();
    },
  );

  it("another list at the press: the second tap of a double tap does not erase on it", async () => {
    const pass = standingClock();
    show();
    await ready();
    await pass(OWN_PRESS_MS);
    read.mockResolvedValue({ internal: 2, kept: [photo(1), photo(2, "S2.03-1108")] });
    await tap(button()!);
    expect(part()?.textContent).toContain(`2 ảnh ${PUBLIC}`);
    await tap(button()!);
    expect(erase, "erased on a list nobody saw").not.toHaveBeenCalled();
  });

  it("back from another tab: no erase button until the list is read again", async () => {
    show();
    await ready();
    let answer: (list: SentPhotos) => void = () => {};
    read.mockImplementationOnce(() => new Promise((done) => (answer = done)));
    await back();
    expect(button(), "erase before the list is read").toBeNull();
    await act(async () => answer(SOME));
    expect(button()).not.toBeNull();
  });

  it("reading, and not read: no erase button, Enter erases nothing; read again: it is there", async () => {
    let answer: (list: SentPhotos | null) => void = () => {};
    read.mockImplementationOnce(() => new Promise((done) => (answer = done)));
    show();
    await screen.findByRole("dialog");
    expect(button(), "erase before the list is read").toBeNull();
    await enter();
    await act(async () => answer(null));
    expect(button(), "erase before the list is read").toBeNull();
    await enter();
    expect(erase).not.toHaveBeenCalled();
    expect(read, "Enter reads nothing either").toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));
    await ready();
    expect(part()?.textContent).toContain(`2 ảnh ${PRIVATE}: xoá hẳn.`);
    expect(document.activeElement, "the button that was pressed is gone").toBe(part());
  });

  it("a press reads once more, and erases the same list once however fast it is pressed", async () => {
    show();
    await ready();
    await act(async () => {
      const now = button()!;
      fireEvent.click(now);
      fireEvent.click(now);
    });
    expect(read).toHaveBeenCalledTimes(2);
    expect(erase).toHaveBeenCalledExactlyOnceWith("c-1", 3, "2026-12-26");
    expect(props.onErased).toHaveBeenCalledOnce();
  });

  it("the list is another one by then: nothing is erased, the new one takes the focus, a second press goes", async () => {
    show();
    await ready();
    read.mockResolvedValue({ internal: 2, kept: [photo(1), photo(2, "S2.03-1108")] });
    await press();
    expect(erase, "erased on a list nobody saw").not.toHaveBeenCalled();
    expect(part()?.textContent).toContain(`2 ảnh ${PUBLIC}`);
    expect(screen.getByRole("alert").textContent).toBe(C.erase.photos.changed);
    await waitFor(() => expect(document.activeElement).toBe(part()));
    await press();
    expect(erase).toHaveBeenCalledOnce();
  });

  it("all of them were taken down meanwhile: that is said too, before anything is erased", async () => {
    show();
    await ready();
    read.mockResolvedValue(NONE);
    await press();
    expect(erase).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toBe(C.erase.photos.changed);
    await press();
    expect(erase).toHaveBeenCalledOnce();
  });

  it("cannot be read at the press: nothing is erased, and nothing of the list before stays", async () => {
    show();
    await ready();
    read.mockResolvedValue(null);
    await press();
    expect(erase).not.toHaveBeenCalled();
    expect(button()).toBeNull();
    expect(document.querySelector("img")).toBeNull();
    expect(part()?.textContent).toContain(C.erase.photos.failed);
  });

  it("the session ended, before the press or at it: said, the day stays, nothing is erased until they are back", async () => {
    read.mockResolvedValue("expired");
    checkErased.mockResolvedValue("unknown");
    show();
    await waitFor(() => expect(said(), "nothing says to sign in again").toContain(C.erase.expired));
    expect(button()).toBeNull();
    read.mockResolvedValue(SOME);
    fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));
    await ready();
    const day = screen.getByLabelText<HTMLInputElement>(WORDS.requestedOn);
    fireEvent.change(day, { target: { value: "2026-12-20" } });
    read.mockResolvedValue("expired");
    await press();
    expect(said(), "nothing says to sign in again").toContain(C.erase.expired);
    expect(said()).not.toContain(C.erase.photos.failed);
    expect([button(), day.value, erase.mock.calls.length]).toEqual([null, "2026-12-20", 0]);
  });

  it("an erase was lost, then the session ended: it is not said that nothing was erased", async () => {
    erase.mockResolvedValue({ kind: "refused", why: "fault" } as ContactErased);
    checkErased.mockResolvedValue("unknown");
    show();
    await ready();
    await press();
    read.mockResolvedValue("expired");
    await back();
    expect(said(), "says that nothing was erased, and nobody knows").not.toContain(C.erase.expired);
    expect(said()).toContain(C.erase.photos.failed);
  });

  it("neither the list nor the server answers: the way to read it again, and no word of a change", async () => {
    show();
    await ready();
    read.mockResolvedValue(null);
    checkErased.mockResolvedValue("unknown");
    await press();
    expect(part()?.textContent).toContain(C.erase.photos.failed);
    expect(screen.getByRole("button", { name: "Thử lại" })).toBeTruthy();
    expect(said(), "says it changed, and nobody read it").not.toContain("vừa đổi");
    expect(said()).not.toContain(C.erase.unknown);
  });

  it("back from the tab where a photo was taken down: the list is read again", async () => {
    show();
    await ready();
    read.mockResolvedValue({ internal: 2, kept: [] });
    await back();
    expect(part()?.textContent).not.toContain(PUBLIC);
    await press();
    expect(erase).toHaveBeenCalledOnce();
  });

  it("pressed: the day is locked and keeps the focus until the answer is there", async () => {
    show();
    await ready();
    let answer: (list: SentPhotos | null) => void = () => {};
    read.mockImplementationOnce(() => new Promise((done) => (answer = done)));
    const day = () => screen.getByLabelText<HTMLInputElement>(WORDS.requestedOn);
    day().focus();
    await press();
    expect(day().readOnly, "the day can be changed under a press").toBe(true);
    expect(document.activeElement).toBe(day());
    await enter();
    await back();
    expect(
      read,
      "a second press, or a return, asks while the first is on its way",
    ).toHaveBeenCalledTimes(2);
    await act(async () => answer(null));
    expect(day().readOnly).toBe(false);
  });

  it("an answer of a box that was closed does nothing to the one opened again", async () => {
    show();
    await ready();
    let late: (sent: ContactErased) => void = () => {};
    erase.mockImplementationOnce(() => new Promise((done) => (late = done)));
    await press();
    fireEvent.click(screen.getByRole("button", { name: "Thôi" }));
    cleanup();
    show();
    await ready();
    await act(async () => late({ kind: "erased" } as ContactErased));
    expect(
      props.onErased,
      "the box opened again is closed by an old answer",
    ).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeNull();
    expect(button()).not.toBeNull();
  });

  it("closed while the press still reads: nothing is erased", async () => {
    show();
    await ready();
    let answer: (list: SentPhotos) => void = () => {};
    read.mockImplementationOnce(() => new Promise((done) => (answer = done)));
    await press();
    fireEvent.click(screen.getByRole("button", { name: "Thôi" }));
    await act(async () => answer(SOME));
    expect(erase, "erased after the box was closed").not.toHaveBeenCalled();
    expect(props.onClose).toHaveBeenCalledExactlyOnceWith({ kind: "none" });
  });

  it("an answer that is late is not drawn over a newer one", async () => {
    let first: (list: SentPhotos) => void = () => {};
    read.mockImplementationOnce(() => new Promise((done) => (first = done)));
    show();
    await screen.findByRole("dialog");
    await back();
    await ready();
    await act(async () => first({ internal: 9, kept: [] }));
    expect(part()?.textContent).toContain(`2 ảnh ${PRIVATE}`);
  });

  it("erased by somebody else meanwhile: the sentence of today", async () => {
    show();
    await ready();
    read.mockResolvedValue(NONE);
    checkErased.mockResolvedValue("erased");
    await press();
    expect(erase).not.toHaveBeenCalled();
    expect(checkErased, "nobody asked the server").toHaveBeenCalledExactlyOnceWith("c-1");
    expect(props.onAlready, "a colleague's erase is said at the press").toHaveBeenCalledWith(
      "2026-12-26",
    );
    expect(said(), "says nothing was erased, and it was").not.toContain(C.erase.photos.changed);
    expect(props.onAlready).toHaveBeenCalledOnce();
  });

  it("the list is another one, and the server cannot be asked: that nothing was erased is not said", async () => {
    show();
    await ready();
    read.mockResolvedValue(NONE);
    checkErased.mockResolvedValue("unknown");
    await press();
    expect(said(), "says nothing was erased, and nobody knows").not.toContain(
      C.erase.photos.changed,
    );
    expect(said(), "the press did nothing and nothing says why").toContain(
      "Ảnh người này gửi vừa đổi. Xem lại rồi bấm lần nữa.",
    );
    expect(said(), "nothing was sent, and it speaks of an answer").not.toContain(C.erase.unknown);
    expect(erase).not.toHaveBeenCalled();
    await enter();
    expect(erase, "the list shown now is the one agreed to").toHaveBeenCalledOnce();
  });

  it("asked while the first erase still ran, and it came to an end after: erased, on its day", async () => {
    show();
    await ready();
    fireEvent.change(screen.getByLabelText(WORDS.requestedOn), { target: { value: "2026-12-20" } });
    erase.mockResolvedValue({ kind: "refused", why: "fault" } as ContactErased);
    await press();
    expect(said()).toContain(C.erase.failed);
    fireEvent.change(screen.getByLabelText(WORDS.requestedOn), { target: { value: "2026-12-22" } });
    checkErased.mockResolvedValue("erased");
    read.mockResolvedValue(NONE);
    await enter();
    expect(said(), "says nothing was erased, and it was").not.toContain(C.erase.photos.changed);
    expect(props.onAlready.mock.calls, "the day of the press that did it").toEqual([
      ["2026-12-20"],
    ]);
    expect(erase).toHaveBeenCalledOnce();
  });

  it("told not yet while the first erase still ran, and nobody can be asked after: not known, also once closed", async () => {
    show();
    await ready();
    erase.mockResolvedValue({ kind: "refused", why: "fault" } as ContactErased);
    await press();
    expect(said()).toContain(C.erase.failed);
    checkErased.mockResolvedValue("unknown");
    read.mockResolvedValue(NONE);
    await enter();
    expect(said(), "an earlier press is forgotten").toContain(C.erase.unknown);
    fireEvent.click(screen.getByRole("button", { name: "Thôi" }));
    expect(props.onClose).toHaveBeenCalledExactlyOnceWith({ kind: "unknown" });
  });

  it("lost, closed, and opened again before the first erase ended: said to be erased", async () => {
    show();
    await ready();
    erase.mockResolvedValue({ kind: "refused", why: "fault" } as ContactErased);
    checkErased.mockResolvedValue("unknown");
    await press();
    cleanup();
    show();
    await ready();
    checkErased.mockResolvedValue("erased");
    read.mockResolvedValue(NONE);
    await press();
    expect(said(), "says nothing was erased, and it was").not.toContain(C.erase.photos.changed);
    expect(props.onAlready).toHaveBeenCalledOnce();
    expect(erase).toHaveBeenCalledOnce();
  });

  describe("the answer of the first press was lost, and the list is another one at the second", () => {
    const LOST = { kind: "refused", why: "fault" } as ContactErased;
    /** The button says «Thử lại» once something went wrong, and so does the one of the list. */
    const again = () => enter();
    /** The first press, on the 20th: the server is silent, and silent again when asked. */
    async function lost() {
      show();
      await ready();
      fireEvent.change(screen.getByLabelText(WORDS.requestedOn), {
        target: { value: "2026-12-20" },
      });
      erase.mockResolvedValue(LOST);
      checkErased.mockResolvedValue("unknown");
      await press();
      expect(erase).toHaveBeenCalledExactlyOnceWith("c-1", 3, "2026-12-20");
      expect(said()).toContain(C.erase.unknown);
      checkErased.mockClear();
      read.mockResolvedValue(NONE);
    }

    it("it went through: said to be erased, with the day of the first press, whatever the day says now", async () => {
      await lost();
      checkErased.mockResolvedValue("erased");
      fireEvent.change(screen.getByLabelText(WORDS.requestedOn), {
        target: { value: "2026-12-22" },
      });
      await again();
      expect(said(), "says nothing was erased, and nobody knows").not.toContain(
        C.erase.photos.changed,
      );
      expect(checkErased).toHaveBeenCalledExactlyOnceWith("c-1");
      expect(props.onAlready.mock.calls, "the day of the press that did it").toEqual([
        ["2026-12-20"],
      ]);
      expect(erase, "sent again without a need").toHaveBeenCalledOnce();
    });

    it("it did not: now that the list is another one is said, and the next press goes", async () => {
      await lost();
      checkErased.mockResolvedValue("not-erased");
      await again();
      expect(said()).toContain(C.erase.photos.changed);
      expect(said()).not.toContain(C.erase.unknown);
      expect(erase).toHaveBeenCalledOnce();
      erase.mockResolvedValue({ kind: "erased" } as ContactErased);
      await again();
      expect(erase).toHaveBeenCalledTimes(2);
      expect(props.onErased).toHaveBeenCalledOnce();
    });

    it("still nobody knows: only that is said; the next press sends, and hears it was erased on the first day", async () => {
      await lost();
      await again();
      expect(said(), "says nothing was erased, and nobody knows").not.toContain(
        C.erase.photos.changed,
      );
      expect(said()).toContain(C.erase.unknown);
      expect(props.onAlready).not.toHaveBeenCalled();
      expect(erase).toHaveBeenCalledOnce();
      fireEvent.change(screen.getByLabelText(WORDS.requestedOn), {
        target: { value: "2026-12-22" },
      });
      erase.mockResolvedValue({ kind: "refused", why: "erased" } as ContactErased);
      await again();
      expect(props.onAlready).toHaveBeenCalledExactlyOnceWith("2026-12-20");
    });

    it("nor can the list be read: that nobody knows stays on the screen", async () => {
      await lost();
      read.mockResolvedValue(null);
      await again();
      expect(said()).toContain(C.erase.photos.failed);
      expect(said(), "what is not known is not said any more").toContain(C.erase.unknown);
      expect(button()).toBeNull();
      expect(erase).toHaveBeenCalledOnce();
    });

    it("the list cannot be read, but the erase is known to have gone through", async () => {
      await lost();
      read.mockResolvedValue(null);
      checkErased.mockResolvedValue("erased");
      await again();
      expect(props.onAlready).toHaveBeenCalledExactlyOnceWith("2026-12-20");
    });

    it("a session that ended in between does not make it known", async () => {
      await lost();
      read.mockResolvedValue(SOME);
      erase.mockResolvedValue({ kind: "refused", why: "expired" } as ContactErased);
      await again();
      expect(said(), "says it was not erased, and nobody knows").not.toContain(C.erase.expired);
      expect(said()).toContain(C.erase.unknown);
      read.mockResolvedValue(NONE);
      await again();
      expect(said(), "says nothing was erased, and nobody knows").not.toContain(
        C.erase.photos.changed,
      );
      expect(said()).toContain(C.erase.unknown);
    });

    it("a connection that is gone in between does not make it known", async () => {
      await lost();
      read.mockResolvedValue(SOME);
      erase.mockResolvedValue({ kind: "refused", why: "offline" } as ContactErased);
      await again();
      expect(said(), "says it was not sent, and one was").not.toContain(C.erase.offline);
      expect(said()).toContain(C.erase.unknown);
    });

    // The grid says what became of the erase from the fate alone, and reads the list again only for some.
    type Refusal = "expired" | "forbidden" | "offline";
    const UNKNOWN = { kind: "unknown" };
    /** What the list hears when the second press is refused and the box is closed after that answer, or before it. */
    async function fateOfRefused(why: Refusal, when: "after" | "before") {
      const refused = { kind: "refused", why } as ContactErased;
      await lost();
      read.mockResolvedValue(SOME);
      let answer: (sent: ContactErased) => void = () => {};
      erase.mockImplementationOnce(() => new Promise((done) => (answer = done)));
      await again();
      expect(erase).toHaveBeenCalledTimes(2);
      if (when === "after") await act(async () => answer(refused));
      // The day of before again: a day that was changed asks whether to discard it first.
      fireEvent.change(screen.getByLabelText(WORDS.requestedOn), {
        target: { value: "2026-12-26" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Thôi" }));
      answer(refused);
      await waitFor(() => expect(props.onClose).toHaveBeenCalledOnce());
      return await props.onClose.mock.calls[0]![0];
    }
    it("then an ended session, closed after the answer: still not known", async () => {
      expect(await fateOfRefused("expired", "after"), "the list hears it is known").toEqual(
        UNKNOWN,
      );
    });
    it("then an ended session, closed before the answer: still not known", async () => {
      expect(await fateOfRefused("expired", "before"), "the list hears it is known").toEqual(
        UNKNOWN,
      );
    });
    it("then no right to it, closed after the answer: still not known", async () => {
      expect(await fateOfRefused("forbidden", "after"), "the list hears it is known").toEqual(
        UNKNOWN,
      );
    });
    it("then no right to it, closed before the answer: still not known", async () => {
      expect(await fateOfRefused("forbidden", "before"), "the list hears it is known").toEqual(
        UNKNOWN,
      );
    });
    it("then no connection, closed after the answer: still not known", async () => {
      expect(await fateOfRefused("offline", "after"), "the list hears it is known").toEqual(
        UNKNOWN,
      );
    });
    it("then no connection, closed before the answer: still not known", async () => {
      expect(await fateOfRefused("offline", "before"), "the list hears it is known").toEqual(
        UNKNOWN,
      );
    });

    const saved = {
      kind: "refused",
      why: "conflict",
      by: "[Tên]",
      latest: 4,
      row: { ...ROW, version: 4 },
    } as ContactErased;
    /** What the list hears; the day of before again, or the box asks whether to discard it first. */
    async function closed() {
      fireEvent.change(screen.getByLabelText(WORDS.requestedOn), {
        target: { value: "2026-12-26" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Thôi" }));
      await waitFor(() => expect(props.onClose).toHaveBeenCalledOnce());
      return await props.onClose.mock.calls[0]![0];
    }

    it("the list changed and the server says not erased: closed then, the list hears that it is known", async () => {
      await lost();
      checkErased.mockResolvedValue("not-erased");
      await again();
      expect(said()).toContain(C.erase.photos.changed);
      expect(await closed(), "what the server said is not heard").toEqual({
        kind: "refused",
        shown: true,
      });
    });

    it("a save meanwhile is refused as one, so the lost erase did not go through: the list hears it", async () => {
      await lost();
      read.mockResolvedValue(SOME);
      erase.mockResolvedValue(saved);
      await again();
      expect(said()).toContain(C.erase.changed("[Tên]"));
      expect(await closed(), "what the server said is not heard").toEqual({
        kind: "refused",
        shown: true,
      });
    });

    it("the same, and a colleague erases after it: said with the day of the last press", async () => {
      await lost();
      read.mockResolvedValue(SOME);
      erase.mockResolvedValue(saved);
      fireEvent.change(screen.getByLabelText(WORDS.requestedOn), {
        target: { value: "2026-12-24" },
      });
      await again();
      erase.mockResolvedValue({ kind: "refused", why: "erased" } as ContactErased);
      await again();
      expect(props.onAlready.mock.calls, "the day of a press that did nothing").toEqual([
        ["2026-12-24"],
      ]);
    });

    it("closed while the server is asked: the box says no more", async () => {
      await lost();
      let answer: (check: "erased") => void = () => {};
      checkErased.mockImplementationOnce(() => new Promise((done) => (answer = done)));
      await again();
      fireEvent.click(screen.getByRole("button", { name: "Thôi" }));
      await act(async () => answer("erased"));
      expect(props.onClose).toHaveBeenCalledExactlyOnceWith({ kind: "unknown" });
      expect(props.onAlready).not.toHaveBeenCalled();
    });
  });
});
