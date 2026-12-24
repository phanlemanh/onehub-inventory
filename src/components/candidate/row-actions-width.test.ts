import { describe, expect, it } from "vitest";

import { LABELS } from "@/generated/labels";

import { rowActionsCh } from "./data-region";

// Row DT-11: the grid of the company's own projects in Settings at 1024, on the two machines it was read on. CI (Linux)
// rounds a digit of the dense text up to 9 px, where the grid came to 655 px in a room of 653 and scrolled sideways.
describe("rowActionsCh", () => {
  const WORDS = [LABELS.LinkPendingSubdivision.pref, LABELS.UnlinkPendingSubdivision.pref];
  /** The columns the grid drew at 1024: the first by its title and sort button, in px, and the other two in ch. */
  const drawnPx = (actionsCh: number, chPx: number, firstPx: number) =>
    firstPx + (4 + 11 + 22 + actionsCh) * chPx;

  it("the buttons' column leaves the grid inside its room at 1024, with a digit of 9 px as on CI", () => {
    expect(drawnPx(17, 9, 169), "the width CI drew before").toBe(655);
    expect(drawnPx(rowActionsCh(WORDS), 9, 169)).toBeLessThanOrEqual(653);
  });

  it("the longest button still fits: its words in Inter, its padding and border, the cell's padding", () => {
    // The label of LinkPendingSubdivision at 12.8 px, weight 500, is 84.5 px on macOS and 86 px with every letter rounded.
    expect(rowActionsCh(WORDS) * 8.93).toBeGreaterThanOrEqual(84.5 + 46);
    expect(rowActionsCh(WORDS) * 9).toBeGreaterThanOrEqual(86 + 46);
  });

  it("without buttons the column keeps the width of the «…»", () => {
    expect(rowActionsCh()).toBe(6);
  });
});
