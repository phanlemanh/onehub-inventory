// VP11-2 chuan-hoa-he-design-2: the pure rules behind opening a record from the grid (E2 address of the unit code, E5
// which row the open record follows to). The browser half lives in tests/e2e/chuan-hoa-mo-can.spec.ts.
import { describe, expect, it } from "vitest";

import { DRAFT_OPEN, followTarget } from "../src/components/candidate/record-follow";
import { recordHref } from "../src/components/candidate/record-panel";

describe("recordHref", () => {
  it("keeps the page's parameters and adds the record", () => {
    expect(recordHref("/inventory", "?status=Active&place=p1", "can-2")).toBe(
      "/inventory?status=Active&place=p1&record=can-2",
    );
  });

  it("replaces an open record in place", () => {
    expect(recordHref("/inventory", "?record=a&status=Active", "b")).toBe(
      "/inventory?record=b&status=Active",
    );
  });

  it("drops the draft", () => {
    expect(recordHref("/inventory", "?them=1&view=v1", "a")).toBe("/inventory?view=v1&record=a");
  });

  it("encodes the id", () => {
    expect(recordHref("/inventory", "", "a b&c")).toBe("/inventory?record=a+b%26c");
  });

  it("reads a search without its question mark", () => {
    expect(recordHref("/inventory", "status=Active", "a")).toBe(
      "/inventory?status=Active&record=a",
    );
  });
});

describe("followTarget", () => {
  const ids = ["a", "b", "c"];
  it("follows to another plain row", () => {
    expect(followTarget("a", "b", false, ids)).toBe("b");
  });
  it("stays on the same row", () => {
    expect(followTarget("a", "a", false, ids)).toBeNull();
  });
  it("stays on a group row", () => {
    expect(followTarget("a", "group:x", true, ids)).toBeNull();
  });
  it("does nothing while the panel is closed", () => {
    expect(followTarget(null, "b", false, ids)).toBeNull();
  });
  it("stays when the row is not shown", () => {
    expect(followTarget("a", "z", false, ids)).toBeNull();
  });
  it("stays when nothing is selected", () => {
    expect(followTarget("a", null, false, ids)).toBeNull();
  });
  it("goes from a draft to the selected row", () => {
    expect(followTarget(DRAFT_OPEN, "b", false, ids)).toBe("b");
  });
});
