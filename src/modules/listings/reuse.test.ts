// Row 12, AC-12: whether «Lấy lại thông tin lần chào trước» starts ticked (owner at Gate 1.5, «Duyệt, tắt sẵn»).
import { describe, expect, it } from "vitest";

import { REUSABLE_STATUSES, reuseByDefault } from "./reuse";

describe("reuseByDefault", () => {
  it("starts off after a sold listing and on after a withdrawn one", () => {
    expect(reuseByDefault("Closed")).toBe(false);
    expect(reuseByDefault("Withdrawn")).toBe(true);
  });

  it("only sold and withdrawn listings give their details back", () => {
    expect([...REUSABLE_STATUSES]).toEqual(["Closed", "Withdrawn"]);
  });
});
