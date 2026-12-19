// @vitest-environment jsdom
// Row BH-5 (bang-hang-keo-gian-cot) × AC-6, AC-8: a column made narrow cuts its numbers, dates and statuses with «…». What
// such a cell says when the mouse rests on it: the whole value only while it is cut, and never instead of the reason a
// locked cell gives. The browser shows the title nearest to the words, so that one is read.
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TypedCell } from "../src/components/candidate/typed-cell";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const CELLS = [
  ["money", 4_850_000_000],
  ["status", "Closed"],
  ["count", 2],
] as const;

/** jsdom draws nothing: every box is `shown` px wide and its words need 100. */
function wide(shown: number): void {
  vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(shown);
  vi.spyOn(Element.prototype, "scrollWidth", "get").mockReturnValue(100);
}
function words(root: HTMLElement): HTMLElement {
  return root.querySelector<HTMLElement>('[data-slot="truncated-text"]')!;
}
function checkHover(root: HTMLElement, want: string | null): void {
  const says = words(root).closest("[title]")?.getAttribute("title") ?? null;
  if (says !== want) throw new Error(`resting on the cell says ${says}, expected ${want}`);
}

describe("cell: what a number, a status or a count says under the mouse", () => {
  it.each(CELLS)(
    "%s: nothing when it is shown whole, the whole value when it is cut",
    (kind, value) => {
      wide(100);
      const whole = render(<TypedCell kind={kind} value={value} />).container;
      checkHover(whole, null);
      expect(() => checkHover(whole, "2")).toThrow(/^resting on the cell says null, expected 2$/);
      vi.restoreAllMocks();
      wide(40);
      const cut = render(<TypedCell kind={kind} value={value} />).container;
      checkHover(cut, words(cut).textContent);
    },
  );

  it.each(CELLS)("%s, locked: the reason, cut or not", (kind, value) => {
    for (const shown of [100, 40]) {
      wide(shown);
      const { container } = render(<TypedCell kind={kind} value={value} lockedReason="đã chốt" />);
      checkHover(container, "Ô đang khoá: đã chốt");
      words(container).title = "2";
      expect(() => checkHover(container, "Ô đang khoá: đã chốt")).toThrow(
        /^resting on the cell says 2, expected Ô đang khoá/,
      );
      vi.restoreAllMocks();
    }
  });
});
