// Row NT-D (nap-tep-boi-canh-va-bo-sung), E9: the value the machine supplied stands below the catalog, the file and the
// company's own word, and loses its source the moment a person writes over it. One describe, run by name from chay.sh.
import { describe, expect, it, vi } from "vitest";

import type { Listing } from "@/generated/ontology";
import {
  applyChange,
  effectiveAttributes,
  effectiveStories,
  ownOverCatalog,
  sourceWins,
  undoRecord,
  unitBefore,
  type ValueSource,
} from "@/modules/listings";
import { createListingsHandlers } from "@/modules/listings/listings-http";
import { attributeUndo } from "@/modules/listings/ui/attribute-cells";
import { publicUnit } from "@/modules/sharing/public-unit";

vi.mock("server-only", () => ({}));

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

  it("an edit starts from what the record shows: a supplied kind is no word of the company where the catalog has one", () => {
    const of = (source: ValueSource, catalog: string | null) =>
      ownOverCatalog(own(source), { propertySubType: catalog }).propertySubType;
    expect(
      of("Supplemented", HOUSE),
      "the edit state shows the supplied kind over the catalog's",
    ).toBeUndefined();
    expect(of("Supplemented", null)).toBe("Townhouse");
    for (const source of ["File", "Typed"] as const) expect(of(source, HOUSE)).toBe("Townhouse");
    // The rest of what the listing holds stays as it is.
    const kept = { ...own("Supplemented"), livingArea: 72, livingAreaSource: "File" } as const;
    expect(ownOverCatalog(kept, { propertySubType: HOUSE })).toMatchObject({
      livingArea: 72,
      livingAreaSource: "File",
    });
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

  it("undoing a change of project carries the phân khu and who said each", () => {
    const project = { subdivisionKey: "song-mau" };
    const change = { field: "record", project: null } as const;
    const back = (waiting: Parameters<typeof unitBefore>[0]) =>
      undoRecord(listing(), change, unitBefore(waiting));
    const complex = { name: "Khu Bến Thuyền", source: "File" } as const;
    const whole = back({
      project,
      projectSource: "Supplemented",
      complexName: complex.name,
      complexSource: complex.source,
    });
    expect(whole, "an undo lost the subdivision or who said it").toEqual({
      field: "record",
      project,
      projectSaid: { source: "Supplemented", complex },
    });
    // One a person typed needs no word more, nor does one from before the sources were kept: only people gave one then.
    expect(back({ project })).toEqual({ field: "record", project });
    expect(back({ project, projectSource: "Typed" })).toEqual({ field: "record", project });
    expect(back(undefined)).toEqual({ field: "record", project: null });
  });

  it("the door takes the phân khu of an undo only with a project, and only from the three sources", async () => {
    const opened: string[] = [];
    const h = createListingsHandlers({
      door: async (_req, action) => {
        opened.push(action);
        return "forbidden";
      },
      withCompany: () => Promise.reject(new Error("the refused request reached the database")),
    });
    const send = async (change: object) => {
      const res = await h.change(
        new Request("http://localhost/api/v1/listings/x", {
          method: "PATCH",
          headers: { "content-type": "application/json", origin: "http://localhost" },
          body: JSON.stringify({ version: 1, change: { field: "record", ...change } }),
        }),
        "4d415500-0001-4000-8000-000000000002",
      );
      return res.status;
    };
    const project = { subdivisionKey: "song-mau" };
    const said = (over: object = {}) => ({
      projectSaid: { source: "File", complex: { name: "Khu 1", source: "File", ...over } },
    });
    for (const change of [
      { project: null, ...said() },
      { listPrice: 1_000_000_000, ...said() },
      { project, ...said({ source: "Catalog" }) },
      { project, ...said({ name: " " }) },
      { project, ...said({ name: "x".repeat(201) }) },
    ])
      expect(await send(change), JSON.stringify(change).slice(0, 120)).toBe(400);
    expect(opened).toEqual([]);
    expect(await send({ project, ...said() })).toBe(403);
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
    const unit = publicUnit(
      {
        ...own("Supplemented"),
        stories: 5,
        storiesSource: "File",
        complexName: "Khu Bến Thuyền",
      } as Listing,
      { propertySubType: null },
    );
    // The page has the kind, so the words missing below are left out of a page that says something.
    expect(unit, "the customer's page says nothing of the kind").toMatchObject({
      propertySubType: "Townhouse",
    });
    const page = JSON.stringify(unit);
    for (const word of ["Supplemented", "Source", "File", "Typed"])
      expect(page, `the customer's page holds «${word}»`).not.toContain(word);
  });
});
