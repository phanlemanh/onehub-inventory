// @vitest-environment jsdom
// Row hom-nay-dung-khung-chung (decision 0024), on the Today screen itself: beside the list a call is recorded in the unit's own
// record and the owner is written to in the same frame, one at a time and never over what a person typed; on a phone both
// are a sheet from the bottom. Every call goes to the unit's history. Pinned red messages: «Hôm nay tự dựng ngăn riêng»,
// «hai ngăn cùng mở», «chữ đang gõ mất», «cuộc gọi không vào lịch sử căn».
import { act, cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { formatMoney, formatMoneyPrecise } from "@/lib/format";
import { readPhone } from "@/modules/contacts/phone";
import { OUTCOMES_BY_STATUS } from "@/modules/listings/owner-call";
import { CALL_COPY } from "@/modules/listings/ui/record-parts/call-copy";
import { CALL_MODE_COPY } from "@/modules/listings/ui/record-parts/call-mode-copy";
import { leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";
import { DRAFT_COPY } from "@/modules/listings/ui/record-parts/draft-copy";
import type { AskMark } from "@/modules/messaging";
import { TODAY_COPY } from "@/modules/workspace/ui/today-copy";

import * as P from "../support/inventory-page";
import * as T from "./today-list";

const router = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn(), replace: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));
// What the page's reading brings in beside the pure rules used here.
vi.mock("../../src/modules/company-config/server", () => ({ myFeeSchedule: async () => null }));
vi.mock("../../src/modules/identity/server", () => ({ currentSession: async () => null }));
vi.mock("../../src/modules/sharing/server", () => ({ sentListingIds: async () => [] }));
vi.mock("../../src/app/(app)/inventory-source", () => ({
  inventorySource: async () => ({ kind: "unreadable" }),
}));

beforeEach(() => {
  T.browser();
  for (const spy of Object.values(router)) spy.mockReset();
  vi.mocked(toast).mockClear();
});
afterEach(() => {
  cleanup();
  // The call mode, and the call a phone keeps, stay outside React for the life of the page.
  leaveCallMode();
  window.sessionStorage.clear();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

const RECORD = P.word("RecordOwnerCall");
const TYPED = "[Tên] hẹn chiều";
const OWN_PANEL = "Hôm nay tự dựng ngăn riêng";
const TWO_FRAMES = "hai ngăn cùng mở";
const LOST = "chữ đang gõ mất";
const NO_HISTORY = "cuộc gọi không vào lịch sử căn";
const DEAD = "nút bấm không mở gì";
const STALE = "hồ sơ còn số của lần đọc trước";
const WAITS = "báo căn còn chờ gọi lại dù chủ nhà đã trả lời";
const JUMPS = "danh sách nhảy khi khung đóng";
const FEWER = "điện thoại thiếu kết quả của hồ sơ";

/** The owner answered the last question about a unit: its row says so, and comes before the others. */
const REPLIED: AskMark = {
  kind: "replied",
  at: "2026-12-27T02:00:00Z",
  reply: {
    contactId: "c-a",
    seq: 1,
    wroteAt: "2026-12-27T02:00:00Z",
    body: "text",
    text: "Còn em",
  },
  from: null,
};
const ANSWERED = "Còn em";

const frames = () => document.querySelectorAll('[data-slot="record-panel"]').length;
const sheet = () => P.slot("sheet-content");
const inMode = () => P.slot("call-mode") !== null;
/** The units one of the two frames of the page shows. */
const rowsIn = (slot: string) =>
  [...document.querySelectorAll<HTMLElement>(`[data-slot="${slot}"] [data-listing]`)].map(
    (row) => row.dataset["listing"],
  );
const note = () => document.querySelector<HTMLTextAreaElement>('[data-call-field="note"]')!;
const ownerName = () =>
  P.slot("owner-form")?.querySelector<HTMLInputElement>("input:not([type=tel])") ?? null;
/** An owner being added to the open record, not saved yet. */
async function typeOwner() {
  await P.press(document.querySelector('[data-action="addListingOwner"]'), "the add of an owner");
  await P.typeIn(ownerName(), TYPED);
}
/** The four choices of a unit on offer, which ask for something more or stand first. */
const CHOICES = ["lower", "keep", "deal", "no-answer"];
/** The answers of a call that the one place open now offers, in their order. */
const offered = () =>
  [
    ...P.slot("call-result")!.querySelectorAll<HTMLElement>(
      "[data-call-choice], [data-call-outcome]",
    ),
  ].map((answer) => answer.dataset["callChoice"] ?? answer.dataset["callOutcome"]);
const pick = (choice: string) =>
  P.press(document.querySelector(`[data-call-choice="${choice}"]`), choice);
const save = () => P.press(P.slot("call-save"), "«Lưu cuộc gọi»");
const said = () => vi.mocked(toast).mock.calls.map(([words]) => words);
const saved = (id: string) => CALL_MODE_COPY.saved(T.nameOf(id));

describe("a call from Today, beside the list", () => {
  it("opens the unit's own record in its call mode, in the app's one frame, with the list still in use", async () => {
    await T.open();
    expect(T.listed()).toEqual([T.ONE, T.TWO, T.THREE]);
    await T.pressOn(T.TWO, RECORD);
    expect(P.recordShown(), OWN_PANEL).toBe(T.TWO);
    expect(inMode(), OWN_PANEL).toBe(true);
    expect(sheet(), OWN_PANEL).toBeNull();
    expect(frames(), TWO_FRAMES).toBe(1);
    expect(P.address().get("record")).toBe(T.TWO);
    // The results take the first key; the frame is no modal, so the list keeps every row and its buttons.
    expect(document.activeElement).toBe(P.slot("call-result"));
    const dialog = P.slot("record-panel")!.closest('[role="dialog"]')!;
    expect(dialog.getAttribute("aria-modal")).toBe("false");
    expect(T.listed()).toEqual([T.ONE, T.TWO, T.THREE]);
    expect(screen.getAllByRole("button", { name: new RegExp(`^${RECORD} · `) })).toHaveLength(3);
  });

  it("asks before typed words are dropped for another row's call", async () => {
    await T.open();
    await T.pressOn(T.ONE, RECORD);
    await P.typeIn(note(), TYPED);
    await T.pressOn(T.TWO, RECORD);
    expect(P.questions(), LOST).toHaveLength(1);
    await P.stay();
    expect(P.recordShown()).toBe(T.ONE);
    expect(note().value, LOST).toBe(TYPED);
    await T.pressOn(T.TWO, RECORD);
    await P.drop();
    expect(P.recordShown()).toBe(T.TWO);
    expect(inMode()).toBe(true);
    expect(note().value).toBe("");
    expect(frames(), TWO_FRAMES).toBe(1);
  });

  it("the person stays though the field they typed in is gone: the focus is back in the record, where its keys work", async () => {
    await T.open();
    await T.pressOn(T.ONE, RECORD);
    await pick("lower");
    await P.typeIn(document.querySelector('[data-call-field="price"]'), "3,1 tỷ");
    await pick("no-answer");
    const chosen = document.querySelector<HTMLElement>('[data-call-choice="no-answer"]')!;
    chosen.focus();
    await P.press(P.slot("call-cancel"), "«Thôi»");
    expect(P.questions()).toHaveLength(1);
    await P.stay();
    await P.frame();
    expect(document.activeElement, "tiêu điểm rơi ra ngoài khung").toBe(chosen);
  });

  it.each([
    ["the record frame", 1440, RECORD, "record-panel"],
    ["a phone's sheet", 390, TODAY_COPY.call, "sheet-content"],
  ] as const)(
    "the person stays in %s though nothing had the focus as it asked: the focus is not left on the page behind",
    async (_, width, opener, surface) => {
      await T.windowAt(width);
      await T.open();
      await T.pressOn(T.ONE, opener);
      await pick("lower");
      const price =
        document.querySelector<HTMLInputElement>('[data-call-field="price"]') ??
        screen.getByLabelText<HTMLInputElement>(CALL_COPY.newPrice);
      await P.typeIn(price, "3,1 tỷ");
      await pick("no-answer");
      expect(price.isConnected, "the field is gone with its price").toBe(false);
      // As in Safari, where a press gives a button no focus.
      await act(async () => (document.activeElement as HTMLElement | null)?.blur());
      await P.press(screen.getByRole("button", { name: CALL_COPY.cancel }), "«Thôi»");
      expect(P.questions()).toHaveLength(1);
      await P.stay();
      await P.frame();
      const inside = P.slot(surface)!.contains(document.activeElement);
      expect(inside, "tiêu điểm rơi ra ngoài khung").toBe(true);
    },
  );

  it("keeps the words when the button of the same row is pressed again", async () => {
    await T.open();
    await T.pressOn(T.ONE, RECORD);
    await P.typeIn(note(), TYPED);
    await T.pressOn(T.ONE, RECORD);
    expect(P.questions()).toHaveLength(0);
    expect(note().value, LOST).toBe(TYPED);
    expect(document.activeElement).toBe(P.slot("call-result"));
  });

  it("a call saved there is a call of the unit; the record closes and the next row takes the focus", async () => {
    await T.open();
    const line = P.slot("today-result")!.textContent;
    await T.pressOn(T.ONE, RECORD);
    await pick("keep");
    await save();
    expect(T.sent.map((r) => r.id)).toEqual([T.ONE]);
    expect(T.sent[0]!.change, NO_HISTORY).toMatchObject({ field: "call", outcome: "PriceKept" });
    expect(P.recordShown()).toBeNull();
    expect(P.address().get("record")).toBeNull();
    expect(T.listed()).toEqual([T.TWO, T.THREE]);
    expect(P.slot("today-result")!.textContent).not.toBe(line);
    expect(document.activeElement, "tiêu điểm không ở nút của dòng kế").toBe(
      T.buttonOf(T.TWO, RECORD),
    );
    expect(said()).toEqual([saved(T.ONE)]);
  });

  it("a far price is asked about: the press that asked, again and again, is no answer, and only the button that confirms saves", async () => {
    await T.open();
    await T.pressOn(T.ONE, RECORD);
    await pick("lower");
    const price = document.querySelector<HTMLInputElement>('[data-call-field="price"]')!;
    await P.typeIn(price, "1 tỷ");
    const byKeys = () =>
      act(async () => void fireEvent.keyDown(price, { key: "Enter", ctrlKey: true }));
    for (const press of [save, save, save, byKeys, byKeys, byKeys]) {
      await press();
      expect(T.sent, "một phím vừa hỏi giá đã tự trả lời").toEqual([]);
      expect(P.slot("call-ask")).not.toBeNull();
      expect(price.value).toBe("1 tỷ");
    }
    await P.press(P.slot("call-ask")!.querySelector("button"), "the button that confirms");
    await waitFor(() => expect(T.sent).toHaveLength(1));
    expect(T.sent[0]!.change).toMatchObject({
      ...{ field: "call", outcome: "PriceLowered", listPrice: 1_000_000_000 },
    });
  });

  it("after the last row's call the focus goes to the row now last, and after the only one's to the page", async () => {
    await T.open({ queue: T.queueOf(T.ONE, T.TWO) });
    await T.pressOn(T.TWO, RECORD);
    await pick("keep");
    await save();
    expect(document.activeElement).toBe(T.buttonOf(T.ONE, RECORD));
    await T.pressOn(T.ONE, RECORD);
    await pick("keep");
    await save();
    expect(T.listed()).toEqual([]);
    expect(document.activeElement?.closest("main")).not.toBeNull();
  });

  it("nobody answered: the call is kept too, the unit stays to be called again, and the screen says so", async () => {
    await T.open();
    await T.pressOn(T.TWO, RECORD);
    await pick("no-answer");
    await save();
    expect(T.sent[0]!.change, NO_HISTORY).toMatchObject({ field: "call", outcome: "NoAnswer" });
    expect(P.recordShown()).toBeNull();
    expect(T.listed()).toEqual([T.ONE, T.TWO, T.THREE]);
    expect(document.activeElement).toBe(T.buttonOf(T.TWO, RECORD));
    expect(said()).toEqual([TODAY_COPY.stays(T.nameOf(T.TWO), P.word)]);
    // The next call of that unit goes over what the server keeps, and takes the unit off the list.
    await T.pressOn(T.TWO, RECORD);
    await pick("keep");
    await save();
    expect(T.sent).toHaveLength(2);
    expect(T.listed()).toEqual([T.ONE, T.THREE]);
    expect(said().at(-1)).toBe(saved(T.TWO));
  });

  it("the owner talked and the unit stays: its row keeps the focus, and nothing says that nobody answered", async () => {
    await T.open();
    await T.pressOn(T.TWO, RECORD);
    await P.press(document.querySelector('[data-call-outcome="Talked"]'), "«Đã nói chuyện»");
    await save();
    expect(T.sent[0]!.change, NO_HISTORY).toMatchObject({ field: "call", outcome: "Talked" });
    expect(T.listed()).toEqual([T.ONE, T.TWO, T.THREE]);
    expect(document.activeElement).toBe(T.buttonOf(T.TWO, RECORD));
    expect(said(), WAITS).toEqual([saved(T.TWO)]);
  });

  it("the owner of a unit that had answered a question talked: that round is over, its mark goes and the row takes its own place", async () => {
    const asks = { ...T.ASKS, marks: { [T.TWO]: REPLIED } };
    await T.open({ asks });
    expect(T.listed(), "an answer to read comes first").toEqual([T.TWO, T.ONE, T.THREE]);
    await T.pressOn(T.TWO, RECORD);
    await P.press(document.querySelector('[data-call-outcome="Talked"]'), "«Đã nói chuyện»");
    // The server counts the questions of a round, and a call the owner answered begins the next one.
    T.asksNow.view = T.ASKS;
    await save();
    expect(P.recordShown()).toBeNull();
    expect(T.listed()).toEqual([T.ONE, T.TWO, T.THREE]);
    expect(T.rowOf(T.TWO)!.textContent, "the mark of the round before").not.toContain(ANSWERED);
    expect(document.activeElement).toBe(T.buttonOf(T.TWO, RECORD));
    expect(said(), WAITS).toEqual([saved(T.TWO)]);
  });

  it("nobody answered at a unit whose owner had answered a question: its mark and its place stay", async () => {
    const asks = { ...T.ASKS, marks: { [T.TWO]: REPLIED } };
    await T.open({ asks });
    await T.pressOn(T.TWO, RECORD);
    await pick("no-answer");
    T.asksNow.view = asks;
    await save();
    expect(T.listed()).toEqual([T.TWO, T.ONE, T.THREE]);
    expect(T.rowOf(T.TWO)!.textContent).toContain(ANSWERED);
    expect(document.activeElement).toBe(T.buttonOf(T.TWO, RECORD));
  });

  it("the deposit of the only unit waiting fell through: that call confirmed it, so it waits in neither frame", async () => {
    const current = T.DATA.current.map((l) =>
      l.id === T.ONE ? { ...l, standardStatus: "Pending" as const } : l,
    );
    T.serverKeeps(current);
    const listing = current.find((l) => l.id === T.ONE)!;
    const waiting = { listing, status: "Pending" as const, days: 9, revealedAt: null };
    const queue = { ...T.queueOf(), reminders: { items: [waiting], kept: 1, asked: 0 } };
    await T.open({ queue, units: T.unitsFor(queue, undefined, true, { ...T.DATA, current }) });
    expect(rowsIn("today-reminders")).toEqual([T.ONE]);
    await T.pressOn(T.ONE, RECORD);
    expect(inMode(), DEAD).toBe(true);
    await P.press(document.querySelector('[data-call-outcome="DepositFell"]'), "«Cọc bể»");
    await save();
    expect(T.sent, NO_HISTORY).toMatchObject([{ id: T.ONE, change: { outcome: "DepositFell" } }]);
    expect(P.recordShown()).toBeNull();
    expect(T.listed()).toEqual([]);
    expect(document.activeElement?.closest("main")).not.toBeNull();
    expect(said(), WAITS).toEqual([saved(T.ONE)]);
  });

  it("is about the row's own listing, though another of its unit was entered later", async () => {
    const upiOf = (id: string) => T.DATA.listingUnits.find((x) => x.listingId === id)?.upi;
    const originalEntryTimestamp = new Date().toISOString();
    const data = {
      ...T.DATA,
      earlier: T.DATA.earlier.map((l) => ({ ...l, originalEntryTimestamp })),
    };
    const { id } = data.current.find(
      (l) => l.standardStatus === "Active" && data.earlier.some((x) => upiOf(x.id) === upiOf(l.id)),
    )!;
    const queue = T.queueOf(id);
    await T.open({ queue, units: T.unitsFor(queue, undefined, true, data) });
    await T.pressOn(id, RECORD);
    expect(P.recordShown()).toBe(id);
    expect(inMode(), DEAD).toBe(true);
    await pick("keep");
    await save();
    expect(T.sent).toMatchObject([{ id, version: 1, change: { outcome: "PriceKept" } }]);
  });

  it("an answer that comes once the person is with another unit moves neither them nor the frame", async () => {
    await T.open();
    const answer = T.holdSaves();
    await T.pressOn(T.ONE, RECORD);
    await pick("keep");
    await save();
    await T.pressOn(T.TWO, RECORD);
    await P.typeIn(note(), TYPED);
    await answer();
    expect(P.recordShown(), "khung của căn đang ghi bị đóng").toBe(T.TWO);
    expect(note().value, LOST).toBe(TYPED);
    expect(document.activeElement).toBe(note());
    expect(T.listed()).toEqual([T.TWO, T.THREE]);
    expect(said()).toEqual([saved(T.ONE)]);
  });

  it.each([
    { kind: "offline" },
    { kind: "refused" },
    { kind: "expired" },
    { kind: "fault" },
    { kind: "invalid", why: { rule: "price" } },
    { kind: "conflict", current: T.DATA.current[0]! },
  ] as const)(
    "a save that does not go through leaves the record open with all that was picked and typed: $kind",
    async (why) => {
      await T.open();
      T.refuseSaves(why);
      await T.pressOn(T.ONE, RECORD);
      await P.typeIn(note(), TYPED);
      await pick("keep");
      await save();
      expect(T.sent).toHaveLength(1);
      expect(P.recordShown(), "khung đóng khi lưu hỏng").toBe(T.ONE);
      expect(P.slot("call-failed")?.textContent, "không phải câu của hồ sơ").toContain(
        // Row mot-lan-luu-mot-dong: the server may have kept it, and saving again keeps one.
        why.kind === "offline" || why.kind === "fault"
          ? CALL_COPY.pressAgain(why.kind, CALL_MODE_COPY.save)
          : CALL_COPY.failed(why.kind, P.word),
      );
      expect(note()?.value, LOST).toBe(TYPED);
      expect(document.querySelector('[data-call-choice="keep"]')?.ariaPressed, LOST).toBe("true");
      expect(T.listed()).toEqual([T.ONE, T.TWO, T.THREE]);
      expect(said()).toEqual([]);
    },
  );

  it("«Thôi» goes back to reading the record; closing it gives the focus to its row", async () => {
    await T.open();
    await T.pressOn(T.TWO, RECORD);
    await P.press(P.slot("call-cancel"));
    expect(inMode()).toBe(false);
    expect(P.recordShown()).toBe(T.TWO);
    await P.closeRecord();
    expect(P.recordShown()).toBeNull();
    expect(document.activeElement).toBe(T.buttonOf(T.TWO, RECORD));
  });

  it("closing it leaves the list where it was scrolled: its row is only brought in sight", async () => {
    await T.open();
    await T.pressOn(T.TWO, RECORD);
    const row = T.watchFocusOf(T.buttonOf(T.TWO, RECORD)!);
    await P.closeRecord();
    expect(row.focused(), JUMPS).toEqual([{ preventScroll: true }]);
    expect(row.scrolled(), JUMPS).toEqual([{ block: "nearest", inline: "nearest" }]);
  });

  it("the browser's back closes the record, and the button opens it again", async () => {
    await T.open();
    await T.pressOn(T.ONE, RECORD);
    await P.backTo("/");
    expect(P.recordShown()).toBeNull();
    await T.pressOn(T.ONE, RECORD);
    expect(P.recordShown()).toBe(T.ONE);
    expect(inMode()).toBe(true);
  });
});

describe("the record of a unit on Today", () => {
  it("opens from the page's address, to be read", async () => {
    await T.open({}, `?record=${T.TWO}`);
    expect(P.recordShown()).toBe(T.TWO);
    expect(inMode()).toBe(false);
    expect(P.slot("record-owner"), "the owner part of the inventory's record").not.toBeNull();
  });

  it("stays, with what is typed in it, when a later reading of the page brings none", async () => {
    const again = await T.open();
    await T.pressOn(T.ONE, RECORD);
    await P.typeIn(note(), TYPED);
    await again({ units: null });
    expect(P.recordShown()).toBe(T.ONE);
    expect(note().value, LOST).toBe(TYPED);
  });

  it("is of what the page read last: a unit that joined the list opens too, at the price it has by now", async () => {
    const again = await T.open({ queue: T.queueOf(T.ONE, T.TWO) });
    const NOW = 4_300_000_000;
    const current = T.DATA.current.map((l) => ({ ...l, listPrice: NOW, version: 2 }));
    T.serverKeeps(current);
    const queue = T.queueOf(T.ONE, T.TWO, T.THREE);
    await again({ queue, units: T.unitsFor(queue, undefined, true, { ...T.DATA, current }) });
    for (const id of [T.THREE, T.ONE]) {
      await T.pressOn(id, RECORD);
      expect(P.recordShown(), DEAD).toBe(id);
      expect(P.slot("record-panel")!.textContent, STALE).toContain(formatMoney(NOW));
      await pick("keep");
      await save();
    }
    expect(
      T.sent.map(({ id, version }) => [id, version]),
      STALE,
    ).toEqual([
      [T.THREE, 2],
      [T.ONE, 2],
    ]);
    expect(said()).toEqual([saved(T.THREE), saved(T.ONE)]);
  });

  it("stays, with what is typed in it, when its unit leaves the list by what was just saved there", async () => {
    const again = await T.open();
    await T.pressOn(T.ONE, RECORD);
    await P.press(P.slot("call-cancel"));
    await typeOwner();
    const queue = T.queueOf(T.TWO, T.THREE);
    await again({ queue, units: T.unitsFor(queue) });
    expect(T.listed()).toEqual([T.TWO, T.THREE]);
    expect(P.recordShown(), LOST).toBe(T.ONE);
    expect(ownerName()?.value, LOST).toBe(TYPED);
    expect(P.slot("record-owner"), "the owner part of the inventory's record").not.toBeNull();
  });

  it("closes when the page is read for another brokerage: nothing of the one before stays", async () => {
    const again = await T.open();
    await T.pressOn(T.ONE, RECORD);
    const other = T.unitsFor(T.queueOf());
    await again({ queue: T.queueOf(), units: { ...other, owner: "u co-khac" } });
    expect(P.recordShown()).toBeNull();
  });

  it("keeps nothing typed for another person of the same brokerage, who may read the same unit", async () => {
    const again = await T.open();
    await T.pressOn(T.ONE, RECORD);
    await P.typeIn(note(), TYPED);
    const queue = T.queueOf(T.ONE);
    const units = T.unitsFor(queue, T.ONE);
    await again({ queue, units: { ...units, owner: "nguoi-khac co-a" } });
    expect(note()?.value ?? "", "chữ của người trước còn trên màn").not.toBe(TYPED);
  });

  it("only the open unit stays as it was read before: closed, a unit that left the list opens no more", async () => {
    const again = await T.open();
    await T.pressOn(T.ONE, RECORD);
    await again({ queue: T.queueOf(T.TWO), units: T.unitsFor(T.queueOf(T.TWO)) });
    expect(P.recordShown()).toBe(T.ONE);
    await P.press(P.slot("record-panel-close"), "«Đóng»");
    await P.backTo(`/?record=${T.ONE}`);
    expect(P.recordShown(), "bản cũ của căn đã đóng vẫn còn giữ").toBeNull();
  });

  it.each([
    { live: true, reads: 1 },
    { live: false, reads: 0 },
  ])("an edit made in it reads a live page again: live $live", async ({ live, reads }) => {
    const queue = T.queueOf(T.ONE, T.TWO, T.THREE);
    await T.open({ queue, units: T.unitsFor(queue, undefined, live) }, `?record=${T.ONE}`);
    await P.press(P.slot("record-edit"), "«Sửa»");
    await P.typeIn(document.querySelector('input[data-edit-field="floor"]'), "12");
    await P.press(P.slot("record-edit-save"), "«Lưu»");
    expect(T.sent.map((r) => [r.id, r.change.field])).toEqual([[T.ONE, "record"]]);
    expect(router.refresh).toHaveBeenCalledTimes(reads);
  });

  it("«Add another unit» in its menu goes to the inventory, which drafts one", async () => {
    await T.open({}, `?record=${T.ONE}`);
    await P.press(P.slot("record-more")!.querySelector("button"));
    const item = screen
      .getAllByRole("menuitem")
      .find((el) => el.textContent === DRAFT_COPY.addAnotherUnit());
    await P.press(item, "the item of «…»");
    expect(router.replace.mock.calls).toEqual([["/inventory?them=1"]]);
    expect(frames(), "Hôm nay tự mở bản nháp").toBe(0);
  });
});

// Row 14a offered the call in the record from a list 800 px wide, and below it a second drawer over the record (its AC-1). One
// frame now, wherever the record stands beside its list: from a window of 768 px.
describe("a call from Today, with little room beside the record", () => {
  const NARROW = [
    { at: 768, list: 688 },
    { at: 780, list: 700 },
    { at: 879, list: 799 },
  ];
  const WAYS = {
    "the row's button": async () => {
      await T.pressOn(T.ONE, RECORD);
    },
    "the foot of its record": async () => {
      await P.backTo(`/?record=${T.ONE}`);
      expect(inMode()).toBe(false);
      await P.press(P.slot("record-call-open"), "the call button at the record's foot");
    },
  };
  for (const [way, open] of Object.entries(WAYS))
    it.each(NARROW)(
      `a list $list px wide, from ${way}: recorded in the one frame, its words asked about`,
      async ({ at, list }) => {
        await T.open();
        await T.windowAt(at);
        T.listWide(list);
        await open();
        expect(P.recordShown(), OWN_PANEL).toBe(T.ONE);
        expect(inMode(), OWN_PANEL).toBe(true);
        expect(sheet(), TWO_FRAMES).toBeNull();
        expect(frames(), TWO_FRAMES).toBe(1);
        expect(P.slot("record-pin"), "no room to keep it as a column").toBeNull();
        await P.typeIn(note(), TYPED);
        await T.pressOn(T.TWO, RECORD);
        expect(P.questions(), LOST).toHaveLength(1);
        await P.stay();
        expect(note().value, LOST).toBe(TYPED);
        await pick("keep");
        await save();
        expect(T.sent.map((r) => r.id)).toEqual([T.ONE]);
        expect(T.sent[0]!.change, NO_HISTORY).toEqual({
          field: "call",
          outcome: "PriceKept",
          note: TYPED,
        });
        expect(frames()).toBe(0);
      },
    );

  it("a list 800 px wide may keep the record as a column", async () => {
    await T.open();
    await T.windowAt(880);
    T.listWide(800);
    await T.pressOn(T.ONE, RECORD);
    expect(inMode()).toBe(true);
    expect(P.slot("record-pin")).not.toBeNull();
  });

  it.each([
    { at: 768, words: RECORD, inFrame: true },
    { at: 767, words: TODAY_COPY.call, inFrame: false },
  ])("in a window of $at px: in the frame $inFrame", async ({ at, words, inFrame }) => {
    await T.open();
    await T.windowAt(at);
    await T.pressOn(T.ONE, words);
    expect(P.recordShown()).toBe(inFrame ? T.ONE : null);
    expect(sheet() === null).toBe(inFrame);
  });
});

describe("what of an owner and of a unit is on the page", () => {
  const EARLY = "số chủ nhà ra trang trước khi bấm xem";
  /** Every text inside what the page was given, however deep. */
  const textsIn = (value: unknown): string[] =>
    typeof value === "string"
      ? [value]
      : typeof value === "object" && value !== null
        ? Object.values(value).flatMap(textsIn)
        : [];
  const numbersIn = (texts: readonly string[]) => texts.filter((text) => readPhone(text).ok);

  it("the owner's number only once asked for: recording a call and reading the record ask for none", async () => {
    const given = textsIn(T.unitsFor(T.queueOf(T.ONE, T.TWO, T.THREE)));
    expect(given.length).toBeGreaterThan(100);
    expect(numbersIn(given), EARLY).toEqual([]);
    await T.open();
    await T.pressOn(T.ONE, RECORD);
    await P.backTo(`/?record=${T.TWO}`);
    expect(P.recordShown()).toBe(T.TWO);
    const owners = P.slot("record-owner")!;
    expect(owners.textContent).toContain(P.FIRST.fullName);
    const shown = () => numbersIn([...document.querySelectorAll("*")].map((el) => el.textContent!));
    expect(P.calls.reveals, EARLY).toEqual([]);
    expect(shown(), EARLY).toEqual([]);
    // The same reading once the person asks: the number is there, so an empty one above says something.
    const more = [...owners.querySelectorAll("button")].find((b) =>
      b.getAttribute("aria-label")?.includes(P.FIRST.fullName),
    );
    await P.press(more, "the «…» of the first owner");
    await P.press(
      screen.getByRole("menuitem", { name: P.word("RevealOwnerPhone") }),
      "the item that shows the number",
    );
    expect(P.calls.reveals).toHaveLength(1);
    expect(shown().length).toBeGreaterThan(0);
  });

  it("no record of a unit the person's own reading of the inventory does not have, whatever the address says", async () => {
    const queue = T.queueOf(T.ONE, T.TWO, T.THREE);
    await T.open({ queue, units: T.unitsFor(queue, "l-khac") }, "?record=l-khac");
    expect(frames()).toBe(0);
    expect(T.listed()).toEqual([T.ONE, T.TWO, T.THREE]);
  });
});

describe("a call from Today, on a phone", () => {
  const call = async (choice: string) => {
    await T.windowAt(375);
    await T.open();
    await T.pressOn(T.ONE, TODAY_COPY.call);
    expect(T.dialled).toEqual(["tel:0900000012"]);
    expect(sheet()?.dataset["side"]).toBe("bottom");
    expect(P.recordShown()).toBeNull();
    await pick(choice);
    await P.press(screen.getByRole("button", { name: /^Lưu/ }));
  };

  it.each([
    { choice: "keep", outcome: "PriceKept", stays: false },
    { choice: "no-answer", outcome: "NoAnswer", stays: true },
  ])("«$choice» is a call of the unit, from the sheet at the bottom", async (at) => {
    await call(at.choice);
    expect(T.sent[0]!.change, NO_HISTORY).toMatchObject({ field: "call", outcome: at.outcome });
    expect(sheet()).toBeNull();
    expect(T.listed().includes(T.ONE)).toBe(at.stays);
    expect(said()).toEqual([at.stays ? TODAY_COPY.stays(T.nameOf(T.ONE), P.word) : saved(T.ONE)]);
  });

  it("what it changed stands in the unit's record, whose next save goes over it", async () => {
    await T.windowAt(375);
    await T.open();
    await T.pressOn(T.ONE, TODAY_COPY.call);
    const before = T.DATA.current.find((l) => l.id === T.ONE)!.listPrice!;
    const lower = Math.round((before * 0.98) / 10_000_000) * 10_000_000;
    await pick("lower");
    await P.typeIn(sheet()!.querySelector("input"), formatMoneyPrecise(lower));
    await P.press(screen.getByRole("button", { name: /^Lưu/ }));
    expect(T.sent[0]!.change).toMatchObject({ field: "call", listPrice: lower });
    await T.windowAt(1440);
    await P.backTo(`/?record=${T.ONE}`);
    expect(P.slot("record-panel")!.textContent, STALE).toContain(formatMoney(lower));
    await P.press(P.slot("record-edit"), "«Sửa»");
    await P.typeIn(document.querySelector('input[data-edit-field="floor"]'), "12");
    await P.press(P.slot("record-edit-save"), "«Lưu»");
    expect(
      T.sent.map(({ change, version }) => [change.field, version]),
      STALE,
    ).toEqual([
      ["call", 1],
      ["record", 2],
    ]);
  });

  // On `main` the sheet of Today offered four answers whatever the unit's status; now it is the record's own.
  it.each([
    { status: "Active", offers: [...CHOICES, "OwnerPaused", "OwnerChangedMind", "Talked"] },
    { status: "Pending", offers: [...OUTCOMES_BY_STATUS.Pending] },
    { status: "Hold", offers: [...OUTCOMES_BY_STATUS.Hold] },
  ] as const)(
    "offers the answers the unit's record offers beside the list: $status",
    async ({ status, offers }) => {
      const current = T.DATA.current.map((l) =>
        l.id === T.ONE ? { ...l, standardStatus: status } : l,
      );
      const listing = current.find((l) => l.id === T.ONE)!;
      const waits = status !== "Active" && { listing, status, days: 9, revealedAt: null };
      const queue = waits
        ? { ...T.queueOf(), reminders: { items: [waits], kept: 1, asked: 0 } }
        : T.queueOf(T.ONE);
      await T.open({ queue, units: T.unitsFor(queue, undefined, true, { ...T.DATA, current }) });
      await T.pressOn(T.ONE, RECORD);
      expect(inMode()).toBe(true);
      expect(offered()).toEqual(offers);
      await P.press(P.slot("call-cancel"));
      await P.closeRecord();
      await T.windowAt(375);
      await T.pressOn(T.ONE, TODAY_COPY.call);
      expect(sheet()?.dataset["side"]).toBe("bottom");
      expect(offered(), FEWER).toEqual(offers);
    },
  );

  it("from the foot of the open record: what else is typed there is asked about before the next row", async () => {
    await T.windowAt(375);
    await T.open({}, `?record=${T.ONE}`);
    await typeOwner();
    await P.press(P.slot("record-call-open"), "the call button at the record's foot");
    expect(sheet()?.dataset["side"]).toBe("bottom");
    await pick("keep");
    await P.press(screen.getByRole("button", { name: /^Lưu/ }));
    expect(T.sent[0]!.change, NO_HISTORY).toMatchObject({ field: "call", outcome: "PriceKept" });
    expect(sheet()).toBeNull();
    expect(P.questions(), LOST).toHaveLength(1);
    await P.stay();
    expect(P.recordShown()).toBe(T.ONE);
    expect(ownerName()?.value, LOST).toBe(TYPED);
    await P.closeRecord();
    await P.drop();
    expect(P.recordShown()).toBeNull();
    // Once the whole-screen record has faded: the focus is given back then.
    await waitFor(() => expect(document.activeElement).toBe(T.buttonOf(T.TWO, TODAY_COPY.call)));
  });

  it("from the foot of a record nobody typed in: it closes at once, and the next row takes the focus", async () => {
    await T.windowAt(375);
    await T.open({}, `?record=${T.ONE}`);
    await P.press(P.slot("record-call-open"), "the call button at the record's foot");
    await pick("keep");
    await P.press(screen.getByRole("button", { name: /^Lưu/ }));
    expect(P.questions()).toHaveLength(0);
    expect(P.recordShown()).toBeNull();
    // Once the whole-screen record has faded: the focus is given back then.
    await waitFor(() => expect(document.activeElement).toBe(T.buttonOf(T.TWO, TODAY_COPY.call)));
  });
});
