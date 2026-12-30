// @vitest-environment jsdom
// Row hom-nay-dung-khung-chung (decision 0024, point 3): the question to an owner stands beside the list in the same frame as a
// record, one at a time, and what is typed in either is asked about before the other comes. On a phone it is a sheet from
// the bottom. What the box itself does is measured in nhan-chu-nha-ngan.test.tsx.
import { act, cleanup, screen, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";
import { TODAY_COPY } from "@/modules/workspace/ui/today-copy";

import * as P from "../support/inventory-page";
import { holdFade } from "./held-fade";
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
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

const RECORD = P.word("RecordOwnerCall");
const MESSAGE = TODAY_COPY.message;
const TYPED = "[Tên] ơi, căn mình còn bán không ạ?";
const OWN_PANEL = "Hôm nay tự dựng ngăn riêng";
const TWO_FRAMES = "hai ngăn cùng mở";
const LOST = "chữ đang gõ mất";
const JUMPS = "danh sách nhảy khi khung đóng";

const frames = () => document.querySelectorAll('[data-slot="record-panel"]').length;
const sheet = () => P.slot("sheet-content");
const title = () => P.slot("record-panel")?.querySelector("h2")?.textContent ?? null;
const box = () =>
  P.slot("ask-panel")?.querySelector<HTMLTextAreaElement>("textarea:not([aria-hidden=true])") ??
  null;
/** The question of a unit, once its owner is read and its box stands there. */
async function asked(id: string) {
  await T.pressOn(id, MESSAGE);
  await waitFor(() => expect(box()?.value).toContain(T.codeOf(id)));
}

describe("a question to an owner, beside the list", () => {
  it.each([{ units: undefined }, { units: null }])(
    "stands in the app's one frame, named by its unit and owner, whether the page read records or not",
    async ({ units }) => {
      await T.open({ units });
      await asked(T.ONE);
      expect(frames(), OWN_PANEL).toBe(1);
      expect(sheet(), OWN_PANEL).toBeNull();
      expect(title()).toBe(`${T.codeOf(T.ONE)} · ${T.OWNER.name}`);
      expect(document.activeElement).toBe(box());
      expect(P.address().get("record")).toBeNull();
      expect(T.listed()).toEqual([T.ONE, T.TWO, T.THREE]);
    },
  );

  it("asks before what is typed goes, then stands with the other row's owner", async () => {
    await T.open();
    await asked(T.ONE);
    await P.typeIn(box(), TYPED);
    await T.pressOn(T.TWO, MESSAGE);
    expect(P.questions(), LOST).toHaveLength(1);
    await P.stay();
    expect(box()?.value, LOST).toBe(TYPED);
    await T.pressOn(T.TWO, MESSAGE);
    await P.drop();
    await waitFor(() => expect(box()?.value).toContain(T.codeOf(T.TWO)));
    expect(title()).toBe(`${T.codeOf(T.TWO)} · ${T.OWNER.name}`);
    expect(document.activeElement).toBe(box());
    expect(frames(), TWO_FRAMES).toBe(1);
  });

  it("pressed again on its own row, it keeps the words and takes the focus back", async () => {
    await T.open();
    await asked(T.ONE);
    await P.typeIn(box(), TYPED);
    await T.pressOn(T.ONE, MESSAGE);
    expect(P.questions()).toHaveLength(0);
    expect(box()?.value, LOST).toBe(TYPED);
    expect(document.activeElement).toBe(box());
  });

  it("takes the place of a call being recorded, and a call takes its place, each after its own question", async () => {
    await T.open();
    await T.pressOn(T.ONE, RECORD);
    await P.typeIn(document.querySelector('[data-call-field="note"]'), "[Tên] hẹn chiều");
    await T.pressOn(T.TWO, MESSAGE);
    expect(P.questions(), LOST).toHaveLength(1);
    await P.drop();
    await waitFor(() => expect(box()?.value).toContain(T.codeOf(T.TWO)));
    expect(frames(), TWO_FRAMES).toBe(1);
    expect(P.slot("call-mode")).toBeNull();
    expect(P.address().get("record")).toBeNull();

    await P.typeIn(box(), TYPED);
    await T.pressOn(T.THREE, RECORD);
    expect(P.questions(), LOST).toHaveLength(1);
    await P.drop();
    expect(P.recordShown()).toBe(T.THREE);
    expect(P.slot("call-mode")).not.toBeNull();
    expect(box()).toBeNull();
    expect(frames(), TWO_FRAMES).toBe(1);
  });

  it("keeps what is typed when a later reading of the page brings the records it had none of", async () => {
    const again = await T.open({ units: null });
    await asked(T.ONE);
    await P.typeIn(box(), TYPED);
    await again({});
    expect(box()?.value, LOST).toBe(TYPED);
    expect(P.questions()).toHaveLength(0);
    expect(frames(), TWO_FRAMES).toBe(1);
    await T.pressOn(T.TWO, RECORD);
    await P.drop();
    expect(P.recordShown()).toBe(T.TWO);
  });

  it("closing it gives the focus back to its row", async () => {
    await T.open();
    await asked(T.TWO);
    await P.closeRecord();
    expect(frames()).toBe(0);
    expect(document.activeElement).toBe(T.buttonOf(T.TWO, MESSAGE));
  });

  it("closing it leaves the list where it was scrolled: its row is only brought in sight", async () => {
    await T.open();
    await asked(T.TWO);
    const row = T.watchFocusOf(T.buttonOf(T.TWO, MESSAGE)!);
    await P.closeRecord();
    expect(row.focused(), JUMPS).toEqual([{ preventScroll: true }]);
    expect(row.scrolled(), JUMPS).toEqual([{ block: "nearest", inline: "nearest" }]);
  });

  it("its box takes the focus as it comes, unless the person went on in the list meanwhile", async () => {
    await T.open();
    const read = T.holdTalk();
    await T.pressOn(T.ONE, MESSAGE);
    expect(box()).toBeNull();
    T.buttonOf(T.THREE, RECORD)!.focus();
    await read();
    await waitFor(() => expect(box()).not.toBeNull());
    expect(document.activeElement).toBe(T.buttonOf(T.THREE, RECORD));
  });
});

// The frame draws what it showed 150 ms longer. ZL-5's signed cases found three faults in that time; the third, a box that
// was still the old one when opened again at once, is kept in list-record.test.tsx.
describe("while the frame of a closed question fades", () => {
  const fading = () => P.slot("record-panel-leaving");
  const told = () => vi.mocked(toast).mock.calls.map(([said]) => said);
  beforeEach(() => vi.mocked(toast).mockClear());

  it("a message refused then is told, once: nobody sees the box that would have said it", async () => {
    await T.open();
    await asked(T.ONE);
    let answer: (refused: Response) => void = () => {};
    T.talks.answer = () => new Promise((ok) => (answer = ok));
    await P.press(screen.getByRole("button", { name: "Gửi" }));
    const fadeAway = holdFade();
    await P.closeRecord();
    expect(fading(), "khung không còn mờ dần").not.toBeNull();
    await act(async () =>
      answer(Response.json({ error: "conflict", why: "number-changed" }, { status: 409 })),
    );
    expect(fading(), "câu trả lời tới sau khi khung đã mờ hết").not.toBeNull();
    await waitFor(() => expect(told()).toEqual([`Tin hỏi về căn ${T.codeOf(T.ONE)} chưa đi.`]));
    await fadeAway();
  });

  it("with no unit left on Today the focus is on the first thing to press, then and once it is gone", async () => {
    const again = await T.open();
    await asked(T.ONE);
    await again({ queue: T.queueOf() });
    const fadeAway = holdFade();
    await P.closeRecord();
    expect(fading(), "khung không còn mờ dần").not.toBeNull();
    // The frame on its way out still has a button, which goes with it.
    const first = [...document.querySelectorAll("main a[href], main button")].find(
      (press) => !fading()!.contains(press),
    );
    expect(first).toBeTruthy();
    expect(document.activeElement, "con trỏ rơi mất").toBe(first);
    await fadeAway();
    expect(fading()).toBeNull();
    expect(document.activeElement, "con trỏ rơi mất").toBe(first);
  });
});

describe("a question to an owner, on a phone", () => {
  it("is a sheet from the bottom, and the list stands under it", async () => {
    await T.windowAt(375);
    await T.open();
    await asked(T.ONE);
    expect(sheet()?.dataset["side"]).toBe("bottom");
    expect(frames()).toBe(0);
    expect(P.slot("sheet-title")?.textContent).toBe(`${T.codeOf(T.ONE)} · ${T.OWNER.name}`);
  });
});
