// Row 20a (cwv-nguoi-dung-that): the screen code, the device class and the value limits the browser and the server share.
import { describe, expect, it } from "vitest";

import { formFactorOf, isKeptMetric, screenOf, valueInRange } from "./web-vital";

describe("screenOf", () => {
  it.each([
    ["/", "today"],
    ["/inventory", "inventory"],
    ["/inventory/00000000-0000-4000-8000-000000000001?q=x", "inventory"],
    ["/contacts", "contacts"],
    ["/sent", "sent"],
    ["/settings/members", "settings"],
    ["/nhap-tep", "nhap-tep"],
    ["/proto/permitted-actions", "khac"],
    ["/login", "khac"],
  ])("%s → %s, never the path itself", (path, want) => {
    expect(screenOf(path)).toBe(want);
  });
});

describe("formFactorOf", () => {
  it.each([
    [375, "phone"],
    [767, "phone"],
    [768, "tablet"],
    [1023, "tablet"],
    [1024, "desktop"],
    [1440, "desktop"],
  ])("%i px → %s", (w, want) => {
    expect(formFactorOf(w)).toBe(want);
  });
});

describe("valueInRange and isKeptMetric", () => {
  it("keeps LCP, INP, CLS only", () => {
    expect(["LCP", "INP", "CLS", "TTFB", "FCP"].filter(isKeptMetric)).toEqual([
      "LCP",
      "INP",
      "CLS",
    ]);
  });
  it("LCP and INP 0–60 000 ms, CLS 0–10, finite only", () => {
    expect(valueInRange("LCP", 60_000)).toBe(true);
    expect(valueInRange("LCP", 60_001)).toBe(false);
    expect(valueInRange("INP", 60_001)).toBe(false);
    expect(valueInRange("CLS", 10)).toBe(true);
    expect(valueInRange("CLS", 10.01)).toBe(false);
    expect(valueInRange("LCP", -1)).toBe(false);
    expect(valueInRange("LCP", Number.NaN)).toBe(false);
    expect(valueInRange("INP", Number.POSITIVE_INFINITY)).toBe(false);
  });
});
