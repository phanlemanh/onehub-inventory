// @vitest-environment jsdom
// Row hom-nay-dung-khung-chung: a unit whose record the page could not read. Beside the list it opens in the frame every other opens
// in, on what the list holds of it: its call is recorded and saved there, a sentence stands in place of its details, and once
// the page reads it the details come around the words already typed. Pinned red messages: «còn mở ngăn đáy trên máy tính»,
// «chữ đang gõ mất».
import { cleanup } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import { formatMoney } from "@/lib/format";
import { leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";
import { RECORD_READING_COPY } from "@/modules/listings/ui/record-parts/record-reading-copy";
import { TODAY_COPY } from "@/modules/workspace/ui/today-copy";

import * as P from "../support/inventory-page";
import * as T from "./today-list";

const router = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn(), replace: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));
vi.mock("../../src/modules/company-config/server", () => ({ myFeeSchedule: async () => null }));
vi.mock("../../src/modules/identity/server", () => ({ currentSession: async () => null }));
vi.mock("../../src/modules/sharing/server", () => ({ sentListingIds: async () => [] }));
vi.mock("../../src/app/(app)/inventory-source", () => ({
  inventorySource: async () => ({ kind: "unreadable" }),
}));

beforeEach(() => {
  T.browser();
  router.refresh.mockReset();
  vi.mocked(toast).mockClear();
});
afterEach(() => {
  cleanup();
  leaveCallMode();
  window.sessionStorage.clear();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

const RECORD = P.word("RecordOwnerCall");
const TYPED = "[Tên] hẹn chiều";
const LOST = "chữ đang gõ mất";
const SHEET = "còn mở ngăn đáy trên máy tính";
const PRICE = T.DATA.current.find((l) => l.id === T.ONE)!.listPrice!;

const unread = () => P.slot("record-unread");
const retry = () => unread()?.querySelector("button");
const details = () => P.slot("call-tabs");
const note = () => document.querySelector<HTMLTextAreaElement>('[data-call-field="note"]')!;
const price = () => document.querySelector<HTMLInputElement>('[data-call-field="price"]')!;
const pick = (choice: string) =>
  P.press(document.querySelector(`[data-call-choice="${choice}"]`), choice);
const save = () => P.press(P.slot("call-save"), "«Lưu cuộc gọi»");
/** What was asked of the server about units, by the last part of each address. */
const asked = () =>
  vi
    .mocked(fetch)
    .mock.calls.map(([input]) => new URL(String(input), "http://x").pathname)
    .filter((path) => path.startsWith("/api/v1/listings/"));

const LIST = T.queueOf(T.ONE, T.TWO, T.THREE);
/** The page read again, or for the first time, without the inventory. */
const LIST_ONLY = { queue: LIST, units: T.unitsFor(LIST, T.ONE, true, null) };
const WHOLE = { queue: LIST, units: T.unitsFor(LIST, T.ONE) };

describe("a unit whose record the page could not read, beside the list", () => {
  it.each([
    { read: "none of them", units: LIST_ONLY.units },
    { read: "that one", units: T.unitsFor(LIST, undefined, true, T.without(T.ONE)) },
  ])(
    "where it did not read $read, a call is recorded in the same frame, on what the list knows, and kept",
    async ({ units }) => {
      await T.open({ queue: LIST, units });
      await T.pressOn(T.ONE, RECORD);
      expect(P.slot("sheet-content"), SHEET).toBeNull();
      expect(P.recordShown()).toBe(T.ONE);
      expect(P.slot("record-panel")!.textContent).toContain(T.codeOf(T.ONE));
      expect(P.slot("call-head")!.textContent).toContain(formatMoney(PRICE));
      expect(unread()?.textContent).toBe(
        `${RECORD_READING_COPY.unread} ${RECORD_READING_COPY.callAnyway}${FRAME_COPY.retry}`,
      );
      expect(details(), "phần chi tiết trống đứng cạnh câu nói").toBeNull();
      expect(P.slot("call-head")!.textContent, "đếm phần chưa đọc được").not.toContain(
        P.word("Completeness"),
      );
      expect(P.slot("call-last"), "nói về cuộc gọi chưa đọc được").toBeNull();
      expect(asked()).toEqual([]);

      await P.typeIn(note(), TYPED);
      await pick("no-answer");
      await save();
      expect(T.sent).toMatchObject([
        { id: T.ONE, version: 1, change: { field: "call", outcome: "NoAnswer", note: TYPED } },
      ]);
      expect(P.recordShown()).toBeNull();
      expect(document.activeElement).toBe(T.buttonOf(T.ONE, RECORD));
      expect(vi.mocked(toast).mock.calls.map(([words]) => words)).toEqual([
        TODAY_COPY.stays(T.nameOf(T.ONE), P.word),
      ]);
    },
  );

  it("read at last, its details come around what is typed, and the call goes over the version read by then", async () => {
    const again = await T.open(LIST_ONLY);
    await T.pressOn(T.ONE, RECORD);
    await pick("lower");
    await P.typeIn(price(), "3,1 tỷ");
    await P.typeIn(note(), TYPED);
    retry()!.focus();
    await P.press(retry(), FRAME_COPY.retry);
    expect(router.refresh).toHaveBeenCalledTimes(1);

    // Read, and not there yet: nothing moves.
    await again({ ...LIST_ONLY, units: { ...LIST_ONLY.units } });
    expect(document.activeElement).toBe(retry());
    expect(note().value, LOST).toBe(TYPED);

    const current = T.DATA.current.map((l) => ({ ...l, version: 5 }));
    T.serverKeeps(current);
    await again({ queue: LIST, units: T.unitsFor(LIST, T.ONE, true, { ...T.DATA, current }) });
    expect(unread()).toBeNull();
    expect(details()).not.toBeNull();
    expect([price().value, note().value], LOST).toEqual(["3,1 tỷ", TYPED]);
    expect(document.activeElement, "tiêu điểm rơi ra ngoài khung").toBe(P.slot("call-result"));
    await save();
    expect(T.sent).toMatchObject([
      { id: T.ONE, version: 5, change: { outcome: "PriceLowered", listPrice: 3_100_000_000 } },
    ]);
  });

  it("opened from the address it is read as far as the list knows it: no edit, no menu, and its call at the foot", async () => {
    await T.open(LIST_ONLY, `?record=${T.ONE}`);
    expect(P.recordShown()).toBe(T.ONE);
    expect(P.slot("record-summary")!.textContent).toContain(formatMoney(PRICE));
    expect(unread()?.textContent).toBe(`${RECORD_READING_COPY.unread}${FRAME_COPY.retry}`);
    for (const part of ["record-edit", "record-more", "listing-unit", "listing-offer"])
      expect(P.slot(part), part).toBeNull();
    T.listWide(1100);
    await P.press(P.slot("record-call-open"), "the call button at the record's foot");
    expect(P.slot("call-mode")).not.toBeNull();
    expect(P.slot("sheet-content"), SHEET).toBeNull();
  });

  it("a whole record in use stays whole when a later reading brings the list alone; opened again it is that reading's", async () => {
    const again = await T.open(WHOLE);
    await T.pressOn(T.ONE, RECORD);
    await P.typeIn(note(), TYPED);
    await again(LIST_ONLY);
    expect(details(), "hồ sơ đang dùng mất phần").not.toBeNull();
    expect(unread()).toBeNull();
    expect(note().value, LOST).toBe(TYPED);
    await P.closeRecord();
    await P.drop();
    await T.pressOn(T.ONE, RECORD);
    expect(unread()).not.toBeNull();
    expect(details()).toBeNull();
  });

  it("a reading that could not tell for whom it was made closes nothing; one made for another person does", async () => {
    const again = await T.open(WHOLE);
    await T.pressOn(T.ONE, RECORD);
    await P.typeIn(note(), TYPED);
    await again({ ...LIST_ONLY, units: { ...LIST_ONLY.units, owner: "" } });
    expect(note()?.value, LOST).toBe(TYPED);
    await again(WHOLE);
    expect(note()?.value, LOST).toBe(TYPED);
    await again({ ...LIST_ONLY, units: { ...LIST_ONLY.units, owner: "" } });
    await again({ ...WHOLE, units: { ...WHOLE.units, owner: "nguoi-khac co-a" } });
    expect(note()?.value ?? "", "chữ của người trước còn trên màn").not.toBe(TYPED);
  });
});
