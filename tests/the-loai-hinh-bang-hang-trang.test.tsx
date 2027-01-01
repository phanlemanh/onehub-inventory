// @vitest-environment jsdom
// Row BHH2 (the-loai-hinh-bang-hang) × AC-2, AC-3, AC-5 on the inventory page itself, drawn by
// tests/support/inventory-page.tsx (row NQ-B): the page read again for the address a tab wrote keeps the grid, so the
// words being typed, the lit tab and the columns stay; an address the person goes to opens a new grid as it says.
import { act, cleanup, fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { TYPE_FIELD } from "@/modules/listings/ui/type-scope";

import Page from "../src/app/(app)/inventory/page";
import * as P from "./support/inventory-page";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, refresh: P.refreshPage, replace: () => {} }),
  usePathname: () => "/inventory",
  useSearchParams: () => new URLSearchParams(window.location.search),
  redirect: () => {},
}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));
vi.mock("../src/modules/listings/server", () => ({
  mySavedViews: async () => null,
  mySavedView: async () => null,
}));
vi.mock("../src/modules/company-config/server", () => ({
  myCompanyLayer: async () => null,
  myFeeSchedule: async () => null,
}));
vi.mock("../src/app/(app)/inventory-source", async () => {
  const { DATA } = await import("./support/inventory-page");
  return {
    inventorySource: async () => ({ kind: "ready", data: DATA, live: true }),
    standInRole: () => null,
  };
});
vi.mock("../src/modules/identity/server", () => ({
  currentSession: async () => ({ roles: ["ListAgent", "BuyerAgent"] }),
  sessionDoor: async () => "forbidden",
}));
vi.mock("../src/modules/sharing/server", () => ({ sentListingIds: async () => [] }));
vi.setConfig({ testTimeout: 60_000 });

beforeEach(() => P.pageBrowser());
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

const FLAT = "Condominium";
const FLOOR = "Unit.floor";
const tab = (type: string) =>
  document.querySelector(`[data-slot="type-scope"] [role="tab"][data-type="${type}"]`);
const lit = () =>
  [...document.querySelectorAll('[data-slot="type-scope"] [role="tab"][aria-selected="true"]')].map(
    (el) => el.getAttribute("data-type"),
  );
const columns = () => [
  ...new Set(
    [...document.querySelectorAll("thead tr:first-child th[data-col-id]")].map((th) =>
      th.getAttribute("data-col-id"),
    ),
  ),
];
const boxes = () => [
  ...P.slot("record-panel")!.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
    "input, textarea",
  ),
];
const typed = () => P.slot("record-panel") !== null && boxes().some((el) => el.value === "123");
/** What the address says, whatever the order of its words. */
const words = () => [...P.address()].map(([word, value]) => `${word}=${value}`).sort();
/** Picks the third line of the status button's list: the status all three units have. */
const pickStatus = async () => {
  await P.press(P.slot("status-menu"), "the statuses");
  await P.press(document.querySelectorAll('[role="menuitemradio"]')[2], "a status");
  await P.frame();
};
/** Turns the floor column off in «Hiển thị». */
const floorOff = async () => {
  await act(async () => {
    const trigger = P.slot("display-menu")!;
    fireEvent.pointerDown(trigger, { button: 0, pointerType: "mouse" });
    fireEvent.mouseDown(trigger, { button: 0 });
    fireEvent.click(trigger);
  });
  await vi.waitFor(() =>
    expect(document.querySelector('[role="menuitemcheckbox"]')).not.toBeNull(),
  );
  const name = P.word("UnitFloorLocation");
  const item = [...document.querySelectorAll('[role="menuitemcheckbox"]')].find(
    (el) => el.textContent?.trim() === name,
  );
  await P.press(item, `«${name}» in the columns ticks`);
  await act(async () => void fireEvent.keyDown(document.activeElement!, { key: "Escape" }));
};

it("AC-2 · a status and a tab picked, a column turned off, a unit typed in, the page read again: all of it stays", async () => {
  const page = await P.openPage(Page as never, "");
  await pickStatus();
  await P.press(tab(FLAT), "the apartments' tab");
  await P.frame();
  await floorOff();
  await P.press(document.querySelector(`[data-record-open="${P.HERE}"]`), "a unit");
  await P.press(P.slot("record-edit"), "«Sửa»");
  await P.typeIn(
    boxes().find((el) => !el.readOnly)!,
    "123",
  );
  const [region, shown] = [P.slot("data-region"), columns()];
  expect([typed(), lit()]).toEqual([true, [FLAT]]);
  expect(shown).not.toContain(TYPE_FIELD);
  expect(shown).not.toContain(FLOOR);
  const wrote = words();
  expect(P.address().getAll("filter")).toEqual([`${TYPE_FIELD}:${FLAT}`]);
  expect(P.address().get("status"), "the status is not in the address").toBeTruthy();

  await P.readAgain(page, Page as never);
  await P.frame();
  expect(typed(), "read again, the words went").toBe(true);
  expect(P.slot("data-region") === region, "read again, the list was drawn anew").toBe(true);
  expect([lit(), columns()], "read again, the tab or its columns changed").toEqual([[FLAT], shown]);
  expect(words(), "read again, the address changed").toEqual(wrote);
});

it("AC-3 · the person goes from a tab to another address: the tab and the columns are the ones it says", async () => {
  const page = await P.openPage(Page as never, "");
  await P.press(tab(FLAT), "the apartments' tab");
  await P.frame();
  await floorOff();
  expect([lit(), columns().includes(TYPE_FIELD)]).toEqual([[FLAT], false]);
  const status = P.DATA.current[0]!.standardStatus!;
  await act(async () => window.history.pushState(null, "", `/inventory?status=${status}`));
  await P.readAgain(page, Page as never);
  await P.frame();
  expect(lit(), "another address opened on the tab of the last one").toEqual(["all"]);
  expect([columns().includes(TYPE_FIELD), columns().includes(FLOOR)]).toEqual([true, true]);
});
