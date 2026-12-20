// @vitest-environment jsdom
// Row DT-8 (dat-va-duong-thap-tang), E1 · AC-1 on the real record: a low-rise unit's land and road rows show the value
// that wins (the listing's own, else the catalog unit's, else the road of the unit's row), lengths in metres, and an own
// value that differs from the catalog carries the «khác danh mục» mark and its source, as the five fields of row 3h do.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import {
  sampleInventoryListings,
  sampleInventoryRows,
  sampleRecords,
} from "../src/app/(app)/inventory-sample-rows";
import type { Listing } from "../src/generated/ontology";
import { label } from "../src/modules/company-config";
import { SessionRoles } from "../src/modules/identity/ui";
import { applyChange, sampleId, type ListingChange } from "../src/modules/listings";
import type { OwnLandRoad } from "../src/modules/listings";
import {
  DetailsEditProvider,
  ListingRecordFull,
  listingRecord,
  listingView,
  type DetailsEditApi,
  type InventoryField,
  type ListingRecordData,
  type RecordLabels,
  type UnitAttributeWords,
} from "../src/modules/listings/ui";
import { DraftUnitFields } from "../src/modules/listings/ui/draft-unit-fields";
import { draftUnitValues } from "../src/modules/listings/ui/draft-unit-values";
import { chooseUnit, setUnitValue } from "../src/modules/listings/ui/record-parts/draft-rules";
import {
  readDraft,
  resetDraft,
  updateDraft,
  useDraft,
} from "../src/modules/listings/ui/record-parts/draft-state";
import type { FoundUnit } from "../src/modules/listings/unit-search-types";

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

/** A write that keeps listings as the save door does. */
function fakeApi() {
  const saved = new Map<string, Listing>();
  const writes: ListingChange[] = [];
  const listings = sampleInventoryListings();
  const api: DetailsEditApi = {
    write: async (id, change, at) => {
      writes.push(change);
      const next = applyChange(saved.get(id) ?? listings.find((l) => l.id === id)!, change, at);
      if (next.ok) saved.set(id, next.listing);
      return next.ok ? "saved" : "fault";
    },
    saved: (id) => saved.get(id),
    refusal: () => null,
    changed: () => {},
    tick: 0,
  };
  return { api, writes };
}

function openEditable(data: ListingRecordData, api: DetailsEditApi): void {
  render(
    <SessionRoles roles={["ListAgent"]}>
      <DetailsEditProvider api={api}>
        <ListingRecordFull view={listingView(ROW, HEADERS)} data={data} labels={LABELS} />
      </DetailsEditProvider>
    </SessionRoles>,
  );
}

const input = (key: string) =>
  document.querySelector<HTMLInputElement>(`input[data-edit-field="${key}"]`);
const startEdit = () =>
  act(async () => fireEvent.click(document.querySelector('[data-slot="record-edit"]')!));
const type = (key: string, text: string) =>
  act(async () => fireEvent.change(input(key)!, { target: { value: text } }));
const pressSave = () =>
  act(async () => fireEvent.click(document.querySelector('[data-slot="record-edit-save"]')!));
const errorUnder = (key: string) =>
  input(key)
    ?.closest('[data-slot="record-field"]')
    ?.querySelector('[data-slot="record-field-error"]')?.textContent ?? null;

const TYPED_LAND = [
  "lotSizeArea",
  "buildingAreaTotal",
  "lotWidth",
  "lotDepth",
  "roadWidth",
  "openSides",
];

describe("E1 · AC-1 · the edit state takes the land and road values", () => {
  it("a town house's edit state has an input for each typed land and road field", async () => {
    openEditable(townHouse({ lotWidth: 5 }, undefined), fakeApi().api);
    await startEdit();
    const missing = TYPED_LAND.filter((key) => !input(key));
    expect(missing, `no input for ${missing.join(", ")}`).toEqual([]);
    expect(input("lotWidth")?.placeholder, "the catalog's value is the input's hint").toBe("5 m");
  });

  it("a typed lot width is saved as the listing's own value in one record change", async () => {
    const { api, writes } = fakeApi();
    openEditable(townHouse({ lotWidth: 5 }, undefined), api);
    await startEdit();
    await type("lotWidth", "6,5");
    await pressSave();
    expect(writes).toHaveLength(1);
    expect(writes[0]).toMatchObject({ field: "record", unitAttributes: { lotWidth: 6.5 } });
  });
});

describe("E7 · AC-4 on the screen · a wrong land value is said under its input, never saved quietly", () => {
  it("a negative width and four open sides are refused under their inputs and nothing is sent", async () => {
    const { api, writes } = fakeApi();
    openEditable(townHouse({}, undefined), api);
    await startEdit();
    await type("lotWidth", "-3");
    await type("openSides", "4");
    await pressSave();
    expect(writes, "a wrong value was saved").toEqual([]);
    expect(errorUnder("lotWidth"), "no reason under the width").toMatch(/lớn hơn 0/);
    expect(errorUnder("openSides"), "no reason under the open sides").toMatch(/1 đến 3/);
  });
});

// ---- the «Thêm căn» draft ----------------------------------------------------------------------------------------------

/** A town house the search found in the catalog, with a lot width of 5 m and nothing else of the eight. */
const FOUND_TOWN_HOUSE = {
  kind: "unit",
  unitKey: "k1",
  upi: "u1",
  unitNumber: "L-05",
  buildingName: "[MAU] Dãy L",
  floor: null,
  livingArea: 80,
  bedroomsTotal: 3,
  directionFaces: null,
  subdivisionName: "[MAU] DA1",
  propertyType: "Residential",
  propertySubType: "Townhouse",
  lotWidth: 5,
} as unknown as FoundUnit;

function DraftRows(): ReactNode {
  const draft = useDraft();
  return (
    <div data-slot="listing-unit">
      <DraftUnitFields draft={draft} labels={LABELS} building />
    </div>
  );
}

function openDraft(): void {
  resetDraft();
  act(() => updateDraft((s) => chooseUnit(s, FOUND_TOWN_HOUSE, "L-05")));
  render(<DraftRows />);
}

const draftInput = (key: string) =>
  document.querySelector<HTMLInputElement>(`input[data-draft-field="${key}"]`);
const typeDraft = (key: string, text: string) =>
  act(() => updateDraft((s) => setUnitValue(s, key as never, text)));

describe("E1 · AC-1 · the draft takes the land and road values", () => {
  afterEach(() => act(() => resetDraft()));

  it("a town house's draft has an input for each typed land and road field, hinted by the catalog", () => {
    openDraft();
    const missing = TYPED_LAND.filter((key) => !draftInput(key));
    expect(missing, `no draft input for ${missing.join(", ")}`).toEqual([]);
    expect(draftInput("lotWidth")?.placeholder).toBe("5 m");
  });

  it("typed land values are sent with the new unit, read by their own readers", () => {
    openDraft();
    typeDraft("lotWidth", "6,5 m");
    typeDraft("openSides", "2");
    const sent = draftUnitValues(readDraft());
    expect(sent).toEqual({
      ok: true,
      values: expect.objectContaining({ lotWidth: 6.5, openSides: 2 }),
    });
  });
});

describe("E7 · AC-4 in the draft · a wrong land value stops the save with its reason", () => {
  afterEach(() => act(() => resetDraft()));

  it("a zero depth and a half open side are named, nothing is sent", () => {
    openDraft();
    typeDraft("lotDepth", "0");
    typeDraft("openSides", "1,5");
    const sent = draftUnitValues(readDraft());
    expect(sent.ok, "a wrong land value went through").toBe(false);
    const errors = sent.ok ? {} : (sent.errors as Record<string, string>);
    expect(errors["lotDepth"]).toMatch(/lớn hơn 0/);
    expect(errors["openSides"]).toMatch(/số nguyên/);
  });
});

// ---- E6 · AC-3 · «Diện tích» keeps its word and its place ------------------------------------------------------------

/** The unit section's rows as [field, label, value], in its order. */
const unitRows = (): [string, string, string][] =>
  [...document.querySelectorAll('[data-slot="listing-unit"] [data-field]')].map((el) => [
    el.getAttribute("data-field")!,
    el.querySelector("dt")?.textContent ?? "",
    el.querySelector("dd")?.textContent ?? "",
  ]);

/** What is wrong with the three areas of a low-rise record, as the eval's red words; empty when right. */
function areasWrong(rows: readonly [string, string, string][]): string[] {
  const said: string[] = [];
  const row = (field: string) => rows.find(([f]) => f === `Unit.${field}`);
  const living = row("livingArea");
  if (!living || living[1] !== label("LivingArea") || !living[2].startsWith("80 m²"))
    said.push("living area replaced by lot size");
  if (!row("lotSizeArea")?.[2].startsWith("90 m²")) said.push("lot size not its own row");
  if (!row("buildingAreaTotal")?.[2].startsWith("240 m²")) said.push("floor area not its own row");
  return said;
}

describe("E6 · AC-3 · the living area keeps its word and place beside the two new areas", () => {
  it("a town house shows «Diện tích», the lot size and the floor area as three rows", () => {
    open(townHouse({ livingArea: 80, lotSizeArea: 90, buildingAreaTotal: 240 }, undefined));
    expect(areasWrong(unitRows())).toEqual([]);
    const fields = unitRows().map(([f]) => f);
    expect(
      fields.indexOf("Unit.livingArea"),
      "living area moved behind the land rows",
    ).toBeLessThan(fields.indexOf("Unit.lotSizeArea"));
  });

  it("break: a record whose living area row reads the lot size is named in the eval's words", () => {
    const broken: [string, string, string][] = [
      ["Unit.livingArea", label("LotSizeArea"), "90 m²"],
      ["Unit.lotSizeArea", label("LotSizeArea"), "90 m²"],
      ["Unit.buildingAreaTotal", label("BuildingAreaTotal"), "240 m²"],
    ];
    expect(areasWrong(broken)).toEqual(["living area replaced by lot size"]);
  });
});

// ---- E9 · AC-9 · switching the kind keeps the land values and sends none the kind hides -----------------------------

/** Picks the option named `name` in the edit state's select of `key`, as a person does. */
async function choose(key: string, name: string) {
  const trigger = () => document.querySelector<HTMLElement>(`[data-edit-field="${key}"]`)!;
  await act(async () => fireEvent.click(trigger()));
  const option = await waitFor(() => {
    const list = document.getElementById(trigger().getAttribute("aria-controls") ?? "");
    const options = list
      ? [...list.querySelectorAll('[role="option"]')]
      : screen.getAllByRole("option");
    const o = options.find((x) => x.textContent === name);
    if (!o) throw new Error(`no option «${name}»`);
    return o;
  });
  await act(async () => {
    fireEvent.pointerDown(option, { pointerType: "mouse", button: 0 });
    fireEvent.mouseDown(option, { button: 0 });
    fireEvent.pointerUp(option, { pointerType: "mouse", button: 0 });
    fireEvent.mouseUp(option, { button: 0 });
    fireEvent.click(option);
  });
}

/** A land value a save sent while the chosen kind hides it, as the eval's red words; null when none. */
function hiddenLandSent(writes: readonly ListingChange[]): string | null {
  const unit =
    (writes[0] as { unitAttributes?: Record<string, unknown> } | undefined)?.unitAttributes ?? {};
  const sent = TYPED_LAND.concat(["lotShape", "roadFrontageType"]).find((f) => f in unit);
  return sent ? `hidden field ${sent} sent on save` : null;
}

describe("E9 · AC-9 · switching the kind in the edit state", () => {
  it("town house → apartment → town house keeps the typed width; saving as an apartment sends no land value", async () => {
    const { api, writes } = fakeApi();
    openEditable(townHouse({ lotWidth: 5 }, { lotWidth: 5.5, lotWidthSource: "Typed" }), api);
    await startEdit();
    await type("lotWidth", "7");
    await choose("propertySubType", WORDS.subTypes.Condominium);
    expect(input("lotWidth"), "an apartment shows no lot width").toBeNull();
    await choose("propertySubType", WORDS.subTypes.Townhouse);
    expect(input("lotWidth")?.value, "the typed width was lost").toBe("7");
    await choose("propertySubType", WORDS.subTypes.Condominium);
    await pressSave();
    expect(writes).toHaveLength(1);
    expect(hiddenLandSent(writes)).toBeNull();
    expect(writes[0]).toMatchObject({ unitAttributes: { propertySubType: "Condominium" } });
  });

  it("break: a save that sends the hidden width is named in the eval's words", () => {
    const sent = [
      { field: "record", unitAttributes: { lotWidth: 7 } },
    ] as unknown as ListingChange[];
    expect(hiddenLandSent(sent)).toBe("hidden field lotWidth sent on save");
  });
});
