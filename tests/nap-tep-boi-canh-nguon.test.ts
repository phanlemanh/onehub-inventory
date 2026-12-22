// Row NT-D (nap-tep-boi-canh-va-bo-sung), E9: the value the machine supplied stands below the catalog, the file and the
// company's own word, and loses its source the moment a person writes over it. One describe, run by name from chay.sh.
import { describe, expect, it } from "vitest";

import type { Listing } from "@/generated/ontology";
import {
  applyChange,
  effectiveAttributes,
  effectiveStories,
  sourceWins,
  undoRecord,
  type ValueSource,
} from "@/modules/listings";
import { attributeUndo } from "@/modules/listings/ui/attribute-cells";
import { publicUnit } from "@/modules/sharing/public-unit";

const NOW = "2026-12-22T00:00:00.000Z";
const listing = (over: Partial<Listing> = {}): Listing => ({
  id: "4d415500-0001-4000-8000-000000000002",
  companyId: "4d415500-0000-4000-8000-000000000001",
  buildingName: "[MAU] LK05",
  unitNumber: "12",
  standardStatus: "Active",
  version: 1,
  ...over,
});
const own = (source: ValueSource): Listing =>
  listing({ propertySubType: "Townhouse", propertySubTypeSource: source });
const HOUSE = "Single Family Residence";

describe("where a value came from", () => {
  // [source, catalog] → [value shown, its source, whether it is marked different]
  it.each([
    ["Supplemented", HOUSE, HOUSE, "Catalog", false],
    ["Supplemented", "Townhouse", "Townhouse", "Catalog", false],
    ["Supplemented", null, "Townhouse", "Supplemented", false],
    ["File", HOUSE, "Townhouse", "File", true],
    ["File", "Townhouse", "Townhouse", "File", false],
    ["File", null, "Townhouse", "File", false],
    ["Typed", HOUSE, "Townhouse", "Typed", true],
    ["Typed", "Townhouse", "Townhouse", "Typed", false],
    ["Typed", null, "Townhouse", "Typed", false],
  ] as const)("%s against the catalog's %s", (source, catalog, value, shown, differs) => {
    const e = effectiveAttributes(own(source), { propertySubType: catalog }).propertySubType;
    expect(e.value, "catalog value hidden by a supplemented one").toBe(value);
    expect(e).toEqual({ value, source: shown, catalogValue: catalog, differs });
  });

  // The machine supplies the kind of unit alone (the check of migration 066): no other source may move what a customer gets.
  it.each([
    ["livingArea", "livingAreaSource", 72.5, 68.5],
    ["floor", "floorSource", "8", "15A"],
    ["bedroomsTotal", "bedroomsTotalSource", 3, 2],
    ["directionFaces", "directionFacesSource", "Tây Bắc", "Đông Nam"],
  ] as const)("%s never gives way to the catalog by its source", (field, source, value, other) => {
    const shown = (["Typed", "File", "Supplemented"] as const).map(
      (from) =>
        effectiveAttributes(listing({ [field]: value, [source]: from }), { [field]: other })[field]
          .value,
    );
    expect(shown, "a source moved a value the machine never supplies").toEqual([
      value,
      value,
      value,
    ]);
  });

  it("an empty value follows the catalog", () => {
    expect(effectiveAttributes(listing(), { propertySubType: HOUSE }).propertySubType).toEqual({
      value: HOUSE,
      source: "Catalog",
      catalogValue: HOUSE,
      differs: false,
    });
  });

  it("stories a person took out of the file stay over the catalog, marked different", () => {
    const taken = { stories: 5, storiesSource: "File" as const };
    expect(effectiveStories(taken, 4).value, "answered stories replaced by the catalog").toBe(5);
    expect(effectiveStories(taken, 4)).toEqual({
      value: 5,
      source: "File",
      catalogValue: 4,
      differs: true,
    });
    expect(effectiveStories(taken, 5).differs).toBe(false);
    expect(effectiveStories({}, 4)).toEqual({
      value: 4,
      source: "Catalog",
      catalogValue: 4,
      differs: false,
    });
    expect(effectiveStories({}, null)).toEqual({
      value: null,
      source: null,
      catalogValue: null,
      differs: false,
    });
  });

  it("a file and a person replace a supplemented value, never the other way round", () => {
    expect(sourceWins("Supplemented", "File")).toBe(true);
    expect(sourceWins("Supplemented", "Typed")).toBe(true);
    expect(sourceWins("File", "Supplemented")).toBe(false);
    expect(sourceWins("Typed", "Supplemented")).toBe(false);
  });

  it("a person's edit makes the value the company's, and undoing it gives the source back", () => {
    const before = own("Supplemented");
    const edited = applyChange(before, { field: "unitAttributes", propertySubType: HOUSE }, NOW);
    if (!edited.ok) throw new Error("the edit was refused");
    expect(edited.listing.propertySubTypeSource, "edited value still says supplemented").toBe(
      "Typed",
    );
    const cell = attributeUndo(before, ["propertySubType"]);
    const record = undoRecord(before, {
      field: "record",
      unitAttributes: { propertySubType: HOUSE },
    });
    for (const back of [cell, record]) {
      const undone = applyChange(edited.listing, back, NOW);
      if (!undone.ok) throw new Error("the undo was refused");
      expect(undone.listing).toMatchObject({
        propertySubType: "Townhouse",
        propertySubTypeSource: "Supplemented",
      });
    }
  });

  it("only the kind of unit may carry the machine's source", () => {
    const r = applyChange(
      listing(),
      { field: "unitAttributes", livingArea: 72, sources: { livingArea: "Supplemented" } },
      NOW,
    );
    expect(r.ok && r.listing.livingAreaSource).toBe("Typed");
  });

  it("the customer's page holds no source of any value", () => {
    const page = JSON.stringify(
      publicUnit(
        {
          ...own("Supplemented"),
          stories: 5,
          storiesSource: "File",
          complexName: "Khu Bến Thuyền",
        } as Listing,
        { propertySubType: null },
      ),
    );
    for (const word of ["Supplemented", "Source", "File", "Typed"])
      expect(page).not.toContain(word);
  });
});
