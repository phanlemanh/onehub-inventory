// Row DT-6 (them-can-theo-vi-tri), the parts that need no server: the rules of a place, the list of suggestions, the
// place line, and the words of the three add places. Groups are the describe names of rang/chay.sh (E4, E8). Every red
// side has its pinned message.
import { describe, expect, it } from "vitest";

import { label } from "@/modules/company-config";
import {
  codeAtPlace,
  placeBadge,
  placeKey,
  placeOfPending,
  placeParts,
  placeText,
  samePlace,
  savedCode,
} from "@/modules/listings/unit-place";
import type { FoundUnit } from "@/modules/listings/unit-search-types";

const PROJECT = "[MAU] Khu S1";
const MADE = "[MAU] Khu Sàn";

const catalogUnit = (
  unitNumber: string,
  buildingName: string | undefined,
  more: Partial<Extract<FoundUnit, { kind: "unit" }>> = {},
): FoundUnit => ({
  kind: "unit",
  unitKey: `k-${buildingName ?? ""}-${unitNumber}`,
  upi: `u-${buildingName ?? ""}-${unitNumber}`,
  unitNumber,
  subdivisionName: PROJECT,
  ...(buildingName === undefined ? {} : { buildingName }),
  propertySubType: "Condominium",
  ...more,
});

const pendingUnit = (
  rawCode: string,
  more: Partial<Extract<FoundUnit, { kind: "pending" }>> = {},
): FoundUnit => ({ kind: "pending", pendingId: `p-${rawCode}`, rawCode, ...more });

describe("AC-5 · one place, many spellings", () => {
  it("a tower and a unit number are compared without case, marks, spaces, the leading word and leading zeros", () => {
    expect(["S1.05", "s1.05", "Toà S1.05", "tòa  S1.05"].map(placeKey)).toEqual(
      Array(4).fill("s1.05"),
    );
    expect(["Dãy LK01", "LK 01", "0501", "501", "000"].map(placeKey)).toEqual([
      "lk01",
      "lk01",
      "501",
      "501",
      "0",
    ]);
    // A name that is only the word, or starts with its letters, keeps them.
    expect(["Toà", "Day1", " ", null, undefined].map(placeKey)).toEqual([
      "toa",
      "day1",
      null,
      null,
      null,
    ]);
  });

  it("no tower is the same place as no tower, and only as that", () => {
    expect(samePlace({ building: null, unit: "7" }, { unit: "07" })).toBe(true);
    expect(samePlace({ building: "", unit: "7" }, { building: "  ", unit: "7" })).toBe(true);
    expect(samePlace({ building: "A", unit: "7" }, { unit: "7" })).toBe(false);
    expect(samePlace({ building: "A", unit: "7" }, { building: "B", unit: "7" })).toBe(false);
  });

  it("the saved code is the typed one when it names this place, else tower and number", () => {
    const at = { building: "S1.05", unit: "1260" };
    expect(savedCode("S1.05-1260", at)).toBe("S1.05-1260");
    expect(savedCode("s1.051260 ", at)).toBe("s1.051260");
    expect(savedCode("S1.05-1261", at)).toBe("S1.05-1260");
    expect(savedCode("smart city", at)).toBe("S1.05-1260");
    expect(savedCode("lk01-05", { building: "LK01", unit: "05" })).toBe("lk01-05");
    expect(savedCode("lk01-05", { building: "LK01", unit: "5" })).toBe("lk01-05");
    expect(savedCode("smart city", { unit: "1260" })).toBe("1260");
    expect(savedCode("", { building: " ", unit: " 7 " })).toBe("7");
  });

  it("a waiting unit stands where it was typed, else where its code says, else its code is its number", () => {
    expect(placeOfPending({ rawCode: "LK01-05" })).toEqual({ building: "LK01", unit: "05" });
    expect(placeOfPending({ rawCode: "x", buildingText: "A", unitText: "7" })).toEqual({
      building: "A",
      unit: "7",
    });
    expect(placeOfPending({ rawCode: "Lô góc" })).toEqual({ building: null, unit: "Lô góc" });
    expect(
      samePlace(placeOfPending({ rawCode: "S1.05-0701" }), { building: "S1.05", unit: "701" }),
    ).toBe(true);
  });

  it("a catalog unit reached by its place has the code a person would type", () => {
    expect(codeAtPlace(catalogUnit("1260", "S1.05"))).toBe("S1.05-1260");
    expect(codeAtPlace(catalogUnit("S1.05-1260", "S1.05"))).toBe("S1.05-1260");
    expect(codeAtPlace(catalogUnit("1260", undefined))).toBe("1260");
    expect(codeAtPlace(pendingUnit("LK01-05"))).toBe("LK01-05");
  });
});

/** The 12 cells of the place line, written before the code (E4): kind of unit × with and without a tower. */
const LINES: readonly [name: string, unit: FoundUnit | null, line: string, badge: string][] = [
  ["catalog apartment", catalogUnit("1260", "S1.05"), `${PROJECT} › S1.05 › 1260`, "InCatalog"],
  [
    "catalog apartment, no tower",
    catalogUnit("1260", undefined),
    `${PROJECT} › — › 1260`,
    "InCatalog",
  ],
  [
    "catalog low-rise",
    catalogUnit("05", "LK01", { propertySubType: "Townhouse" }),
    `${PROJECT} › LK01 › 05`,
    "InCatalog",
  ],
  [
    "catalog low-rise, no row",
    catalogUnit("05", undefined, { propertySubType: "Townhouse" }),
    `${PROJECT} › — › 05`,
    "InCatalog",
  ],
  [
    "pending, catalog project",
    pendingUnit("A-7", {
      buildingText: "A",
      unitText: "7",
      project: { name: PROJECT, source: "catalog" },
    }),
    `${PROJECT} › A › 7`,
    "PendingUnit",
  ],
  [
    "pending, catalog project, no tower",
    pendingUnit("Lô 7", { unitText: "7", project: { name: PROJECT, source: "catalog" } }),
    `${PROJECT} › — › 7`,
    "PendingUnit",
  ],
  [
    "pending, company project",
    pendingUnit("LK02-03", { project: { name: MADE, source: "company" } }),
    `${MADE} › LK02 › 03`,
    "PendingUnit",
  ],
  [
    "pending, company project, no tower",
    pendingUnit("Lô góc", { project: { name: MADE, source: "company" } }),
    `${MADE} › — › Lô góc`,
    "PendingUnit",
  ],
  [
    "pending, matched",
    catalogUnit("1260", "S1.05", { pendingId: "p" }),
    `${PROJECT} › S1.05 › 1260`,
    "InCatalog",
  ],
  [
    "pending, matched, no tower",
    catalogUnit("1260", undefined, { pendingId: "p" }),
    `${PROJECT} › — › 1260`,
    "InCatalog",
  ],
  ["new unit", null, `${PROJECT} › A › 7`, "PendingUnit"],
  ["new unit, no tower", null, `${PROJECT} › — › 7`, "PendingUnit"],
];

describe("AC-2 · AC-3 · the place line", () => {
  it("says project, tower and unit with one label, in each of its 12 cells", () => {
    let ran = 0;
    for (const [name, unit, line, badge] of LINES) {
      const parts = unit
        ? placeParts(unit)
        : { project: PROJECT, building: name.includes("no tower") ? null : "A", unit: "7" };
      expect(placeText(parts), name).toBe(line);
      expect(placeBadge(unit), `wrong place badge: ${name}`).toBe(badge);
      ran += 1;
    }
    expect(ran).toBe(12);
    expect(label("InCatalog")).not.toBe(label("PendingUnit"));
  });
});
