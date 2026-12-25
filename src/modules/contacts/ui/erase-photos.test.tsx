// @vitest-environment jsdom
// The photos a person sent, in the box that erases them (row ZL-7, _acceptance/the-can-va-anh-chu-gui AC-8, E8, E9): what the
// part says in each state of the approved table, and what the box does with it. The same in a browser with the real doors:
// tests/e2e-db/the-can-anh-hop-xoa.ts.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LABELS } from "@/generated/labels";

import type { ContactRow, SentPhotos } from "../contacts";

import { CONTACTS_COPY as C } from "./contacts-copy";
import type { ContactErased, ContactsDoor } from "./contacts-door";
import { EraseDialog } from "./erase-dialog";
import { ErasePhotos, SentPhotosProvider, type ReadSentPhotos } from "./erase-photos";

vi.mock("@/components/templates/notify", () => ({ notifyResult: vi.fn() }));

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

afterEach(cleanup);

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

  it("a removed contact: says the list is not known, and never that there is none", () => {
    show({ ...NONE, unseen: true });
    expect(part()?.textContent).toContain("chưa xem trước được ảnh họ gửi");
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
  const press = async () => act(async () => fireEvent.click(button()!));
  const enter = () =>
    act(async () => {
      fireEvent.submit(screen.getByLabelText(WORDS.requestedOn).closest("form")!);
    });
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

  it("a removed contact can still be erased", async () => {
    read.mockResolvedValue({ ...NONE, unseen: true });
    show();
    await ready();
    await press();
    expect(erase).toHaveBeenCalledOnce();
  });

  it("erased by somebody else meanwhile: the sentence of today", async () => {
    show();
    await ready();
    read.mockResolvedValue(NONE);
    erase.mockResolvedValue({ kind: "refused", why: "erased" } as ContactErased);
    await press();
    expect(erase).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toBe(C.erase.photos.changed);
    expect(
      checkErased,
      "nothing was sent from here, so there is nothing to ask",
    ).not.toHaveBeenCalled();
    await press();
    expect(props.onAlready).toHaveBeenCalledExactlyOnceWith("2026-12-26");
  });

  describe("the answer of the first press was lost, and the list is another one at the second", () => {
    const LOST = { kind: "refused", why: "fault" } as ContactErased;
    const said = () => screen.getByRole("dialog").textContent;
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
      expect(said()).toContain(C.erase.expired);
      read.mockResolvedValue(NONE);
      await again();
      expect(said(), "says nothing was erased, and nobody knows").not.toContain(
        C.erase.photos.changed,
      );
      expect(said()).toContain(C.erase.unknown);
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
