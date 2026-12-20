// Row DT-5a (ten-du-an-can-cho-ra-mat), eval E11: a text column may have its own reading length. The browser case of
// tests/e2e-db/ten-du-an-can-cho.spec.ts measures the project column itself; this one holds the rule of the shared grid.
import { describe, expect, it } from "vitest";

import { CELL_PADDING_CH, FIELD_DISPLAY, KIND_SAMPLE_LENGTH } from "@/generated/display";
import {
  CONTENT_WIDTH_KINDS,
  columnWidthCh,
  FIT_SLACK_CH,
  fittedWidthCh,
  typedColumn,
  type StandardFieldKey,
} from "@/components/candidate/column-kind";

const column = typedColumn({ field: "Listing.subdivisionName", header: "Khu" });
const REST = CELL_PADDING_CH + FIT_SLACK_CH;
const fit = (readingCh: number | undefined, value: string): number =>
  fittedWidthCh(readingCh === undefined ? column : { ...column, readingCh }, [value]) - REST;

describe("reading length of one text column", () => {
  it("takes the kind's length without its own, and its own up to that length with it", () => {
    const long = "x".repeat(40);
    expect(column.kind).toBe("text");
    expect(fit(undefined, long)).toBe(KIND_SAMPLE_LENGTH.text);
    expect(fit(20, long)).toBe(20);
    expect(fit(20, "x".repeat(18))).toBe(18);
    expect(fit(20, "x")).toBe(column.header.length);
  });

  it("leaves every column that names no length of its own at the width of its kind", () => {
    const fields = Object.keys(FIELD_DISPLAY) as StandardFieldKey[];
    expect(fields.length).toBeGreaterThan(50);
    const header = "Khu";
    for (const field of fields) {
      const c = typedColumn({ field, header });
      for (const length of [1, 12, 40]) {
        const want = CONTENT_WIDTH_KINDS.includes(c.kind)
          ? Math.max(header.length, Math.min(KIND_SAMPLE_LENGTH[c.kind], length)) + REST
          : columnWidthCh(header, c.kind);
        expect(fittedWidthCh(c, ["x".repeat(length)]), `${field}, ${length}`).toBe(want);
      }
    }
  });
});
