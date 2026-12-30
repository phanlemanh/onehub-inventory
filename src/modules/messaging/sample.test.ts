// The questions to owners on the sample company (row ZL-5): there only when a state is asked for, so that Today without it stays as it was.
import { describe, expect, it } from "vitest";

import { sampleAsks } from "./sample";

const UNITS = ["l-1", "l-2", "l-3", "l-4", "l-5", "l-6"];

describe("Today's questions on the sample company", () => {
  it("has none until a state is named", () => {
    expect(sampleAsks(undefined, UNITS)).toBeNull();
  });
  it("can ask about every unit, and nothing was asked yet", () => {
    expect(sampleAsks("ready", UNITS)).toEqual({ zalo: "connected", reach: UNITS, marks: {} });
    expect(sampleAsks("expired", UNITS)?.zalo).toBe("expired");
  });
  it("«asked» shows each thing that can become of a question, once, and one unit nobody asked about", () => {
    const marks = sampleAsks("asked", UNITS)!.marks;
    expect(Object.entries(marks).map(([id, { kind }]) => [id, kind])).toEqual([
      ["l-1", "waiting"],
      ["l-2", "replied"],
      ["l-3", "sending"],
      ["l-4", "not-sent"],
      ["l-5", "unclear"],
    ]);
  });
  it("marks no more units than there are", () => {
    expect(Object.keys(sampleAsks("asked", ["l-1"])!.marks)).toEqual(["l-1"]);
  });
});
