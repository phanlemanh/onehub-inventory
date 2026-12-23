// @vitest-environment jsdom
// Row DT-6 (them-can-theo-vi-tri) on the components: the three places a unit is added from (the draft, the inventory's add
// row, «Gắn sang căn khác»), the record that says why a place is locked, and the words of all of them. The doors are
// answered here with the shapes of unit-search-types.ts; every write is read from what was sent. The pinned sentences are
// the red sides of evals E4, E7 and E8. The browser checks are tests/e2e-db/them-can-theo-vi-tri.spec.ts.
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  sampleInventoryListings,
  sampleInventoryRows,
  sampleRecords,
} from "@/app/(app)/inventory-sample-rows";
import type { AddRowContext, GridRow } from "@/components/candidate/data-region";
import { LABELS } from "@/generated/labels";
import { label, searchProjectNames, type ProjectOption } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import { sampleId } from "@/modules/listings";
import {
  askListAgentMessage,
  openListingRefusal,
  projectOtherRefusal,
} from "@/modules/listings/messages";
import {
  DetailsEditProvider,
  ListingRecordFull,
  listingView,
  type DetailsEditApi,
  type InventoryField,
  type ListingRecordData,
  type RecordLabels,
} from "@/modules/listings/ui";
import { AddRow } from "@/modules/listings/ui/add-row";
import { ADD_ROW_COPY } from "@/modules/listings/ui/add-row-copy";
import { nextOnEnter } from "@/modules/listings/ui/add-row-state";
import { keeperSentence, PLACE_COPY } from "@/modules/listings/ui/place-copy";
import { DRAFT_COPY } from "@/modules/listings/ui/record-parts/draft-copy";
import { MoveToOtherUnitDialog, openMove } from "@/modules/listings/ui/record-parts/draft-move";
import { DraftOffer } from "@/modules/listings/ui/record-parts/draft-offer";
import { OpenRecordLink } from "@/modules/listings/ui/record-parts/draft-open-unit";
import { setText } from "@/modules/listings/ui/record-parts/draft-rules";
import { readDraft, resetDraft, updateDraft } from "@/modules/listings/ui/record-parts/draft-state";
import { submitInBrowser } from "@/modules/listings/ui/record-parts/draft-save";
import { submitDraft } from "@/modules/listings/ui/record-parts/draft-submit";
import { DraftUnit } from "@/modules/listings/ui/record-parts/draft-unit";
import type { FoundUnit, PlaceSearch, UnitSearch } from "@/modules/listings/unit-search-types";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
const share = vi.hoisted(() => vi.fn(async () => "da-mo"));
vi.mock("@/lib/share", async (original) => ({
  ...(await original<typeof import("@/lib/share")>()),
  openShare: share,
}));

const PROJECT: ProjectOption = { source: "catalog", subdivisionKey: "p1", name: "[MAU] Khu Một" };
const OTHER: ProjectOption = {
  source: "company",
  pendingSubdivisionId: "s1",
  name: "[MAU] Khu Hai",
};
const KEEPER = { name: "[Tên] A", self: false };

type CatalogFound = Extract<FoundUnit, { kind: "unit" }>;
const unit = (unitNumber: string, more: Partial<CatalogFound> = {}): FoundUnit => ({
  kind: "unit",
  unitKey: `k-${unitNumber}`,
  upi: `u-${unitNumber}`,
  unitNumber,
  buildingName: "S1.05",
  subdivisionName: PROJECT.name,
  propertySubType: "Condominium",
  ...more,
});
const waiting: FoundUnit = {
  kind: "pending",
  pendingId: "w1",
  rawCode: "S1.05-1502",
  buildingText: "S1.05",
  unitText: "1502",
  project: { name: PROJECT.name, source: "catalog" },
};

/** What the doors answer: codes and words by the text asked, the steps by project and tower. Anything else is empty. */
interface Doors {
  codes?: Record<string, Partial<UnitSearch>>;
  words?: Record<string, Partial<PlaceSearch>>;
  towers?: Record<string, string[]>;
  units?: Record<string, FoundUnit[]>;
  keepers?: UnitSearch["keepers"];
  add?: () => Response;
  search?: () => Promise<Response>;
}
let doors: Doors = {};
let writes: Record<string, unknown>[] = [];

function answer(url: string, init?: RequestInit): Promise<Response> {
  const at = new URL(url, "http://x");
  const q = (name: string) => at.searchParams.get(name);
  const json = (body: unknown) => Promise.resolve(Response.json(body));
  if ((init?.method ?? "GET") !== "GET") {
    writes.push(JSON.parse(String(init!.body)) as Record<string, unknown>);
    return Promise.resolve(
      doors.add?.() ?? Response.json({ id: "new-1", code: "S1.05-1260" }, { status: 201 }),
    );
  }
  if (at.pathname === "/api/v1/catalog/projects")
    return json(searchProjectNames(q("name") ?? "", [PROJECT, OTHER]));
  if (at.pathname !== "/api/v1/catalog/units") return json({});
  if (doors.search) return doors.search();
  const [code, text, project, building] = [q("code"), q("text"), q("project"), q("building")];
  const keepers = doors.keepers ?? {};
  if (code !== null) return json({ code, units: [], near: [], keepers, ...doors.codes?.[code] });
  if (text !== null)
    return json({
      text,
      projects: [],
      buildings: [],
      units: [],
      more: false,
      keepers,
      ...doors.words?.[text],
    });
  if (building === null) return json({ buildings: doors.towers?.[project!] ?? [] });
  return json({ units: doors.units?.[`${project}|${building}`] ?? [], keepers });
}

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: false });
  doors = {};
  writes = [];
  share.mockClear();
  vi.stubGlobal("fetch", vi.fn(answer));
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
  window.history.replaceState(null, "", "/inventory");
});
afterEach(() => {
  cleanup();
  act(() => resetDraft());
  vi.useRealTimers();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

const wait = (ms = 400) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const at = (slot: string) => document.querySelector<HTMLElement>(`[data-slot="${slot}"]`);
const input = (id: string) => document.getElementById(id) as HTMLInputElement;
async function type(field: HTMLInputElement, text: string) {
  fireEvent.focus(field);
  fireEvent.input(field, { target: { value: text }, inputType: "insertText" });
  await wait();
}
/** A press on an input, which opens its list with nothing typed. */
async function press(field: HTMLInputElement) {
  fireEvent.mouseDown(field);
  fireEvent.mouseUp(field);
  fireEvent.click(field);
  await wait();
}
const options = () => [...document.querySelectorAll<HTMLElement>("[role=option]")];
async function take(text: string) {
  const row = options().find((o) => o.textContent?.startsWith(text));
  expect(row, `no row «${text}» among ${options().map((o) => o.textContent)}`).toBeDefined();
  fireEvent.click(row!);
  await wait();
}

const RECORD_LABELS = {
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
  furnishedValues: {},
  occupantValues: {},
  propertyTypeValues: {
    Condominium: label("SubTypeCondominium"),
    Townhouse: label("SubTypeTownhouse"),
    "Single Family Residence": label("SubTypeSingleFamily"),
    "Unimproved Land": label("SubTypeLand"),
  },
  attributes: {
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
  },
} as unknown as RecordLabels;

const show = (tree: ReactNode) => render(<SessionRoles roles={["ListAgent"]}>{tree}</SessionRoles>);
const CTX: AddRowContext = {
  rowIds: new Set(),
  shownIds: new Set(),
  visibleFields: ["Listing.unitNumber"],
};
const addRow = (draftOnly = false) => (
  <AddRow ctx={CTX} draftOnly={draftOnly} onAdded={() => {}} onPasteBlock={() => {}} />
);
const rowInput = () => at("them-can-dong-trong")!.querySelector("input")!;
const draft = () => <DraftUnit labels={RECORD_LABELS} />;
/** The draft with the part that says why a save did not go through. */
const wholeDraft = () => (
  <>
    {draft()}
    <DraftOffer labels={RECORD_LABELS} />
  </>
);
const search = () => input("draft-unit-code");
const save = () =>
  act(async () => submitDraft({ fetch: globalThis.fetch, online: () => true, open: () => {} }));
const moving: DetailsEditApi = {
  write: async () => "saved",
  saved: () => undefined,
  refusal: () => null,
  changed: () => {},
  tick: 0,
} as unknown as DetailsEditApi;
async function openMoveDialog() {
  show(
    <DetailsEditProvider api={moving}>
      <MoveToOtherUnitDialog />
    </DetailsEditProvider>,
  );
  await act(async () => openMove({ listingId: "L-1", unitNumber: "S1.01-0101" }));
  await wait();
}
const closeMove = async () => {
  fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
  await wait();
};

describe("AC-1 · AC-4 · the draft points at a place", () => {
  it("project, tower, unit: each step lists what stands in the one before, and the unit is the one its code finds", async () => {
    const standing = unit("1260");
    doors = {
      words: { "khu mot": { projects: [PROJECT] } },
      towers: { "catalog:p1": ["S1.05", "S1.06"] },
      units: { "catalog:p1|S1.05": [standing, waiting] },
    };
    show(draft());
    await type(search(), "khu mot");
    await take(PROJECT.name);
    expect(input("draft-project").value).toBe(PROJECT.name);
    await press(input("draft-building-text"));
    expect(options().map((o) => o.textContent)).toEqual(["S1.05", "S1.06"]);
    await take("S1.05");
    await press(input("draft-unit-text"));
    expect(options()).toHaveLength(2);
    await take("1260");
    expect(readDraft()).toMatchObject({ chosen: { upi: "u-1260" }, code: "S1.05-1260" });
    expect(at("draft-place-text")!.textContent).toBe(`${PROJECT.name} › S1.05 › 1260`);
    expect(at("draft-place-badge")!.textContent).toBe(label("InCatalog"));
    expect(at("place-locked")!.textContent).toBe(PLACE_COPY.locked());
  });

  it("emptying the tower of a unit just picked leaves the three fields open and never brings that unit back", async () => {
    doors = {
      codes: { "S1.05-1260": { units: [unit("1260")] } },
      words: { "khu mot": { projects: [PROJECT] } },
      towers: { "catalog:p1": ["S1.05"] },
      units: { "catalog:p1|S1.05": [unit("1260")] },
    };
    show(draft());
    await type(search(), "khu mot");
    await take(PROJECT.name);
    await press(input("draft-building-text"));
    await take("S1.05");
    await press(input("draft-unit-text"));
    // The tower goes before the search of the picked unit's code answers.
    fireEvent.click(options()[0]!);
    expect(readDraft()).toMatchObject({ chosen: { upi: "u-1260" }, code: "S1.05-1260" });
    fireEvent.input(input("draft-building-text"), {
      target: { value: "" },
      inputType: "deleteContentBackward",
    });
    await wait();
    expect(readDraft(), "the old unit is back").toMatchObject({
      manual: true,
      chosen: null,
      code: "",
      buildingText: "",
      unitText: "",
    });
  });

  it("tower and number wait for the project; a number nobody has says it will wait, and is saved so", async () => {
    doors = { towers: { "catalog:p1": ["S1.05"] }, units: { "catalog:p1|S1.05": [unit("1260")] } };
    show(draft());
    await type(search(), "S1.05-1299");
    await take(PLACE_COPY.pointAt());
    for (const id of ["draft-building-text", "draft-unit-text"]) {
      expect(input(id).disabled).toBe(true);
      expect(input(id).placeholder).toBe(PLACE_COPY.projectFirst());
    }
    await type(input("draft-project"), "khu");
    await take(PROJECT.name);
    expect(input("draft-unit-text").disabled).toBe(false);
    expect(at("draft-place-badge")!.textContent).toBe(label("PendingUnit"));
    await save();
    expect(writes.map((w) => w.unit)).toEqual([
      {
        code: "S1.05-1299",
        buildingText: "S1.05",
        unitText: "1299",
        project: { subdivisionKey: "p1" },
      },
    ]);
  });

  it("the number of a unit that is there, typed by hand, is that unit and never a second one", async () => {
    doors = { towers: { "catalog:p1": ["S1.05"] }, units: { "catalog:p1|S1.05": [unit("1260")] } };
    show(draft());
    await type(search(), "S1.05-1299");
    await take(PLACE_COPY.pointAt());
    await type(input("draft-project"), "khu");
    await take(PROJECT.name);
    await type(input("draft-unit-text"), "01260");
    expect(readDraft().chosen).toMatchObject({ upi: "u-1260" });
    expect(input("draft-unit-text").value).toBe("01260");
    await save();
    expect(writes.map((w) => w.unit)).toEqual([{ upi: "u-1260", code: "S1.05-1260" }]);
  });
});

describe("AC-10 · «Thử lại» answers in the open list", () => {
  const failing = () => Promise.resolve(Response.json({}, { status: 500 }));
  const rowsNow = () => options().map((o) => o.textContent ?? "");

  it("the search and a step of the place ask again, and their rows come without another press", async () => {
    const words = { projects: [PROJECT], units: [unit("1260")] };
    doors = { words: { khu: words }, towers: { "catalog:p1": ["S1.05"] } };
    const answers = doors;
    doors = { ...answers, search: failing };
    show(draft());
    await type(search(), "khu");
    expect(rowsNow()).toEqual([DRAFT_COPY.retry, PLACE_COPY.pointAt()]);
    doors = answers;
    await take(DRAFT_COPY.retry);
    expect(search().value).toBe("khu");
    expect(
      rowsNow().some((r) => r.startsWith("S1.05-1260")),
      "the answer is not shown",
    ).toBe(true);
    // Any other row still closes the list.
    await take(PROJECT.name);
    expect(rowsNow()).toEqual([]);

    // The towers of another draft: failed, then asked again from their own list.
    cleanup();
    act(() => resetDraft());
    show(draft());
    await type(search(), "khu");
    doors = { ...answers, search: failing };
    await take(PROJECT.name);
    await press(input("draft-building-text"));
    expect(rowsNow()).toEqual([DRAFT_COPY.retry]);
    doors = answers;
    await take(DRAFT_COPY.retry);
    expect(rowsNow(), "the answer is not shown").toEqual(["S1.05"]);
  });
});

describe("AC-10 · «Thử lại» in the add row", () => {
  it("asks again and shows the rows in the list, without another key", async () => {
    const answers: Doors = { words: { khu: { projects: [PROJECT], units: [unit("1260")] } } };
    doors = { search: () => Promise.resolve(Response.json({}, { status: 500 })) };
    show(addRow());
    await type(rowInput(), "khu");
    doors = answers;
    await take(DRAFT_COPY.retry);
    expect(rowInput().value).toBe("khu");
    expect(
      options().some((o) => o.textContent?.startsWith("S1.05-1260")),
      "the answer is not shown",
    ).toBe(true);
    expect(writes).toEqual([]);
  });
});

describe("AC-10 · the cursor goes to the next step, and is never taken from who typed on", () => {
  const pickTower = async () => {
    doors = {
      words: {
        khu: { buildings: [{ name: "S1.05", project: PROJECT }] },
        sao: { units: [unit("1260")] },
      },
    };
    show(draft());
    search().focus();
    await type(search(), "khu");
    // The row is pressed and the next frame has not come yet.
    fireEvent.click(options().find((o) => o.textContent?.startsWith("S1.05"))!);
  };

  it("a tower picked puts it in the number", async () => {
    await pickTower();
    await wait();
    expect(document.activeElement).toBe(input("draft-unit-text"));
  });

  it("words typed before that keep it, and their answer is shown", async () => {
    await pickTower();
    fireEvent.input(search(), { target: { value: "sao" }, inputType: "insertText" });
    await wait();
    expect(document.activeElement, "the cursor was taken away").toBe(search());
    expect(options().map((o) => o.textContent ?? "")[0]).toMatch(/^S1\.05-1260/);
  });
});

describe("AC-10 · the cursor after an answer stays with who went on", () => {
  /** Another control the person turned to while the answer was on its way. */
  const elsewhere = () => {
    const other = document.createElement("input");
    document.body.append(other);
    other.focus();
    return other;
  };
  const late = () => {
    let answer = (_: Response) => {};
    const reply = new Promise<Response>((done) => (answer = done));
    return { reply, answer };
  };
  const addInRow = async (then: () => HTMLElement | null) => {
    const { reply, answer } = late();
    doors = { codes: { "S1.05-1260": { units: [unit("1260")] } }, add: () => reply as never };
    show(addRow());
    rowInput().focus();
    await type(rowInput(), "S1.05-1260");
    fireEvent.keyDown(rowInput(), { key: "Enter" });
    await wait(10);
    const there = then();
    answer(Response.json({ id: "new-1", code: "S1.05-1260" }, { status: 201 }));
    await wait();
    expect(at("them-can-dong-trong")!.textContent).toContain(ADD_ROW_COPY.added("S1.05-1260"));
    return there;
  };

  it("the add row keeps it for the next code, and leaves it with a person who went elsewhere", async () => {
    await addInRow(() => null);
    expect(document.activeElement).toBe(rowInput());
    cleanup();
    const other = await addInRow(elsewhere);
    expect(document.activeElement, "the cursor was taken away").toBe(other);
    other!.remove();
  });

  it("a refused save puts it on the line that says why, unless the person went on", async () => {
    const draftPanel = () => (
      <div data-slot="record-panel" data-record-mode="draft">
        {wholeDraft()}
      </div>
    );
    const moved: (HTMLElement | null)[] = [];
    for (const typesOn of [false, true]) {
      show(draftPanel());
      input("draft-list-price").focus();
      await act(async () => submitInBrowser(() => {}, false));
      if (typesOn)
        fireEvent.input(input("draft-list-price"), {
          target: { value: "5" },
          inputType: "insertText",
        });
      await wait();
      moved.push(document.activeElement as HTMLElement);
      expect(document.activeElement?.id, "the cursor was taken away").toBe(
        typesOn ? "draft-list-price" : "draft-unit-code",
      );
      cleanup();
      act(() => resetDraft());
    }
    expect(moved).toHaveLength(2);
  });
});

describe("AC-5 · what the door says of a chosen waiting unit", () => {
  it("the unit that stands at its place already is named under the unit, and what was chosen stays", async () => {
    const message = PLACE_COPY.standsThere("S1.05-0701");
    expect(message).toBe("Ở vị trí này đã có căn S1.05-0701. Tìm và chọn căn ấy, hoặc sửa dự án.");
    const loose: FoundUnit = { kind: "pending", pendingId: "w2", rawCode: "Goc-7A" };
    doors = {
      codes: { "Goc-7A": { units: [loose] } },
      add: () =>
        Response.json({ error: "invalid", why: "place-standing", message }, { status: 400 }),
    };
    show(draft());
    await type(search(), "Goc-7A");
    await type(input("draft-project"), "khu");
    await take(PROJECT.name);
    await save();
    expect(writes).toHaveLength(1);
    expect(document.body.textContent, "the unit that stands there is not named").toContain(message);
    expect(readDraft().chosen).toMatchObject({ pendingId: "w2" });
  });
});

describe("AC-5 · what a missing part says", () => {
  it("a number is asked for only once its field is on", async () => {
    show(draft());
    await type(search(), "khu");
    await take(PLACE_COPY.pointAt());
    await save();
    expect(readDraft().errors, "a field that is off asks for its number").toEqual({
      project: PLACE_COPY.projectMissing(),
    });
    await type(input("draft-project"), "khu");
    await take(PROJECT.name);
    // «khu» in the search input is words, not a number.
    await save();
    expect(readDraft().errors).toEqual({ unitText: PLACE_COPY.unitMissing() });
    expect(writes).toEqual([]);
  });

  it("a unit of the catalog in no row is found under the tower its code says", async () => {
    const alone = unit("07", { buildingName: undefined, propertySubType: "Townhouse" } as never);
    doors = { units: { "catalog:p1|LK09": [alone] } };
    show(draft());
    await type(search(), "LK09-07");
    await take(PLACE_COPY.pointAt());
    await type(input("draft-project"), "khu");
    await take(PROJECT.name);
    expect(readDraft().chosen, "the screen says it waits").toMatchObject({ upi: "u-07" });
    expect(at("draft-place-badge")!.textContent).toBe(label("InCatalog"));
  });
});

describe("AC-10 · an answer does not open the list of an input already left", () => {
  it.each(["draft-unit-code", "draft-unit-text"])("%s", async (id) => {
    doors = { towers: { "catalog:p1": ["S1.05"] }, units: { "catalog:p1|S1.05": [unit("1260")] } };
    show(draft());
    if (id === "draft-unit-text") {
      await type(search(), "S1.05-1299");
      await take(PLACE_COPY.pointAt());
      await type(input("draft-project"), "khu");
      fireEvent.click(options().find((o) => o.textContent?.startsWith(PROJECT.name))!);
    }
    const lists = () => document.querySelectorAll("[role=listbox]").length;
    fireEvent.focus(input(id));
    fireEvent.input(input(id), { target: { value: "1298" }, inputType: "insertText" });
    fireEvent.blur(input(id));
    await wait();
    expect(lists(), "the list opened after the person left").toBe(0);
    // Typed again, it opens as before.
    await type(input(id), "1297");
    expect(lists()).toBe(1);
  });
});

describe("AC-2 · nothing is settled for the person", () => {
  const lowRise = (n: number): UnitSearch => ({
    code: "LK01-05",
    units: [],
    near: [],
    lowRise: Array.from({ length: n }, (_, i) =>
      unit("05", { upi: `low-${i}`, buildingName: "LK01", propertySubType: "Townhouse" }),
    ),
  });
  const enter = (result: UnitSearch) =>
    nextOnEnter({
      typed: result.code,
      result,
      resultFor: result.code,
      picked: null,
      draftOnly: false,
      busy: false,
    });

  it("Enter adds the one unit of a full code; a low-rise code without its project opens the draft", () => {
    expect(enter({ code: "S1.05-1260", units: [unit("1260")], near: [] })).toEqual({
      kind: "post",
      unit: { upi: "u-1260" },
    });
    for (const n of [1, 2])
      expect(enter(lowRise(n)).kind, "chosen without being asked").toBe("draft");
  });

  it("the draft lists a low-rise code's units with their projects and chooses none", async () => {
    doors = { codes: { "LK01-05": lowRise(1) } };
    show(draft());
    await type(search(), "LK01-05");
    expect(readDraft().chosen, "chosen without being asked").toBeNull();
    expect(options().map((o) => o.dataset.suggestion)).toEqual(["unit", "place"]);
    expect(options()[0]!.textContent).toContain(PROJECT.name);
  });
});

describe("AC-1 · the add row and the move dialog find by place", () => {
  it("a tower picked in the add row opens the draft at that tower, and a price already typed stays", async () => {
    doors = {
      words: { "s1.05": { buildings: [{ name: "S1.05", project: PROJECT }] } },
      towers: { "catalog:p1": ["S1.05"] },
    };
    show(
      <>
        {addRow()}
        {draft()}
      </>,
    );
    await act(async () => updateDraft((s) => setText(s, "price", "4 tỷ")));
    await type(rowInput(), "s1.05");
    await take("S1.05");
    expect(new URLSearchParams(window.location.search).get("them")).toBe("1");
    expect(readDraft()).toMatchObject({ manual: true, buildingText: "S1.05", price: "4 tỷ" });
    expect(input("draft-project").value).toBe(PROJECT.name);
    expect(writes).toEqual([]);
  });

  it("the move lists units of the catalog only: no project, no tower, no place to point at", async () => {
    doors = {
      words: {
        "s1.05": {
          projects: [PROJECT],
          buildings: [{ name: "S1.05", project: PROJECT }],
          units: [unit("1260"), waiting],
        },
      },
    };
    await openMoveDialog();
    await type(input("move-unit-code"), "s1.05");
    expect(options().map((o) => o.dataset.suggestion)).toEqual(["unit"]);
    await take("S1.05-1260");
    expect(at("draft-place-text")!.textContent).toBe(`${PROJECT.name} › S1.05 › 1260`);
    await closeMove();
  });
});

describe("AC-7 · who keeps an open unit", () => {
  const taken = unit("1260", { openListingId: "L-9" });
  const CODE = "S1.05-1260";
  const kept = (keeper: typeof KEEPER | null): Doors => ({
    codes: { [CODE]: { units: [taken] } },
    keepers: keeper ? { "L-9": keeper } : {},
  });
  const expectNamed = (text: string | null | undefined) =>
    expect(text ?? "", "nobody is named").toContain("[Tên] A đang giữ.");
  const errorOf = (field: string) =>
    document.querySelector(`[data-field="${field}"] [data-slot="record-field-error"]`)?.textContent;

  it("somebody else, the person who asks, nobody, and an answer that did not say", () => {
    expect([KEEPER, { name: "[Tên] B", self: true }, null, undefined].map(keeperSentence)).toEqual([
      "[Tên] A đang giữ.",
      "Bạn đang giữ.",
      "Chưa ai giữ.",
      null,
    ]);
  });

  it("kept by somebody else: the draft names them, and asking opens the share sheet and sends nothing", async () => {
    doors = kept(KEEPER);
    show(draft());
    await type(search(), CODE);
    expect(errorOf("Listing.unitNumber")).toContain(openListingRefusal(CODE));
    expectNamed(errorOf("Listing.unitNumber"));
    expect(() => expectNamed(openListingRefusal(CODE))).toThrow("nobody is named");
    expect(at("draft-open-record")!.getAttribute("href")).toContain("L-9");
    fireEvent.click(at("draft-ask-list-agent")!);
    expect(share).toHaveBeenCalledTimes(1);
    expect((share.mock.calls as unknown[][])[0]![0]).toEqual(
      askListAgentMessage(
        { id: "L-9", unitNumber: "1260", buildingName: "S1.05" },
        label("Unit"),
        window.location.origin,
      ),
    );
    await wait();
    expect(writes).toEqual([]);
  });

  it.each([
    ["the person who asks", { name: "[Tên] B", self: true }, "Bạn đang giữ."],
    ["nobody", null, "Chưa ai giữ."],
  ])("kept by %s: said, and there is nobody to ask", async (_, keeper, said) => {
    doors = kept(keeper);
    show(draft());
    await type(search(), CODE);
    expect(errorOf("Listing.unitNumber")).toContain(said);
    expect(at("draft-open-record")).not.toBeNull();
    expect(at("draft-ask-list-agent")).toBeNull();
  });

  it("a refused save names the keeper the door gave, nobody when it gave none, and claims nothing without a listing", async () => {
    const refused = openListingRefusal(CODE);
    for (const [answer, sentence] of [
      [{ listingId: "L-9", keeper: KEEPER }, `${refused} [Tên] A đang giữ.`],
      [{ listingId: "L-9" }, `${refused} Chưa ai giữ.`],
      [{}, refused],
    ] as const) {
      doors = {
        codes: { [CODE]: { units: [unit("1260")] } },
        add: () =>
          Response.json({ error: "conflict", message: refused, ...answer }, { status: 409 }),
      };
      show(draft());
      await type(search(), CODE);
      await save();
      expect(errorOf("Listing.unitNumber")).toBe(sentence);
      cleanup();
      act(() => resetDraft());
    }
  });

  it("the add row and the move dialog name the same keeper", async () => {
    doors = {
      ...kept(KEEPER),
      add: () =>
        Response.json({ error: "conflict", listingId: "L-9", keeper: KEEPER }, { status: 409 }),
    };
    show(addRow());
    await type(rowInput(), CODE);
    fireEvent.keyDown(rowInput(), { key: "Escape" });
    await wait();
    fireEvent.keyDown(rowInput(), { key: "Enter" });
    await wait();
    expectNamed(document.querySelector('[data-state="da-co-tin"]')?.textContent);
    cleanup();
    await openMoveDialog();
    await type(input("move-unit-code"), CODE);
    expectNamed(errorOf("Listing.unitNumber"));
    expect(at("draft-ask-list-agent")).toBeNull();
    await closeMove();
  });
});

describe("AC-7 · the two ways on look like one pair", () => {
  // A link drawn as a button takes its classes by hand: two border colours left side by side show no border in light.
  it("the link to the open record has the border of the button beside it", () => {
    const { container } = render(<OpenRecordLink listingId="L-9" asButton />);
    const classes = container.querySelector("a")!.className.split(" ");
    expect(classes, "the button's own border").toContain("border-border");
    expect(classes, "a clear border over it").not.toContain("border-transparent");
  });
});

describe("AC-6 · the record says why the place is locked", () => {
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
  const ID = sampleId(1, 2);
  const row = (sampleInventoryRows() as GridRow[]).find((r) => r.id === ID)!;
  const data = sampleRecords(new Date("2026-12-20T03:00:00Z"))[ID]!;

  it.each([
    ["a unit of the catalog", undefined, 1],
    ["a unit that waits", {}, 0],
  ])("%s, while the record is edited", async (_, waits, times) => {
    expect(sampleInventoryListings().some((l) => l.id === ID)).toBe(true);
    show(
      <DetailsEditProvider api={moving}>
        <ListingRecordFull
          view={listingView(row, HEADERS)}
          data={
            {
              ...data,
              unit: { ...data.unit, ...(waits ? { waiting: waits } : {}) },
            } as ListingRecordData
          }
          labels={RECORD_LABELS}
        />
      </DetailsEditProvider>,
    );
    expect(document.querySelectorAll('[data-slot="place-locked"]')).toHaveLength(0);
    await act(async () => fireEvent.click(at("record-edit")!));
    await wait();
    const said = [...document.querySelectorAll('[data-slot="place-locked"]')];
    expect(said.map((s) => s.textContent)).toEqual(Array(times).fill(PLACE_COPY.locked()));
    // The sentence is no field of the unit: the record's set of fields stays the model's.
    expect(said.every((s) => s.closest("[data-field]") === null)).toBe(true);
  });
});

/** Every word on the page a person reads or hears: text, hints, names. */
const words = (): string =>
  [
    document.body.textContent ?? "",
    ...[...document.querySelectorAll("[placeholder],[aria-label]")].flatMap((e) => [
      e.getAttribute("placeholder") ?? "",
      e.getAttribute("aria-label") ?? "",
    ]),
  ].join(" | ");
const expectNewWord = (text: string) =>
  expect(/mã căn/iu.test(text.normalize("NFC")), `the old word is back: ${text}`).toBe(false);

describe("AC-8 · the word is Căn", () => {
  const CODE = "S1.05-1260";
  const fail = () => Promise.resolve(Response.json({}, { status: 500 }));
  const never = () => new Promise<Response>(() => {});
  const found: Doors = {
    words: {
      khu: {
        projects: [PROJECT],
        buildings: [{ name: "S1.05", project: PROJECT }],
        units: [unit("1260")],
        more: true,
      },
    },
  };
  const near: Doors = { codes: { [CODE]: { near: [{ ...unit("1261"), code: "S1.05-1261" }] } } };
  const one: Doors = { codes: { [CODE]: { units: [unit("1260")] } } };
  const waits: Doors = { codes: { [CODE]: { units: [waiting] } } };
  const taken: Doors = {
    codes: { [CODE]: { units: [unit("1260", { openListingId: "L-9" })] } },
    keepers: { "L-9": KEEPER },
  };
  const refused = (body: object, status = 400): Doors => ({
    ...one,
    add: () => Response.json(body, { status }),
  });
  const inDraft = (text: string, then?: () => Promise<unknown>) => async () => {
    show(wholeDraft());
    if (text) await type(search(), text);
    await then?.();
  };
  const place = () => take(PLACE_COPY.pointAt());
  const inRow =
    (text: string, enter = false) =>
    async () => {
      show(addRow());
      if (text) await type(rowInput(), text);
      if (!enter) return;
      fireEvent.keyDown(rowInput(), { key: "Escape" });
      fireEvent.keyDown(rowInput(), { key: "Enter" });
      await wait();
    };
  const inMove = (text: string, then?: () => Promise<unknown>) => async () => {
    await openMoveDialog();
    if (text) await type(input("move-unit-code"), text);
    await then?.();
  };
  const pressMove = async () => {
    const buttons = [...document.querySelectorAll("button")].filter(
      (b) => b.textContent === DRAFT_COPY.moveToOtherUnit(label("Unit")),
    );
    fireEvent.click(buttons.at(-1)!);
    await wait();
  };

  /**
   * The states each of the three places has, written from the contract's table «Chỗ nào có gì», each with the words only
   * that state shows: a state that was not reached is not read.
   */
  const STATES: readonly [
    name: string,
    doors: Doors,
    draw: () => Promise<unknown>,
    shows: string,
  ][] = [
    ["draft: empty", {}, inDraft(""), PLACE_COPY.searchHint()],
    ["draft: saved empty", {}, inDraft("", save), DRAFT_COPY.codeEmpty()],
    ["draft: searching", { search: never }, inDraft("khu", () => wait(1500)), DRAFT_COPY.searching],
    ["draft: search failed", { search: fail }, inDraft("khu"), DRAFT_COPY.searchFailed],
    ["draft: found by words", found, inDraft("khu"), PLACE_COPY.more],
    ["draft: near codes", near, inDraft(CODE), label("IsThisTheUnit")],
    ["draft: no such unit", {}, inDraft(CODE), DRAFT_COPY.notInCatalog(CODE)],
    ["draft: catalog unit", one, inDraft(CODE), PLACE_COPY.locked()],
    ["draft: waiting unit", waits, inDraft(CODE), label("PendingUnit")],
    ["draft: unit already listed", taken, inDraft(CODE), keeperSentence(KEEPER)!],
    ["draft: three fields", {}, inDraft(CODE, place), PLACE_COPY.projectFirst()],
    [
      "draft: three fields, nothing filled",
      {},
      inDraft("khu", async () => (await place(), save())),
      PLACE_COPY.projectMissing(),
    ],
    ["draft: no unit chosen", {}, inDraft(CODE, save), DRAFT_COPY.notChosen()],
    [
      "draft: gone",
      refused({ error: "gone" }, 404),
      inDraft(CODE, save),
      DRAFT_COPY.saveFailed("gone"),
    ],
    [
      "draft: in the catalog",
      refused({ why: "unit-in-catalog" }),
      inDraft(CODE, save),
      DRAFT_COPY.unitInCatalog(),
    ],
    [
      "draft: several there",
      refused({ why: "place-several" }),
      inDraft(CODE, save),
      PLACE_COPY.several(),
    ],
    ["draft: code refused", refused({ why: "code" }), inDraft(CODE, save), DRAFT_COPY.codeRefused],
    ["row: empty", {}, inRow(""), ADD_ROW_COPY.placeholder()],
    ["row: found by words", found, inRow("khu"), PLACE_COPY.more],
    ["row: no such unit", {}, inRow(CODE), DRAFT_COPY.notInCatalog(CODE)],
    ["row: added", one, inRow(CODE, true), ADD_ROW_COPY.added(CODE)],
    [
      "row: already listed",
      { ...taken, ...refused({ error: "conflict" }, 409) },
      inRow(CODE, true),
      ADD_ROW_COPY.alreadyListed(),
    ],
    ["row: failed", refused({}, 500), inRow(CODE, true), ADD_ROW_COPY.failed(false)],
    ["move: empty", {}, inMove(""), DRAFT_COPY.moveNow("S1.01-0101")],
    ["move: found by words", found, inMove("khu"), PLACE_COPY.more],
    ["move: no such unit", {}, inMove(CODE), DRAFT_COPY.notInCatalog(CODE)],
    ["move: none chosen", {}, inMove("", pressMove), DRAFT_COPY.moveMissing()],
    ["move: unit chosen", one, inMove(CODE), PLACE_COPY.locked()],
    ["move: unit already listed", taken, inMove(CODE), keeperSentence(KEEPER)!],
  ];

  it("no place to add a unit says «mã căn», in any of its states", async () => {
    let ran = 0;
    for (const [name, answers, draw, shows] of STATES) {
      doors = answers;
      await draw();
      const said = words();
      expect(said, `${name}: this state was not reached`).toContain(shows);
      expectNewWord(`${name}: ${said}`);
      if (name.startsWith("move")) await closeMove();
      cleanup();
      act(() => resetDraft());
      window.history.replaceState(null, "", "/inventory");
      ran += 1;
    }
    expect(ran).toBe(29);
    // The check can fail, in either case of the word.
    for (const old of ["Mã căn", "Gõ mã căn."])
      expect(() => expectNewWord(old)).toThrow("the old word is back");
  });

  it("the search input is named «Căn», and its hint says a code, a project and a tower will do", async () => {
    show(draft());
    expect(document.querySelector('label[for="draft-unit-code"]')?.textContent).toBe(label("Unit"));
    const hints = [search().placeholder];
    cleanup();
    show(addRow());
    hints.push(rowInput().placeholder);
    cleanup();
    await openMoveDialog();
    expect(document.querySelector('label[for="move-unit-code"]')?.textContent).toBe(label("Unit"));
    hints.push(input("move-unit-code").placeholder);
    await closeMove();
    for (const hint of hints)
      for (const word of ["mã", label("Subdivision"), label("Building")])
        expect(hint.toLowerCase()).toContain(word.toLowerCase());
  });

  it("what the add door itself writes says «căn» or the code, never the old word", () => {
    for (const said of [
      openListingRefusal(CODE),
      projectOtherRefusal(CODE, label("Subdivision"), OTHER.name),
    ])
      expectNewWord(said);
    expect(LABELS.Unit.pref).toBe("Căn");
  });
});
