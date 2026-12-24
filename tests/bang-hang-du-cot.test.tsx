// @vitest-environment jsdom
// Row 3i (_acceptance/bang-hang-du-cot): filtering and sorting the three new inventory columns. The case names are the
// ones rang/chay.sh counts; each case also runs its own broken twin.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { ColumnFilterCell } from "@/components/candidate/column-filter-cell";
import { typedColumn, type TypedColumn } from "@/components/candidate/column-kind";
import { filterOptions, type GridRow } from "@/components/candidate/data-region";
import { chipText, filterWords } from "@/components/candidate/filter-words";
import { GRID_COPY } from "@/components/candidate/grid-copy";
import {
  EMPTY_VIEW,
  clearedFilters,
  filterIsInvalid,
  filterRows,
  leadingNumber,
  sortRows,
  type ColumnFilter,
  type ColumnFilters,
  type GridView,
} from "@/components/candidate/grid-view";
import type { Listing } from "@/generated/ontology";
import { EMPTY } from "@/lib/format";
import { DIRECTION_VALUES } from "@/modules/catalog";
import { label } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import { SavedViewState, type SavedView } from "@/modules/listings/saved-view";
import {
  applyChange,
  type CatalogAttributes,
  type ListingChange,
  type ListingSaveDoor,
  type UnitAttributeField,
} from "@/modules/listings";
import {
  COMPLEX_FIELD,
  InventoryGrid,
  ListingRecordFull,
  cellEditLabels,
  inventoryRows,
  keeperLabels,
  listingView,
  type InventoryHeaders,
  type RecordLabels,
} from "@/modules/listings/ui";
import { storedView } from "@/modules/listings/ui/saved-view-api";

import { feeHeaders } from "../src/app/(app)/inventory-fees";
import { attributeHeaders } from "../src/app/(app)/inventory/attribute-headers";
import { savedViewLabels } from "../src/app/(app)/saved-view-labels";
import { ATTRIBUTE_WORDS } from "../src/app/(app)/unit-attribute-words";
import { tallGridViewport } from "./virtual-viewport";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => {}, push: () => {} }),
}));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));
vi.setConfig({ testTimeout: 30_000 });

beforeAll(() => {
  tallGridViewport();
  // A desktop: the grid draws its table and its cells open for editing; the phone query does not match.
  window.matchMedia = ((query: string) => ({
    matches: /min-width/.test(query),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

// ---- The real grid, with every column the inventory page gives it -----------------------------------------------------

const KEEPER = "00000000-0000-4000-8000-0000000000b1";
const TYPE = "Unit.propertySubType";
const FLOOR_FIELD = "Unit.floor";
const DIRECTION_FIELD = "Unit.directionFaces";

const HEADERS: InventoryHeaders = {
  "Listing.unitNumber": label("Unit"),
  "Listing.buildingName": label("Building"),
  "Listing.subdivisionName": label("Subdivision"),
  [COMPLEX_FIELD]: label("Complex"),
  "Listing.standardStatus": label("StandardStatus"),
  "Listing.listPrice": label("ListPrice"),
  "Unit.livingArea": label("LivingArea"),
  "Unit.bedroomsTotal": label("BedroomsTotal"),
  "Listing.lastConfirmedAt": label("LastConfirmedAt"),
};
const DETAIL_WORDS = {
  furnished: label("Furnished"),
  legalStatus: label("LegalStatus"),
  financing: label("Financing"),
  occupantType: label("OccupantType"),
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
};
const EDIT_LABELS = cellEditLabels((concept, transaction) => label(concept, { transaction }));

/** One unit: what the listing holds itself, and what the shared catalog says (none: a unit the catalog lacks). */
interface Case {
  code: string;
  own?: Partial<Listing>;
  catalog?: CatalogAttributes;
}
const listingOf = ({ code, own }: Case): Listing => ({
  id: `id-${code}`,
  companyId: "c",
  buildingName: "[MAU] A",
  unitNumber: code,
  standardStatus: "Active",
  listPrice: 3_000_000_000,
  version: 1,
  listAgentKey: KEEPER,
  listAgentFullName: "[Tên] P",
  ...own,
});

type GridProps = Parameters<typeof InventoryGrid>[0];
function gridOf(cases: readonly Case[], more: Partial<GridProps> = {}) {
  const listings = cases.map(listingOf);
  return (
    <SessionRoles roles={["ListAgent"]}>
      <InventoryGrid
        title="Bảng hàng"
        headers={HEADERS}
        feeHeaders={feeHeaders()}
        detailWords={DETAIL_WORDS}
        keeperColumn={{
          header: label("ListAgent"),
          valueLabels: keeperLabels(listings, label("NoListAgent")),
        }}
        rows={inventoryRows({
          listings,
          listingUnits: cases.flatMap((c) =>
            c.catalog ? [{ listingId: `id-${c.code}`, upi: `upi-${c.code}` }] : [],
          ),
          units: cases.flatMap((c) => (c.catalog ? [{ upi: `upi-${c.code}`, ...c.catalog }] : [])),
        })}
        listings={listings}
        editLabels={EDIT_LABELS}
        state="ready"
        emptyWhy="x"
        reloadLabel="Tải lại"
        unitAttributes={{
          words: ATTRIBUTE_WORDS,
          headers: attributeHeaders({}),
          catalog: Object.fromEntries(
            cases.flatMap((c) => (c.catalog ? [[`id-${c.code}`, c.catalog]] : [])),
          ),
        }}
        {...more}
      />
    </SessionRoles>
  );
}

/** The columns drawn, in order: each one's field and its title. */
function columnsDrawn(container: HTMLElement): { field: string; title: string }[] {
  const seen = new Map<string, string>();
  for (const th of container.querySelectorAll("thead tr:first-child th[data-col-id]")) {
    const field = th.getAttribute("data-col-id")!;
    const title = th.cloneNode(true) as Element;
    title.querySelector('[data-slot="column-filter"]')?.remove();
    if (!seen.has(field)) seen.set(field, title.textContent?.trim() ?? "");
  }
  // The row number is no column of the data.
  return [...seen].flatMap(([field, title]) => (title === "#" ? [] : [{ field, title }]));
}
const cellOf = (container: HTMLElement, code: string, field: string) =>
  container.querySelector<HTMLElement>(`tr[data-row-id="id-${code}"] td[data-col-id="${field}"]`)!;
const MARK = '[data-slot="attribute-differs"]';
const hasMark = (el: Element) => el.querySelector(MARK) !== null;
/** The value words alone: the mark, its kept room, the source and the reason of a lock are not the value. */
function valueText(el: Element): string {
  const copy = el.cloneNode(true) as Element;
  for (const extra of copy.querySelectorAll(
    `${MARK}, [data-slot="attribute-differs-room"], [data-slot="attribute-source"], [data-slot="cell-lock-reason"]`,
  ))
    extra.remove();
  return copy.textContent?.trim() ?? "";
}
const codesShown = (container: HTMLElement) =>
  [...container.querySelectorAll("tbody tr[data-row-id]")].map((tr) =>
    (tr.getAttribute("data-row-id") ?? "").replace(/^id-/, ""),
  );
const stripText = (container: HTMLElement) =>
  container.querySelector('[data-slot="filter-strip"]')?.textContent ?? "";

const stored = (view: GridView | SavedView["view"]): SavedView => ({
  id: "00000000-0000-4000-8000-0000000000a6",
  screen: "inventory",
  name: "[MAU] góc nhìn",
  view: SavedViewState.parse(JSON.parse(JSON.stringify(storedView(view as GridView)))),
});
const viewProps = (view: SavedView): Partial<GridProps> => ({
  savedViews: [view],
  openView: view,
  viewLabels: savedViewLabels(),
});

const APARTMENT = "Condominium";
const TOWNHOUSE = "Townhouse";
const VILLA = "Single Family Residence";
const LAND = "Unimproved Land";
const TYPE_WORD = ATTRIBUTE_WORDS.subTypes;

// ---- E1: the three columns stand where the owner chose, under the company's own words ----------------------------------

const OLD_COLUMNS = [
  label("Unit"),
  label("Building"),
  label("Subdivision"),
  label("Complex"),
  label("StandardStatus"),
  label("ListPrice"),
  label("NetToSeller"),
  label("ListAgent"),
  label("LivingArea"),
  label("BedroomsTotal"),
  label("Furnished"),
  label("LegalStatus"),
  label("Financing"),
  label("OccupantType"),
  label("LastConfirmedAt"),
];
const NEW_COLUMNS = [label("PropertySubType"), label("UnitFloorLocation"), label("DirectionFaces")];
const ALL_COLUMNS = [...OLD_COLUMNS.slice(0, 10), ...NEW_COLUMNS, ...OLD_COLUMNS.slice(10)];

/** What is wrong with an order of titles, in words. */
function orderFaults(titles: readonly string[]): string[] {
  const at = (title: string) => titles.indexOf(title);
  const net = label("NetToSeller");
  return [
    ...NEW_COLUMNS.filter((c) => at(c) < 0).map((c) => `thu-tu-cot: thiếu ${c}`),
    ...NEW_COLUMNS.filter((c) => at(c) >= 0 && at(c) < at(net)).map(
      (c) => `thu-tu-cot: ${c} đứng trước ${net}`,
    ),
    ...(titles.join("|") === ALL_COLUMNS.join("|") ? [] : ["thu-tu-cot: khác danh sách 18 cột"]),
  ];
}

const ONE: Case = {
  code: "A",
  catalog: { floor: "12", directionFaces: "Đông", propertySubType: APARTMENT },
};

describe("the three columns (E1)", () => {
  it("thu-tu-cot: type, floor and direction right after the bedrooms, the old columns as they were", () => {
    const titles = columnsDrawn(render(gridOf([ONE])).container).map((c) => c.title);
    expect(orderFaults(titles)).toEqual([]);
    expect(titles).toHaveLength(18);
    expect(titles.filter((c) => !NEW_COLUMNS.includes(c))).toEqual(OLD_COLUMNS);
    // Broken twin: the type put before the net to seller.
    const moved = titles.filter((c) => c !== NEW_COLUMNS[0]);
    moved.splice(6, 0, NEW_COLUMNS[0]!);
    expect(orderFaults(moved)).toContain(
      `thu-tu-cot: ${NEW_COLUMNS[0]} đứng trước ${label("NetToSeller")}`,
    );
  });

  it("ten-cot-theo-san: a company's own word for the floor is the column's title", () => {
    const headers = attributeHeaders({ UnitFloorLocation: "Tầng số" });
    const { container } = render(
      gridOf([ONE], { unitAttributes: { words: ATTRIBUTE_WORDS, headers, catalog: {} } }),
    );
    const titles = Object.fromEntries(columnsDrawn(container).map((c) => [c.field, c.title]));
    expect(titles[FLOOR_FIELD]).toBe("Tầng số");
    expect(titles[TYPE]).toBe(label("PropertySubType"));
    // Broken twin: the standard word is another one, so the case can tell them apart.
    expect(attributeHeaders({}).floor).not.toBe("Tầng số");
  });

  it("goc-nhin-cu: a view stored before shows the three columns; one hidden with the menu stays hidden", async () => {
    const old = stored({ ...EMPTY_VIEW, hidden: ["Listing.legalStatus"] });
    const opened = render(gridOf([ONE], viewProps(old)));
    const fields = () => columnsDrawn(opened.container).map((c) => c.field);
    expect(fields()).toEqual(expect.arrayContaining([TYPE, FLOOR_FIELD, DIRECTION_FIELD]));
    expect(fields()).not.toContain("Listing.legalStatus");

    // Hide the direction with the menu, save the change through the real writer, open what was sent.
    const sent: unknown[] = [];
    vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
      sent.push(JSON.parse(String(init.body)));
      return new Response(JSON.stringify({ view: old }), { status: 200 });
    });
    const menu = opened.container.querySelector<HTMLElement>('[data-slot="display-menu"]')!;
    act(() => {
      fireEvent.pointerDown(menu, { button: 0, pointerType: "mouse" });
      fireEvent.mouseDown(menu, { button: 0 });
      fireEvent.click(menu);
    });
    expect(await screen.findByText(GRID_COPY.sheet.columnsMenu)).toBeTruthy();
    const tick = screen
      .getAllByRole("menuitemcheckbox")
      .find((m) => m.textContent?.trim() === label("DirectionFaces"))!;
    act(() => void fireEvent.click(tick));
    expect(fields()).not.toContain(DIRECTION_FIELD);
    await act(
      async () => void fireEvent.click(document.querySelector('[data-slot="save-view-changes"]')!),
    );
    const [body] = sent as { view: SavedView["view"] }[];
    expect(body?.view.hidden.toSorted()).toEqual(["Listing.legalStatus", DIRECTION_FIELD]);
    cleanup();
    const again = columnsDrawn(render(gridOf([ONE], viewProps(stored(body!.view)))).container).map(
      (c) => c.field,
    );
    expect(again).not.toContain(DIRECTION_FIELD);
    expect(again).toEqual(expect.arrayContaining([TYPE, FLOOR_FIELD]));
  });
});

// ---- E2: the values of the cells ------------------------------------------------------------------------------------------

const RECORD_LABELS: RecordLabels = {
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
  parts: { listPrice: label("ListPrice"), ...DETAIL_WORDS },
  furnishedValues: DETAIL_WORDS.furnishedValues,
  occupantValues: DETAIL_WORDS.occupantValues,
  propertyTypeValues: TYPE_WORD,
  attributes: ATTRIBUTE_WORDS,
};

/** What the unit's record says of one attribute of the same listing: its words, «» for none, and whether it is marked. */
function recordSays(c: Case, field: string): { text: string; mark: boolean } {
  const listing = listingOf(c);
  const { container, unmount } = render(
    <ListingRecordFull
      view={listingView(
        inventoryRows({ listings: [listing], listingUnits: [], units: [] })[0]!,
        HEADERS,
      )}
      data={{
        unit: {
          unitNumber: c.code,
          buildingName: "[MAU] A",
          subdivisionName: null,
          bedroomsTotal: null,
          livingArea: null,
          floor: c.catalog?.floor ?? null,
          directionFaces: c.catalog?.directionFaces ?? null,
          propertySubType: c.catalog?.propertySubType ?? null,
        },
        listings: [{ id: listing.id, standardStatus: "Active", own: c.own } as never],
      }}
      labels={RECORD_LABELS}
    />,
  );
  const dd = container.querySelector(`[data-slot="listing-unit"] [data-field="${field}"] dd`);
  if (!dd) throw new Error(`hồ sơ không có ${field}`);
  // A missing value of the record carries the dot of what is missing before its label.
  const missing = dd.parentElement?.querySelector('[data-slot="missing-dot"]') != null;
  const said = valueText(dd);
  const out = { text: missing || said === EMPTY ? "" : said, mark: hasMark(dd) };
  unmount();
  return out;
}

type Source = "Typed" | "File" | "Catalog" | "Supplemented" | "none";
type Cell = (Case & { text: string; mark: boolean }) | { cannot: string };
const own = (field: UnitAttributeField, value: string, source: string): Partial<Listing> => ({
  [field]: value,
  [`${field}Source`]: source,
});
const flat = (rest: CatalogAttributes = {}): CatalogAttributes => ({
  propertySubType: APARTMENT,
  ...rest,
});

/** Three columns × five sources, written down before the grid was: what each cell shows, or why there is none. */
const MATRIX: Record<string, Record<Source, Cell>> = {
  [TYPE]: {
    Typed: {
      code: "t1",
      own: own("propertySubType", TOWNHOUSE, "Typed"),
      catalog: flat(),
      text: TYPE_WORD[TOWNHOUSE],
      mark: true,
    },
    File: {
      code: "t2",
      own: own("propertySubType", VILLA, "File"),
      catalog: flat(),
      text: TYPE_WORD[VILLA],
      mark: true,
    },
    Catalog: { code: "t3", catalog: { propertySubType: LAND }, text: TYPE_WORD[LAND], mark: false },
    Supplemented: {
      code: "t4",
      own: own("propertySubType", TOWNHOUSE, "Supplemented"),
      text: TYPE_WORD[TOWNHOUSE],
      mark: false,
    },
    none: { code: "t5", catalog: {}, text: "", mark: false },
  },
  [FLOOR_FIELD]: {
    Typed: {
      code: "f1",
      own: own("floor", "12A", "Typed"),
      catalog: flat({ floor: "10" }),
      text: "12A",
      mark: true,
    },
    File: {
      code: "f2",
      own: own("floor", "15", "File"),
      catalog: flat({ floor: "10" }),
      text: "15",
      mark: true,
    },
    Catalog: { code: "f3", catalog: flat({ floor: "8" }), text: "8", mark: false },
    Supplemented: { cannot: "máy chỉ bổ sung Loại hình (ràng buộc của migration 066)" },
    none: { code: "f5", catalog: flat(), text: "", mark: false },
  },
  [DIRECTION_FIELD]: {
    Typed: {
      code: "d1",
      own: own("directionFaces", "Đông Nam", "Typed"),
      catalog: flat({ directionFaces: "Đông" }),
      text: "Đông Nam",
      mark: true,
    },
    File: {
      code: "d2",
      own: own("directionFaces", "Tây", "File"),
      catalog: flat({ directionFaces: "Đông" }),
      text: "Tây",
      mark: true,
    },
    // The catalog's own writing, outside the eight: shown as it is, never as an empty cell.
    Catalog: {
      code: "d3",
      catalog: flat({ directionFaces: "Đông - Nam" }),
      text: "Đông - Nam",
      mark: false,
    },
    Supplemented: { cannot: "máy chỉ bổ sung Loại hình (ràng buộc của migration 066)" },
    none: { code: "d5", catalog: flat(), text: "", mark: false },
  },
};

/** The five kinds a unit can be, and whether its floor shows. */
const KINDS: readonly { code: string; type: string | null; name: string; floor: boolean }[] = [
  { code: "k1", type: APARTMENT, name: TYPE_WORD[APARTMENT], floor: true },
  { code: "k2", type: TOWNHOUSE, name: TYPE_WORD[TOWNHOUSE], floor: false },
  { code: "k3", type: VILLA, name: TYPE_WORD[VILLA], floor: false },
  { code: "k4", type: LAND, name: TYPE_WORD[LAND], floor: false },
  { code: "k5", type: null, name: "Chưa rõ loại", floor: false },
];
const shownIn = (container: HTMLElement, code: string, field: string) => {
  const text = valueText(cellOf(container, code, field));
  return text === EMPTY ? "" : text;
};

describe("the values of the cells (E2)", () => {
  it("gia-tri-o: every source shows the value the record shows, marked when it differs from the catalog", () => {
    const entries = Object.entries(MATRIX).flatMap(([field, bySource]) =>
      Object.entries(bySource).map(([source, cell]) => ({ field, source, cell })),
    );
    const cases = entries.flatMap(({ field, source, cell }) =>
      "cannot" in cell ? [] : [{ field, source, cell }],
    );
    const faults = (container: HTMLElement) =>
      cases.flatMap(({ field, source, cell }) => {
        const text = shownIn(container, cell.code, field);
        const mark = hasMark(cellOf(container, cell.code, field));
        return text === cell.text && mark === cell.mark
          ? []
          : [`gia-tri-o: ${field} từ ${source} hiện «${text}»${mark ? " có chấm" : ""}`];
      });
    const { container } = render(gridOf(cases.map((c) => c.cell)));
    expect(faults(container)).toEqual([]);
    cleanup();
    let compared = 0;
    for (const { field, source, cell } of cases) {
      expect(recordSays(cell, field), `hồ sơ: ${field} từ ${source}`).toEqual({
        text: cell.text,
        mark: cell.mark,
      });
      compared += 1;
    }
    const cannot = entries.filter(({ cell }) => "cannot" in cell);
    expect(compared + cannot.length).toBe(15);
    expect(cannot.map(({ field, source }) => `${field} ${source}`)).toEqual([
      `${FLOOR_FIELD} Supplemented`,
      `${DIRECTION_FIELD} Supplemented`,
    ]);
    // Broken twin: a grid that shows the catalog over the company's own value.
    const wrong = render(gridOf(cases.map(({ cell }) => ({ ...cell, own: {} }))));
    expect(faults(wrong.container)).toContain(`gia-tri-o: ${FLOOR_FIELD} từ Typed hiện «10»`);
  });

  it("tang-theo-loai: only an apartment shows its floor and the floor's mark", () => {
    const cases = (typeOf: (type: string | null) => string | null = (type) => type) =>
      KINDS.flatMap(({ code, type }): Case[] => [
        {
          code,
          own: own("floor", "12", "Typed"),
          catalog: { propertySubType: typeOf(type), floor: "10" },
        },
        { code: `${code}-khong`, catalog: { propertySubType: typeOf(type) } },
      ]);
    const faults = (container: HTMLElement) =>
      KINDS.flatMap(({ code, name, floor }) => {
        const cell = cellOf(container, code, FLOOR_FIELD);
        const text = shownIn(container, code, FLOOR_FIELD);
        return [
          ...(floor && text !== "12" ? [`tang-theo-loai: ${name} không hiện tầng 12`] : []),
          ...(!floor && text !== "" ? [`tang-theo-loai: ${name} hiện tầng ${text}`] : []),
          ...(hasMark(cell) === floor ? [] : [`tang-theo-loai: ${name} sai chấm`]),
          ...(shownIn(container, `${code}-khong`, FLOOR_FIELD) === ""
            ? []
            : [`tang-theo-loai: ${name} hiện tầng không có`]),
        ];
      });
    const { container } = render(gridOf(cases()));
    expect(faults(container)).toEqual([]);
    cleanup();
    // Broken twin: a grid without the type's gate treats every unit as an apartment.
    expect(faults(render(gridOf(cases(() => APARTMENT))).container)).toContain(
      "tang-theo-loai: Nhà phố hiện tầng 12",
    );
  });
});

// ---- E3: what is kept is the code, not the word ----------------------------------------------------------------------------

const FIVE: readonly Case[] = [
  { code: "can-ho", catalog: { propertySubType: APARTMENT, floor: "8" } },
  { code: "nha-pho", catalog: { propertySubType: TOWNHOUSE } },
  { code: "biet-thu-1", catalog: { propertySubType: VILLA } },
  {
    code: "biet-thu-2",
    catalog: { propertySubType: APARTMENT },
    own: own("propertySubType", VILLA, "Typed"),
  },
  { code: "chua-ro", catalog: {} },
];
const VILLAS = ["biet-thu-1", "biet-thu-2"];
const RENAMED = {
  ...ATTRIBUTE_WORDS,
  subTypes: { ...TYPE_WORD, [VILLA]: "Nhà vườn" },
};
const withWords = (words: typeof ATTRIBUTE_WORDS, cases: readonly Case[]): Partial<GridProps> => ({
  unitAttributes: {
    words,
    headers: attributeHeaders({}),
    catalog: Object.fromEntries(cases.map((c) => [`id-${c.code}`, c.catalog ?? {}])),
  },
});

async function pickValue(container: HTMLElement, field: string, words: readonly string[]) {
  const open = () =>
    container.querySelector<HTMLElement>(
      `th[data-col-id="${field}"] [data-slot="column-filter"] button`,
    )!;
  await act(async () => void fireEvent.click(open()));
  for (const word of words) {
    const option = [
      ...document.querySelectorAll<HTMLElement>('[role="button"][aria-pressed]'),
    ].find((el) => el.textContent?.includes(word));
    if (!option) throw new Error(`danh sách lọc không có ${word}`);
    await act(async () => void fireEvent.click(option));
  }
}
const address = () => new URLSearchParams(window.location.search).getAll("filter");

describe("a filter kept by its code (E3)", () => {
  it("doi-chu-giu-loc: a renamed type opens the same units, and every word on the screen is the new one", async () => {
    window.history.replaceState(null, "", "/inventory");
    const first = render(gridOf(FIVE));
    await pickValue(first.container, TYPE, [TYPE_WORD[VILLA]]);
    expect(codesShown(first.container).toSorted()).toEqual(VILLAS);
    const asked = address();
    expect(asked).toEqual([`${TYPE}:${VILLA}`]);
    const words = Object.values(TYPE_WORD);
    expect(asked.filter((a) => words.some((w) => a.includes(w)))).toEqual([]);
    cleanup();

    const lost = (container: HTMLElement) =>
      codesShown(container).length === 0 ? ["doi-chu-giu-loc: lọc còn 0 căn"] : [];
    const renamed = withWords(RENAMED, FIVE);
    const reopened = render(gridOf(FIVE, { ...renamed, addressFilters: asked }));
    expect(lost(reopened.container)).toEqual([]);
    expect(codesShown(reopened.container).toSorted()).toEqual(VILLAS);
    expect(stripText(reopened.container)).toContain("Nhà vườn");
    for (const code of VILLAS) expect(shownIn(reopened.container, code, TYPE)).toBe("Nhà vườn");
    cleanup();
    window.history.replaceState(null, "", "/inventory");

    // The same through a saved view: the view holds the code.
    const view = stored({ ...EMPTY_VIEW, filters: { [TYPE]: [VILLA] } });
    expect(JSON.stringify(view.view)).not.toMatch(new RegExp(words.join("|")));
    const viewed = render(gridOf(FIVE, { ...renamed, ...viewProps(view) }));
    expect(codesShown(viewed.container).toSorted()).toEqual(VILLAS);
    expect(document.body.textContent).not.toContain(VILLA);
    expect(document.body.textContent).not.toContain(TYPE_WORD[VILLA]);
    cleanup();

    // Broken twin: a filter that kept the word finds nothing once the word changed.
    const byWord = render(
      gridOf(FIVE, { ...renamed, filters: { [TYPE]: [TYPE_WORD[VILLA]] } as ColumnFilters }),
    );
    expect(lost(byWord.container)).toEqual(["doi-chu-giu-loc: lọc còn 0 căn"]);
  });

  it("ma-la: a code the column has no word for is dropped, counted and never shown", () => {
    const { container } = render(
      gridOf(FIVE, { addressFilters: [`${TYPE}:Mobile Home`, `${TYPE}:${TOWNHOUSE}`] }),
    );
    expect(codesShown(container)).toEqual(["nha-pho"]);
    expect(stripText(container)).toContain(GRID_COPY.strip.unapplied(1));
    expect(document.body.textContent).not.toContain("Mobile Home");
  });
});

// ---- E5, E6: editing on the cell, and the floor by the property type. The database cases stand in tests/e2e-db ---------

/** A door that keeps what it is sent as the real one does; `answers` first, then every rule-abiding change is saved. */
function keepingDoor(cases: readonly Case[], answers: ("fault" | "offline")[] = []) {
  const kept = new Map(cases.map((c) => [`id-${c.code}`, listingOf(c)]));
  const sent: ListingChange[] = [];
  const door: ListingSaveDoor = {
    save: async ({ id, change, at }) => {
      sent.push(change);
      const failed = answers.shift();
      if (failed) return { kind: failed };
      const next = applyChange(kept.get(id)!, change, at);
      if (!next.ok) return { kind: "invalid", why: next.why };
      kept.set(id, next.listing);
      return { kind: "saved", listing: next.listing };
    },
  };
  return { door, sent, kept };
}

const editorOpen = () => document.querySelector('[data-slot="cell-editor"]') !== null;
async function openCell(container: HTMLElement, code: string, field: string) {
  const cell = cellOf(container, code, field);
  await act(async () => {
    fireEvent.mouseDown(cell);
    fireEvent.mouseUp(cell);
    fireEvent.click(cell);
  });
  await act(async () => void fireEvent.keyDown(cell, { key: "Enter" }));
}
async function choose(container: HTMLElement, code: string, field: string, word: string) {
  await openCell(container, code, field);
  const option = [
    ...document.querySelectorAll<HTMLElement>('[data-slot="cell-editor"] [role="option"]'),
  ].find((o) => o.textContent?.trim() === word);
  if (!option) throw new Error(`ô ${field} không có lựa chọn ${word}`);
  await act(async () => void fireEvent.click(option));
}
const lockOf = (container: HTMLElement, code: string, field: string) =>
  cellOf(container, code, field)
    .querySelector('[data-slot="cell-lock-reason"]')
    ?.textContent?.replace(`${GRID_COPY.lockedPrefix}: `, "") ?? null;
/** Presses «Hoàn tác» of the last notice. */
async function undoLast() {
  const options = vi.mocked(toast).mock.lastCall?.[1] as
    { action?: { onClick: () => void } } | undefined;
  if (!options?.action) throw new Error("không có Hoàn tác");
  await act(async () => options.action!.onClick());
}

describe("editing on the cell (E5, E6)", () => {
  const A: Case = {
    code: "A",
    own: own("floor", "12", "Typed"),
    catalog: flat({ floor: "10", directionFaces: "Đông" }),
  };

  it("bam-o-khoa: a press on a locked cell shows why beside it, and the next press or key puts it away", async () => {
    const cases: Case[] = [A, { code: "N", catalog: { propertySubType: TOWNHOUSE, floor: "10" } }];
    const { container } = render(gridOf(cases, { door: keepingDoor(cases).door }));
    const hint = () =>
      document.querySelector('[data-slot="tooltip-content"]')?.textContent?.trim() ?? null;
    const press = (code: string, field: string) =>
      act(async () => {
        const cell = cellOf(container, code, field);
        fireEvent.pointerDown(cell);
        fireEvent.mouseDown(cell);
        fireEvent.mouseUp(cell);
        fireEvent.click(cell);
      });
    expect(hint()).toBeNull();
    await press("N", FLOOR_FIELD);
    expect(hint()).toBe(`${GRID_COPY.lockedPrefix}: Nhà phố không có Tầng.`);
    // The press still selects the cell, and a cell that opens has nothing to say.
    expect(cellOf(container, "N", FLOOR_FIELD).hasAttribute("data-cell-focused")).toBe(true);
    await press("A", FLOOR_FIELD);
    await vi.waitFor(() => expect(hint()).toBeNull());
    await press("N", FLOOR_FIELD);
    expect(hint()).not.toBeNull();
    await act(
      async () => void fireEvent.keyDown(cellOf(container, "N", FLOOR_FIELD), { key: "ArrowLeft" }),
    );
    await vi.waitFor(() => expect(hint()).toBeNull());
  });

  it("dang-chon-mot: the list marks one choice as chosen, the catalog's or the cell's own", async () => {
    const cases: Case[] = [
      { code: "theo-danh-muc", catalog: flat({ directionFaces: "Đông" }) },
      {
        code: "rieng",
        own: own("directionFaces", "Bắc", "Typed"),
        catalog: flat({ directionFaces: "Đông" }),
      },
    ];
    const { container } = render(gridOf(cases, { door: keepingDoor(cases).door }));
    const chosen = async (code: string) => {
      await openCell(container, code, DIRECTION_FIELD);
      const all = [...document.querySelectorAll('[data-slot="cell-editor"] [role="option"]')];
      const words = all.filter((o) => o.getAttribute("aria-selected") === "true");
      await act(async () => void fireEvent.keyDown(document.activeElement!, { key: "Escape" }));
      return { at: words.map((o) => all.indexOf(o)), of: all.length, says: words[0]?.textContent };
    };
    const catalog = await chosen("theo-danh-muc");
    expect(catalog.at).toEqual([catalog.of - 1]);
    const mine = await chosen("rieng");
    expect(mine.at).toHaveLength(1);
    expect(mine.says).toBe("Bắc");
  });

  it("khoa-tang-nha-pho: the floor opens on an apartment only, and says why elsewhere", async () => {
    const cases: Case[] = [
      ...KINDS.map(({ code, type }) => ({ code, catalog: { propertySubType: type, floor: "10" } })),
      {
        code: "da-ban",
        own: { standardStatus: "Closed" },
        catalog: { propertySubType: TOWNHOUSE, livingArea: 80 },
      },
    ];
    const { container } = render(gridOf(cases, { door: keepingDoor(cases).door }));
    expect(KINDS.map(({ code }) => lockOf(container, code, FLOOR_FIELD))).toEqual([
      null,
      "Nhà phố không có Tầng.",
      "Biệt thự không có Tầng.",
      `${TYPE_WORD[LAND]} không có Tầng.`,
      "Chọn Loại hình trước.",
    ]);
    // A sold townhouse says it is sold, the same words as its living area.
    expect(lockOf(container, "da-ban", FLOOR_FIELD)).toBe(
      lockOf(container, "da-ban", "Unit.livingArea"),
    );
    expect(lockOf(container, "da-ban", FLOOR_FIELD)).toContain("giữ nguyên như lúc bán");
    for (const { code, floor } of KINDS) {
      await openCell(container, code, FLOOR_FIELD);
      expect(editorOpen(), code).toBe(floor);
      await act(async () => void fireEvent.keyDown(document.activeElement!, { key: "Escape" }));
    }
  });

  it("khoa-tang-chu-cua-san: the sentences use the company's own words for the two columns", () => {
    const headers = attributeHeaders({ UnitFloorLocation: "Tầng số", PropertySubType: "Kiểu nhà" });
    const cases: Case[] = [
      { code: "n", catalog: { propertySubType: TOWNHOUSE } },
      { code: "c", catalog: {} },
    ];
    const { container } = render(
      gridOf(cases, {
        unitAttributes: {
          words: ATTRIBUTE_WORDS,
          headers,
          catalog: Object.fromEntries(cases.map((c) => [`id-${c.code}`, c.catalog!])),
        },
      }),
    );
    expect(lockOf(container, "n", FLOOR_FIELD)).toBe("Nhà phố không có Tầng số.");
    expect(lockOf(container, "c", FLOOR_FIELD)).toBe("Chọn Kiểu nhà trước.");
  });

  it("doi-loai-tren-o: a new type sends its code, empties and locks the floor at once; undo brings both back", async () => {
    const { door, sent, kept } = keepingDoor([A]);
    const { container } = render(gridOf([A], { door }));
    await choose(container, "A", TYPE, TYPE_WORD[TOWNHOUSE]);
    expect(sent).toEqual([{ field: "unitAttributes", propertySubType: TOWNHOUSE }]);
    expect(shownIn(container, "A", TYPE)).toBe(TYPE_WORD[TOWNHOUSE]);
    expect(shownIn(container, "A", FLOOR_FIELD)).toBe("");
    expect(lockOf(container, "A", FLOOR_FIELD)).toBe("Nhà phố không có Tầng.");
    expect(kept.get("id-A")?.floor, "tầng vẫn được giữ").toBe("12");
    expect(vi.mocked(toast).mock.lastCall?.[0]).toContain(TYPE_WORD[TOWNHOUSE]);
    expect(vi.mocked(toast).mock.lastCall?.[0]).not.toContain(TOWNHOUSE);
    await undoLast();
    expect(shownIn(container, "A", TYPE)).toBe(TYPE_WORD[APARTMENT]);
    expect(shownIn(container, "A", FLOOR_FIELD)).toBe("12");
    expect(lockOf(container, "A", FLOOR_FIELD)).toBeNull();
  });

  it("doi-loai-loi: a save that fails, by a fault or no network, puts back the type and the floor and says why", async () => {
    const said: string[] = [];
    for (const answer of ["fault", "offline"] as const) {
      const { door } = keepingDoor([A], [answer]);
      const { container, unmount } = render(gridOf([A], { door }));
      vi.mocked(toast.error).mockClear();
      await choose(container, "A", TYPE, TYPE_WORD[LAND]);
      expect(shownIn(container, "A", TYPE)).toBe(TYPE_WORD[APARTMENT]);
      expect(shownIn(container, "A", FLOOR_FIELD)).toBe("12");
      expect(lockOf(container, "A", FLOOR_FIELD)).toBeNull();
      said.push(String(vi.mocked(toast.error).mock.lastCall?.[0]));
      unmount();
    }
    expect(said[0]).toContain("Chưa lưu");
    expect(said[1]).toContain("mạng");
    expect(said[0]).not.toBe(said[1]);
  });

  it("loai-theo-danh-muc: taking the catalog's type again brings the floor back with it", async () => {
    const B: Case = {
      ...A,
      own: { ...A.own, ...own("propertySubType", VILLA, "Typed") },
    };
    const { door, sent } = keepingDoor([B]);
    const { container } = render(gridOf([B], { door }));
    expect(shownIn(container, "A", FLOOR_FIELD)).toBe("");
    await choose(container, "A", TYPE, ATTRIBUTE_WORDS.sources.Catalog);
    expect(sent).toEqual([{ field: "unitAttributes", propertySubType: null }]);
    expect(shownIn(container, "A", TYPE)).toBe(TYPE_WORD[APARTMENT]);
    expect(shownIn(container, "A", FLOOR_FIELD)).toBe("12");
  });

  it("hoan-tac-tang-sau-doi-loai: undoing a floor on a unit that is a townhouse by now shows no floor", async () => {
    const { door, kept } = keepingDoor([A]);
    const { container } = render(gridOf([A], { door }));
    await openCell(container, "A", FLOOR_FIELD);
    const input = document.querySelector<HTMLInputElement>('[data-slot="cell-editor"] input')!;
    await act(async () => void fireEvent.change(input, { target: { value: "15a" } }));
    await act(async () => void fireEvent.keyDown(input, { key: "Enter" }));
    expect(shownIn(container, "A", FLOOR_FIELD)).toBe("15A");
    const undoFloor = vi.mocked(toast).mock.lastCall?.[1] as { action: { onClick: () => void } };
    await choose(container, "A", TYPE, TYPE_WORD[TOWNHOUSE]);
    await act(async () => undoFloor.action.onClick());
    expect(kept.get("id-A")?.floor).toBe("12");
    expect(shownIn(container, "A", FLOOR_FIELD)).toBe("");
  });

  /** The door of `keepingDoor` with the server's version check, each save held until it is let go. */
  function slowDoor(cases: readonly Case[], answers: ("fault" | "offline")[] = []) {
    const { door, sent, kept } = keepingDoor(cases, answers);
    const waiting: (() => void)[] = [];
    const slow: ListingSaveDoor = {
      save: async (request) => {
        await new Promise<void>((go) => waiting.push(go));
        const current = kept.get(request.id)!;
        if (request.version !== current.version) return { kind: "conflict", current };
        return door.save(request);
      },
    };
    const letGo = async () => {
      while (waiting.length > 0) await act(async () => waiting.shift()!());
    };
    return { door: slow, sent, kept, letGo };
  }
  async function typeFloor(container: HTMLElement, code: string, floor: string) {
    await openCell(container, code, FLOOR_FIELD);
    const input = document.querySelector<HTMLInputElement>('[data-slot="cell-editor"] input')!;
    await act(async () => void fireEvent.change(input, { target: { value: floor } }));
    await act(async () => void fireEvent.keyDown(input, { key: "Enter" }));
  }
  const toastWords = () =>
    [vi.mocked(toast), vi.mocked(toast.error)]
      .flatMap((said) => said.mock.calls)
      .map((call) => String(call[0]));

  it("doi-loai-roi-go-tang: a floor typed before the new type is saved is kept, and undo takes it back alone", async () => {
    const N: Case = { code: "N", catalog: { propertySubType: TOWNHOUSE } };
    const { door, sent, kept, letGo } = slowDoor([N]);
    const { container } = render(gridOf([N], { door }));
    vi.mocked(toast).mockClear();
    vi.mocked(toast.error).mockClear();
    await choose(container, "N", TYPE, TYPE_WORD[APARTMENT]);
    await typeFloor(container, "N", "12");
    expect(shownIn(container, "N", FLOOR_FIELD), "tầng hiện ngay khi loại chưa lưu xong").toBe(
      "12",
    );
    await letGo();
    expect(kept.get("id-N")).toMatchObject({ propertySubType: APARTMENT, floor: "12" });
    expect(sent).toHaveLength(2);
    expect(shownIn(container, "N", TYPE)).toBe(TYPE_WORD[APARTMENT]);
    expect(shownIn(container, "N", FLOOR_FIELD)).toBe("12");
    expect(toastWords().filter((words) => words.startsWith("Chưa lưu"))).toEqual([]);
    const undo = vi.mocked(toast).mock.lastCall?.[1] as { action: { onClick: () => void } };
    await act(async () => undo.action.onClick());
    await letGo();
    expect(kept.get("id-N")?.floor ?? null).toBeNull();
    expect(shownIn(container, "N", TYPE)).toBe(TYPE_WORD[APARTMENT]);
  });

  it("doi-loai-loi-tang-cho: when the new type is not saved, the floor waiting behind it is not written into a townhouse", async () => {
    const N: Case = { code: "N", catalog: { propertySubType: TOWNHOUSE } };
    const { door, sent, kept, letGo } = slowDoor([N], ["fault"]);
    const { container } = render(gridOf([N], { door }));
    await choose(container, "N", TYPE, TYPE_WORD[APARTMENT]);
    await typeFloor(container, "N", "12");
    await letGo();
    expect(sent).toEqual([{ field: "unitAttributes", propertySubType: APARTMENT }]);
    expect(kept.get("id-N")?.floor ?? null).toBeNull();
    expect(shownIn(container, "N", TYPE)).toBe(TYPE_WORD[TOWNHOUSE]);
    expect(shownIn(container, "N", FLOOR_FIELD)).toBe("");
  });

  it("hai-tang-lien-nhau: two floors typed one after the other keep the last, and undo goes back to the first", async () => {
    const { door, kept, letGo } = slowDoor([A]);
    const { container } = render(gridOf([A], { door }));
    await typeFloor(container, "A", "15");
    await typeFloor(container, "A", "16");
    await letGo();
    expect(kept.get("id-A")?.floor).toBe("16");
    expect(shownIn(container, "A", FLOOR_FIELD)).toBe("16");
    const undo = vi.mocked(toast).mock.lastCall?.[1] as { action: { onClick: () => void } };
    await act(async () => undo.action.onClick());
    await letGo();
    expect(kept.get("id-A")?.floor).toBe("15");
    expect(shownIn(container, "A", FLOOR_FIELD)).toBe("15");
  });

  it("sua-huong: a direction is picked among the eight and sent as it is written", async () => {
    const { door, sent } = keepingDoor([A]);
    const { container } = render(gridOf([A], { door }));
    await openCell(container, "A", DIRECTION_FIELD);
    expect(
      [...document.querySelectorAll('[data-slot="cell-editor"] [role="option"]')].map((o) =>
        o.textContent?.trim(),
      ),
    ).toEqual([...DIRECTION_VALUES, ATTRIBUTE_WORDS.sources.Catalog]);
    await choose(container, "A", DIRECTION_FIELD, "Đông Nam");
    expect(sent).toEqual([{ field: "unitAttributes", directionFaces: "Đông Nam" }]);
    expect(shownIn(container, "A", DIRECTION_FIELD)).toBe("Đông Nam");
    expect(hasMark(cellOf(container, "A", DIRECTION_FIELD))).toBe(true);
  });
});

// ---- E7: applying a pasted block on the grid; what each cell reads is held in the test beside this one ----------------

/** Pastes text on a cell, as Excel hands it over; the grid opens its preview. */
async function pasteOn(container: HTMLElement, code: string, field: string, text: string) {
  const cell = cellOf(container, code, field);
  await act(async () => {
    fireEvent.mouseDown(cell);
    fireEvent.mouseUp(cell);
    fireEvent.click(cell);
  });
  const event = new Event("paste", { bubbles: true, cancelable: true });
  Object.defineProperty(event, "clipboardData", {
    value: { getData: (type: string) => (type === "text/plain" ? text : "") },
  });
  await act(async () => void cell.dispatchEvent(event));
}
const tickOf = (field: string) =>
  document.querySelector<HTMLElement>(`[data-paste-line="id-N|${field}"] [data-slot="checkbox"]`)!;
const applyButton = () =>
  screen
    .getAllByRole("button")
    .find((b) => /^Áp \d+ ô$/.test(b.textContent?.trim() ?? "")) as HTMLButtonElement;

describe("applying a pasted block (E7)", () => {
  const N: Case = {
    code: "N",
    own: own("floor", "5", "File"),
    catalog: flat({ propertySubType: TOWNHOUSE, directionFaces: "Đông" }),
  };
  const BLOCK = "Căn hộ\t12\tTây Bắc";
  const shownRow = (container: HTMLElement) =>
    [TYPE, FLOOR_FIELD, DIRECTION_FIELD].map((f) => shownIn(container, "N", f));

  it("ap-khoi: a block writes the type before the floor, and one undo brings back all three values and sources", async () => {
    const { door, sent, kept } = keepingDoor([N]);
    const { container } = render(gridOf([N], { door }));
    const before = shownRow(container);
    await pasteOn(container, "N", TYPE, BLOCK);
    expect(applyButton().textContent).toBe("Áp 3 ô");
    await act(async () => void fireEvent.click(applyButton()));
    expect(sent[0]).toEqual({ field: "unitAttributes", propertySubType: APARTMENT });
    expect(sent.slice(1)).toContainEqual({ field: "unitAttributes", floor: "12" });
    expect(sent).toHaveLength(3);
    expect(shownRow(container)).toEqual([TYPE_WORD[APARTMENT], "12", "Tây Bắc"]);
    expect(lockOf(container, "N", FLOOR_FIELD)).toBeNull();
    expect(vi.mocked(toast).mock.lastCall?.[0]).toContain("Đã đổi 3 ô");
    await undoLast();
    expect(shownRow(container)).toEqual(before);
    expect(lockOf(container, "N", FLOOR_FIELD)).toBe("Nhà phố không có Tầng.");
    expect(kept.get("id-N")).toMatchObject({ floor: "5", floorSource: "File" });
    expect(kept.get("id-N")?.propertySubType ?? null).toBeNull();
    expect(kept.get("id-N")?.directionFaces ?? null).toBeNull();
  });

  it("ap-khoi-bo-loai: with the type's line unticked, its floor is not written and the count says so", async () => {
    const { door, sent } = keepingDoor([N]);
    const { container } = render(gridOf([N], { door }));
    await pasteOn(container, "N", TYPE, BLOCK);
    await act(async () => void fireEvent.click(tickOf(TYPE)));
    expect(tickOf(FLOOR_FIELD).getAttribute("aria-checked")).toBe("false");
    expect(applyButton().textContent).toBe("Áp 1 ô");
    // Ticked again, the floor comes back with it.
    await act(async () => void fireEvent.click(tickOf(TYPE)));
    expect(applyButton().textContent).toBe("Áp 3 ô");
    await act(async () => void fireEvent.click(tickOf(TYPE)));
    await act(async () => void fireEvent.click(applyButton()));
    expect(sent).toEqual([{ field: "unitAttributes", directionFaces: "Tây Bắc" }]);
    expect(shownRow(container)).toEqual([TYPE_WORD[TOWNHOUSE], "", "Tây Bắc"]);
    expect(vi.mocked(toast).mock.lastCall?.[0]).toContain("Đã đổi 1 ô");
  });

  it("ap-khoi-chi-loai: a type pasted alone empties and locks the floor, and undo shows it again", async () => {
    const A: Case = { code: "N", own: own("floor", "12", "Typed"), catalog: flat({}) };
    const { door, sent } = keepingDoor([A]);
    const { container } = render(gridOf([A], { door }));
    await pasteOn(container, "N", TYPE, "nhà phố");
    await act(async () => void fireEvent.click(applyButton()));
    expect(sent).toEqual([{ field: "unitAttributes", propertySubType: TOWNHOUSE }]);
    expect(shownRow(container).slice(0, 2)).toEqual([TYPE_WORD[TOWNHOUSE], ""]);
    expect(lockOf(container, "N", FLOOR_FIELD)).toBe("Nhà phố không có Tầng.");
    await undoLast();
    expect(shownRow(container).slice(0, 2)).toEqual([TYPE_WORD[APARTMENT], "12"]);
    expect(lockOf(container, "N", FLOOR_FIELD)).toBeNull();
  });

  it("ap-khoi-loai-loi: a type the server did not take stops the floor that stood on it", async () => {
    const { door, sent } = keepingDoor([N], ["fault"]);
    const { container } = render(gridOf([N], { door }));
    await pasteOn(container, "N", TYPE, BLOCK);
    await act(async () => void fireEvent.click(applyButton()));
    expect(sent).toEqual([
      { field: "unitAttributes", propertySubType: APARTMENT },
      { field: "unitAttributes", directionFaces: "Tây Bắc" },
    ]);
    expect(shownRow(container)).toEqual([TYPE_WORD[TOWNHOUSE], "", "Tây Bắc"]);
    expect(lockOf(container, "N", FLOOR_FIELD)).toBe("Nhà phố không có Tầng.");
  });
});

// ---- E4: filtering and sorting --------------------------------------------------------------------------------------------

const FLOOR: TypedColumn = {
  ...typedColumn({ field: "Unit.floor", header: "Tầng" }),
  filterBy: { as: "leading-number" },
};
const DIRECTION: TypedColumn = {
  ...typedColumn({ field: "Unit.directionFaces", header: "Hướng" }),
  filterBy: { as: "choice", order: DIRECTION_VALUES },
};

const FLOORS = ["12A", "8", null, "21", "2", "9", "8A", "20", "10", "15A"];
const floorRows = FLOORS.map((floor, i) => ({ id: `t${i}`, "Unit.floor": floor }) as GridRow);
const floorsOf = (rows: readonly GridRow[]) => rows.map((r) => r["Unit.floor"]);

/** What a person types, and the floors left, in the order of the building. */
const TYPED: readonly (readonly [string, readonly string[]])[] = [
  ["10-20", ["10", "12A", "15A", "20"]],
  ["8", ["8", "8A"]],
  ["<=9", ["2", "8", "8A", "9"]],
  [">=15", ["15A", "20", "21"]],
];

/** The floors a rule left out, one line each. */
function missing(column: TypedColumn): string[] {
  return TYPED.flatMap(([rule, want]) => {
    const got = floorsOf(filterRows(floorRows, [column], { "Unit.floor": rule }));
    return want
      .filter((f) => !got.includes(f))
      .map((f) => `loc-khoang-tang: ${rule} mất tầng ${f}`);
  });
}

describe("filtering and sorting (E4)", () => {
  it("loc-khoang-tang: a floor is filtered by the number it starts with", async () => {
    expect(["15A", "8", "", null, "B1"].map(leadingNumber)).toEqual([15, 8, null, null, null]);
    expect(missing(FLOOR)).toEqual([]);
    for (const [rule, want] of TYPED)
      expect(
        floorsOf(
          sortRows(filterRows(floorRows, [FLOOR], { "Unit.floor": rule }), [FLOOR], {
            field: "Unit.floor",
            direction: "asc",
          }),
        ),
        rule,
      ).toEqual(want);

    // Not read yet: the box says so, nothing is filtered, no «0 căn».
    for (const typed of ["10-", "8A"]) {
      expect(filterIsInvalid(FLOOR, typed), typed).toBe(true);
      expect(filterRows(floorRows, [FLOOR], { "Unit.floor": typed })).toHaveLength(FLOORS.length);
    }
    expect(chipText(FLOOR, filterWords(FLOOR, "10-20", {}))).toBe("Tầng: từ 10 đến 20");
    expect(clearedFilters({ "Unit.floor": "10-20" }, [FLOOR])).toEqual({});

    // The box itself: a number box that marks what it could not read.
    const box = (value: ColumnFilter) => {
      const { container } = render(
        <ColumnFilterCell
          spec={FLOOR}
          options={[]}
          column={{ getFilterValue: () => value, setFilterValue: () => {} } as never}
        />,
      );
      return container.querySelector('[data-slot="column-filter"]')!;
    };
    expect(box("10-20").getAttribute("data-filter-mode")).toBe("number");
    expect(box("8A").querySelector("input")!.getAttribute("aria-invalid")).toBe("true");

    // The same on the real grid: the direction's filter adds to it, the address and a view bring it back, the cell
    // keeps its whole text.
    const cases: Case[] = FLOORS.map((floor, i) => ({
      code: floor ?? "trong",
      catalog: flat({ floor, directionFaces: i % 2 === 0 ? "Đông Nam" : "Đông" }),
    }));
    window.history.replaceState(null, "", "/inventory");
    const grid = render(gridOf(cases));
    const input = grid.container.querySelector<HTMLInputElement>(
      `th[data-col-id="${FLOOR_FIELD}"] [data-slot="column-filter"] input`,
    )!;
    await act(async () => void fireEvent.change(input, { target: { value: "10-20" } }));
    await vi.waitFor(() => expect(address()).toEqual([`${FLOOR_FIELD}:10-20`]));
    const want = ["10", "12A", "15A", "20"];
    expect(codesShown(grid.container).toSorted()).toEqual(want);
    expect(shownIn(grid.container, "15A", FLOOR_FIELD)).toBe("15A");
    expect(stripText(grid.container)).toContain("từ 10 đến 20");
    const asked = address();
    cleanup();
    expect(
      codesShown(render(gridOf(cases, { addressFilters: asked })).container).toSorted(),
    ).toEqual(want);
    cleanup();
    const both = { [FLOOR_FIELD]: "10-20", [DIRECTION_FIELD]: ["Đông Nam"] };
    const southEast = cases
      .filter((c) => want.includes(c.code) && c.catalog?.directionFaces === "Đông Nam")
      .map((c) => c.code);
    expect(southEast.length).toBeGreaterThan(0);
    expect(southEast.length).toBeLessThan(want.length);
    const viewed = render(
      gridOf(cases, viewProps(stored({ ...EMPTY_VIEW, filters: both as ColumnFilters }))),
    );
    expect(codesShown(viewed.container).toSorted()).toEqual(southEast.toSorted());

    // Broken twin: the floor compared as its text.
    const { filterBy: _asText, ...plain } = FLOOR;
    expect(missing(plain)).toContain("loc-khoang-tang: 10-20 mất tầng 15A");
  });

  it("loc-dung-gia-tri: a choice column takes whole values and lists them in its own order", async () => {
    const faces = ["Tây Bắc", "Đông Nam", "Đông", null, "Đông Bắc", "Đông", "Đông - Nam"];
    const rows = faces.map((v, i) => ({ id: `h${i}`, "Unit.directionFaces": v }) as GridRow);
    const picked = (column: TypedColumn, filter: ColumnFilter) =>
      filterRows(rows, [column], { "Unit.directionFaces": filter }).map((r) => r.id);
    expect(picked(DIRECTION, ["Đông"])).toEqual(["h2", "h5"]);
    expect(picked(DIRECTION, ["Đông", "Tây Bắc"])).toEqual(["h0", "h2", "h5"]);
    // The catalog's order, and a value outside it last.
    const ordered = DIRECTION_VALUES.filter((d) => faces.includes(d));
    expect(filterOptions(DIRECTION, rows).map((o) => o.value)).toEqual([...ordered, "Đông - Nam"]);
    expect(filterWords(DIRECTION, ["Đông", "Tây Bắc"], {})).toBe("Đông hoặc Tây Bắc");
    expect(clearedFilters({ "Unit.directionFaces": ["Đông"] }, [DIRECTION])).toEqual({});

    // The same on the real grid, the list opened by the person: both choice columns in the catalog's order.
    const cases: Case[] = [
      { code: "tay-bac", catalog: flat({ directionFaces: "Tây Bắc" }) },
      { code: "dong-nam", catalog: { directionFaces: "Đông Nam", propertySubType: LAND } },
      { code: "dong", catalog: { directionFaces: "Đông", propertySubType: TOWNHOUSE } },
      { code: "dong-bac", catalog: flat({ directionFaces: "Đông Bắc" }) },
    ];
    const optionWords = () =>
      [...document.querySelectorAll('[role="button"][aria-pressed]')].map((el) =>
        (el.textContent ?? "").replace(/\d+$/, "").trim(),
      );
    const grid = render(gridOf(cases));
    await pickValue(grid.container, DIRECTION_FIELD, []);
    expect(optionWords()).toEqual(["Đông", "Đông Bắc", "Đông Nam", "Tây Bắc"]);
    cleanup();
    const one = render(gridOf(cases));
    await pickValue(one.container, TYPE, []);
    expect(optionWords()).toEqual([TYPE_WORD[APARTMENT], TYPE_WORD[TOWNHOUSE], TYPE_WORD[LAND]]);
    cleanup();
    for (const [filter, codes] of [
      [["Đông"], ["dong"]],
      [
        ["Đông", "Tây Bắc"],
        ["dong", "tay-bac"],
      ],
    ] as const) {
      const { container } = render(gridOf(cases, { filters: { [DIRECTION_FIELD]: filter } }));
      expect(codesShown(container).toSorted()).toEqual(codes);
      cleanup();
    }

    // Broken twin: the direction read as words, where «Đông» also takes the two others.
    const { filterBy: _asWords, ...plain } = DIRECTION;
    expect(picked(plain, "Đông")).not.toEqual(["h2", "h5"]);
  });

  it("sap-tang: floors sort as numbers with their letter, empty cells last both ways", () => {
    const sorted = (direction: "asc" | "desc") =>
      floorsOf(sortRows(floorRows, [FLOOR], { field: "Unit.floor", direction }));
    const up = ["2", "8", "8A", "9", "10", "12A", "15A", "20", "21"];
    expect(sorted("asc")).toEqual([...up, null]);
    expect(sorted("desc")).toEqual([...up.toReversed(), null]);
    // On the real grid a townhouse's floor counts as an empty cell, both ways.
    const cases: Case[] = [
      { code: "nha-pho", catalog: { propertySubType: TOWNHOUSE, floor: "3" } },
      ...FLOORS.filter((f) => f !== null).map((floor) => ({
        code: floor,
        catalog: flat({ floor }),
      })),
    ];
    for (const direction of ["asc", "desc"] as const) {
      const view = stored({ ...EMPTY_VIEW, sort: [{ field: FLOOR_FIELD, direction }] });
      const { container } = render(gridOf(cases, viewProps(view)));
      expect(codesShown(container), direction).toEqual([
        ...(direction === "asc" ? up : up.toReversed()),
        "nha-pho",
      ]);
      cleanup();
    }
    // Broken twin: plain text order puts 10 before 2.
    expect(up.toSorted()).not.toEqual(up);
  });
});
