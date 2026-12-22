// @vitest-environment jsdom
// Row DT-9 (ma-can-khong-co-day), the parts a person reads, with no database. Filters of
// _acceptance/ma-can-khong-co-day/rang/chay.sh:
//   «cau»        — E8: the wrong-unit report, the record's rows and the «So giá» sentence of a unit in no row;
//   «phan khach» — E13: what a customer reads of a unit in no row, beside a unit in one.
// Sample codes and names only: [MAU].
import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import { LABELS, type ConceptCode } from "@/generated/labels";
import type { Listing } from "@/generated/ontology";
import type { ComparablesView } from "@/modules/listings";
import { unitErrorReport } from "@/modules/listings/messages";
import { COMPARE_COPY as C } from "@/modules/listings/ui/record-parts/compare-copy";
import { CompareTab } from "@/modules/listings/ui/record-parts/compare-tab";
import {
  COMPLEX_FIELD,
  INVENTORY_FIELDS,
  type InventoryHeaders,
} from "@/modules/listings/ui/inventory-rows";
import { listingView } from "@/modules/listings/ui/listing-record";
import { unitFieldRows } from "@/modules/listings/ui/unit-fields";
import { customerCopies, publicUnit } from "@/modules/sharing";

afterEach(cleanup);

const w = (code: ConceptCode) => (LABELS[code] as { pref: string }).pref;
const CODE = "MauThoiDai-LK-9M-101";

describe("cau (E8)", () => {
  const report = (building: string) =>
    unitErrorReport({
      reportLabel: "[MAU] Báo sai",
      unitLabel: "Căn",
      unitNumber: CODE,
      building,
      subdivision: "[MAU] Thời Đại",
      buildingLabel: "Toà",
      subdivisionLabel: "Dự án",
      field: "Diện tích",
      shown: "80 m²",
      right: "82 m²",
      basis: "",
    });

  it("cau: the report of a unit in no row has no building line; a unit in one keeps it", () => {
    expect(report("").split("\n"), "empty building line in the report").toEqual([
      `[MAU] Báo sai căn ${CODE}`,
      "Dự án: [MAU] Thời Đại",
      "Thuộc tính: Diện tích",
      "Đang hiện: 80 m²",
      "Đúng là: 82 m²",
    ]);
    expect(report("  ")).toBe(report(""));
    expect(report("LK01").split("\n")[1]).toBe("Toà: LK01");
  });

  it("cau: the record of a low-rise unit in no row has no row line, and keeps its other lines", () => {
    const words = { word: w as never, known: {}, subTypeValues: {} };
    const unit = { propertySubType: "Townhouse", lowRiseType: "Attached", stories: 3 };
    const fields = (extra: object) =>
      unitFieldRows({ ...unit, ...extra }, words).map((r) => r.field as string);
    const inRow = fields({ buildingName: "LK01" });
    expect(inRow).toContain("buildingName");
    for (const none of [{}, { buildingName: "" }, { buildingName: null }])
      expect(fields(none), "empty row line in the record").toEqual(
        inRow.filter((f) => f !== "buildingName"),
      );
  });

  const NOTHING: ComparablesView = {
    subjectNet: 4_000_000_000,
    scope: "whole-building",
    buildingName: null,
    bedrooms: null,
    items: [],
  };
  const sentence = (view: ComparablesView) => {
    const { container, unmount } = render(
      createElement(CompareTab, {
        reads: {
          comparables: { state: "ready", data: view },
          floors: { state: "ready", data: { items: [] } },
        },
        floorDraft: "",
        onFloorDraft: () => undefined,
        locked: false,
        w,
      }),
    );
    const read = (slot: string) => container.querySelector(`[data-slot=${slot}]`)?.textContent;
    const said = { list: read("compare-empty"), middle: read("summary-middle") };
    unmount();
    return said;
  };

  it("cau: «So giá» says the unit belongs to no row; a unit still waiting keeps today's sentence", () => {
    const noRow = sentence({ ...NOTHING, noRow: true });
    expect(noRow.list, "price comparison names a missing building").toBe(
      "Căn này không thuộc dãy nào nên chưa có căn để so.",
    );
    // No unit to compare with is the reason, not a missing number of bedrooms.
    expect(noRow.middle).toContain(C.noBand.none);
    expect(sentence(NOTHING).list).toBe(C.list.empty(w));
  });

  it("cau: the phone card of a unit in no row says its complex, else its project alone", () => {
    const place = (building: string, complex: string | null) =>
      listingView(
        {
          id: "1",
          "Listing.unitNumber": CODE,
          "Listing.buildingName": building,
          [COMPLEX_FIELD]: complex,
          "Listing.subdivisionName": "[MAU] Thời Đại",
        } as never,
        Object.fromEntries(
          [...INVENTORY_FIELDS, COMPLEX_FIELD].map((f) => [f, f]),
        ) as unknown as InventoryHeaders,
      ).place;
    expect(place("", "[MAU] Phân khu A"), "phone card does not say the complex").toBe(
      "[MAU] Phân khu A · [MAU] Thời Đại",
    );
    expect(place("", null)).toBe("[MAU] Thời Đại");
    expect(place("LK01", "[MAU] Phân khu A")).toBe("LK01 · [MAU] Thời Đại");
  });
});

describe("phan khach (E13)", () => {
  const listing = (more: Partial<Listing>): Listing =>
    ({
      id: "l-1",
      standardStatus: "Active",
      legalStatus: "SPA",
      occupantType: "Vacant",
      listPrice: 4_000_000_000,
      subdivisionName: "[MAU] Thời Đại",
      unitNumber: CODE,
      livingArea: 80,
      ...more,
    }) as Listing;
  const copy = (l: Listing) => {
    const [one] = customerCopies([l], PUBLIC_UNIT_WORDS, {});
    if (!one) throw new Error("the unit may not go to a customer");
    return one.copyText;
  };

  it("phan khach: a unit in no row shows its project alone: no code, number, empty word or stray separator", () => {
    for (const buildingName of ["", "  "]) {
      const l = listing({ buildingName });
      const text = copy(l);
      expect(text, "unit code in the customer text").not.toMatch(/MauThoiDai|LK|9M|101/i);
      expect(text.split("\n"), "empty building in the customer text").toContain(
        `${PUBLIC_UNIT_WORDS.project} [MAU] Thời Đại`,
      );
      expect(text, "empty building in the customer text").not.toMatch(
        /(^|\n) ?·|· ?(·|\n|$)|\n\n|undefined|null|—/,
      );
      expect(publicUnit(l).building, "empty building in the customer text").toBeNull();
      expect(JSON.stringify(publicUnit(l)), "unit code in the customer text").not.toContain(CODE);
    }
  });

  it("phan khach: a unit in a row still shows its row", () => {
    expect(copy(listing({ buildingName: "LK01" }))).toContain(`${PUBLIC_UNIT_WORDS.building} LK01`);
  });
});
