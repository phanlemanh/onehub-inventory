// @vitest-environment jsdom
// Row BH-5 (bang-hang-keo-gian-cot) × AC-5, on the real InventoryGrid: the widths a person drags the columns to stay on
// this machine and never reach a saved view («view»). Dragging a column leaves the open view unchanged and offers no
// save; a filter does, in the same test, so the check can tell the two apart. What a save sends has the four keys
// written here. Opening a view keeps the dragged width. The breaks feed the same checks a reading with a width in it.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { savedViewLabels } from "../src/app/(app)/saved-view-labels";
import { columnWidthsKey } from "../src/components/candidate/column-sizes";
import type { GridRow } from "../src/components/candidate/data-region";
import { GRID_COPY } from "../src/components/candidate/grid-copy";
import { sampleUnits, subdivisionNameOf } from "../src/modules/catalog";
import { SessionRoles } from "../src/modules/identity/ui";
import { SAMPLE_COMPANY, buildSampleListings, type SavedView } from "../src/modules/listings";
import {
  INVENTORY_FIELDS,
  InventoryGrid,
  inventoryRows,
  savedViewCopy,
  type InventoryField,
} from "../src/modules/listings/ui";
import { tallGridViewport } from "./virtual-viewport";

vi.mock("next/navigation", () => ({
  usePathname: () => "/inventory",
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));
vi.setConfig({ testTimeout: 30_000 });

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
  cleanup();
  vi.unstubAllGlobals();
  window.localStorage.clear();
});

const LABELS = savedViewLabels();
const COPY = savedViewCopy(LABELS);
const VIEW: SavedView = {
  id: "00000000-0000-4000-8000-0000000000a1",
  screen: "inventory",
  name: "[MAU] Hai phòng ngủ",
  view: { filters: { "Unit.bedroomsTotal": "2" }, sort: [], grouped: false, hidden: [] },
};
const VIEW_KEYS = ["filters", "grouped", "hidden", "sort"];
const units = sampleUnits().map((u) => ({ ...u, subdivisionName: subdivisionNameOf(u) }));
const sample = buildSampleListings({ companyId: SAMPLE_COMPANY.id, units });
const rows = inventoryRows({
  listings: sample.listings,
  listingUnits: sample.listingUnits,
  units,
}) as GridRow[];
const HEADERS = Object.fromEntries(INVENTORY_FIELDS.map((f) => [f, f.split(".")[1]!])) as Record<
  InventoryField,
  string
>;

const show = (open: SavedView | null) =>
  render(
    <SessionRoles roles={["ListAgent"]}>
      <InventoryGrid
        title="Hàng"
        headers={HEADERS}
        rows={rows}
        state="ready"
        emptyWhy="x"
        reloadLabel="Tải lại"
        savedViews={[VIEW]}
        openView={open}
        viewLabels={LABELS}
      />
    </SessionRoles>,
  );
const edge = () =>
  screen.getByRole("separator", { name: GRID_COPY.sheet.resizeColumn("subdivisionName") });
const widthNow = () => Number(edge().getAttribute("aria-valuenow"));
const widen = (times: number) => {
  for (let i = 0; i < times; i += 1)
    act(() => void fireEvent.keyDown(edge(), { key: "ArrowRight" }));
};
const offered = () => screen.queryByRole("button", { name: LABELS.saveChanges }) !== null;

/** Throws when the open view is offered to be saved again after a drag alone. */
function checkUnchanged(saveOffered: boolean): void {
  if (saveOffered) throw new Error("view marked changed by a column width");
}
/** Throws when what a save sends holds anything but the four parts of a view. */
function checkSaved(view: Record<string, unknown>): void {
  for (const key of Object.keys(view))
    if (!VIEW_KEYS.includes(key)) throw new Error(`saved view carries ${key}`);
  expect(Object.keys(view).sort()).toEqual(VIEW_KEYS);
}

describe("view (AC-5)", () => {
  it("a dragged column leaves the open view unchanged; a filter in the same grid marks it", () => {
    show(VIEW);
    const before = widthNow();
    widen(3);
    expect(widthNow()).toBe(before + 48);
    checkUnchanged(offered());
    fireEvent.change(screen.getByLabelText("Lọc cột unitNumber"), { target: { value: "01" } });
    expect(offered()).toBe(true);
    // Break: the same check on the filtered grid, where the save is offered.
    expect(() => checkUnchanged(offered())).toThrow("view marked changed by a column width");
  });

  it("a view saved after a drag holds the filter, sort, grouping and hidden columns only", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ view: VIEW }, { status: 201 })),
    );
    show(null);
    widen(2);
    fireEvent.click(screen.getByRole("button", { name: LABELS.add }));
    const box = await screen.findByLabelText(COPY.nameLabel);
    fireEvent.change(box, { target: { value: "[MAU] Mới" } });
    await act(async () => void fireEvent.submit(box.closest("form")!));
    const send = fetch as unknown as ReturnType<typeof vi.fn>;
    await waitFor(() => expect(send).toHaveBeenCalled());
    const body = JSON.parse((send.mock.calls[0]![1] as RequestInit).body as string) as {
      view: Record<string, unknown>;
    };
    checkSaved(body.view);
    expect(JSON.stringify(body)).not.toContain(String(widthNow()));
    expect(() => checkSaved({ ...body.view, widths: { a: 200 } })).toThrow(
      "saved view carries widths",
    );
  });

  it("opening a view keeps the width dragged before it", () => {
    show(null);
    widen(3);
    const dragged = widthNow();
    cleanup();
    show(VIEW);
    expect(widthNow()).toBe(dragged);
    expect(Object.keys(window.localStorage)).toEqual([columnWidthsKey("inventory")]);
  });
});

describe("keys of an edge stay on the edge (AC-2)", () => {
  // The grid's cell selection listens on its scroll area, above React's own handlers: it heard the keys of the edge too,
  // so an arrow also moved the chosen cell and Tab walked along the row (first browser run of the row, 2026-12-19).
  const chosen = () =>
    document.querySelector("td[data-cell-focused]")?.getAttribute("data-col-id") ?? null;
  const checkStands = (before: string | null, tabTaken: boolean) => {
    if (chosen() !== before)
      throw new Error(`chosen cell moved with the edge: ${before} → ${chosen()}`);
    if (tabTaken) throw new Error("Tab on the edge was taken by the grid");
  };
  /** True when something on the page took the key, so the browser would not act on it. */
  const taken = (key: string) => {
    let left = true;
    act(() => void (left = fireEvent.keyDown(edge(), { key })));
    return !left;
  };

  it("an arrow and Tab leave the chosen cell alone, and Tab stays the browser's", async () => {
    show(null);
    const cell = document.querySelector<HTMLElement>('td[data-col-id="Listing.listPrice"]')!;
    act(() => {
      fireEvent.mouseDown(cell, { button: 0 });
      fireEvent.mouseUp(cell, { button: 0 });
    });
    await waitFor(() => expect(chosen()).toBe("Listing.listPrice"));
    taken("ArrowRight");
    checkStands("Listing.listPrice", taken("Tab"));
    // Break: the edge without the grid's opt-out.
    edge().removeAttribute("data-cell-interactive");
    const tab = taken("Tab");
    expect(() => checkStands(chosen(), tab)).toThrow("Tab on the edge was taken by the grid");
    expect(() => checkStands("Listing.listPrice", false)).toThrow(
      /^chosen cell moved with the edge: Listing\.listPrice → /,
    );
  });

  // The region's own rule for a chosen cell runs before any handler of the edge (first grading round, 2026-12-20).
  const checkGivenBack = (own: number) => {
    if (widthNow() !== own) throw new Error(`Enter on the edge left the column at ${widthNow()}`);
    expect(window.location.search).toBe("");
  };
  it("Enter on the edge gives the width back, whatever cell was chosen before", async () => {
    show(null);
    const own = widthNow();
    for (const [field, key] of [
      ["Listing.buildingName", "a cell that opens its record"],
      ["Listing.listPrice", "a cell that edits in place"],
    ] as const) {
      widen(2);
      expect(widthNow(), key).toBe(own + 32);
      const cell = document.querySelector<HTMLElement>(`td[data-col-id="${field}"]`)!;
      act(() => {
        fireEvent.mouseDown(cell, { button: 0 });
        fireEvent.mouseUp(cell, { button: 0 });
      });
      await waitFor(() => expect(chosen()).toBe(field));
      taken("Enter");
      checkGivenBack(own);
      expect(chosen()).toBe(field);
    }
    // Break: the edge the region does not know opens the chosen cell's record instead.
    widen(2);
    const cell = document.querySelector<HTMLElement>('td[data-col-id="Listing.buildingName"]')!;
    act(() => {
      fireEvent.mouseDown(cell, { button: 0 });
      fireEvent.mouseUp(cell, { button: 0 });
    });
    await waitFor(() => expect(chosen()).toBe("Listing.buildingName"));
    edge().removeAttribute("data-slot");
    taken("Enter");
    expect(() => checkGivenBack(own)).toThrow(/^Enter on the edge left the column at \d+$/);
  });

  it("a chord on the edge is the browser's: the column keeps its width, and the key is not taken", () => {
    show(null);
    const own = widthNow();
    for (const chord of [{ altKey: true }, { metaKey: true }, { ctrlKey: true }])
      for (const key of ["ArrowLeft", "ArrowRight", "Home", "End"]) {
        let left = false;
        act(() => void (left = fireEvent.keyDown(edge(), { key, ...chord })));
        expect(left, `${Object.keys(chord)} + ${key} left to the browser`).toBe(true);
        expect(widthNow()).toBe(own);
      }
    // Break: the same key alone is the edge's.
    expect(taken("ArrowLeft")).toBe(true);
    expect(widthNow()).toBe(own - 16);
  });
});
