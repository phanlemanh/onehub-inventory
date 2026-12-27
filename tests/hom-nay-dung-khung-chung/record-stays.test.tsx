// @vitest-environment jsdom
// Row hom-nay-dung-khung-chung: a record in use stays open when an edit made in it takes its unit off the list and the page is read
// again. The router reads the page at the address IT knows. `useRecordAddress` writes the address with the router's own mark
// (`__NA`), and Next leaves such a write alone (next/dist/client/components/app-router.js, pushState and replaceState), so
// the page is read without `?record=`. The stand-in below keeps that one rule and nothing else of the router.
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";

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
