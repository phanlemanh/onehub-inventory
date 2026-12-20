// @vitest-environment jsdom
// Row BH-4 (bang-hang-mot-dong-cong-cu) × AC-6: «Hiển thị» on a grid whose toolbar holds one line. Its menu has the
// grouping tick first, then «Hiện cột» and one tick per column but the first; a tick does what the old buttons did and
// the menu stays open; the two old buttons are gone from the line. The break draws the same grid without the one-line
// toolbar: the old buttons are back, and the same check names them.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { DataRegion, type GridRow } from "@/components/candidate/data-region";
import { GRID_COPY } from "@/components/candidate/grid-copy";
import { INVENTORY_FIELDS, inventoryColumns } from "@/modules/listings/ui";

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
afterEach(cleanup);

const HEADERS = Object.fromEntries(INVENTORY_FIELDS.map((f) => [f, f])) as Record<
  (typeof INVENTORY_FIELDS)[number],
  string
>;
const COLUMNS = inventoryColumns(HEADERS);
const GROUP = COLUMNS.find((c) => c.field === "Listing.buildingName") ?? COLUMNS[1]!;
const ROWS: GridRow[] = ["A", "A", "B"].map((building, i) => ({
  id: `l-${i}`,
  "Listing.unitNumber": `0${i}01`,
  [GROUP.field]: building,
  "Listing.standardStatus": "Active",
}));

function renderGrid(oneLine: boolean) {
  return render(
    <DataRegion
      title="Bảng hàng"
      columns={COLUMNS}
      rows={ROWS}
      status="ready"
      emptyWhy="x"
      groupBy={GROUP.field}
      toolbarFilter={oneLine ? { node: <span data-slot="status-menu" /> } : undefined}
    />,
  );
}

/** The old line's buttons still standing on the toolbar; empty when right. */
function oldButtons(): string[] {
  const bar = document.querySelector('[data-slot="region-toolbar"]');
  if (!bar) return ["no toolbar"];
  return ["group-toggle", "columns-toggle"]
    .filter((slot) => bar.querySelector(`[data-slot="${slot}"]`))
    .map((slot) => `${slot} still on the line`);
}

function openDisplay() {
  const trigger = document.querySelector<HTMLElement>('[data-slot="display-menu"]');
  if (!trigger) throw new Error("no «Hiển thị» button");
  act(() => {
    fireEvent.pointerDown(trigger, { button: 0, pointerType: "mouse" });
    fireEvent.mouseDown(trigger, { button: 0 });
    fireEvent.click(trigger);
  });
}

describe("«Hiển thị» (AC-6)", () => {
  it("the line holds «Hiển thị» and not «Nhóm theo …» or «Cột»; status left, views and display grouped right", () => {
    renderGrid(true);
    expect(oldButtons()).toEqual([]);
    const bar = document.querySelector('[data-slot="region-toolbar"]')!;
    const group = bar.querySelector(`[role="group"][aria-label="${GRID_COPY.sheet.look}"]`);
    expect(group?.querySelector('[data-slot="display-menu"]')).not.toBeNull();
    const order = [...bar.querySelectorAll("[data-slot]")]
      .map((el) => el.getAttribute("data-slot"))
      .filter((slot) => slot === "status-menu" || slot === "display-menu");
    expect(order).toEqual(["status-menu", "display-menu"]);
  });

  it("break: the same grid without the one-line toolbar keeps the old buttons, and the check names them", () => {
    renderGrid(false);
    expect(oldButtons()).toEqual([
      "group-toggle still on the line",
      "columns-toggle still on the line",
    ]);
  });

  it("the menu: grouping first, then «Hiện cột» and every column but the first", async () => {
    renderGrid(true);
    openDisplay();
    const ticks = await screen.findAllByRole("menuitemcheckbox");
    const hideable = COLUMNS.slice(1).map((c) => c.header);
    expect(ticks[0]?.textContent?.trim()).toBe(GRID_COPY.sheet.groupBy(GROUP.header));
    expect(screen.getByText(GRID_COPY.sheet.columnsMenu)).toBeTruthy();
    expect(ticks.slice(1).map((t) => t.textContent?.trim())).toEqual(hideable);
  });

  it("a tick groups the rows and the menu stays open; a column tick hides its column", async () => {
    const { container } = renderGrid(true);
    openDisplay();
    const group = (await screen.findAllByRole("menuitemcheckbox"))[0]!;
    expect(group.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(group);
    expect(screen.getAllByRole("menuitemcheckbox")[0]?.getAttribute("aria-checked")).toBe("true");
    expect(
      screen.queryByRole("menu")?.hasAttribute("data-closed") ?? true,
      "display menu closed on tick",
    ).toBe(false);
    const column = COLUMNS[2]!;
    const tick = screen
      .getAllByRole("menuitemcheckbox")
      .find((t) => t.textContent?.trim() === column.header)!;
    expect(container.querySelector(`th[data-col-id="${column.field}"]`)).not.toBeNull();
    fireEvent.click(tick);
    expect(screen.getAllByRole("menuitemcheckbox").length).toBeGreaterThan(1);
    // Finding t4 of S4 round 1: lines still drawn is not a menu still open; a menu shutting carries `data-closed`.
    expect(
      screen.queryByRole("menu")?.hasAttribute("data-closed") ?? true,
      "display menu closed on tick",
    ).toBe(false);
    expect(container.querySelector(`th[data-col-id="${column.field}"]`)).toBeNull();
  });
});
