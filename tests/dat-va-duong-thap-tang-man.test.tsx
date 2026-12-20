// @vitest-environment jsdom
// Row DT-8 (dat-va-duong-thap-tang), E1 · AC-1 on the real record: a low-rise unit's land and road rows show the value
// that wins (the listing's own, else the catalog unit's, else the road of the unit's row), lengths in metres, and an own
// value that differs from the catalog carries the «khác danh mục» mark and its source, as the five fields of row 3h do.
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { sampleInventoryRows, sampleRecords } from "../src/app/(app)/inventory-sample-rows";
import { label } from "../src/modules/company-config";
import { SessionRoles } from "../src/modules/identity/ui";
import { sampleId } from "../src/modules/listings";
import type { OwnLandRoad } from "../src/modules/listings";
import {
  DetailsEditProvider,
  listingRecord,
  type InventoryField,
  type ListingRecordData,
  type RecordLabels,
  type UnitAttributeWords,
} from "../src/modules/listings/ui";

vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));

beforeAll(() => {
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});
afterEach(cleanup);

const WORDS: UnitAttributeWords = {
  names: {
    livingArea: label("LivingArea"),
    floor: label("UnitFloorLocation"),
    bedroomsTotal: label("BedroomsTotal"),
    directionFaces: label("DirectionFaces"),
    propertySubType: label("PropertySubType"),
  },
  subTypes: {
    Condominium: label("SubTypeCondominium"),
    Townhouse: label("SubTypeTownhouse"),
    "Single Family Residence": label("SubTypeSingleFamily"),
    "Unimproved Land": label("SubTypeLand"),
  },
  sources: {
    Typed: label("SourceTyped"),
    File: label("SourceFile"),
    Catalog: label("SourceCatalog"),
  },
  catalog: label("Catalog"),
  differs: label("DiffersFromCatalog"),
  revert: label("RevertToCatalog"),
  edit: label("Edit"),
  unit: label("Unit"),
};

const LABELS: RecordLabels = {
  unit: label("Unit"),
  unitKind: label("UnitKind"),
  livingArea: label("LivingArea"),
  bedrooms: label("BedroomsTotal"),
  floor: label("UnitFloorLocation"),
  direction: label("DirectionFaces"),
  building: label("Building"),
  subdivision: label("Subdivision"),
  propertyType: label("PropertySubType"),
  listPrice: label("ListPrice"),
  completeness: label("Completeness"),
  currentListing: label("CurrentListing"),
  viewedListing: label("ViewedListing"),
  listingsOfUnit: label("ListingsOfUnit"),
  edit: label("Edit"),
  parts: {
    listPrice: label("ListPrice"),
    furnished: label("Furnished"),
    legalStatus: label("LegalStatus"),
    financing: label("Financing"),
    occupantType: label("OccupantType"),
  },
  furnishedValues: {
    Furnished: label("FurnishedFull"),
    Partially: label("FurnishedPartial"),
    Unfurnished: label("FurnishedNone"),
  },
  occupantValues: {
    Owner: label("OccupantOwner"),
    Tenant: label("OccupantTenant"),
    Vacant: label("OccupantVacant"),
  },
  propertyTypeValues: WORDS.subTypes,
  attributes: WORDS,
};

const HEADERS: Record<InventoryField, string> = {
  "Listing.unitNumber": label("Unit"),
  "Listing.buildingName": label("Building"),
  "Listing.subdivisionName": label("Subdivision"),
  "Listing.standardStatus": label("StandardStatus"),
  "Listing.listPrice": label("ListPrice"),
  "Unit.livingArea": label("LivingArea"),
  "Unit.bedroomsTotal": label("BedroomsTotal"),
  "Listing.lastConfirmedAt": label("LastConfirmedAt"),
};

const NOW = new Date("2026-12-20T03:00:00Z");
/** An open listing, the newest of its unit, with no own attribute (sample.ts). */
const PLAIN = sampleId(1, 2);
const ROW = sampleInventoryRows().find((r) => r.id === PLAIN)!;

/** The sample record of PLAIN made a town house with these catalog values, its listing holding `own`. */
function townHouse(
  catalog: Partial<ListingRecordData["unit"]>,
  own: OwnLandRoad | undefined,
): ListingRecordData {
  const base = sampleRecords(NOW)[PLAIN]!;
  return {
    ...base,
    unit: { ...base.unit, propertyType: "Residential", ...catalog, propertySubType: "Townhouse" },
    listings: base.listings.map((l) =>
      l.id === PLAIN && own !== undefined ? { ...l, ownLand: own } : l,
    ),
  };
}

function open(data: ListingRecordData): void {
  const opened = listingRecord(HEADERS, { records: { [PLAIN]: data }, labels: LABELS }).render(ROW);
  render(
    <SessionRoles roles={["ListAgent"]}>
      <DetailsEditProvider api={null}>{opened.body}</DetailsEditProvider>
    </SessionRoles>,
  );
}

const unitRow = (field: string) =>
  document.querySelector(`[data-slot="listing-unit"] [data-field="${field}"]`);
const valueOf = (field: string) => unitRow(field)?.querySelector("dd")?.textContent ?? null;
const markIn = (field: string) => unitRow(field)?.querySelector('[data-slot="attribute-differs"]');

/** What the record says wrong of the land and road rows, as the eval's red words; empty when it is right. */
function landRowsWrong(want: Readonly<Record<string, string>>): string[] {
  const said: string[] = [];
  for (const [field, text] of Object.entries(want)) {
    const shown = valueOf(`Unit.${field}`);
    if (!shown?.startsWith(text))
      said.push(`${field} reads ${shown ?? "nothing"}, expected ${text}`);
  }
  return said;
}

describe("E1 · AC-1 · the record shows the land and road value that wins", () => {
  it("an own lot width beats the catalog's, in metres, with the mark and its source", () => {
    open(townHouse({ lotWidth: 5, lotDepth: 16 }, { lotWidth: 5.5, lotWidthSource: "Typed" }));
    expect(landRowsWrong({ lotWidth: "5,5 m", lotDepth: "16 m" })).toEqual([]);
    expect(markIn("Unit.lotWidth"), "no mark on an own value that differs").toBeTruthy();
    expect(markIn("Unit.lotWidth")?.getAttribute("aria-label")).toContain("5 m");
    expect(valueOf("Unit.lotWidth")).toContain(WORDS.sources.Typed);
    expect(markIn("Unit.lotDepth"), "a catalog value carries no mark").toBeFalsy();
  });

  it("an own value from a file says its source; an own choice reads in the label's words", () => {
    open(
      townHouse(
        { lotShape: "Regular" },
        { lotShape: "Irregular", lotShapeSource: "File", openSides: 3, openSidesSource: "Typed" },
      ),
    );
    expect(valueOf("Unit.lotShape")).toContain(label("LotShapeIrregular"));
    expect(valueOf("Unit.lotShape")).toContain(WORDS.sources.File);
    expect(markIn("Unit.lotShape")).toBeTruthy();
    expect(valueOf("Unit.openSides")).toContain("3");
    expect(markIn("Unit.openSides"), "no catalog value, nothing to differ from").toBeFalsy();
  });

  it("a unit with no road of its own shows its row's road; one with its own road keeps it", () => {
    open(townHouse({ rowRoad: { roadWidth: 8, roadFrontageType: "Car Alley" } }, undefined));
    expect(landRowsWrong({ roadWidth: "8 m" })).toEqual([]);
    expect(valueOf("Unit.roadFrontageType")).toContain(label("RoadFrontageCarAlley"));
    cleanup();
    open(townHouse({ roadWidth: 12, rowRoad: { roadWidth: 8 } }, undefined));
    expect(landRowsWrong({ roadWidth: "12 m" })).toEqual([]);
  });

  it("break: a record that shows the catalog over the own value is named in the eval's words", () => {
    // The check itself, run on a page that shows the catalog's 5 m where the own 5,5 m wins.
    document.body.innerHTML =
      '<div data-slot="listing-unit"><div data-field="Unit.lotWidth"><dd>5 m</dd></div></div>';
    expect(landRowsWrong({ lotWidth: "5,5 m" })).toEqual(["lotWidth reads 5 m, expected 5,5 m"]);
  });
});
