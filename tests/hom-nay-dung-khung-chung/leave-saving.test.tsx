// @vitest-environment jsdom
// Row hom-nay-dung-khung-chung, AC-3 and AC-4: a call on its way to the server, or one the server said this role may not save, is
// left at once by every way out of the record, as its sheet is (ngan-goi-hoi-truoc-khi-bo, AC-3). Asked then, «bỏ thì mất» would be
// said of words that are being saved. What became of the call is told all the same, of the unit it is of. The page's own ways out
// are in leave-page.test.tsx. Pinned red message: «hỏi bỏ chữ của cuộc gọi đang lưu».
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GRID_COPY } from "@/components/candidate/grid-copy";
import { RecordPanel, useRecordLeave } from "@/components/candidate/record-panel";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { CALL_COPY, callNotSaved } from "@/modules/listings/ui/record-parts/call-copy";
import { CALL_MODE_COPY } from "@/modules/listings/ui/record-parts/call-mode-copy";
import { leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";
import type { SaveOutcome } from "@/modules/listings/save-door";

import * as P from "../support/inventory-page";
import * as T from "./today-list";

const router = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn(), replace: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));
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
  leaveCallMode();
  window.sessionStorage.clear();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

const RECORD = P.word("RecordOwnerCall");
const ASKED = "hỏi bỏ chữ của cuộc gọi đang lưu";
const SAID = "[Tên] hẹn chiều";
const note = () => document.querySelector<HTMLTextAreaElement>('[data-call-field="note"]');
const save = () => P.press(P.slot("call-save"), "«Lưu»");
const told = () => vi.mocked(toast).mock.calls.map(([words]) => words);
/** The record that is open, and whether a call is being noted in it. */
const where = () => [P.recordShown(), P.slot("call-mode") !== null];

/** Every way out of the record, and where the person is then. */
const WAYS: Record<string, { go: () => Promise<void>; at: [string | null, boolean] }> = {
  "«Thôi»": { go: () => P.press(P.slot("call-cancel"), "«Thôi»"), at: [T.ONE, false] },
  Esc: {
    go: async () => {
      fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape", bubbles: true });
      await P.settle();
    },
    at: [T.ONE, false],
  },
  "«Đóng»": { go: () => P.closeRecord(), at: [null, false] },
  "căn kế trong hồ sơ": {
    go: () => P.press(document.querySelector(`[aria-label="${GRID_COPY.record.next}"]`), "«Sau»"),
    at: [T.TWO, false],
  },
  "căn khác trong danh sách": { go: () => T.pressOn(T.TWO, RECORD), at: [T.TWO, true] },
};

/** Every way a save fails but the role's: «Lưu» may be pressed again, or the words copied. */
const FAILED: Exclude<SaveOutcome, { kind: "saved" | "refused" }>[] = [
  { kind: "conflict", current: T.DATA.current[0]! },
  { kind: "fault" },
  { kind: "offline" },
  { kind: "expired" },
  { kind: "invalid", why: { rule: "locked" } },
];

/** A call with something typed in it, as the person presses «Lưu». */
async function pressSave() {
  const again = await T.open();
  await T.pressOn(T.ONE, RECORD);
  await P.press(document.querySelector('[data-call-choice="keep"]'), "«Giữ giá»");
  await P.typeIn(note(), SAID);
  await save();
  return again;
}

describe.each(Object.entries(WAYS))("%s", (_, { go, at }) => {
  it("while the call is being saved: leaves at once, and the saved call is told", async () => {
    const answer = T.holdSaves();
    await pressSave();
    await go();
    expect(P.questions(), ASKED).toHaveLength(0);
    expect(where()).toEqual(at);
    expect(told()).toEqual([]);
    await answer();
    expect(told()).toEqual([CALL_MODE_COPY.saved(T.nameOf(T.ONE))]);
    expect(where(), "câu trả lời muộn dời người đang ở chỗ khác").toEqual(at);
    expect(T.sent, "ghi hai lần").toHaveLength(1);
  });

  it.each(["conflict", "fault"] as const)(
    "while the call is being saved: leaves at once, and that it was not is told (%s)",
    async (kind) => {
      const answer = T.holdSaves();
      await pressSave();
      T.refuseSaves(kind === "conflict" ? { kind, current: T.DATA.current[0]! } : { kind });
      await go();
      expect(P.questions(), ASKED).toHaveLength(0);
      await answer();
      expect(told(), "lưu hỏng mà không ai nói").toHaveLength(1);
      expect(told()[0], "nói về căn khác").toContain(T.nameOf(T.ONE));
      expect(told()[0]).toBe(callNotSaved({ why: kind }, T.nameOf(T.ONE), P.word));
      expect(where()).toEqual(at);
    },
  );

  it("after the server refused the role: leaves at once", async () => {
    T.refuseSaves({ kind: "refused" });
    await pressSave();
    expect(P.slot("call-failed")?.textContent).toContain(CALL_COPY.failed("refused", P.word));
    await go();
    expect(P.questions(), "hỏi dù vai này không lưu được").toHaveLength(0);
    expect(where()).toEqual(at);
    expect(T.sent).toHaveLength(1);
  });

  it.each(FAILED)("control: after a save that failed, it asks ($kind)", async (why) => {
    T.refuseSaves(why);
    await pressSave();
    await go();
    expect(P.questions(), "chữ đang gõ mất").toHaveLength(1);
    await P.stay();
    expect(note()?.value).toBe(SAID);
    expect(P.recordShown()).toBe(T.ONE);
  });

  // The answer is in, so nobody will be told of it anywhere else, and the frame has not drawn it yet: only a question
  // keeps the words. Nothing is drawn before the outer act is over.
  it("as the failure comes, before the frame draws it: asks", async () => {
    const answer = T.holdSaves();
    await pressSave();
    T.refuseSaves({ kind: "fault" });
    await act(async () => {
      await answer();
      expect(P.slot("call-failed"), "đã vẽ xong thì không còn là khe").toBeNull();
      await go();
    });
    await P.settle();
    expect(P.questions(), "chữ đang gõ mất").toHaveLength(1);
    await P.stay();
    expect(note()?.value).toBe(SAID);
    expect(P.slot("call-failed")?.textContent).toContain(
      CALL_COPY.pressAgain("fault", CALL_MODE_COPY.save),
    );
    expect(told()).toEqual([]);
  });
});

/** Presses a link beside the page, as those of the second column; what it gives back says whether it was followed. */
async function followLink() {
  const went = vi.fn((event: React.MouseEvent) => event.preventDefault());
  render(
    <a href="/contacts" onClick={went}>
      Người liên hệ
    </a>,
  );
  await P.press(screen.getByText("Người liên hệ"));
  return went;
}

it("while the call is being saved, a link of the frame around the page is followed at once", async () => {
  const answer = T.holdSaves();
  await pressSave();
  const went = await followLink();
  expect(P.questions(), ASKED).toHaveLength(0);
  expect(went, "đang lưu mà không đi được").toHaveBeenCalledTimes(1);
  await answer();
  expect(told()).toEqual([CALL_MODE_COPY.saved(T.nameOf(T.ONE))]);
});

it("after the server refused the role, a link of the frame around the page is followed at once", async () => {
  T.refuseSaves({ kind: "refused" });
  await pressSave();
  const went = await followLink();
  expect(P.questions(), "hỏi dù vai này không lưu được").toHaveLength(0);
  expect(went).toHaveBeenCalledTimes(1);
});

it("a save that breaks before any answer: said in place, and the words are asked about", async () => {
  // The door throws: it has no such listing to look at.
  T.serverKeeps([]);
  await pressSave();
  expect(P.slot("call-failed"), "lưu vỡ mà không ai nói").not.toBeNull();
  expect(P.slot("call-failed")!.textContent).toContain(
    CALL_COPY.pressAgain("fault", CALL_MODE_COPY.save),
  );
  await P.closeRecord();
  expect(P.questions(), "chữ đang gõ mất").toHaveLength(1);
});

it("typed in again after the server refused the role: asks again", async () => {
  T.refuseSaves({ kind: "refused" });
  await pressSave();
  await P.typeIn(note(), `${SAID} mai`);
  await P.closeRecord();
  expect(P.questions(), "chữ đang gõ mất").toHaveLength(1);
});

it.each(["saved", "conflict"] as const)(
  "the next unit's call keeps its words and its keyboard as the answer comes (%s)",
  async (kind) => {
    const answer = T.holdSaves();
    await pressSave();
    if (kind === "conflict") T.refuseSaves({ kind, current: T.DATA.current[0]! });
    await WAYS["căn khác trong danh sách"]!.go();
    expect(note()?.value, "chữ của căn trước sang căn sau").toBe("");
    await P.typeIn(note(), "[Tên] B");
    act(() => note()!.focus());
    await answer();
    expect(told()[0]).toContain(T.nameOf(T.ONE));
    expect(note()?.value, "chữ đang gõ mất").toBe("[Tên] B");
    expect(document.activeElement).toBe(note());
    expect(where()).toEqual([T.TWO, true]);
  },
);

it("the unit is gone while its call is being saved: the words are still there to copy", async () => {
  T.holdSaves();
  const again = await pressSave();
  const queue = T.queueOf(T.TWO, T.THREE);
  await again({ queue, units: T.unitsFor(queue, T.ONE, true, T.without(T.ONE)) });
  const words = P.slot("record-gone")?.querySelector("textarea")?.value ?? "";
  expect(words, "chữ đang lưu mất").toContain(SAID);
});

it("two parts of one record: the one on its way is let go, what is typed in the other is asked about", async () => {
  const { title, why, discard, stay } = FRAME_COPY.discard;
  function Part({ letGo = false, dirty = true }: { letGo?: boolean; dirty?: boolean }) {
    useRecordLeave({
      dirty,
      letGo: () => letGo,
      question: title,
      why,
      confirm: discard,
      stay,
      settle: false,
    });
    return null;
  }
  const frame = (other: boolean) => (
    <RecordPanel
      ids={["unit"]}
      openId="unit"
      onNavigate={left}
      render={() => ({
        title: "A",
        body: (
          <>
            <Part letGo />
            <Part dirty={other} />
          </>
        ),
      })}
    />
  );
  const left = vi.fn();
  const view = render(frame(true));
  await P.settle();
  await P.closeRecord();
  expect(P.questions(), "chữ đang gõ mất").toHaveLength(1);
  expect(left).not.toHaveBeenCalled();
  await P.stay();
  view.rerender(frame(false));
  await P.closeRecord();
  expect(screen.queryByRole("alertdialog"), ASKED).toBeNull();
  expect(left).toHaveBeenCalledWith(null);
});
