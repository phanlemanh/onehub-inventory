// @vitest-environment jsdom
// Row DT-7 (_acceptance/bo-truong-theo-loai-hinh), the unit record of each kind on the real components. E1 (record
// part): every field of the kind's set falls in exactly one group (unit section in the model's order, unit number in
// the record's head, hidden while the model gives it no display, property type derived from the subtype); E6 (record
// part): choosing another kind in the edit state changes the inputs at once, typed values survive, and a field the
// chosen kind does not show is not saved (Hỏi-2 a). Each check is a function run on the real record; its break case
// runs it on a copy and pins the message of evals.yaml. The draft «Thêm căn» side of E1 and E6 is row DT-7 task 5.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import type { ReactNode } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import {
  sampleInventoryListings,
  sampleInventoryRows,
  sampleRecords,
} from "../src/app/(app)/inventory-sample-rows";
import type { WriteOutcome } from "../src/components/candidate/use-change";
import type { Listing, Unit } from "../src/generated/ontology";
import { label } from "../src/modules/company-config";
import { DIRECTION_VALUES, sampleUnits } from "../src/modules/catalog";
import { SessionRoles } from "../src/modules/identity/ui";
import { applyChange, sampleId, type ListingChange } from "../src/modules/listings";
import {
  ALL_UNIT_FIELDS,
  fieldsFor,
  placeOf,
  subtypeOf,
  unitSectionFields,
  type UnitField,
  type UnitSubtype,
} from "../src/modules/listings/field-set";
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
import {
  chooseUnit,
  setUnitValue,
  startManual,
} from "../src/modules/listings/ui/record-parts/draft-rules";
import {
  readDraft,
  resetDraft,
  updateDraft,
  useDraft,
} from "../src/modules/listings/ui/record-parts/draft-state";
import { requestOf } from "../src/modules/listings/ui/record-parts/draft-submit";
import type { FoundUnit } from "../src/modules/listings/unit-search-types";
import { defaultFeeSchedule } from "../src/modules/company-config";
import { completeness } from "../src/modules/listings";
import { RECORD_CALL_MODE } from "../src/modules/listings/ui/record-parts/order";
import {
  enterCallMode,
  leaveCallMode,
} from "../src/modules/listings/ui/record-parts/call-mode-store";
import { UNIT_FIELD_SETS } from "../src/generated/display";

// E1 (S4 round 2): the model's sets as a copy the fake-set case may change; every other case reads the real values.
vi.mock("../src/generated/display", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../src/generated/display")>();
  const sets = Object.fromEntries(
    Object.entries(actual.UNIT_FIELD_SETS).map(([kind, fields]) => [kind, [...fields]]),
  );
  return { ...actual, UNIT_FIELD_SETS: sets };
});

// The call mode (S4 round 5 case) refreshes the page through the app router, which a test has not mounted.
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
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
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

const NOW = new Date("2026-12-18T03:00:00Z");
const rows = sampleInventoryRows();
const records = sampleRecords(NOW);
const listings = sampleInventoryListings();
/** An open listing, the newest of its unit, with no own attribute (sample.ts). */
const PLAIN = sampleId(1, 2);
const ROW = rows.find((r) => r.id === PLAIN)!;

/** A value for every field a kind may carry beyond the first ones, so every row of every set has something to show. */
const KIND_VALUES = {
  stack: "A",
  stories: 3,
  finishLevel: "Finished",
  lotPosition: "Corner",
  lowRiseType: "Attached",
  lotSizeArea: 80,
  buildingAreaTotal: 240,
  lotWidth: 5,
  lotDepth: 16,
  lotShape: "Regular",
  streetName: "[Tên đường]",
  roadFrontageType: "City Street",
  roadWidth: 12,
  openSides: 2,
  streetNumber: "12",
} as const;

/** The property type the model's rule gives a subtype (Land ⇔ Unimproved Land); undefined for a unit of no kind. */
const TYPE_OF: Readonly<Record<UnitSubtype, Unit["propertyType"]>> = {
  Apartment: "Residential",
  LowRise: "Residential",
  Land: "Land",
};

/** The sample record of PLAIN, made a unit of `subType` with a value in every field. */
function recordOf(
  subType: string | null,
  extra: Partial<ListingRecordData["unit"]> = {},
): ListingRecordData {
  const base = records[PLAIN]!;
  const kind = subtypeOf(subType);
  return {
    ...base,
    unit: {
      ...base.unit,
      livingArea: 70,
      directionFaces: DIRECTION_VALUES[0]!,
      floor: "12",
      bedroomsTotal: 2,
      ...KIND_VALUES,
      ...(kind ? { propertyType: TYPE_OF[kind] } : {}),
      ...extra,
      propertySubType: subType,
    },
  };
}

/** The record as the inventory grid opens the row: its head and its body, both drawn by the real code. */
function openRecord(data: ListingRecordData): { title: string; root: HTMLElement } {
  const opened = listingRecord(HEADERS, { records: { [PLAIN]: data }, labels: LABELS }).render(ROW);
  render(
    <SessionRoles roles={["ListAgent"]}>
      <DetailsEditProvider api={null}>{opened.body}</DetailsEditProvider>
    </SessionRoles>,
  );
  return { title: String(opened.title), root: document.body };
}

const keyOf = (field: UnitField) =>
  field === "buildingName" ? "Listing.buildingName" : `Unit.${field}`;
const unitSection = (root: Element) => root.querySelector('[data-slot="listing-unit"]');
/** The set fields the unit section draws, in its order (the kind of unit and the project are not fields of a set). */
const shownKeys = (root: Element): string[] =>
  [...(unitSection(root)?.querySelectorAll("[data-field]") ?? [])]
    .map((el) => el.getAttribute("data-field")!)
    .filter((key) => key !== "Unit.unitKind" && key !== "Listing.subdivisionName");

type Group = "unit" | "head" | "hidden" | "derived";

interface Placed {
  field: string;
  groups: Group[];
}

/** Which groups each field of `fields` falls in on the opened record (E1 a–d), by what the screen shows. */
function placeFields(
  fields: readonly string[],
  opened: { title: string; root: Element },
  data: ListingRecordData,
): Placed[] {
  const shown = shownKeys(opened.root);
  const everywhere = [...opened.root.querySelectorAll("[data-field]")].map((el) =>
    el.getAttribute("data-field"),
  );
  const number = data.unit.unitNumber;
  return fields.map((field) => {
    const key = field === "buildingName" ? "Listing.buildingName" : `Unit.${field}`;
    const groups: Group[] = [];
    if (shown.includes(key)) groups.push("unit");
    if (
      field === "unitNumber" &&
      opened.title.split(number).length === 2 &&
      !shown.some((k) => k.endsWith(".unitNumber"))
    )
      groups.push("head");
    const known = (ALL_UNIT_FIELDS as readonly string[]).includes(field);
    if (known && placeOf(field as UnitField) === "hidden" && !everywhere.includes(key))
      groups.push("hidden");
    if (field === "propertyType" && !everywhere.includes(key)) groups.push("derived");
    return { field, groups };
  });
}

/** What is wrong with the record of a `kind` unit against E1, or null. `fields` is the set; a test may widen it. */
function recordGroupsWrong(
  kind: UnitSubtype | null,
  opened: { title: string; root: Element },
  data: ListingRecordData,
  fields: readonly string[] = fieldsFor(kind),
): string | null {
  const name = kind ?? "no kind";
  const want = unitSectionFields(kind).map(keyOf);
  if (shownKeys(opened.root).join() !== want.join())
    return `record unit fields of ${name} differ from the model`;
  const type = data.unit.propertyType;
  if (kind && type !== undefined && type !== TYPE_OF[kind])
    return `propertyType ${type} does not follow ${name}`;
  for (const placed of placeFields(fields, opened, data)) {
    if (placed.field === "unitNumber" && !placed.groups.includes("head"))
      return "unit number not in the record head";
    if (placed.groups.length === 0) return `field ${placed.field} of ${name} in no group`;
    if (placed.groups.length > 1) return `field ${placed.field} of ${name} in two groups`;
  }
  return null;
}

/** The table E1 prints: every field of the set and the group it fell in. */
const groupTable = (kind: UnitSubtype | null, placed: readonly Placed[]) =>
  [
    `E1 · ${kind ?? "no kind"}`,
    ...placed.map((p) => `  ${p.field.padEnd(18)} ${p.groups.join("+") || "—"}`),
  ].join("\n");

const KINDS: readonly (readonly [string | null, UnitSubtype | null])[] = [
  ["Condominium", "Apartment"],
  ["Townhouse", "LowRise"],
  ["Single Family Residence", "LowRise"],
  ["Unimproved Land", "Land"],
  [null, null],
];

describe("E1 · one field set (record)", () => {
  it.each(KINDS)("%s: every field of the set in exactly one group", (subType, kind) => {
    const data = recordOf(subType);
    const opened = openRecord(data);
    console.info(groupTable(kind, placeFields(fieldsFor(kind), opened, data)));
    expect(recordGroupsWrong(kind, opened, data)).toBeNull();
  });

  it("the building reads «Dãy» for a low-rise unit and «Toà» for an apartment (Hỏi-6 a)", () => {
    const buildingWord = () =>
      unitSection(document.body)?.querySelector(
        '[data-field="Listing.buildingName"] [data-slot="record-row-label"]',
      )?.textContent;
    openRecord(recordOf("Townhouse"));
    expect(buildingWord()).toBe(label("Building", { alt: true }));
    cleanup();
    openRecord(recordOf("Condominium"));
    expect(buildingWord()).toBe(label("Building"));
    expect(label("Building", { alt: true })).not.toBe(label("Building"));
  });

  it("the sample catalog's property types follow their subtypes", () => {
    for (const unit of sampleUnits()) {
      const kind = subtypeOf(unit.propertySubType);
      expect(kind && TYPE_OF[kind], `${unit.upi}`).toBe(unit.propertyType);
    }
  });

  it("break: the old order written by hand", () => {
    const data = recordOf("Condominium");
    const opened = openRecord(data);
    const section = unitSection(opened.root)!;
    const rowsOf = [...section.querySelectorAll("[data-field]")];
    rowsOf[1]!.parentElement!.insertBefore(rowsOf[2]!, rowsOf[1]!);
    expect(recordGroupsWrong("Apartment", opened, data)).toBe(
      "record unit fields of Apartment differ from the model",
    );
  });

  it("break: the unit number gone from the record's head", () => {
    const data = recordOf("Condominium");
    const opened = openRecord(data);
    expect(recordGroupsWrong("Apartment", { ...opened, title: "A" }, data)).toBe(
      "unit number not in the record head",
    );
  });

  it("break: a field added to the set with no group", () => {
    const data = recordOf("Condominium");
    const opened = openRecord(data);
    const widened = [...fieldsFor("Apartment"), "fakeField"];
    expect(recordGroupsWrong("Apartment", opened, data, widened)).toBe(
      "field fakeField of Apartment in no group",
    );
  });

  it("break: a property type that does not follow the subtype", () => {
    const data = recordOf("Condominium", { propertyType: "Land" });
    const opened = openRecord(data);
    expect(recordGroupsWrong("Apartment", opened, data)).toBe(
      "propertyType Land does not follow Apartment",
    );
  });
});

// ---- E1 · no second field list in the screens -------------------------------------------------------------------------

const UI_DIR = join(__dirname, "../src/modules/listings/ui");
const filesOf = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory()
      ? filesOf(path)
      : /\.tsx?$/.test(name) && !/\.test\./.test(name)
        ? [path]
        : [];
  });

/** Where a file of the screens writes its own list of the set's fields (three or more names in one array), or null. */
/** Lists of another concept that name some of the same fields: the grid's columns (row 2), not the unit section. */
const OTHER_LISTS = [
  "src/modules/listings/ui/attribute-cells.ts",
  "src/modules/listings/ui/inventory-rows.ts",
];

function secondListWrong(files: readonly { path: string; text: string }[]): string | null {
  const names = new Set<string>(ALL_UNIT_FIELDS);
  for (const { path, text } of files) {
    if (OTHER_LISTS.some((other) => path.endsWith(other))) continue;
    for (const match of text.matchAll(/\[([^[\]]*)\]/g)) {
      const quoted = [...match[1]!.matchAll(/"([A-Za-z]+)"/g)].map((m) => m[1]!);
      if (quoted.filter((q) => names.has(q)).length >= 3) {
        const line = text.slice(0, match.index).split("\n").length;
        return `second field list at ${path.replace(/^.*\/src\//, "src/")}:${line}`;
      }
    }
  }
  return null;
}

describe("E1 · one field list", () => {
  const files = filesOf(UI_DIR).map((path) => ({ path, text: readFileSync(path, "utf8") }));

  it("src/modules/listings/ui writes no list of the unit's fields of its own", () => {
    expect(files.length).toBeGreaterThan(20);
    expect(secondListWrong(files)).toBeNull();
  });

  it("break: a second list of the unit's fields", () => {
    const bad = {
      path: "/x/src/modules/listings/ui/bad.ts",
      text: 'const A = 1;\nconst F = ["livingArea", "floor", "stack"];',
    };
    expect(secondListWrong([...files, bad])).toBe(
      "second field list at src/modules/listings/ui/bad.ts:2",
    );
  });
});

// ---- E6 · switching keeps values (record edit state) -------------------------------------------------------------------

function fakeApi() {
  const saved = new Map<string, Listing>();
  const writes: ListingChange[] = [];
  const api: DetailsEditApi = {
    write: async (id, change, at): Promise<WriteOutcome> => {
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

function Record({ api, data }: { api: DetailsEditApi; data: ListingRecordData }): ReactNode {
  return (
    <SessionRoles roles={["ListAgent"]}>
      <DetailsEditProvider api={api}>
        <ListingRecordFull view={listingView(ROW, HEADERS)} data={data} labels={LABELS} />
      </DetailsEditProvider>
    </SessionRoles>
  );
}

/** The attribute that names an input: the record's edit state, or the «Thêm căn» draft. */
type Place = "data-edit-field" | "data-draft-field";
const input = (key: string, at: Place = "data-edit-field") =>
  document.querySelector<HTMLInputElement>(`input[${at}="${key}"]`);
const trigger = (key: string, at: Place = "data-edit-field") =>
  document.querySelector<HTMLElement>(`[${at}="${key}"]`)!;
const startEdit = () =>
  act(async () =>
    fireEvent.click(document.querySelector<HTMLElement>('[data-slot="record-edit"]')!),
  );
const type = (key: string, text: string) =>
  act(async () => fireEvent.change(input(key)!, { target: { value: text } }));
const pressSave = () =>
  act(async () => fireEvent.click(document.querySelector('[data-slot="record-edit-save"]')!));

/** Picks the option named `name` in the select of `key`, as a person does. */
async function choose(key: string, name: string, at: Place = "data-edit-field") {
  await act(async () => fireEvent.click(trigger(key, at)));
  const option = await waitFor(() => {
    // Only the list this select opened: another select may offer the same words («Theo danh mục»).
    const list = document.getElementById(trigger(key, at).getAttribute("aria-controls") ?? "");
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

const DIRECTION = "Đông Nam";

interface Typed {
  livingArea: string | null;
  floor: string | null;
  direction: string | null;
}

/** What the edit state shows of the three values typed at the start; null where the input is not drawn. */
const typedNow = (at: Place = "data-edit-field"): Typed => ({
  livingArea: input("livingArea", at)?.value ?? null,
  floor: input("floor", at)?.value ?? null,
  direction:
    document.querySelector(`[${at}="directionFaces"] [data-slot="select-value"]`)?.textContent ??
    null,
});

/** What is wrong with the edit state after a switch, or null. `floorShown` says whether the kind shows Tầng. */
function switchWrong(now: Typed, floorShown: boolean, step: string): string | null {
  if (now.livingArea !== "72,5") return `area lost after ${step}`;
  if (now.direction !== DIRECTION) return `direction lost after ${step}`;
  if (floorShown && now.floor !== "12") return `floor lost after ${step}`;
  if (!floorShown && now.floor !== null) return `floor shown after ${step}`;
  return null;
}

/** What is wrong with the one change a save sent for a unit chosen as `kind`, or null (Hỏi-2 a). */
function savedWrong(writes: readonly ListingChange[], kind: UnitSubtype | null): string | null {
  if (writes.length !== 1) return `${writes.length} writes on one save`;
  const sent = (writes[0] as { unitAttributes?: Record<string, unknown> }).unitAttributes ?? {};
  for (const field of Object.keys(sent))
    if (!(fieldsFor(kind) as readonly string[]).includes(field))
      return `hidden field ${field} sent on save`;
  return null;
}

describe("E6 · switching keeps values (record edit state)", () => {
  it("Căn hộ → Nhà phố hides Tầng and keeps the rest; back to Căn hộ shows 12 again; the save leaves Tầng out", async () => {
    const { api, writes } = fakeApi();
    render(
      <Record
        api={api}
        data={recordOf("Condominium", { floor: null, livingArea: null, directionFaces: null })}
      />,
    );
    await startEdit();
    await type("livingArea", "72,5");
    await type("floor", "12");
    await choose("directionFaces", DIRECTION);
    expect(switchWrong(typedNow(), true, "typing")).toBeNull();

    await choose("propertySubType", WORDS.subTypes.Townhouse);
    expect(switchWrong(typedNow(), false, "Condominium → Townhouse")).toBeNull();
    expect(shownKeys(document.body)).not.toContain("Unit.floor");
    expect(shownKeys(document.body)).toContain("Unit.stories");

    await choose("propertySubType", WORDS.subTypes.Condominium);
    expect(switchWrong(typedNow(), true, "Townhouse → Condominium")).toBeNull();

    await choose("propertySubType", WORDS.subTypes.Townhouse);
    await pressSave();
    expect(savedWrong(writes, "LowRise")).toBeNull();
    const sent = (writes[0] as { unitAttributes?: Record<string, unknown> }).unitAttributes;
    expect(sent).toEqual({
      propertySubType: "Townhouse",
      livingArea: 72.5,
      directionFaces: DIRECTION,
    });
  });

  it("a unit of no kind: chưa rõ hides Tầng, Căn hộ brings all three back", async () => {
    const { api } = fakeApi();
    render(
      <Record
        api={api}
        data={recordOf(null, { floor: null, livingArea: null, directionFaces: null })}
      />,
    );
    await startEdit();
    expect(input("floor")).toBeNull();
    await choose("propertySubType", WORDS.subTypes.Condominium);
    await type("livingArea", "72,5");
    await type("floor", "12");
    await choose("directionFaces", DIRECTION);
    await choose("propertySubType", WORDS.sources.Catalog);
    expect(switchWrong(typedNow(), false, "Condominium → no kind")).toBeNull();
    await choose("propertySubType", WORDS.subTypes.Condominium);
    expect(switchWrong(typedNow(), true, "no kind → Condominium")).toBeNull();
  });

  it("own Căn hộ over a unit of no kind: «Theo danh mục» draws the set it saves by (S4 round 2)", async () => {
    const { api, writes } = fakeApi();
    const base = recordOf(null, { floor: null, bedroomsTotal: null });
    const listings = base.listings.map((l) => ({
      ...l,
      own: {
        ...l.own,
        propertySubType: "Condominium" as const,
        propertySubTypeSource: "Typed" as const,
      },
    }));
    render(<Record api={api} data={{ ...base, listings }} />);
    await startEdit();
    expect(input("floor"), "the own Căn hộ draws Tầng").not.toBeNull();
    await choose("propertySubType", WORDS.sources.Catalog);
    expect(input("floor"), "following a catalog of no kind draws no Tầng").toBeNull();
    await type("livingArea", "72,5");
    await pressSave();
    expect(savedWrong(writes, null)).toBeNull();
  });

  it("a wrong value typed in a field the chosen kind hides does not stop the save", async () => {
    const { api, writes } = fakeApi();
    render(<Record api={api} data={recordOf("Condominium")} />);
    await startEdit();
    await type("bedroomsTotal", "abc");
    await choose("propertySubType", WORDS.subTypes["Unimproved Land"]);
    await pressSave();
    expect(savedWrong(writes, "Land")).toBeNull();
  });

  it("break: a switch that drops the hidden value", () => {
    expect(
      switchWrong(
        { livingArea: "72,5", floor: "", direction: DIRECTION },
        true,
        "Townhouse → Condominium",
      ),
    ).toBe("floor lost after Townhouse → Condominium");
  });

  it("break: a save that sends the hidden field", () => {
    const change = {
      field: "record",
      unitAttributes: { propertySubType: "Townhouse", floor: "12" },
    };
    expect(savedWrong([change as unknown as ListingChange], "LowRise")).toBe(
      "hidden field floor sent on save",
    );
  });
});

// ---- E1 and E6 · the «Thêm căn» draft --------------------------------------------------------------------------------

/** A catalog unit the search found, of `subType`, with a value in every field (the draft reads these). */
function foundUnit(subType: string | null, extra: Partial<FoundUnit> = {}): FoundUnit {
  const kind = subtypeOf(subType);
  return {
    kind: "unit",
    unitKey: "k1",
    upi: "u1",
    unitNumber: "1206",
    buildingName: "S1.05",
    floor: "12",
    livingArea: 70,
    bedroomsTotal: 2,
    directionFaces: DIRECTION_VALUES[0]!,
    subdivisionName: "[MAU] DA1",
    ...KIND_VALUES,
    ...(kind ? { propertyType: TYPE_OF[kind] } : {}),
    ...extra,
    propertySubType: subType,
  } as FoundUnit;
}

/** The draft's unit rows as the unit slot draws them, over the one draft store. */
function DraftRows(): ReactNode {
  const draft = useDraft();
  return (
    <div data-slot="listing-unit">
      <DraftUnitFields draft={draft} labels={LABELS} building={!draft.manual} />
    </div>
  );
}

function openDraft(unit: FoundUnit | null) {
  resetDraft();
  act(() => updateDraft((s) => (unit ? chooseUnit(s, unit, "1206") : startManual(s, "X-01"))));
  render(<DraftRows />);
}

/** The set fields the record's edit state draws in its unit part, in its order. */
const editKeys = (): string[] =>
  [...document.querySelectorAll('[data-slot="record-edit-unit"] [data-field]')]
    .map((el) => el.getAttribute("data-field")!)
    .filter((key) => key !== "Unit.unitKind" && key !== "Listing.subdivisionName");

/** E1's three places, each drawn by the real component: the draft, the record as it reads, the record's edit state. */
async function threePlaces(subType: string | null) {
  openDraft(foundUnit(subType));
  const draft = shownKeys(document.body);
  cleanup();
  act(() => resetDraft());
  const record = shownKeys(openRecord(recordOf(subType)).root);
  cleanup();
  render(<Record api={fakeApi().api} data={recordOf(subType)} />);
  await startEdit();
  const edit = editKeys();
  cleanup();
  return { draft, record, edit };
}

describe("E1 · one field set (draft)", () => {
  afterEach(() => act(() => resetDraft()));

  it.each(KINDS)(
    "%s: the draft, the record and its edit state draw the same rows, in the model's order",
    async (subType, kind) => {
      const { draft, record, edit } = await threePlaces(subType);
      expect(draft).toEqual(unitSectionFields(kind).map(keyOf));
      expect(record).toEqual(draft);
      expect(edit, "the edit state").toEqual(draft);
    },
  );

  it("a fake set (two fields swapped, one dropped): all three places follow it", async () => {
    const sets = UNIT_FIELD_SETS as unknown as Record<string, string[]>;
    const real = [...sets["Apartment"]!];
    const before = unitSectionFields("Apartment").map(keyOf);
    const shown = unitSectionFields("Apartment").map(String);
    const [a, b, gone] = [shown[1]!, shown[2]!, shown[3]!];
    sets["Apartment"] = real.filter((f) => f !== gone).map((f) => (f === a ? b : f === b ? a : f));
    try {
      const want = unitSectionFields("Apartment").map(keyOf);
      expect(want, "the fake set differs from the model").not.toEqual(before);
      const { draft, record, edit } = await threePlaces("Condominium");
      expect(draft, "the draft").toEqual(want);
      expect(record, "the record").toEqual(want);
      expect(edit, "the edit state").toEqual(want);
    } finally {
      sets["Apartment"] = real;
    }
  });
});

describe("E6 · switching keeps values (draft)", () => {
  afterEach(() => act(() => resetDraft()));
  const at = "data-draft-field" as const;
  const typeDraft = (key: string, text: string) =>
    act(async () => fireEvent.change(input(key, at)!, { target: { value: text } }));

  it("Căn hộ → Nhà phố → Căn hộ keeps every value; «Lưu căn» sends only the town house's fields", async () => {
    openDraft(foundUnit("Condominium", { floor: null as never, livingArea: null as never }));
    await typeDraft("livingArea", "72,5");
    await typeDraft("floor", "12");
    await choose("directionFaces", DIRECTION, at);
    expect(switchWrong(typedNow(at), true, "typing")).toBeNull();
    await choose("propertySubType", WORDS.subTypes.Townhouse, at);
    expect(switchWrong(typedNow(at), false, "Condominium → Townhouse")).toBeNull();
    expect(shownKeys(document.body)).toContain("Unit.stories");
    await choose("propertySubType", WORDS.subTypes.Condominium, at);
    expect(switchWrong(typedNow(at), true, "Townhouse → Condominium")).toBeNull();

    await choose("propertySubType", WORDS.subTypes.Townhouse, at);
    const sent = draftUnitValues(readDraft());
    expect(sent).toEqual({
      ok: true,
      values: { propertySubType: "Townhouse", livingArea: 72.5, directionFaces: DIRECTION },
    });
    const body = requestOf(readDraft(), { code: "1206" }, sent.ok ? sent.values : {});
    expect(body.ok && body.body.unitAttributes).toEqual({
      propertySubType: "Townhouse",
      livingArea: 72.5,
      directionFaces: DIRECTION,
    });
  });

  it("a unit made by hand: chưa rõ, then Căn hộ, then chưa rõ and Căn hộ again keeps all three", async () => {
    openDraft(null);
    expect(input("floor", at)).toBeNull();
    await choose("propertySubType", WORDS.subTypes.Condominium, at);
    await typeDraft("livingArea", "72,5");
    await typeDraft("floor", "12");
    await choose("directionFaces", DIRECTION, at);
    await choose("propertySubType", WORDS.sources.Catalog, at);
    expect(switchWrong(typedNow(at), false, "Condominium → no kind")).toBeNull();
    await choose("propertySubType", WORDS.subTypes.Condominium, at);
    expect(switchWrong(typedNow(at), true, "no kind → Condominium")).toBeNull();
  });

  it("a wrong value in a field the kind shows stays under its input; one the kind hides does not stop the save", () => {
    act(() =>
      updateDraft((s) => ({
        ...chooseUnit(s, foundUnit("Condominium"), "1206"),
        unitValues: { floor: "tầng 0", bedroomsTotal: "abc" },
      })),
    );
    expect(draftUnitValues(readDraft()).ok).toBe(false);
    act(() =>
      updateDraft((s) => ({
        ...s,
        unitValues: { ...s.unitValues, propertySubType: "Unimproved Land", floor: "" },
      })),
    );
    expect(draftUnitValues(readDraft())).toEqual({
      ok: true,
      values: { propertySubType: "Unimproved Land" },
    });
  });
});

// ---- E3 · the draft of a pending unit shows the type the machine filled ---------------------------------------------

/** A pending unit the machine filled as `subType` from its row or project (Hỏi-4 a). */
const pendingUnit = (subType: string | undefined): FoundUnit => ({
  kind: "pending",
  pendingId: "p1",
  rawCode: "LK01-09",
  buildingText: "LK01",
  ...(subType ? { propertySubType: subType } : {}),
});

/** What is wrong with the type select of a draft before anyone presses, or null. */
function filledTypeWrong(shown: string | null, subType: string): string | null {
  const want = `${WORDS.sources.Catalog} · ${WORDS.subTypes[subType as keyof typeof WORDS.subTypes]}`;
  return shown === want
    ? null
    : `pending unit filled ${subType} reads «${shown}», expected «${want}»`;
}

/** What is wrong with the unit values a draft sends when the filled type was not touched, or null (Hỏi-4 a). */
const storedTypeWrong = (values: Readonly<Record<string, unknown>>): string | null =>
  "propertySubType" in values ? "machine-filled type stored as Typed" : null;

const typeShown = (): string | null =>
  document.querySelector(`[data-draft-field="propertySubType"] [data-slot="select-value"]`)
    ?.textContent ?? null;

describe("S4 round 2 · a draft save never stops without a word (0056 L3)", () => {
  afterEach(() => act(() => resetDraft()));

  it.each([
    ["bedroomsTotal", "99999999999"],
    ["livingArea", "9".repeat(400)],
  ] as const)(
    "%s %s, read but refused by the add door's rule, stays under its input",
    (field, typed) => {
      act(() =>
        updateDraft((s) => ({
          ...chooseUnit(s, foundUnit("Condominium"), "1206"),
          unitValues: { [field]: typed },
        })),
      );
      const sent = draftUnitValues(readDraft());
      expect(sent.ok, "the save stops").toBe(false);
      expect(sent.ok ? undefined : sent.errors[field], "a word under the input").toBeTruthy();
    },
  );
});

describe("E3 · the type the machine fills (draft)", () => {
  afterEach(() => act(() => resetDraft()));

  it("a pending unit filled as a town house reads the town house in its type box, and draws its rows", () => {
    openDraft(pendingUnit("Townhouse"));
    expect(filledTypeWrong(typeShown(), "Townhouse")).toBeNull();
    expect(shownKeys(document.body)).toContain("Unit.stories");
  });

  it("saving a pending unit with the filled type untouched sends no type: the record reads it again", () => {
    openDraft(pendingUnit("Townhouse"));
    const sent = draftUnitValues(readDraft());
    expect(sent.ok, "the draft's values read").toBe(true);
    expect(storedTypeWrong(sent.ok ? sent.values : { propertySubType: "unread" })).toBeNull();
    expect(storedTypeWrong({ propertySubType: "Townhouse" })).toBe(
      "machine-filled type stored as Typed",
    );
    // Positive control on the same draft (S4 round 2): a type chosen by hand is sent, so the check sees a type.
    act(() => updateDraft((s) => setUnitValue(s, "propertySubType", "Condominium")));
    const chosen = draftUnitValues(readDraft());
    expect(chosen.ok && "propertySubType" in chosen.values, "a chosen type is sent").toBe(true);
  });

  it("control: a pending unit the machine could not fill reads the catalog choice alone", () => {
    openDraft(pendingUnit(undefined));
    expect(typeShown()).toBe(WORDS.sources.Catalog);
  });

  it("break: the box without the filled type is named", () => {
    expect(filledTypeWrong(WORDS.sources.Catalog, "Townhouse")).toBe(
      `pending unit filled Townhouse reads «${WORDS.sources.Catalog}», expected «${WORDS.sources.Catalog} · ${WORDS.subTypes.Townhouse}»`,
    );
  });
});

describe("E9 · a missing field of the kind pressed in «Còn thiếu» (S4 round 1)", () => {
  it("Số tầng has no input: the record keeps reading and brings its line into view", async () => {
    const data = recordOf("Townhouse");
    const { stories: _none, ...unit } = data.unit;
    render(<Record api={fakeApi().api} data={{ ...data, unit }} />);
    const pressed = document.querySelector<HTMLElement>(
      '[data-slot="missing-part"][data-part="stories"]',
    );
    expect(pressed, "«Còn thiếu» names Số tầng").not.toBeNull();
    const line = document.querySelector<HTMLElement>('[data-field="Unit.stories"] dt')!;
    const seen = vi.spyOn(line, "scrollIntoView");
    await act(async () => fireEvent.click(pressed!));
    expect(
      document.querySelector('[data-record-mode="edit"]'),
      "no edit state for a field without an input",
    ).toBeNull();
    expect(seen, "the line of Số tầng comes into view").toHaveBeenCalled();
  });
});

// S4 round 5 (AC-7): the call mode's head counts the parts by the record's own rule, denominator included: the record
// reads «have/need» of completeness(), so the call head must read the same fraction, never a fixed «/5».
describe("E9 · the call head counts by the kind, as the record (S4 round 5)", () => {
  const CALL_LISTING = {
    id: "l-call",
    version: 1,
    listPrice: 3_000_000_000,
    feeInclusion: "Included" as const,
    originalEntryTimestamp: "2026-11-02T03:00:00Z",
  };
  afterEach(() => {
    leaveCallMode();
    vi.unstubAllGlobals();
  });
  it.each([
    { subType: "Condominium", need: 9 },
    { subType: "Townhouse", need: 9 },
    { subType: null, need: 6 },
  ])("$subType: the head reads have/need of the record", ({ subType, need }) => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) =>
        Response.json(
          String(input).includes("fee-schedule")
            ? { items: defaultFeeSchedule() }
            : { events: [], calls: [], startedOn: "02/11/2026", truncated: false },
        ),
      ),
    );
    const unit = recordOf(subType).unit;
    const record = completeness(CALL_LISTING, unit);
    expect(record.need, `the record's count of ${subType}`).toBe(need);
    enterCallMode(CALL_LISTING.id);
    const { Component } = RECORD_CALL_MODE;
    render(
      <Component
        listing={CALL_LISTING}
        unitName="[Toà] · A-01"
        w={(code) => label(code)}
        many={false}
        door={{ save: async () => ({ kind: "failed" }) as never }}
        now={() => new Date("2026-12-12T03:00:00Z")}
        unit={unit}
      />,
    );
    const head = document.querySelector('[data-slot="call-head"]')?.textContent ?? "";
    expect(head, `call head of ${subType}: ${head}`).toContain(`${record.have}/${record.need}`);
  });

  // G's ask on round 5: the words the head shows, read whole, for a full apartment and a unit of no kind missing one part.
  it.each([
    {
      name: "a full apartment reads 9/9 and names nothing missing",
      subType: "Condominium",
      listing: {},
      shown: () => "9/9",
      absent: "thiếu",
    },
    {
      name: "a unit of no kind with one listing part missing reads 4/6 and names the kind first",
      subType: null,
      listing: { occupantType: undefined },
      shown: () => `4/6 · thiếu ${label("PropertySubType")}, ${label("OccupantType")}`,
      absent: "/5",
    },
  ])("the call head says it: $name", ({ subType, listing, shown, absent }) => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) =>
        Response.json(
          String(input).includes("fee-schedule")
            ? { items: defaultFeeSchedule() }
            : { events: [], calls: [], startedOn: "02/11/2026", truncated: false },
        ),
      ),
    );
    const full = {
      ...CALL_LISTING,
      furnished: "Furnished" as const,
      legalStatus: "PinkBook" as const,
      financing: "Cash" as const,
      occupantType: "Owner" as const,
      ...listing,
    };
    enterCallMode(full.id);
    const { Component } = RECORD_CALL_MODE;
    render(
      <Component
        listing={full}
        unitName="[Toà] · A-01"
        w={(code) => label(code)}
        many={false}
        door={{ save: async () => ({ kind: "failed" }) as never }}
        now={() => new Date("2026-12-12T03:00:00Z")}
        unit={recordOf(subType).unit}
      />,
    );
    const head = document.querySelector('[data-slot="call-head"]')?.textContent ?? "";
    expect(head, `call head words: ${head}`).toContain(shown());
    expect(head, `call head words: ${head}`).not.toContain(absent);
  });
});
