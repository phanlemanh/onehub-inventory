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
afterEach(() => {
  cleanup();
  // A break that writes its own page must not leave lines for the next case to read.
  document.body.innerHTML = "";
});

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

// ---- E1, E6 · every kind on the real record ---------------------------------------------------------------------------

/** Catalog values of every field of any kind, so a line is missing only because its kind does not show it. */
const ALL_VALUES = {
  livingArea: 80,
  directionFaces: "Đông Nam",
  floor: "12",
  stack: "01",
  bedroomsTotal: 3,
  stories: 3,
  finishLevel: "Shell",
  lotPosition: "Corner",
  lowRiseType: "Attached",
  lotSizeArea: 72.5,
  buildingAreaTotal: 240.5,
  lotWidth: 5.5,
  lotDepth: 18,
  lotShape: "Regular",
  streetName: "[Đường] 1",
  roadFrontageType: "Car Alley",
  roadWidth: 12.25,
  openSides: 2,
  streetNumber: "12",
} as unknown as Partial<ListingRecordData["unit"]>;

type Kind = "Condominium" | "Townhouse" | "Single Family Residence" | "none";
const EIGHT = [
  "lotSizeArea",
  "buildingAreaTotal",
  "lotWidth",
  "lotDepth",
  "lotShape",
  "roadFrontageType",
  "roadWidth",
  "openSides",
] as const;
type LandField = (typeof EIGHT)[number];

/** Which of the eight each kind shows, written before the code: 4 kinds × 8 fields = 32 cells. */
const SHOWS: Readonly<Record<Kind, Readonly<Record<LandField, boolean>>>> = {
  Condominium: {
    lotSizeArea: false,
    buildingAreaTotal: false,
    lotWidth: false,
    lotDepth: false,
    lotShape: false,
    roadFrontageType: false,
    roadWidth: false,
    openSides: false,
  },
  Townhouse: {
    lotSizeArea: true,
    buildingAreaTotal: true,
    lotWidth: true,
    lotDepth: true,
    lotShape: true,
    roadFrontageType: true,
    roadWidth: true,
    openSides: true,
  },
  "Single Family Residence": {
    lotSizeArea: true,
    buildingAreaTotal: true,
    lotWidth: true,
    lotDepth: true,
    lotShape: true,
    roadFrontageType: true,
    roadWidth: true,
    openSides: true,
  },
  none: {
    lotSizeArea: false,
    buildingAreaTotal: false,
    lotWidth: false,
    lotDepth: false,
    lotShape: false,
    roadFrontageType: false,
    roadWidth: false,
    openSides: false,
  },
};
const CELLS = (Object.keys(SHOWS) as Kind[]).flatMap((kind) =>
  EIGHT.map((field) => [kind, field, SHOWS[kind][field]] as const),
);

/** What each of the eight reads on the record, character for character. */
const READS_AS: Readonly<Record<LandField, string>> = {
  lotSizeArea: "72,5 m²",
  buildingAreaTotal: "240,5 m²",
  lotWidth: "5,5 m",
  lotDepth: "18 m",
  lotShape: label("LotShapeRegular"),
  roadFrontageType: label("RoadFrontageCarAlley"),
  roadWidth: "12,25 m",
  openSides: "2",
};

/** The sample record as a unit of `kind` whose catalog holds every value. */
function ofKind(kind: Kind): ListingRecordData {
  const base = sampleRecords(NOW)[PLAIN]!;
  return {
    ...base,
    unit: {
      ...base.unit,
      propertyType: "Residential",
      ...ALL_VALUES,
      propertySubType: kind === "none" ? null : kind,
    } as ListingRecordData["unit"],
  };
}

/** What a cell of the matrix shows wrong, in the words E1 pins; null when right. `has` is whether the line is there. */
function cellWrong(kind: Kind, field: LandField, shows: boolean, has: boolean): string | null {
  if (has === shows) return null;
  if (shows) return `lot field ${field} of ${kind} missing`;
  return kind === "Condominium"
    ? `condominium record shows lot field ${field}`
    : `${kind} record shows lot field ${field}`;
}

describe("E1 · AC-1 · the eight lines by kind on the real record, read and edited", () => {
  it("the matrix has 4 kinds × 8 fields", () => {
    expect(CELLS).toHaveLength(32);
  });

  it.each(CELLS)("read · %s · %s → %s", (kind, field, shows) => {
    open(ofKind(kind));
    // The section itself is drawn: a missing line is the kind's answer, not an empty record.
    expect(valueOf("Unit.livingArea"), "the unit section is drawn").toContain("80 m²");
    const has = unitRow(`Unit.${field}`) !== null;
    expect(cellWrong(kind, field, shows, has)).toBeNull();
    if (shows) expect(valueOf(`Unit.${field}`)).toBe(READS_AS[field]);
  });

  it.each(CELLS)("edit · %s · %s → %s", async (kind, field, shows) => {
    openEditable(ofKind(kind), fakeApi().api);
    await startEdit();
    const control = (key: string) => document.querySelector(`[data-edit-field="${key}"]`);
    expect(control("livingArea"), "the edit state is open").not.toBeNull();
    expect(cellWrong(kind, field, shows, control(field) !== null)).toBeNull();
  });

  it("break: a line lost and a line too many are named in the eval's words", () => {
    expect(cellWrong("Single Family Residence", "lotDepth", true, false)).toBe(
      "lot field lotDepth of Single Family Residence missing",
    );
    expect(cellWrong("Condominium", "lotWidth", false, true)).toBe(
      "condominium record shows lot field lotWidth",
    );
  });
});

/** The lines of the unit section before this row (main at 0c9e523a), for a unit with every value, by kind. */
const BEFORE: Readonly<Record<Kind, readonly string[]>> = {
  Condominium: [
    "Unit.unitKind",
    "Listing.buildingName",
    "Unit.propertySubType",
    "Unit.livingArea",
    "Unit.directionFaces",
    "Unit.floor",
    "Unit.stack",
    "Unit.bedroomsTotal",
    "Listing.subdivisionName",
  ],
  Townhouse: [
    "Unit.unitKind",
    "Listing.buildingName",
    "Unit.propertySubType",
    "Unit.livingArea",
    "Unit.directionFaces",
    "Unit.stories",
    "Unit.finishLevel",
    "Unit.lotPosition",
    "Unit.lowRiseType",
    "Unit.bedroomsTotal",
    "Unit.lotSizeArea",
    "Unit.buildingAreaTotal",
    "Unit.lotShape",
    "Unit.streetName",
    "Unit.roadFrontageType",
    "Unit.openSides",
    "Unit.streetNumber",
    "Listing.subdivisionName",
  ],
  "Single Family Residence": [
    "Unit.unitKind",
    "Listing.buildingName",
    "Unit.propertySubType",
    "Unit.livingArea",
    "Unit.directionFaces",
    "Unit.stories",
    "Unit.finishLevel",
    "Unit.lotPosition",
    "Unit.lowRiseType",
    "Unit.bedroomsTotal",
    "Unit.lotSizeArea",
    "Unit.buildingAreaTotal",
    "Unit.lotShape",
    "Unit.streetName",
    "Unit.roadFrontageType",
    "Unit.openSides",
    "Unit.streetNumber",
    "Listing.subdivisionName",
  ],
  none: [
    "Unit.unitKind",
    "Listing.buildingName",
    "Unit.propertySubType",
    "Unit.livingArea",
    "Unit.directionFaces",
    "Listing.subdivisionName",
  ],
};

/** What became of the living area's line, in the words E6 pins; null when it kept its word, value and place. */
function livingAreaWrong(
  before: readonly string[],
  rows: readonly [string, string, string][],
): string | null {
  const row = rows.find(([f]) => f === "Unit.livingArea");
  if (!row || row[1] !== label("LivingArea") || row[2] !== "80 m²")
    return "living area replaced by lot size";
  const [was, is] = [before.indexOf("Unit.livingArea"), rows.indexOf(row)];
  return was === is ? null : `living area moved from ${was} to ${is}`;
}

describe("E6 · AC-6 · «Diện tích» on the record of every kind, against the lines before the row", () => {
  it.each(Object.keys(BEFORE) as Kind[])("%s", (kind) => {
    open(ofKind(kind));
    const rows = unitRows();
    expect(livingAreaWrong(BEFORE[kind], rows)).toBeNull();
    // The row adds the three lengths of a low-rise unit and moves nothing else.
    const added = ["Unit.lotWidth", "Unit.lotDepth", "Unit.roadWidth"];
    expect(rows.map(([f]) => f).filter((f) => !added.includes(f))).toEqual(BEFORE[kind]);
  });

  it("break: a living area moved down or reading the lot size is named in the eval's words", () => {
    open(ofKind("Townhouse"));
    const rows = unitRows();
    const living = rows.find(([f]) => f === "Unit.livingArea")!;
    const others = rows.filter((r) => r !== living);
    expect(livingAreaWrong(BEFORE.Townhouse, [...others, living])).toBe(
      `living area moved from 3 to ${others.length}`,
    );
    expect(
      livingAreaWrong(BEFORE.Townhouse, [
        ...others,
        ["Unit.livingArea", label("LotSizeArea"), "72,5 m²"],
      ]),
    ).toBe("living area replaced by lot size");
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

/**
 * A wrong text of each typed field and the whole sentence under its input (AC-7), written before the code: a negative
 * number, words, and open sides off 1 to 3. The same table is read on the record and in the draft.
 */
const WRONG_TEXTS: readonly [string, string, string][] = [
  ["lotSizeArea", "-10", "Phải lớn hơn 0 — gõ số như 90 hoặc 90 m²."],
  ["lotSizeArea", "chín mươi", "Chưa hiểu «chín mươi» — gõ số như 90 hoặc 90 m²."],
  ["buildingAreaTotal", "-1", "Phải lớn hơn 0 — gõ số như 90 hoặc 90 m²."],
  ["buildingAreaTotal", "to", "Chưa hiểu «to» — gõ số như 90 hoặc 90 m²."],
  [
    "lotSizeArea",
    "72.125",
    "Chưa rõ dấu chấm trong «72.125» — gõ số liền như 12500, hoặc dùng dấu phẩy cho phần lẻ như 72,5.",
  ],
  [
    "buildingAreaTotal",
    "10.000",
    "Chưa rõ dấu chấm trong «10.000» — gõ số liền như 12500, hoặc dùng dấu phẩy cho phần lẻ như 72,5.",
  ],
  [
    "livingArea",
    "72.125",
    "Chưa rõ dấu chấm trong «72.125» — gõ số liền như 12500, hoặc dùng dấu phẩy cho phần lẻ như 72,5.",
  ],
  ["lotWidth", "-3", "Phải lớn hơn 0 — gõ số mét như 5,5 hoặc 5,5 m."],
  ["lotWidth", "năm", "Chưa hiểu «năm» — gõ số mét như 5,5 hoặc 5,5 m."],
  ["lotWidth", "1.250", "Chưa hiểu «1.250» — gõ số mét như 5,5 hoặc 5,5 m."],
  ["lotDepth", "0", "Phải lớn hơn 0 — gõ số mét như 5,5 hoặc 5,5 m."],
  ["roadWidth", "-0,5", "Phải lớn hơn 0 — gõ số mét như 5,5 hoặc 5,5 m."],
  ["roadWidth", "rộng", "Chưa hiểu «rộng» — gõ số mét như 5,5 hoặc 5,5 m."],
  ["openSides", "0", "Chỉ từ 1 đến 3 — gõ 1, 2 hoặc 3."],
  ["openSides", "4", "Chỉ từ 1 đến 3 — gõ 1, 2 hoặc 3."],
  ["openSides", "1,5", "Phải là số nguyên — gõ 1, 2 hoặc 3."],
  ["openSides", "hai", "Chưa hiểu «hai» — gõ 1, 2 hoặc 3."],
];

describe("E7 · AC-7 on the record · each wrong text says its sentence under its input", () => {
  it.each(WRONG_TEXTS)("%s «%s» → %s", async (field, text, sentence) => {
    const { api, writes } = fakeApi();
    openEditable(townHouse({}, undefined), api);
    await startEdit();
    await type(field, text);
    await pressSave();
    if (field === "openSides" && text === "4" && writes.length > 0)
      throw new Error("open sides 4 accepted");
    expect(writes, "a wrong value was saved").toEqual([]);
    expect(errorUnder(field)).toBe(sentence);
  });

  it("control: a right text in each typed field is saved", async () => {
    const { api, writes } = fakeApi();
    openEditable(townHouse({}, undefined), api);
    await startEdit();
    const right: [string, string][] = [
      ["lotSizeArea", "1.250 m²"],
      ["buildingAreaTotal", "240,5"],
      ["lotWidth", "5,5 m"],
      ["lotDepth", "16"],
      ["roadWidth", "12,25"],
      ["openSides", "3"],
    ];
    for (const [field, text] of right) await type(field, text);
    await pressSave();
    expect(writes).toHaveLength(1);
    expect(writes[0]).toMatchObject({
      unitAttributes: {
        lotSizeArea: 1250,
        buildingAreaTotal: 240.5,
        lotWidth: 5.5,
        lotDepth: 16,
        roadWidth: 12.25,
        openSides: 3,
      },
    });
  });

  it("the three areas of one record read «1.250» alike, and the hint typed back is the same number", async () => {
    const { api, writes } = fakeApi();
    openEditable(townHouse({ lotSizeArea: 1250.5 }, undefined), api);
    await startEdit();
    const hint = input("lotSizeArea")!.placeholder;
    expect(hint).toBe("1.250,5 m²");
    await type("livingArea", "1.250");
    await type("buildingAreaTotal", "1.250");
    await type("lotSizeArea", hint);
    await pressSave();
    expect(writes).toHaveLength(1);
    expect(writes[0]).toMatchObject({
      unitAttributes: { livingArea: 1250, buildingAreaTotal: 1250, lotSizeArea: 1250.5 },
    });
  });

  it("a wrong width the chosen kind hides does not stop the save, and is not sent", async () => {
    const { api, writes } = fakeApi();
    openEditable(townHouse({}, undefined), api);
    await startEdit();
    await type("lotWidth", "-3");
    await pressSave();
    // Control: while the kind shows it, the same text stops the save.
    expect(writes, "control: a wrong width that shows stops the save").toEqual([]);
    await choose("propertySubType", WORDS.subTypes.Condominium);
    await pressSave();
    if (writes.length !== 1) throw new Error("hidden lot field blocked the save");
    expect(hiddenLandSent(writes)).toBeNull();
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

describe("E7 · AC-7 in the draft · each wrong text says its sentence under its input", () => {
  afterEach(() => act(() => resetDraft()));

  it.each(WRONG_TEXTS)("%s «%s» → %s", (field, text, sentence) => {
    openDraft();
    typeDraft(field, text);
    const sent = draftUnitValues(readDraft());
    if (field === "openSides" && text === "4" && sent.ok) throw new Error("open sides 4 accepted");
    if (sent.ok) throw new Error(`draft took ${field} «${text}»`);
    act(() => updateDraft((s) => ({ ...s, errors: sent.errors })));
    const under = draftInput(field)
      ?.closest('[data-slot="record-field"]')
      ?.querySelector('[data-slot="record-field-error"]');
    expect(under?.textContent).toBe(sentence);
  });

  it("the three areas of a draft read «1.250» alike", () => {
    openDraft();
    for (const field of ["livingArea", "lotSizeArea", "buildingAreaTotal"])
      typeDraft(field, "1.250");
    expect(draftUnitValues(readDraft())).toEqual({
      ok: true,
      values: { livingArea: 1250, lotSizeArea: 1250, buildingAreaTotal: 1250 },
    });
  });

  it("a wrong width the chosen kind hides does not stop the save, and is not sent", () => {
    openDraft();
    typeDraft("lotWidth", "-3");
    expect(draftUnitValues(readDraft()).ok, "control: shown, it stops the save").toBe(false);
    typeDraft("propertySubType", "Condominium");
    const sent = draftUnitValues(readDraft());
    if (!sent.ok) throw new Error("hidden lot field blocked the save");
    expect(sent.values).toEqual({ propertySubType: "Condominium" });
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
  return sent ? `condominium save sent lot field ${sent}` : null;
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
    expect(hiddenLandSent(sent)).toBe("condominium save sent lot field lotWidth");
  });
});
