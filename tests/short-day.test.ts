import { describe, expect, it } from "vitest";

import { shortDay } from "../src/modules/listings/ui/short-day";

describe("shortDay", () => {
  it("keeps day, month and the last two digits of the year", () => {
    expect(shortDay("01/10/2026")).toBe("01/10/26");
    expect(shortDay("02/03/2025")).toBe("02/03/25");
  });

  it("returns a day of any other shape as it came", () => {
    expect(shortDay("—")).toBe("—");
    expect(shortDay("1/10/2026")).toBe("1/10/2026");
    expect(shortDay("01/10/26")).toBe("01/10/26");
  });
});
