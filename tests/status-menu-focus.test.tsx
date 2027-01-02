// @vitest-environment jsdom
// Row BH-4 × AC-9: after a status pick the keyboard is on the status button. Since row NQ-E the pick filters the grid
// that is open, so the button is the same one. Every frame asked for during the pick comes right after the press, the
// earliest a browser can draw it.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, expect, it, vi } from "vitest";

import { sampleBuildingPlaces, sampleInventoryRows } from "@/app/(app)/inventory-sample-rows";
import type { GridRow } from "@/components/candidate/data-region";
import { STATUS_ORDER } from "@/components/candidate/grid-view";
import { PlaceChangeProvider, usePlaceChange } from "@/components/templates/app-shell/place-change";
import { statusLabel } from "@/lib/format";
import { INVENTORY_FIELDS, InventoryGrid, geoTree } from "@/modules/listings/ui";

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

it("AC-9: the status button holds the keyboard after a pick, in the grid that was open", async () => {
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
  const drawn = window.requestAnimationFrame.bind(window);
  vi.stubGlobal("requestAnimationFrame", (run: FrameRequestCallback) => {
    // A loop that asks for a frame from its own frame would never end: after fifty they come when the browser draws them.
    if (frames++ < 50) queueMicrotask(() => run(performance.now()));
    else return drawn(run);
    return frames;
  });
  await act(async () => {
    fireEvent.click(line);
  });

  const after = statusButton();
  expect(after === before, "the pick drew the grid anew, and an open record with it").toBe(true);
  expect(after?.getAttribute("data-lit")).toBe("Active");
  // The list of statuses gives the keyboard back as it closes, which may take a moment more.
  vi.unstubAllGlobals();
  await vi.waitFor(() =>
    expect(document.activeElement, "focus left the status button").toBe(after),
  );
});

it("AC-9: a place picked in the second column reopens the grid too, and the keyboard stays on that entry", async () => {
  const rows = sampleInventoryRows() as GridRow[];
  const tree = geoTree(rows, sampleBuildingPlaces());
  const project = tree[0]!;
  // The second column's own way in: it asks the open screen to take the place's address. The real column is pressed in
  // the browser case (tests/e2e/tieu-diem-ve-nut-trang-thai.spec.ts).
  const Entry = () => {
    const { pick } = usePlaceChange();
    const href = `/inventory?place=${encodeURIComponent(project.key)}`;
    return <button onClick={() => pick(href)}>entry</button>;
  };
  window.history.replaceState(null, "", "/inventory");
  render(
    <PlaceChangeProvider>
      <Entry />
      <InventoryGrid
        title="Bảng hàng"
        headers={HEADERS}
        rows={rows}
        state="ready"
        emptyWhy="x"
        reloadLabel="Tải lại"
        geoTree={tree}
      />
    </PlaceChangeProvider>,
  );
  const before = statusButton();
  const entry = screen.getByRole("button", { name: "entry" });
  entry.focus();
  await act(async () => {
    fireEvent.click(entry);
  });

  expect(before?.isConnected, "the entry did not reopen the grid: this case measures nothing").toBe(
    false,
  );
  expect(document.activeElement, "the status button took the keyboard from the column").toBe(entry);
});
