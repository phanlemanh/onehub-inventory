// @vitest-environment jsdom
// Row hom-nay-dung-khung-chung, on the Today screen itself: a tablet turned or a window made narrow goes past 768 px while the person
// writes, there and back. What is typed stays, in the frame beside the list and in a phone's sheet alike, and leaving asks
// about it as before. That the record frame keeps its body is measured in qua-moc-768.test.tsx.
import { act, cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CALL_COPY } from "@/modules/listings/ui/record-parts/call-copy";
import { leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";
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

beforeEach(T.browser);
afterEach(() => {
  cleanup();
  leaveCallMode();
  window.sessionStorage.clear();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

const RECORD = P.word("RecordOwnerCall");
const [WIDE, PHONE] = [1024, 390];
const LOST = "chữ đang gõ mất";

type Field = HTMLInputElement | HTMLTextAreaElement;
interface Place {
  /** The width it opens at, and the one the window goes to. */
  from: number;
  to: number;
  open: () => Promise<void>;
  field: () => Field | null;
  typed: string;
  /** Leaves what is being written, by the way out it has at either width. */
  leave: () => Promise<void>;
}

const box = () =>
  P.slot("ask-panel")?.querySelector<Field>("textarea:not([aria-hidden=true])") ?? null;
const asked = async () => {
  await T.pressOn(T.ONE, TODAY_COPY.message);
  await waitFor(() => expect(box()?.value).toContain(T.codeOf(T.ONE)));
};
const QUESTION = "[Tên] ơi, căn mình còn bán không ạ?";
const closeSheet = async () => {
  await act(async () => {
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
  });
  await P.settle();
};

const PLACES: Record<string, Place> = {
  "a call in the record frame": {
    ...{ from: WIDE, to: PHONE },
    open: () => T.pressOn(T.ONE, RECORD),
    field: () => document.querySelector<Field>('[data-call-field="note"]'),
    typed: "[Tên] hẹn chiều",
    leave: P.closeRecord,
  },
  "a question in the record frame": {
    ...{ from: WIDE, to: PHONE },
    open: asked,
    field: box,
    typed: QUESTION,
    leave: P.closeRecord,
  },
  "a call in a phone's sheet": {
    ...{ from: PHONE, to: WIDE },
    open: async () => {
      await T.pressOn(T.ONE, TODAY_COPY.call);
      await P.press(document.querySelector('[data-call-choice="lower"]'), "«Hạ giá»");
    },
    field: () => screen.queryByLabelText<Field>(CALL_COPY.newPrice),
    typed: "2 tỷ 8",
    leave: closeSheet,
  },
  "a question in a phone's sheet": {
    ...{ from: PHONE, to: WIDE },
    open: asked,
    field: box,
    typed: QUESTION,
    leave: closeSheet,
  },
};

describe("the window goes past 768 px while the person writes", () => {
  it.each(Object.entries(PLACES))(
    "%s keeps the words there and back, and still asks about them",
    async (_, at) => {
      await T.windowAt(at.from);
      await T.open();
      await at.open();
      await P.typeIn(at.field(), at.typed);
      const shapes = () => [P.slot("record-panel") !== null, P.slot("sheet-content") !== null];
      const [framed, sheeted] = shapes();
      expect(framed, "one of the two, never both").not.toBe(sheeted);
      for (const px of [at.to, 767, 768, at.from]) {
        await T.windowAt(px);
        expect(at.field()?.value, `${LOST} ở ${px}px`).toBe(at.typed);
        expect(shapes(), `đổi khung ở ${px}px`).toEqual([framed, sheeted]);
        expect(P.questions()).toHaveLength(0);
        await at.leave();
        expect(P.questions(), `${LOST} ở ${px}px`).toHaveLength(1);
        await P.stay();
        expect(at.field()?.value, `${LOST} ở ${px}px`).toBe(at.typed);
      }
      await at.leave();
      await P.drop();
      expect(shapes()).toEqual([false, false]);
    },
  );
});

// The tab keeps the call a phone is in the middle of (row hom-nay, AC-7), so it goes on once the page is loaded again.
describe("a call begun on a phone, and the page loaded again", () => {
  const chosen = () =>
    document.querySelector('[data-call-choice="lower"]')?.getAttribute("aria-pressed");
  const open = () => [P.recordShown(), P.slot("sheet-content") !== null];
  /** What a page keeps in its memory goes with it; what the tab keeps does not. */
  const loadedAgain = async (px: number, query = "") => {
    cleanup();
    leaveCallMode();
    await T.windowAt(px);
    await T.open({}, query);
  };
  const begun = async () => {
    await T.windowAt(PHONE);
    await T.open();
    await T.pressOn(T.ONE, TODAY_COPY.call);
    await P.press(document.querySelector('[data-call-choice="lower"]'), "«Hạ giá»");
  };

  it("on a wider window goes on in the unit's record, with the result picked so far, once", async () => {
    await begun();
    await loadedAgain(WIDE);
    expect(open(), "ngăn đáy trên máy tính").toEqual([T.ONE, false]);
    expect(chosen(), "mất kết quả đã chọn").toBe("true");
    expect((document.activeElement as HTMLElement).dataset["slot"]).toBe("call-result");
    // The record has it from here on: closed, it does not come back by itself.
    await P.closeRecord();
    await loadedAgain(WIDE);
    expect(open(), "cuộc gọi đã đóng tự mở lại").toEqual([null, false]);
  });

  it("comes in place of the record the address names", async () => {
    await begun();
    await loadedAgain(WIDE, `?record=${T.TWO}`);
    expect(open()).toEqual([T.ONE, false]);
    expect(chosen()).toBe("true");
  });

  it("on a phone goes on in its sheet, which stays as the window turns wide", async () => {
    await begun();
    await loadedAgain(PHONE);
    expect(open()).toEqual([null, true]);
    expect(chosen(), "mất kết quả đã chọn").toBe("true");
    await T.windowAt(WIDE);
    expect(open(), "hai khung cùng một cuộc gọi").toEqual([null, true]);
    expect(chosen()).toBe("true");
  });

  it("a call pressed afterwards starts with nothing picked", async () => {
    await begun();
    await loadedAgain(WIDE);
    await P.closeRecord();
    await T.pressOn(T.TWO, RECORD);
    expect(chosen(), "cuộc gọi mới mang kết quả của cuộc trước").toBe("false");
  });
});
