// Row 13a (G-0712-60): on a narrow region with row actions, the first frozen column is held to the rest of the frozen
// share, so the columns sliding under it keep room to be read; a wide region or a narrow first column is not touched.
import { describe, expect, it } from "vitest";

import { frozenFirstColumnCapCh } from "./data-region";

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
