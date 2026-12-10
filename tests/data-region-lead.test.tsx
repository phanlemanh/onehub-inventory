// @vitest-environment jsdom
// Row IA-3 (supervisor's ruling on data-region.tsx): the region's optional `lead` row stands above the toolbar and its
// height joins the «Đang lọc» strip's in `--strip-height`; without `lead` the region draws and measures as before. jsdom
// has no layout, so the boxes' heights are given by slot and the size observer fires on observe.
import { cleanup, render } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { typedColumn } from "../src/components/candidate/column-kind";
import { DataRegion, type GridRow } from "../src/components/candidate/data-region";
import { tallGridViewport } from "./virtual-viewport";

/** The height each measured box reports, by its data-slot. */
const HEIGHTS: Record<string, number> = { "strip-box": 40, "region-lead": 30 };

const realRect = Element.prototype.getBoundingClientRect;
const realObserver = globalThis.ResizeObserver;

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
  globalThis.ResizeObserver = class {
    constructor(private readonly callback: ResizeObserverCallback) {}
    observe() {
      this.callback([], this as unknown as ResizeObserver);
    }
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getBoundingClientRect = function (this: Element) {
    const height = HEIGHTS[this.getAttribute("data-slot") ?? ""];
    return height === undefined ? realRect.call(this) : new DOMRect(0, 0, 800, height);
  };
});
afterAll(() => {
  Element.prototype.getBoundingClientRect = realRect;
  globalThis.ResizeObserver = realObserver;
});
afterEach(cleanup);

const ROWS: GridRow[] = [
  { id: "a", "Listing.unitNumber": "S1.01-1206" },
  { id: "b", "Listing.unitNumber": "S1.02-0903" },
];
const COLUMNS = [typedColumn({ field: "Listing.unitNumber", header: "Căn" })];

function region(lead?: React.ReactNode): HTMLElement {
  const { container } = render(
    <DataRegion title="Vùng" columns={COLUMNS} rows={ROWS} lead={lead} />,
  );
  return container.querySelector<HTMLElement>('[data-slot="data-region"]')!;
}

/** The region drew its lead above the toolbar and took both heights off the grid. */
function assertLeadMeasured(el: HTMLElement): void {
  const lead = el.querySelector('[data-slot="region-lead"]');
  const toolbar = el.querySelector('[data-slot="region-toolbar"]');
  if (!lead || !toolbar) throw new Error("no lead row above the toolbar");
  if (!(lead.compareDocumentPosition(toolbar) & Node.DOCUMENT_POSITION_FOLLOWING))
    throw new Error("the lead row stands below the toolbar");
  const measured = el.style.getPropertyValue("--strip-height");
  if (measured !== "70px") throw new Error(`strip height ${measured}, wanted 70px`);
}

describe("data region lead", () => {
  it("without lead: no lead row, and the strip alone is measured as before", () => {
    const el = region();
    expect(el.querySelector('[data-slot="region-lead"]')).toBeNull();
    expect(el.querySelector('[data-slot="strip-box"]')).not.toBeNull();
    expect(el.style.getPropertyValue("--strip-height")).toBe("40px");
  });

  it("with lead: the row stands above the toolbar and its height joins the strip's", () => {
    const el = region(<p>[Tên]</p>);
    assertLeadMeasured(el);
    expect(el.querySelector('[data-slot="region-lead"]')?.textContent).toBe("[Tên]");
  });

  it("a toolbar that wraps onto a second row is taken off the grid too", () => {
    // Row IA-3: the views button made the inventory's toolbar wrap at 1024, and the page scrolled 36 px (Q2).
    HEIGHTS["toolbar-box"] = 64;
    try {
      const el = region();
      expect(
        el.querySelector('[data-slot="toolbar-box"] [data-slot="region-toolbar"]'),
      ).not.toBeNull();
      expect(el.style.getPropertyValue("--strip-height")).toBe("104px");
    } finally {
      delete HEIGHTS["toolbar-box"];
    }
  });

  it("the lead check fails when the lead is not measured", () => {
    const el = region();
    expect(() => assertLeadMeasured(el)).toThrow("no lead row above the toolbar");
  });
});
