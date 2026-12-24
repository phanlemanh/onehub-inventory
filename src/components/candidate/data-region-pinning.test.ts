// Row 13a (G-0712-60): on a narrow region with row actions, the first frozen column is held to the rest of the frozen
// share, so the columns sliding under it keep room to be read; a wide region or a narrow first column is not touched.
import { describe, expect, it } from "vitest";

import { LABELS } from "@/generated/labels";

import { densityFor } from "./column-kind";
import { columnRoomCh, frozenFirstColumnCapCh, minimumGridCh, rowActionsCh } from "./data-region";

describe("frozenFirstColumnCapCh", () => {
  it("a phone: the row numbers, the first column and the «…» take at most 70% of the width", () => {
    // 40 ch wide, row numbers 5 ch, «…» 6 ch: the first column gets 28 − 5 − 6 = 17 ch, leaving 12 ch to scroll.
    const cap = frozenFirstColumnCapCh(40, 5, 8.3);
    expect(cap).toBeCloseTo(17);
    expect(40 - 5 - cap - 6).toBeGreaterThanOrEqual(40 * 0.3 - 1e-9);
  });

  it("never below the first column's own floor (its title and sort button stay whole)", () => {
    expect(frozenFirstColumnCapCh(20, 5, 12)).toBe(12);
  });

  it("a wide region leaves a first column of ordinary width as it is", () => {
    // 180 ch at 1440: the cap is far above a long name's fitted width.
    expect(frozenFirstColumnCapCh(180, 5, 8.3)).toBeGreaterThan(100);
  });
});

// Row 13a, round 5 (E9U at 1440): the spare width shared out to the columns leaves the «…» column its own room, so the
// last column is never drawn under it.
describe("columnRoomCh", () => {
  it("with row actions the columns share the width less the row numbers, the «…» and the divider", () => {
    // 160 ch wide at the same ch, row numbers 5 ch, «…» 6 ch: 160 − 5 − 6 − 1 = 148 ch for the columns.
    expect(columnRoomCh(160, 8, 8, 5, true)).toBe(148);
  });

  it("without row actions only the row numbers and the divider are kept", () => {
    expect(columnRoomCh(160, 8, 8, 5, false)).toBe(154);
  });

  it("dense text: the width counts in the dense ch", () => {
    // 160 normal ch at 8 px is 1280 px, 200 dense ch at 6.4 px.
    expect(columnRoomCh(160, 8, 6.4, 5, true)).toBeCloseTo(188);
  });

  it("the width not read yet gives no room", () => {
    expect(columnRoomCh(null, 8, 8, 5, true)).toBeNull();
  });
});

// Row 13a, round 6 (finding on d186ae6d): the normal or dense choice measures the grid as the column room does, «…»
// column and divider included, so no width lets the columns stay normal while they run under the pinned «…».
describe("minimumGridCh", () => {
  it("with row actions it counts the row numbers, the columns, the «…» and the divider", () => {
    expect(minimumGridCh(5, 150, true)).toBe(162);
  });

  it("without row actions it is the row numbers and the columns, as before", () => {
    expect(minimumGridCh(5, 150, false)).toBe(155);
  });

  it("the band the finding named: columns over the room by less than 7 ch go dense instead of under the «…»", () => {
    // 160 ch wide, row numbers 5 ch, columns at their floors 150 ch: the room is 148 ch, 2 ch short.
    for (const columns of [149, 150, 152, 154]) {
      const room = columnRoomCh(160, 8, 8, 5, true)!;
      expect(columns).toBeGreaterThan(room);
      expect(densityFor(minimumGridCh(5, columns, true), 160)).toBe("dense");
    }
  });

  it("columns that fit the room stay normal", () => {
    expect(densityFor(minimumGridCh(5, 148, true), 160)).toBe("normal");
  });

  it("a grid without row actions keeps its old choice at the same widths", () => {
    expect(densityFor(minimumGridCh(5, 155, false), 160)).toBe("normal");
  });
});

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
