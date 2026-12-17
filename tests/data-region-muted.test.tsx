// @vitest-environment jsdom
// Row 18b (Hỏi-10, the supervisor's ruling on data-region.tsx): a row given `muted` reads in the system's muted text
// token — never an opacity on the text, so it keeps the token's contrast — and its row actions stay; a row without the
// flag draws as before. The grid draws its rows itself and takes no attribute per row, so the region marks the row in its
// number cell and tints by what the row holds, as the open and ticked rows are.
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

import { typedColumn } from "../src/components/candidate/column-kind";
import { DataRegion, type GridRow } from "../src/components/candidate/data-region";
import { tallGridViewport } from "./virtual-viewport";

beforeAll(() => {
  tallGridViewport();
  Element.prototype.getAnimations ??= () => [];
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
});
afterEach(cleanup);

const columns = [typedColumn({ field: "Listing.unitNumber", header: "Mã" })];

function draw(rows: GridRow[]) {
  const { container } = render(
    <DataRegion title="Vùng" columns={columns} rows={rows} emptyWhy="x" />,
  );
  const row = (id: string) => container.querySelector(`tbody tr[data-row-id="${id}"]`);
  const body = container.querySelector('[data-slot="data-region-body"]');
  return { row, body };
}

describe("a muted row (row 18b)", () => {
  it("only the row given the flag holds the mark, and the region tints such a row with the muted text token", () => {
    const { row, body } = draw([
      { id: "a", "Listing.unitNumber": "S1.01" },
      { id: "b", "Listing.unitNumber": "S1.02", muted: true },
    ]);
    expect(row("b")?.querySelector("[data-row-muted]")).not.toBeNull();
    expect(row("a")?.querySelector("[data-row-muted]")).toBeNull();
    const rule = String(body?.className)
      .split(/\s+/)
      .find((c) => c.includes("data-row-muted"));
    expect(rule).toBe("[&_tr:has([data-row-muted])>td]:text-muted-foreground");
    expect(String(body?.className)).not.toMatch(/opacity/);
  });

  // S4-r11 t5: the filter that led to a row kept apart must not hide it, nor the sort bury it; the list obeys both.
  it("a muted row stands above the list, past every filter and sort", () => {
    const { container } = render(
      <DataRegion
        title="Vùng"
        columns={columns}
        rows={[
          { id: "a", "Listing.unitNumber": "S1.01" },
          { id: "b", "Listing.unitNumber": "S1.02" },
          { id: "c", "Listing.unitNumber": "S2.09", muted: true },
        ]}
        emptyWhy="x"
        initialFilters={{ "Listing.unitNumber": "S1.02" }}
      />,
    );
    const drawn = [...container.querySelectorAll("tbody tr[data-row-id]")];
    expect(drawn.map((tr) => tr.getAttribute("data-row-id"))).toEqual(["c", "b"]);
  });

  it("without the flag no row holds the mark", () => {
    const { row } = draw([
      { id: "a", "Listing.unitNumber": "S1.01" },
      { id: "b", "Listing.unitNumber": "S1.02" },
    ]);
    expect(row("a")?.querySelector("[data-row-muted]")).toBeNull();
    expect(row("b")?.querySelector("[data-row-muted]")).toBeNull();
  });
});
