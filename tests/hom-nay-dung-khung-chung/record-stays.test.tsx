// @vitest-environment jsdom
// Row hom-nay-dung-khung-chung: a record in use stays open when an edit made in it takes its unit off the list and the page is read
// again. The router reads the page at the address IT knows. `useRecordAddress` writes the address with the router's own mark
// (`__NA`), and Next leaves such a write alone (next/dist/client/components/app-router.js, pushState and replaceState), so
// the page is read without `?record=`. The stand-in below keeps that one rule and nothing else of the router.
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { formatMoney } from "@/lib/format";
import { CALL_COPY } from "@/modules/listings/ui/record-parts/call-copy";
import { CALL_MODE_COPY } from "@/modules/listings/ui/record-parts/call-mode-copy";
import { leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";
import { RECORD_READING_COPY } from "@/modules/listings/ui/record-parts/record-reading-copy";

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

/** The address the router knows: the one the page was loaded at, and what is written without the router's mark since. */
let known: string;
const original = {
  pushState: window.history.pushState.bind(window.history),
  replaceState: window.history.replaceState.bind(window.history),
};
function asNext() {
  known = window.location.href;
  for (const how of ["pushState", "replaceState"] as const)
    window.history[how] = (
      data: { __NA?: true } | null,
      unused: string,
      url?: string | URL | null,
    ) => {
      if (!data?.__NA && url) known = new URL(url, window.location.href).href;
      original[how]({ ...data, __NA: true }, unused, url);
    };
  original.replaceState({ __NA: true }, "", window.location.href);
}

beforeEach(() => T.browser());
afterEach(() => {
  cleanup();
  leaveCallMode();
  router.refresh.mockReset();
  Object.assign(window.history, original);
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

/** What the server gives when the router reads the page again, once the unit is off the list. */
const readAgain = () => {
  const queue = T.queueOf(T.TWO, T.THREE);
  const named = new URL(known).searchParams.get("record") ?? undefined;
  return { queue, units: T.unitsFor(queue, named) };
};

const note = () => document.querySelector<HTMLTextAreaElement>('[data-call-field="note"]');
const parts = () =>
  [...document.querySelectorAll('[data-slot="record-panel-body"] [data-slot]')]
    .map((el) => el.getAttribute("data-slot"))
    .filter((slot) => slot?.startsWith("record-"));

it("a call being recorded keeps its words when its unit leaves the list and the page is read again", async () => {
  const again = await T.open();
  asNext();
  await T.pressOn(T.ONE, P.word("RecordOwnerCall"));
  await P.typeIn(note()!, "[Tên] hẹn chiều");
  await again(readAgain());
  expect(T.listed(), "the scene: the unit left the list").not.toContain(T.ONE);
  expect(P.recordShown(), "hồ sơ đang dùng tự đóng").toBe(T.ONE);
  expect(note()?.value, "chữ đang gõ mất").toBe("[Tên] hẹn chiều");
});

it("a record being read keeps its parts when its unit leaves the list and the page is read again", async () => {
  const again = await T.open();
  asNext();
  await T.pressOn(T.ONE, P.word("RecordOwnerCall"));
  leaveCallMode();
  await P.settle();
  const before = parts();
  expect(before.length, "the scene: a full record").toBeGreaterThan(3);
  await again(readAgain());
  expect(P.recordShown()).toBe(T.ONE);
  expect(parts(), "hồ sơ đang đọc mất phần").toEqual(before);
});

it("control: loaded at its address, the record keeps its parts", async () => {
  const again = await T.open({}, `?record=${T.ONE}`);
  asNext();
  const before = parts();
  await again(readAgain());
  expect(P.recordShown()).toBe(T.ONE);
  expect(parts()).toEqual(before);
});

it("a unit that comes onto the list with a later reading opens its record", async () => {
  const first = T.queueOf(T.ONE, T.TWO);
  const again = await T.open({ queue: first });
  await again({ queue: T.queueOf(T.ONE, T.TWO, T.THREE) });
  await T.pressOn(T.THREE, P.word("RecordOwnerCall"));
  expect(P.slot("sheet-content"), "a sheet beside the list").toBeNull();
  expect(P.recordShown(), "bấm mà không có hồ sơ nào mở").toBe(T.THREE);
});

describe("the open record, once a reading that asked for it can no longer read it", () => {
  const TYPED = "[Tên] hẹn chiều";
  const gone = () => P.slot("record-gone");
  const words = () => gone()?.querySelector<HTMLTextAreaElement>("textarea") ?? null;
  /** The page is read again with the open record in its address, and the unit was taken off the inventory meanwhile. */
  const removed = (id: string) => {
    const queue = T.queueOf(T.TWO, T.THREE);
    return { queue, units: T.unitsFor(queue, id, true, T.without(id)) };
  };
  const inFrame = () => P.slot("record-panel")!.textContent ?? "";

  it("says why, draws nothing of the unit, and leaves what was typed to be copied", async () => {
    const again = await T.open();
    await T.pressOn(T.ONE, P.word("RecordOwnerCall"));
    await P.press(document.querySelector('[data-call-choice="lower"]'), "«Hạ giá»");
    await P.typeIn(document.querySelector('[data-call-field="price"]'), "3,1 tỷ");
    await P.typeIn(note()!, TYPED);
    await again(removed(T.ONE));
    expect(P.recordShown()).toBe(T.ONE);
    const why = gone()?.textContent ?? "";
    expect(why, "không nói vì sao căn không còn").toContain(RECORD_READING_COPY.gone);
    expect(words()?.value, "chữ đang gõ mất").toBe(
      [
        `${CALL_MODE_COPY.results}: ${CALL_COPY.choice.lower}`,
        `${CALL_COPY.newPrice}: 3,1 tỷ`,
        TYPED,
      ].join("\n"),
    );
    expect(words()?.readOnly).toBe(true);
    expect(document.activeElement).toBe(words());
    expect(P.slot("call-mode"), "còn ghi được vào căn không còn đọc được").toBeNull();
    expect(P.slot("record-footer"), "nút của căn còn ở chân khung").toBeNull();
    const { listPrice } = T.DATA.current.find((l) => l.id === T.ONE)!;
    expect(inFrame(), "số liệu của căn còn trên màn").not.toContain(formatMoney(listPrice!));
  });

  it("asks before it closes on the words, and closes at once with none", async () => {
    const again = await T.open();
    await T.pressOn(T.ONE, P.word("RecordOwnerCall"));
    await P.typeIn(note()!, TYPED);
    await again(removed(T.ONE));
    await P.closeRecord();
    expect(P.questions(), "chữ đang gõ mất").toHaveLength(1);
    await P.stay();
    expect(words()?.value).toBe(TYPED);
    await P.closeRecord();
    await P.drop();
    expect(P.recordShown()).toBeNull();

    await T.pressOn(T.TWO, P.word("RecordOwnerCall"));
    const queue = T.queueOf(T.THREE);
    await again({ queue, units: T.unitsFor(queue, T.TWO, true, T.without(T.TWO)) });
    expect(gone()?.textContent).toBe(RECORD_READING_COPY.gone);
    await P.closeRecord();
    expect(P.questions()).toHaveLength(0);
    expect(P.recordShown()).toBeNull();
  });

  it("keeps the words of an edit too, under the names its fields had", async () => {
    const again = await T.open({}, `?record=${T.ONE}`);
    await P.press(P.slot("record-edit"), "«Sửa»");
    await P.typeIn(document.querySelector('input[data-edit-field="floor"]'), "12");
    await again(removed(T.ONE));
    expect(words()?.value, "chữ đang gõ mất").toBe(`${P.word("UnitFloorLocation")}: 12`);
  });

  it("is drawn again, words and all, when a later reading fails; and as a record when the unit is back", async () => {
    const again = await T.open();
    await T.pressOn(T.ONE, P.word("RecordOwnerCall"));
    await P.typeIn(note()!, TYPED);
    await again(removed(T.ONE));
    await again({ ...removed(T.ONE), units: null });
    expect(words()?.value).toBe(TYPED);
    const queue = T.queueOf(T.TWO);
    await again({ queue, units: T.unitsFor(queue, T.ONE) });
    expect(gone()).toBeNull();
    expect(P.recordShown()).toBe(T.ONE);
  });
});

describe("a reading of the page asked for from inside the open record", () => {
  it("is made with the record in the address the router knows, so its unit comes along off the list", async () => {
    const at: string[] = [];
    router.refresh.mockImplementation(() => void at.push(known));
    await T.open();
    asNext();
    await T.pressOn(T.ONE, P.word("RecordOwnerCall"));
    // Somebody else changed the unit: the call is not saved, and «Tải lại» reads the page again.
    T.serverKeeps(T.DATA.current.map((l) => ({ ...l, version: 7 })));
    await P.press(document.querySelector('[data-call-choice="keep"]'), "«Giữ giá»");
    await P.press(P.slot("call-save"), "«Lưu cuộc gọi»");
    const reload = [...P.slot("call-failed")!.querySelectorAll("button")].find(
      (button) => button.textContent === CALL_MODE_COPY.reload,
    );
    at.length = 0;
    await P.press(reload, `«${CALL_MODE_COPY.reload}»`);
    const asked = at.map((href) => new URL(href).search);
    expect(asked, "đọc lại trang mà không hỏi căn đang mở").toEqual([`?record=${T.ONE}`]);
  });
});
