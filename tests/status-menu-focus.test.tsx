// @vitest-environment jsdom
// Row BH-4 × AC-9: a status pick reopens the grid, and the keyboard goes to the status button of the NEW grid. The
// browser may draw a frame before React has put the new grid in: here every frame asked for during the pick comes at
// once, the earliest it can. Focus given on a frame then lands on the old button and goes away with it.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, expect, it, vi } from "vitest";

import type { GridRow } from "@/components/candidate/data-region";
import { STATUS_ORDER } from "@/components/candidate/grid-view";
import { statusLabel } from "@/lib/format";
import { INVENTORY_FIELDS, InventoryGrid } from "@/modules/listings/ui";

import { tallGridViewport } from "./virtual-viewport";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
vi.setConfig({ testTimeout: 20_000 });

beforeAll(() => {
  tallGridViewport();
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
});
afterEach(() => {
  vi.unstubAllGlobals();
  cleanup();
});

const HEADERS = Object.fromEntries(INVENTORY_FIELDS.map((f) => [f, f])) as Record<
  (typeof INVENTORY_FIELDS)[number],
  string
>;
const ROWS: GridRow[] = STATUS_ORDER.map((status, i) => ({
  id: status,
  "Listing.unitNumber": `A-0${i}`,
  "Listing.standardStatus": status,
  "Listing.listPrice": 2_000_000_000,
}));

const statusButton = () => document.querySelector<HTMLElement>('[data-slot="status-menu"]');

it("AC-9: the new grid's status button holds the keyboard even when a frame comes before the grid is drawn again", async () => {
  render(
    <InventoryGrid
      title="Bảng hàng"
      headers={HEADERS}
      rows={ROWS}
      state="ready"
      emptyWhy="x"
      reloadLabel="Tải lại"
    />,
  );
  const before = statusButton();
  if (!before) throw new Error("no status button");
  act(() => {
    before.focus();
    fireEvent.pointerDown(before, { button: 0, pointerType: "mouse" });
    fireEvent.mouseDown(before, { button: 0 });
    fireEvent.click(before);
  });
  const line = await screen.findByRole("menuitemradio", {
    name: new RegExp(statusLabel("Active")),
  });
  let frames = 0;
  vi.stubGlobal("requestAnimationFrame", (run: FrameRequestCallback) => {
    // A loop that asks for a frame from its own frame would never end.
    if (frames++ < 50) run(performance.now());
    return frames;
  });
  await act(async () => {
    fireEvent.click(line);
  });

  const after = statusButton();
  expect(before.isConnected, "the pick did not reopen the grid: this case measures nothing").toBe(
    false,
  );
  expect(after?.getAttribute("data-lit")).toBe("Active");
  expect(document.activeElement, "focus left the status button").toBe(after);
});
