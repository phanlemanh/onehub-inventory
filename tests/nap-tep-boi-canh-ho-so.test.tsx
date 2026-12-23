// @vitest-environment jsdom
// Row NT-D (nap-tep-boi-canh-va-bo-sung), E9 on the record itself: under the project, the phân khu, the kind of unit and
// the stories it says where the value came from, and what the catalog says stands over what the machine supplied. The
// same describe on the rules is nap-tep-boi-canh-nguon.test.ts, on the database nap-tep-boi-canh.db.test.ts.
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  sampleInventoryListings,
  sampleInventoryRows,
  sampleRecords,
} from "../src/app/(app)/inventory-sample-rows";
import { recordsOf, rowsOf } from "../src/app/(app)/inventory-view";
import type { GridRow } from "../src/components/candidate/data-region";
import type { Listing } from "../src/generated/ontology";
import { label } from "../src/modules/company-config";
import { SessionRoles } from "../src/modules/identity/ui";
import { applyChange, sampleId, type ListingChange } from "../src/modules/listings";
import type { InventoryData, WaitingUnitRead } from "../src/modules/listings/inventory-data";
import type { OwnAttributes } from "../src/modules/listings/unit-attributes";
import {
  DetailsEditProvider,
  ListingRecordFull,
  listingView,
  type DetailsEditApi,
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
function open(
  unit: Partial<ListingRecordData["unit"]>,
  own: OwnAttributes = {},
  api: DetailsEditApi | null = null,
) {
  cleanup();
  const data = RECORDS[OPEN]!;
  const record = (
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
  );
  render(
    <SessionRoles roles={["ListAgent"]}>
      {api ? <DetailsEditProvider api={api}>{record}</DetailsEditProvider> : record}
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

  it("a waiting unit in a building the catalog has shows one phân khu on the grid and in the record", () => {
    const waiting: WaitingUnitRead = { complexName: "Khu 1", complexSource: "File" };
    /** Two units of one building: the first one's record is read; the second says what the catalog has. */
    const read = (own: WaitingUnitRead, building: string) => {
      const first = sampleInventoryListings().find((l) => l.id === OPEN)!;
      const place = { buildingName: building, subdivisionName: "Khu đô thị Sông Mẫu" };
      const data = {
        current: [{ ...first, ...place, complexName: own.complexName }],
        earlier: [],
        listingUnits: [{ listingId: OPEN, upi: "pending:1" }],
        units: [
          { upi: "pending:1", unitNumber: "LK05-12", ...place, complexName: own.complexName },
          { ...place, upi: "u-1", unitNumber: "01", buildingName: "LK05", complexName: "Khu Bến" },
        ],
        keepers: {},
        waiting: { "pending:1": own },
      } as unknown as InventoryData;
      const grid = rowsOf(data).find((r) => r.id === OPEN)!["Listing.complexName"];
      const { unit } = recordsOf(data, NOW)[OPEN]!;
      open(unit);
      return { grid, record: line(COMPLEX)?.textContent };
    };
    const TWO = "the grid and the record name two phân khu for one unit";
    expect(read(waiting, "LK05"), TWO).toEqual({
      grid: "Khu Bến",
      record: "Khu Bếntệp ghi: Khu 1",
    });
    // The file says the same, or nothing: one name, and no word of the file's.
    const same = read({ complexName: "Khu Bến", complexSource: "File" }, "LK05");
    expect(same).toEqual({ grid: "Khu Bến", record: `Khu Bến${label("SourceFile")}` });
    expect(read({}, "LK05"), TWO).toEqual({ grid: "Khu Bến", record: "Khu Bến" });
    // A building the catalog does not have: the file's name stands on both, with who said it.
    expect(read(waiting, "LK99")).toEqual({ grid: "Khu 1", record: `Khu 1${label("SourceFile")}` });
  });

  describe("the edit state", () => {
    const TOWNHOUSE = {
      propertySubType: "Townhouse",
      propertySubTypeSource: "Supplemented",
    } as const;
    /** Saves as the door does, and keeps every change it was sent. */
    function door() {
      const writes: ListingChange[] = [];
      let kept: Listing = {
        ...sampleInventoryListings().find((l) => l.id === OPEN)!,
        ...TOWNHOUSE,
      };
      let isSaved = false;
      const api: DetailsEditApi = {
        write: async (_id, change, at) => {
          writes.push(change);
          const next = applyChange(kept, change, at);
          if (next.ok) [kept, isSaved] = [next.listing, true];
          return next.ok ? "saved" : "fault";
        },
        saved: () => (isSaved ? kept : undefined),
        refusal: () => null,
        changed: () => {},
        tick: 0,
      };
      return { api, writes, listing: () => kept };
    }
    const at = (selector: string) => document.querySelector<HTMLElement>(selector)!;
    const press = (selector: string) => act(async () => void fireEvent.click(at(selector)));
    const EDIT = '[data-slot="record-edit"]';
    const SAVE = '[data-slot="record-edit-save"]';
    const FIELD = '[data-edit-field="propertySubType"]';
    async function choose(name: string) {
      await press(FIELD);
      const option = await waitFor(() => {
        const found = [...document.querySelectorAll<HTMLElement>('[role="option"]')].find(
          (o) => o.textContent === name,
        );
        if (!found) throw new Error(`no option «${name}»`);
        return found;
      });
      await act(async () => {
        fireEvent.pointerDown(option, { pointerType: "mouse", button: 0 });
        fireEvent.pointerUp(option, { pointerType: "mouse", button: 0 });
        fireEvent.click(option);
      });
    }

    it("follows the catalog's kind, not the one the machine supplied", async () => {
      const { api } = door();
      open({ propertySubType: "Condominium" }, TOWNHOUSE, api);
      await press(EDIT);
      expect(at(FIELD).textContent, "the edit state shows the supplied kind").not.toContain(
        label("SubTypeTownhouse"),
      );
      expect(at(FIELD).textContent, "the edit state does not say the catalog's kind").toContain(
        label("SubTypeCondominium"),
      );
    });

    it("the supplied kind picked by hand is saved as the company's own", async () => {
      const { api, writes, listing } = door();
      open({ propertySubType: "Condominium" }, TOWNHOUSE, api);
      await press(EDIT);
      await choose(label("SubTypeTownhouse"));
      await press(SAVE);
      expect(writes, "the kind picked by hand was not sent").toEqual([
        { field: "record", unitAttributes: { propertySubType: "Townhouse" } },
      ]);
      expect(listing()).toMatchObject({
        propertySubType: "Townhouse",
        propertySubTypeSource: "Typed",
      });
    });

    it("with no kind in the catalog the supplied one is what the person edits", async () => {
      const { api } = door();
      open({ propertySubType: null }, TOWNHOUSE, api);
      await press(EDIT);
      expect(at(FIELD).textContent).toContain(label("SubTypeTownhouse"));
    });
  });
});
