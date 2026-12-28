// @vitest-environment jsdom
// Row DT-5 (du-an-cho-khop), Task 7, on the components: the project in the add-unit draft, in the unit record and in the
// tree of places. The search door is answered by the product's own rule; every write is read from what was sent. Pinned
// messages name the red side of the evals E2, E4, E6 and E7. The browser checks are tests/e2e-db/du-an-cho-khop.spec.ts.
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  sampleInventoryListings,
  sampleInventoryRows,
  sampleRecords,
} from "../src/app/(app)/inventory-sample-rows";
import { recordsOf } from "../src/app/(app)/inventory-view";
import type { GridRow } from "../src/components/candidate/data-region";
import { filterRows } from "../src/components/candidate/grid-view";
import type { WriteOutcome } from "../src/components/candidate/use-change";
import type { Listing } from "../src/generated/ontology";
import { label, searchProjectNames, type ProjectOption } from "../src/modules/company-config";
import { PROJECT_COPY } from "../src/modules/company-config/ui/copy";
import { SessionRoles } from "../src/modules/identity/ui";
import { applyChange, sampleId, type ListingChange } from "../src/modules/listings";
import { CELL_EDIT_COPY } from "../src/modules/listings/ui/cell-edit-copy";
import type { InventoryData, WaitingUnitRead } from "../src/modules/listings/inventory-data";
import type { Invalid } from "../src/modules/listings/save-door";
import type { FoundUnit } from "../src/modules/listings/unit-search-types";
import {
  DetailsEditProvider,
  ListingRecordFull,
  RECORD_COPY,
  listingView,
  type DetailsEditApi,
  type InventoryField,
  type ListingRecordData,
  type RecordLabels,
  type UnitAttributeWords,
} from "../src/modules/listings/ui";
import { geoFiltersFor, geoTree } from "../src/modules/listings/ui/geo-tree";
import { INVENTORY_FIELDS, inventoryColumns } from "../src/modules/listings/ui/inventory-rows";
import {
  chooseUnit,
  EMPTY_DRAFT,
  setText,
  startManual,
  typeCode,
} from "../src/modules/listings/ui/record-parts/draft-rules";
import {
  readDraft,
  resetDraft,
  updateDraft,
} from "../src/modules/listings/ui/record-parts/draft-state";
import { submitDraft } from "../src/modules/listings/ui/record-parts/draft-submit";
import { PLACE_COPY } from "../src/modules/listings/ui/place-copy";
import {
  suggestionText,
  type Suggestion,
} from "../src/modules/listings/ui/record-parts/draft-suggest";
import { openListingRefusal, projectOtherRefusal } from "../src/modules/listings/messages";
import { DraftUnit } from "../src/modules/listings/ui/record-parts/draft-unit";

const toastMock = vi.hoisted(() => vi.fn());
vi.mock("sonner", () => ({
  toast: Object.assign(toastMock, { error: vi.fn(), success: vi.fn() }),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

const MADE = label("CompanyMadeProject");
const KNOWN: ProjectOption[] = [
  { source: "catalog", subdivisionKey: "dong-mau", name: "Đồng Mẫu" },
  { source: "company", pendingSubdivisionId: "s-rach", name: "Khu Rạch Mẫu" },
];

/** Every request that is not a search, with its body. */
let writes: { url: string; body: Record<string, unknown> }[] = [];
/** How the add door answers. */
let added: () => Response;

beforeEach(() => {
  vi.useFakeTimers();
  writes = [];
  added = () => Response.json({ id: "l-1" }, { status: 201 });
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
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    const at = new URL(url, "http://x");
    if (at.pathname === "/api/v1/catalog/projects")
      return Promise.resolve(
        Response.json(searchProjectNames(at.searchParams.get("name") ?? "", KNOWN)),
      );
    if ((init?.method ?? "GET") === "GET")
      return Promise.resolve(Response.json({ code: "", units: [], near: [] }));
    writes.push({ url: at.pathname, body: JSON.parse(String(init?.body)) });
    return Promise.resolve(added());
  });
});
afterEach(() => {
  cleanup();
  act(() => resetDraft());
  toastMock.mockReset();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const wait = (ms = 400) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));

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

/** The project field inside `root`: the one combobox of the line of the project, read by the line, not by an id. */
const projectLine = () =>
  document.querySelector<HTMLElement>('[data-field="Listing.subdivisionName"]');
const projectInput = () => projectLine()?.querySelector<HTMLInputElement>("input") ?? null;
const needInput = (where: string): HTMLInputElement => {
  const input = projectInput();
  expect(input, `no project field in ${where}`).not.toBeNull();
  return input!;
};
/** Types a project the way a person does, and takes the row named `row` when one is given. */
async function typeProject(where: string, text: string, row?: string) {
  const input = needInput(where);
  fireEvent.focus(input);
  fireEvent.input(input, { target: { value: text }, inputType: "insertText" });
  await wait();
  if (row === undefined) return;
  const option = [...document.querySelectorAll<HTMLElement>("[role=option]")].find(
    (o) => o.textContent === row,
  );
  expect(option, `no row «${row}» under «${text}»`).toBeDefined();
  fireEvent.click(option!);
  await wait();
}
const errorUnderProject = () =>
  projectLine()?.querySelector('[data-slot="record-field-error"]')?.textContent ?? null;

// ---- The add-unit draft (E2, E4) -------------------------------------------------------------------------------------

const CATALOG_UNIT: FoundUnit = {
  kind: "unit",
  unitKey: "unt_mau",
  upi: "upi-mau",
  unitNumber: "S1.02-0912",
  buildingName: "S1.02",
  floor: "9",
  livingArea: 55,
  bedroomsTotal: 2,
  directionFaces: "North",
  propertySubType: "Condominium",
  subdivisionName: "Đồng Mẫu",
} as FoundUnit;
const pendingUnit = (project?: { name: string; source: "catalog" | "company" }): FoundUnit => ({
  kind: "pending",
  pendingId: "00000000-0000-4000-8000-0000000000aa",
  rawCode: "LK05-12",
  ...(project ? { project } : {}),
});

const step = (change: Parameters<typeof updateDraft>[0]) => act(async () => updateDraft(change));
async function openDraft(change: Parameters<typeof updateDraft>[0]) {
  render(
    <SessionRoles roles={["ListAgent"]}>
      <DraftUnit labels={LABELS} />
    </SessionRoles>,
  );
  await step(change);
}
const byHand = () => openDraft((s) => startManual(s, "LK05-12"));
async function save() {
  const open = vi.fn();
  await act(async () => submitDraft({ fetch: globalThis.fetch, online: () => true, open }));
  return open;
}
const sentUnit = () => writes.at(-1)?.body.unit as Record<string, unknown> | undefined;

describe("AC-1 · the project in the add-unit draft", () => {
  it.each([
    [
      "a project of the catalog",
      "dong mau",
      `Đồng Mẫu · ${label("InCatalog")}`,
      { subdivisionKey: "dong-mau" },
    ],
    [
      "one the company made",
      "khu rach",
      `Khu Rạch Mẫu · ${MADE}`,
      { pendingSubdivisionId: "s-rach" },
    ],
    ["a new one", "Khu Lạ", PROJECT_COPY.create("Khu Lạ"), { newSubdivisionName: "Khu Lạ" }],
  ])("%s goes with the add, and only with it", async (_, text, row, project) => {
    await byHand();
    await typeProject("the draft", text, row);
    expect(writes, `${writes.length} write before save, expected 0`).toEqual([]);
    const open = await save();
    expect(writes).toHaveLength(1);
    expect(sentUnit()).toEqual({ code: "LK05-12", project });
    expect(open).toHaveBeenCalledWith("l-1");
  });

  // Row DT-6 (Hỏi-2): a new unit has its project; the blank field says so instead of saving a unit nobody can place.
  it("the field may not stay blank: nothing is sent, and the field says why", async () => {
    await byHand();
    needInput("the draft");
    await save();
    expect(writes, "saved without a project").toEqual([]);
    expect(errorUnderProject()).toBe(PLACE_COPY.projectMissing());
  });

  it("words that are no project are asked about under the field, and nothing is sent", async () => {
    await byHand();
    await typeProject("the draft", "Khu Lạ");
    await save();
    expect(writes).toEqual([]);
    expect(errorUnderProject()).toBe(PLACE_COPY.projectMissing());
    expect(projectInput()!.value).toBe("Khu Lạ");
    await typeProject("the draft", "Khu Lạ", PROJECT_COPY.create("Khu Lạ"));
    expect(errorUnderProject(), "the sentence outlived the choice").toBeNull();
  });

  it("a save the server failed keeps the project and the price as typed", async () => {
    await byHand();
    await typeProject("the draft", "Khu Lạ", PROJECT_COPY.create("Khu Lạ"));
    await step((s) => setText(s, "price", "4,65 tỷ"));
    added = () => Response.json({ error: "server-error" }, { status: 500 });
    await save();
    expect(projectInput()?.value, "typed project lost after a failed save").toBe("Khu Lạ");
    expect(readDraft().price).toBe("4,65 tỷ");
    added = () => Response.json({ id: "l-2" }, { status: 201 });
    await save();
    expect(sentUnit()).toEqual({ code: "LK05-12", project: { newSubdivisionName: "Khu Lạ" } });
  });

  it("a project the server would not take is answered under the field, not under the code", async () => {
    await byHand();
    await typeProject("the draft", "dong mau", `Đồng Mẫu · ${label("InCatalog")}`);
    added = () => Response.json({ error: "invalid", why: "project-unknown" }, { status: 400 });
    await save();
    expect(errorUnderProject(), "the refused project has no sentence").toBe(
      PROJECT_COPY.refused["project-unknown"],
    );
    expect(readDraft().errors.code).toBeUndefined();
  });

  it("the unit of another project is named in the server's own sentence, under the field", async () => {
    await openDraft((s) => chooseUnit(s, pendingUnit(), "LK05-12"));
    await typeProject(
      "a waiting unit without a project",
      "dong mau",
      `Đồng Mẫu · ${label("InCatalog")}`,
    );
    const message = "LK05-12 đang ở dự án Khu Khác.";
    added = () =>
      Response.json({ error: "invalid", why: "project-other", message }, { status: 400 });
    await save();
    expect(errorUnderProject()).toBe(message);
    await step((s) => typeCode(s, "LK05-13"));
    expect(readDraft().errors.project, "the sentence about LK05-12 stays under LK05-13").toBe(
      undefined,
    );
  });

  it("the server's sentence names the project by the label the company gave it", () => {
    expect(projectOtherRefusal("LK05-12", label("Subdivision"), "Khu Khác")).toBe(
      "LK05-12 đang ở dự án Khu Khác.",
    );
    expect(projectOtherRefusal("LK05-12", "Khu đô thị", "Khu Khác")).toBe(
      "LK05-12 đang ở khu đô thị Khu Khác.",
    );
  });

  it("making the code by hand takes the sentence about the unit chosen before away", () => {
    const s = { ...EMPTY_DRAFT, errors: { project: "LK05-12 đang ở dự án Khu Khác." } };
    expect(startManual(s, "LK05-13").errors.project).toBeUndefined();
  });

  it("two waiting units of one code are told apart by their project in the list", () => {
    const line = (name: string) =>
      suggestionText({
        key: name,
        kind: "unit",
        unit: pendingUnit({ name, source: "company" }),
      } as Suggestion);
    expect(line("Khu X")).toContain("Khu X");
    expect(line("Khu Y")).not.toBe(line("Khu X"));
  });
});

describe("AC-1 · the project follows the unit chosen", () => {
  it("a catalog unit has its own: no field, and a project typed before is dropped", async () => {
    await byHand();
    await typeProject("the draft", "Khu Lạ", PROJECT_COPY.create("Khu Lạ"));
    await step((s) => chooseUnit(s, CATALOG_UNIT, "S1.02-0912"));
    expect(projectInput(), "project field open on a catalog unit").toBeNull();
    await save();
    expect(sentUnit()).toEqual({ upi: "upi-mau", code: "S1.02-0912" });
    await step((s) => startManual(s, "LK05-13"));
    expect(needInput("the draft again").value, "a dropped project came back").toBe("");
  });

  it.each([
    ["catalog", "Đồng Mẫu", false],
    ["company", "Khu Rạch Mẫu", true],
  ] as const)(
    "a waiting unit with a project (%s) shows it as read text",
    async (source, name, made) => {
      await openDraft((s) => chooseUnit(s, pendingUnit({ name, source }), "LK05-12"));
      expect(projectLine()?.textContent ?? "", "the waiting unit's project is not shown").toContain(
        name,
      );
      expect(projectInput(), "project field open on a unit that has one").toBeNull();
      expect(projectLine()!.textContent!.includes(MADE)).toBe(made);
      await save();
      expect(sentUnit()).toEqual({ pendingUnitId: "00000000-0000-4000-8000-0000000000aa" });
    },
  );

  it("a waiting unit without one takes it in the draft", async () => {
    await openDraft((s) => chooseUnit(s, pendingUnit(), "LK05-12"));
    await typeProject("a waiting unit without a project", "khu rach", `Khu Rạch Mẫu · ${MADE}`);
    await save();
    expect(sentUnit()).toEqual({
      pendingUnitId: "00000000-0000-4000-8000-0000000000aa",
      project: { pendingSubdivisionId: "s-rach" },
    });
  });
});

// ---- The unit record (E6, E7) ----------------------------------------------------------------------------------------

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
const LISTINGS = sampleInventoryListings();
const RECORDS = sampleRecords(NOW);
const OPEN = sampleId(1, 2);
const SOLD = sampleId(1, 9);

/** The record of one listing with its unit waiting for the catalog (`waiting`), or a catalog unit's when absent. */
function dataOf(id: string, name: string | null, waiting?: WaitingUnitRead): ListingRecordData {
  const data = RECORDS[id]!;
  return {
    ...data,
    unit: { ...data.unit, subdivisionName: name, ...(waiting ? { waiting } : {}) },
  } as ListingRecordData;
}

/** A write that keeps listings as the save door does; `why` is its refusal, `matched` says the save matched the unit. */
function fakeApi(answers: WriteOutcome[] = [], why: Invalid | null = null, matched = false) {
  const saved = new Map<string, Listing>();
  const sent: ListingChange[] = [];
  const api = {
    write: async (id, change, at) => {
      sent.push(change);
      const answer = answers.shift() ?? "saved";
      if (answer !== "saved") return answer;
      const next = applyChange(saved.get(id) ?? LISTINGS.find((l) => l.id === id)!, change, at);
      if (next.ok) saved.set(id, next.listing);
      return next.ok ? "saved" : "fault";
    },
    saved: (id) => saved.get(id),
    refusal: () => why,
    changed: () => {},
    tick: 0,
    matched: () => matched,
  } as DetailsEditApi & { matched: (id: string) => boolean };
  return { api, sent };
}

function openRecord(
  data: ListingRecordData,
  { api = fakeApi().api, role = "ListAgent", id = OPEN } = {} as {
    api?: DetailsEditApi;
    role?: string;
    id?: string;
  },
) {
  const tree: ReactNode = (
    <SessionRoles roles={[role as "ListAgent"]}>
      <DetailsEditProvider api={api}>
        <ListingRecordFull
          view={listingView(
            ROWS.find((r) => r.id === id)!,
            HEADERS,
          )}
          data={data}
          labels={LABELS}
        />
      </DetailsEditProvider>
    </SessionRoles>
  );
  return render(tree);
}
const editButton = () => document.querySelector<HTMLElement>('[data-slot="record-edit"]');
const startEdit = async () => {
  await act(async () => fireEvent.click(editButton()!));
  await wait(0);
};
const pressSave = async () => {
  await act(async () => fireEvent.click(document.querySelector('[data-slot="record-edit-save"]')!));
  await wait();
};

/**
 * «Lưu» after a price more than 20 percent away, then «Đổi giá» once: the record asks before it sends any part since row
 * gia-chua-ro-don-vi (AC-3, approved by the owner 2026-12-26). `sent` counts the requests so far.
 */
const pressSaveAsked = async (sent: () => number) => {
  const before = sent();
  await pressSave();
  const ask = document.querySelector('[data-slot="record-price-ask"]');
  expect(ask, "a big change of price was not asked about").not.toBeNull();
  expect(sent(), "a part was sent before the answer").toBe(before);
  const confirm = [...ask!.querySelectorAll("button")].find(
    (b) => b.textContent === CELL_EDIT_COPY.changePrice,
  );
  await act(async () => fireEvent.click(confirm!));
  await wait();
};
const typePrice = (text: string) =>
  act(async () =>
    fireEvent.change(document.querySelector('input[data-edit-field="listPrice"]')!, {
      target: { value: text },
    }),
  );
const undo = async () => {
  const [, options] = toastMock.mock.calls.at(-1)!;
  await act(async () => (options as { action: { onClick: () => void } }).action.onClick());
  await wait();
};
const CATALOG_OWN: WaitingUnitRead = { project: { subdivisionKey: "dong-mau" } };
const COMPANY_OWN: WaitingUnitRead = { project: { pendingSubdivisionId: "s-rach" } };

describe("AC-4 · the record says whose project it is", () => {
  it("«Sàn tự tạo» stands under a project the company made, and under no other", () => {
    openRecord(dataOf(OPEN, "Khu Rạch Mẫu", COMPANY_OWN));
    expect(projectLine()!.textContent).toContain("Khu Rạch Mẫu");
    expect(projectLine()!.textContent, "the company's project is not marked").toContain(MADE);
    for (const waiting of [CATALOG_OWN, {}, undefined]) {
      cleanup();
      openRecord(dataOf(OPEN, waiting === CATALOG_OWN ? "Đồng Mẫu" : null, waiting));
      expect(projectLine()!.textContent).not.toContain(MADE);
    }
  });

  it("the page gives the record of a waiting unit its project, and a catalog unit's none", () => {
    const listing = LISTINGS.find((l) => l.id === OPEN)!;
    const unit = { unitNumber: "LK05-12", buildingName: "", subdivisionName: "Khu Rạch Mẫu" };
    const data = (waiting: InventoryData["waiting"]) =>
      ({
        current: [listing],
        earlier: [],
        listingUnits: [{ listingId: OPEN, upi: "pending:1" }],
        units: [{ upi: "pending:1", ...unit }],
        keepers: {},
        waiting,
      }) as unknown as InventoryData;
    const read = (waiting: InventoryData["waiting"]) =>
      (recordsOf(data(waiting), NOW)[OPEN]!.unit as { waiting?: WaitingUnitRead }).waiting;
    expect(read({ "pending:1": COMPANY_OWN })).toEqual(COMPANY_OWN);
    expect(read({})).toBeUndefined();
  });
});

describe("AC-5 · the project changes in the record", () => {
  it("the field is open on a waiting unit only, with the name it has", async () => {
    openRecord(dataOf(OPEN, "Khu Rạch Mẫu", COMPANY_OWN));
    await startEdit();
    expect(needInput("the record of a waiting unit").value).toBe("Khu Rạch Mẫu");
    cleanup();
    openRecord(dataOf(OPEN, null, {}));
    await startEdit();
    expect(needInput("the record of a unit with no project").value).toBe("");
    cleanup();
    openRecord(dataOf(OPEN, "Đồng Mẫu"));
    await startEdit();
    expect(projectInput(), "project field open on catalog unit S1.02").toBeNull();
    expect(projectLine()!.textContent).toContain("Đồng Mẫu");
  });

  it("a unit Settings stopped using keeps its project as read text, still marked as the company's", async () => {
    openRecord(dataOf(OPEN, "Khu Rạch Mẫu", { ...COMPANY_OWN, retired: true }));
    await startEdit();
    expect(projectInput(), "project field open on a unit no longer in use").toBeNull();
    expect(projectLine()!.textContent).toContain("Khu Rạch Mẫu");
    expect(projectLine()!.textContent).toContain(MADE);
  });

  it("a space after the project's name is no change", async () => {
    const { api, sent } = fakeApi();
    openRecord(dataOf(OPEN, "Khu Rạch Mẫu", COMPANY_OWN), { api });
    await startEdit();
    await act(async () =>
      fireEvent.input(needInput("the record of a waiting unit"), {
        target: { value: "Khu Rạch Mẫu " },
        inputType: "insertText",
      }),
    );
    await wait();
    await pressSave();
    expect(sent).toEqual([]);
  });

  it("both rights open it: one who edits and may not assign, one who assigns and may not edit, and a sold listing read it", async () => {
    openRecord(dataOf(OPEN, "Khu Rạch Mẫu", COMPANY_OWN), { role: "TeamLead" });
    await startEdit();
    needInput("a team lead's record");
    cleanup();
    openRecord(dataOf(OPEN, "Khu Rạch Mẫu", COMPANY_OWN), { role: "BuyerAgent" });
    await startEdit();
    expect(projectInput(), "project field open for a buyer agent").toBeNull();
    expect(projectLine()!.textContent).toContain("Khu Rạch Mẫu");
    cleanup();
    openRecord(dataOf(OPEN, "Khu Rạch Mẫu", COMPANY_OWN), { role: "CompanyAdmin" });
    expect(projectLine()!.textContent).toContain("Khu Rạch Mẫu");
    expect(editButton(), "a company admin edits a listing").toBeNull();
    cleanup();
    openRecord(dataOf(SOLD, "Khu Rạch Mẫu", COMPANY_OWN), { id: SOLD });
    expect(projectLine()!.textContent).toContain("Khu Rạch Mẫu");
    expect(editButton()).toBeNull();
    expect(projectInput()).toBeNull();
  });

  it("the project alone, with the price, or taken off: one record change each; untouched it is not sent", async () => {
    const cases: [string, string | null, Record<string, unknown>][] = [
      ["dong mau", `Đồng Mẫu · ${label("InCatalog")}`, { project: { subdivisionKey: "dong-mau" } }],
      ["Khu Lạ", PROJECT_COPY.create("Khu Lạ"), { project: { newSubdivisionName: "Khu Lạ" } }],
      ["", null, { project: null }],
    ];
    for (const [text, row, want] of cases) {
      const { api, sent } = fakeApi();
      openRecord(dataOf(OPEN, "Khu Rạch Mẫu", COMPANY_OWN), { api });
      await startEdit();
      await typeProject("the record", text, row ?? undefined);
      await pressSave();
      expect(sent, `«${text}» sent ${sent.length} changes`).toEqual([{ field: "record", ...want }]);
      cleanup();
    }
    const { api, sent } = fakeApi();
    openRecord(dataOf(OPEN, "Khu Rạch Mẫu", COMPANY_OWN), { api });
    await startEdit();
    needInput("the record");
    await typePrice("5 tỷ");
    await pressSaveAsked(() => sent.length);
    expect(sent).toEqual([{ field: "record", listPrice: 5_000_000_000 }]);
  });

  it("the same project chosen again is no change", async () => {
    const { api, sent } = fakeApi();
    openRecord(dataOf(OPEN, "Khu Rạch Mẫu", COMPANY_OWN), { api });
    await startEdit();
    await typeProject("the record", "khu rach", `Khu Rạch Mẫu · ${MADE}`);
    await pressSave();
    expect(sent).toEqual([]);
    expect(document.querySelector('[data-slot="record-edit-foot"]')).toBeNull();
  });

  it("words that are no project are asked about under the field; nothing is sent", async () => {
    const { api, sent } = fakeApi();
    openRecord(dataOf(OPEN, null, {}), { api });
    await startEdit();
    await typeProject("the record", "Khu Lạ");
    await pressSave();
    expect(sent).toEqual([]);
    expect(errorUnderProject()).toBe(PROJECT_COPY.chooseOrBlank);
  });

  it("a save that failed keeps the words and says why", async () => {
    const { api } = fakeApi(["fault"]);
    openRecord(dataOf(OPEN, null, {}), { api });
    await startEdit();
    await typeProject("the record", "Khu Lạ", PROJECT_COPY.create("Khu Lạ"));
    await pressSave();
    expect(projectInput()?.value, "typed project lost after a failed save").toBe("Khu Lạ");
    expect(document.querySelector('[data-slot="record-edit-error"]')?.textContent).toBe(
      RECORD_COPY.editFailed("fault"),
    );
  });

  it.each([
    [
      { rule: "project-locked" },
      RECORD_COPY.projectLocked(label("Unit"), label("Catalog"), label("Subdivision")),
    ],
    [{ rule: "project", problem: "project-unknown" }, PROJECT_COPY.refused["project-unknown"]],
    [{ rule: "project", problem: "project-ambiguous" }, PROJECT_COPY.refused["project-ambiguous"]],
    [{ rule: "project", problem: "project-name" }, PROJECT_COPY.refused["project-name"]],
    [{ rule: "unit-open", unitNumber: "LK05-12" }, openListingRefusal("LK05-12")],
  ] as [Invalid, string][])(
    "a refusal of the project (%o) stands under its field",
    async (why, says) => {
      const { api } = fakeApi(["refused"], why);
      openRecord(dataOf(OPEN, null, {}), { api });
      await startEdit();
      await typeProject("the record", "dong mau", `Đồng Mẫu · ${label("InCatalog")}`);
      await pressSave();
      expect(errorUnderProject(), `${why.rule} said nowhere under the project`).toBe(says);
      expect(document.querySelector('[data-slot="record-edit-error"]')).toBeNull();
      expect(projectInput()!.value).toBe("Đồng Mẫu");
    },
  );

  it("«Hoàn tác» gives the project it had, none included", async () => {
    for (const [name, own, back] of [
      ["Khu Rạch Mẫu", COMPANY_OWN, { pendingSubdivisionId: "s-rach" }],
      [null, {}, null],
    ] as const) {
      const { api, sent } = fakeApi();
      openRecord(dataOf(OPEN, name, own), { api });
      await startEdit();
      await typeProject("the record", "dong mau", `Đồng Mẫu · ${label("InCatalog")}`);
      await pressSave();
      await undo();
      expect(sent.at(-1)).toEqual({ field: "record", project: back });
      cleanup();
    }
  });

  it("after a match «Hoàn tác» puts the price back and leaves the catalog's project alone", async () => {
    const before = LISTINGS.find((l) => l.id === OPEN)!.listPrice;
    const { api, sent } = fakeApi([], null, true);
    openRecord(dataOf(OPEN, null, {}), { api });
    await startEdit();
    await typePrice("5 tỷ");
    await typeProject("the record", "dong mau", `Đồng Mẫu · ${label("InCatalog")}`);
    await pressSaveAsked(() => sent.length);
    await undo();
    expect(sent.at(-1)).toEqual({ field: "record", listPrice: before });
    // The project alone matched the unit: there is nothing left to undo, so the toast offers nothing.
    cleanup();
    toastMock.mockReset();
    const alone = fakeApi([], null, true);
    openRecord(dataOf(OPEN, null, {}), { api: alone.api });
    await startEdit();
    await typeProject("the record", "dong mau", `Đồng Mẫu · ${label("InCatalog")}`);
    await pressSave();
    expect(alone.sent).toHaveLength(1);
    const [, options] = toastMock.mock.calls.at(-1)!;
    expect((options as { action?: unknown } | undefined)?.action).toBeUndefined();
  });

  it("leaving with only the project changed asks first", async () => {
    openRecord(dataOf(OPEN, null, {}));
    await startEdit();
    await typeProject("the record", "Khu Lạ", PROJECT_COPY.create("Khu Lạ"));
    await act(async () =>
      fireEvent.click(document.querySelector('[data-slot="record-edit-cancel"]')!),
    );
    await wait();
    expect(
      document.querySelector('[data-slot="record-leave"]'),
      "left with a changed project without asking",
    ).not.toBeNull();
  });
});

// ---- The tree of places (E6) -----------------------------------------------------------------------------------------

describe("AC-4 · a company project in the tree of places", () => {
  const COLUMNS = inventoryColumns(
    Object.fromEntries(INVENTORY_FIELDS.map((f) => [f, f])) as Record<InventoryField, string>,
  );
  const row = (id: string, project: string, building: string | null): GridRow => ({
    ...ROWS[0]!,
    id,
    "Listing.subdivisionName": project,
    "Listing.buildingName": building,
  });
  const opens = (rows: GridRow[], project: string) => {
    const tree = geoTree(rows, []);
    const node = tree.find((n) => n.name === project);
    if (!node) throw new Error(`tree has no project «${project}»`);
    const filters = geoFiltersFor(tree, [node.key]);
    return { count: node.count, ids: filterRows(rows, COLUMNS, filters).map((r) => r.id) };
  };

  it("has an entry that counts and opens its units, with a tower or without", () => {
    const rows = [
      row("a", "Khu Rạch Mẫu", "LK05"),
      row("b", "Khu Rạch Mẫu", null),
      row("c", "Đồng Mẫu", "LK05"),
      row("d", "Khu Lẻ Mẫu", null),
    ];
    expect(opens(rows, "Khu Rạch Mẫu")).toEqual({ count: 2, ids: ["a", "b"] });
    expect(opens(rows, "Khu Lẻ Mẫu")).toEqual({ count: 1, ids: ["d"] });
    expect(() => opens(rows, "Khu Không Có")).toThrow("tree has no project «Khu Không Có»");
  });

  it("a name with the tree's own separator opens exactly its units", () => {
    const rows = [
      row("a", "Khu A › Pha 2", "T1"),
      row("b", "Khu A › Pha 2", null),
      row("c", "Khu A ", "T1"),
      row("d", "Khu A", null),
      row("e", "Khu A›Pha 3", "T1"),
    ];
    expect(opens(rows, "Khu A › Pha 2")).toEqual({ count: 2, ids: ["a", "b"] });
    expect(opens(rows, "Khu A›Pha 3")).toEqual({ count: 1, ids: ["e"] });
    expect(opens(rows, "Khu A")).toEqual({ count: 2, ids: ["c", "d"] });
  });
});
