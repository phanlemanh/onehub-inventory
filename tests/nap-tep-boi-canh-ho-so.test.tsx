// @vitest-environment jsdom
// Row NT-D (nap-tep-boi-canh-va-bo-sung), E9 on the record itself: under the project, the phân khu, the kind of unit and
// the stories it says where the value came from, and what the catalog says stands over what the machine supplied. The
// same describe on the rules is nap-tep-boi-canh-nguon.test.ts, on the database nap-tep-boi-canh.db.test.ts.
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  sampleInventoryListings,
  sampleInventoryRows,
  sampleRecords,
} from "../src/app/(app)/inventory-sample-rows";
import { recordsOf } from "../src/app/(app)/inventory-view";
import type { GridRow } from "../src/components/candidate/data-region";
import { label } from "../src/modules/company-config";
import { SessionRoles } from "../src/modules/identity/ui";
import { sampleId } from "../src/modules/listings";
import type { InventoryData, WaitingUnitRead } from "../src/modules/listings/inventory-data";
import type { OwnAttributes } from "../src/modules/listings/unit-attributes";
import {
  ListingRecordFull,
  listingView,
  type InventoryField,
  type ListingRecordData,
  type RecordLabels,
  type UnitAttributeWords,
} from "../src/modules/listings/ui";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
Element.prototype.getAnimations ??= () => [];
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
const ROWS = sampleInventoryRows() as GridRow[];
const RECORDS = sampleRecords(NOW);
const OPEN = sampleId(1, 2);

const SUPPLIED = label("SourceSupplemented");
/** The record of a unit: what the catalog, or the waiting unit, says of it and what its listing holds. */
function open(unit: Partial<ListingRecordData["unit"]>, own: OwnAttributes = {}) {
  cleanup();
  const data = RECORDS[OPEN]!;
  render(
    <SessionRoles roles={["ListAgent"]}>
      <ListingRecordFull
        view={listingView(
          ROWS.find((r) => r.id === OPEN)!,
          HEADERS,
        )}
        data={{
          ...data,
          unit: { ...data.unit, ...unit },
          listings: data.listings.map((l) => ({ ...l, own })),
        }}
        labels={LABELS}
      />
    </SessionRoles>,
  );
}
const line = (field: string) => document.querySelector<HTMLElement>(`[data-field="${field}"] dd`);
const sources = (field: string) =>
  [...(line(field)?.querySelectorAll("[data-slot=attribute-source]") ?? [])].map(
    (x) => x.textContent,
  );
const PROJECT = "Listing.subdivisionName";
const COMPLEX = "Unit.complexName";
const KIND = "Unit.propertySubType";
const STORIES = "Unit.stories";

describe("where a value came from", () => {
  it("the record says the machine supplied the project, the phân khu and the kind", () => {
    const waiting: WaitingUnitRead = {
      project: { subdivisionKey: "song-mau" },
      projectSource: "Supplemented",
      complexName: "Khu Bến Thuyền",
      complexSource: "File",
    };
    open(
      { subdivisionName: "Khu đô thị Sông Mẫu", propertySubType: null, waiting },
      { propertySubType: "Townhouse", propertySubTypeSource: "Supplemented" },
    );
    expect(sources(PROJECT), "filled project reads as from the file").toEqual([SUPPLIED]);
    expect(line(COMPLEX)!.textContent).toContain("Khu Bến Thuyền");
    expect(sources(COMPLEX)).toEqual([label("SourceFile")]);
    expect(line(KIND)!.textContent).toContain(label("SubTypeTownhouse"));
    expect(sources(KIND)).toEqual([SUPPLIED]);
  });

  it("a project the company made says both, and one given before says nothing", () => {
    const made = { pendingSubdivisionId: "s-rach" };
    open({ subdivisionName: "Khu Rạch Mẫu", waiting: { project: made, projectSource: "Typed" } });
    expect(line(PROJECT)!.textContent).toContain(label("CompanyMadeProject"));
    expect(sources(PROJECT)).toEqual([label("SourceTyped")]);
    open({ subdivisionName: "Khu Rạch Mẫu", waiting: { project: made } });
    expect(sources(PROJECT)).toEqual([]);
    expect(line(COMPLEX)).toBeNull();
  });

  it("the catalog's kind stands over a supplied one, without a mark", () => {
    open(
      { propertySubType: "Condominium" },
      { propertySubType: "Townhouse", propertySubTypeSource: "Supplemented" },
    );
    expect(line(KIND)!.textContent, "catalog value hidden by a supplemented one").toContain(
      label("SubTypeCondominium"),
    );
    expect(sources(KIND)).toEqual([]);
  });

  it("the stories a person took stand over the catalog's, with the mark that they differ", () => {
    open({ propertySubType: "Townhouse", stories: 4 }, { stories: 5, storiesSource: "File" });
    expect(line(STORIES)!.textContent, "answered stories replaced by the catalog").toMatch(/^5/);
    expect(sources(STORIES)).toEqual([label("SourceFile")]);
    expect(line(STORIES)!.querySelector("[data-slot^=attribute-differs]")).not.toBeNull();
    open({ propertySubType: "Townhouse", stories: 4 });
    expect(line(STORIES)!.textContent).toBe("4");
  });

  it("the page gives the record the sources it read", () => {
    const listing = {
      ...sampleInventoryListings().find((l) => l.id === OPEN)!,
      stories: 5,
      storiesSource: "File" as const,
    };
    const waiting: WaitingUnitRead = { projectSource: "Supplemented", complexName: "Khu 1" };
    const data = {
      current: [listing],
      earlier: [],
      listingUnits: [{ listingId: OPEN, upi: "pending:1" }],
      units: [{ upi: "pending:1", unitNumber: "LK05-12", buildingName: "" }],
      keepers: {},
      waiting: { "pending:1": waiting },
    } as unknown as InventoryData;
    const record = recordsOf(data, NOW)[OPEN]!;
    expect(record.unit.waiting).toEqual(waiting);
    expect(record.listings[0]!.own).toMatchObject({ stories: 5, storiesSource: "File" });
  });
});
