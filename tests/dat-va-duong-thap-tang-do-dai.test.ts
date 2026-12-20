// Row DT-8: lot width, lot depth and road width are metres and show as a length («5,5 m»), the way an area shows
// «72,5 m²». The kind comes from design/column-types.json and the ontology, like every display kind.
import { describe, expect, it } from "vitest";

import { FIELD_DISPLAY, RIGHT_ALIGNED_KINDS } from "../src/generated/display";
import { EMPTY, formatByKind, formatLength } from "../src/lib/format";

const LENGTHS: readonly [unknown, string][] = [
  [5.5, "5,5 m"],
  [20, "20 m"],
  [3.25, "3,25 m"],
  [0, "0 m"],
  [null, EMPTY],
  [undefined, EMPTY],
  [-1, EMPTY],
  [Number.POSITIVE_INFINITY, EMPTY],
  [Number.NaN, EMPTY],
];

describe("a length in metres", () => {
  it.each(LENGTHS)("formatLength(%s) reads %s", (value, expected) => {
    const got = formatLength(value as number | null | undefined);
    expect(got, `lot width reads ${got}, expected ${expected}`).toBe(expected);
  });

  it.each(LENGTHS)("formatByKind('length', %s) reads %s", (value, expected) => {
    expect(formatByKind("length", value)).toBe(expected);
  });

  it("a length is a quantity compared down its column, so it is aligned to the right", () => {
    expect(RIGHT_ALIGNED_KINDS).toContain("length");
  });

  it.each(["Unit.lotWidth", "Unit.lotDepth", "Unit.roadWidth"] as const)(
    "%s displays as a length",
    (field) => {
      expect((FIELD_DISPLAY as Record<string, string>)[field]).toBe("length");
    },
  );
});
