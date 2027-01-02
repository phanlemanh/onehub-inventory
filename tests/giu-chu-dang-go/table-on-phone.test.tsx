// @vitest-environment jsdom
// Row NQ-E: a phone that shows cards has no table to measure, so the region waits for the turn. A screen without cards
// (the pending units, the contacts, what was sent) draws its table on a phone too: that table reads its width there, or
// its columns keep no room of their own and the region never says it is ready.
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";

import { typedColumn } from "@/components/candidate/column-kind";
import { DataRegion, type GridRow } from "@/components/candidate/data-region";

import { tallGridViewport } from "../virtual-viewport";

const wide = window.innerWidth;
const listeners = new Set<() => void>();

beforeAll(() => {
  tallGridViewport();
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
});
beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  vi.stubGlobal("matchMedia", (media: string) => ({
    get matches() {
      return media.includes("max-width") && window.innerWidth < 768;
    },
    media,
    addEventListener: (_: string, run: () => void) => listeners.add(run),
    removeEventListener: (_: string, run: () => void) => listeners.delete(run),
  }));
});
afterEach(() => {
  cleanup();
  listeners.clear();
  vi.unstubAllGlobals();
  window.innerWidth = wide;
});

const ROWS: GridRow[] = [{ id: "a", "Listing.unitNumber": "A-01" }];
const COLUMNS = [typedColumn({ field: "Listing.unitNumber", header: "Mã" })];
const region = () => document.querySelector('[data-slot="data-region"]')!;

it("a screen without cards: its table reads its width on a phone, and keeps it through a turn", async () => {
  window.innerWidth = 360;
  render(<DataRegion title="Bảng" columns={COLUMNS} rows={ROWS} />);
  expect(region().querySelector('[role="grid"]'), "control: no table on the phone").not.toBeNull();
  expect(region().hasAttribute("data-hydrated"), "the phone's table never read its width").toBe(
    true,
  );
  for (const width of [844, 360]) {
    await act(async () => {
      window.innerWidth = width;
      for (const run of [...listeners]) run();
    });
    expect(region().hasAttribute("data-hydrated"), `not measured after the turn: ${width}`).toBe(
      true,
    );
  }
});
