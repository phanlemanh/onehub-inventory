// Row DT-5a (ten-du-an-can-cho-ra-mat), eval E11: a text column may have its own reading length. The browser case of
// tests/e2e-db/ten-du-an-can-cho.spec.ts measures the project column itself; this one holds the rule of the shared grid
// and, on the inventory's real columns, that the project names never push «Về tay» out of the frame at 1440.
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
import { INVENTORY_FIELDS, NET_TO_SELLER_FIELD, inventoryColumns } from "@/modules/listings/ui";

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

const HEADERS = Object.fromEntries(
  [...INVENTORY_FIELDS, "Listing.complexName"].map((f) => [f, "Cột"]),
) as Parameters<typeof inventoryColumns>[0];
const COLUMNS = inventoryColumns(HEADERS, [], { netToSeller: "Về tay", feeInclusion: "Phí" });
const PROJECT = "Listing.subdivisionName";
const LAUNCH = [1, 2, 3].map((n) => `Vinhomes Ocean Park ${n}`);

// The grid at 1440 as GitHub draws it: one `ch` of its font is 9 px (8.93 on a Mac), and the room from the row numbers
// to the right edge of the frame is 1,069 px. The row-number column of fewer than 100 rows takes 5 ch.
const CH_PX = 9;
const FRAME_PX = 1069;
const ROW_NUMBER_CH = 5;
// Room that must stay free after «Về tay»: more than one character, so a font a little wider does not push it out.
const MARGIN_PX = 10;

/** The right edge of «Về tay» in px, for a firm whose rows hold these unit codes and buildings. */
function netEdgePx(codes: readonly string[], buildings: readonly string[], projectCh?: number) {
  const values: Partial<Record<string, readonly string[]>> = {
    "Listing.unitNumber": codes,
    "Listing.buildingName": buildings,
    [PROJECT]: LAUNCH,
    "Listing.complexName": ["[MAU] Phân khu A"],
  };
  const last = COLUMNS.findIndex((c) => c.field === NET_TO_SELLER_FIELD);
  expect(last).toBeGreaterThan(COLUMNS.findIndex((c) => c.field === PROJECT));
  const ch = COLUMNS.slice(0, last + 1).reduce((sum, c) => {
    const column = c.field === PROJECT && projectCh ? { ...c, readingCh: projectCh } : c;
    return sum + fittedWidthCh(column, values[c.field] ?? []);
  }, ROW_NUMBER_CH);
  return ch * CH_PX;
}

describe("the inventory's project column at 1440", () => {
  // Short codes as a tower firm types them, and the longest a code may read whole (AC-7 of bang-hang-ma-can-tron).
  const SHORT = [["M1-0801", "M1-1204"], ["Tháp M1"]] as const;
  const LONG = [["LK01-01", "MAU-PHANKHU-A-LIENKE-01-09"], ["MAU-THAP-M12"]] as const;

  it("is a text column that gives the three names of the launch one length, longer than the kind's", () => {
    const project = COLUMNS.find((c) => c.field === PROJECT)!;
    expect(project.kind).toBe("text");
    for (const name of LAUNCH)
      expect(fittedWidthCh(project, [name]) - REST, name).toBe(KIND_SAMPLE_LENGTH.text + 2);
  });

  it("keeps «Về tay» inside the frame, with short unit codes and with long ones", () => {
    expect(netEdgePx(...SHORT)).toBeLessThanOrEqual(FRAME_PX - MARGIN_PX);
    expect(netEdgePx(...LONG)).toBeLessThanOrEqual(FRAME_PX - MARGIN_PX);
  });

  it("would push it out at 20 characters with long codes, as GitHub's run showed", () => {
    expect(netEdgePx(...SHORT, 20)).toBeLessThanOrEqual(FRAME_PX);
    expect(netEdgePx(...LONG, 20)).toBeGreaterThan(FRAME_PX);
  });
});
