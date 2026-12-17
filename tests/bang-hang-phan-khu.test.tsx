// @vitest-environment jsdom
// Row NT-G (_acceptance/thap-tang-danh-muc-bang-hang), E5 / AC-5: the inventory grid filters low-rise units by complex
// and row. Twelve low-rise rows in two complexes and four rows of one project, and three apartments of another project:
// the «Phân khu» column stands right after the project column with its filter box; typing a complex then a row keeps
// only that row's units of that complex, counted in the footer; both filters ride in the address and the address opens
// the same grid; below 768 px the «Lọc» sheet has the complex and the running filter is a chip; the geo tree reads
// project → complex → row. Red side: before the change the grid has no complex column (pinned 'no complex column').
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import type { GridRow } from "../src/components/candidate/data-region";
import type { Listing, ListingUnit } from "../src/generated/ontology";
import { label } from "../src/modules/company-config";
import {
  InventoryGrid,
  geoTree,
  inventoryColumns,
  inventoryRows,
  type BuildingPlace,
  type InventoryHeaders,
  type InventoryUnit,
} from "../src/modules/listings/ui";
import { tallGridViewport } from "./virtual-viewport";

vi.setConfig({ testTimeout: 20_000 });

const where = vi.hoisted(() => ({ pathname: "/inventory", search: "" }));
vi.mock("next/navigation", () => ({
  usePathname: () => where.pathname,
  useSearchParams: () => new URLSearchParams(where.search),
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));

let width = 1440;
function setWidth(w: number) {
  width = w;
  Object.defineProperty(window, "innerWidth", { configurable: true, value: w });
}

beforeAll(() => {
  tallGridViewport();
  window.matchMedia = ((query: string) => {
    const max = /max-width:\s*(\d+)px/.exec(query);
    return {
      matches: max ? width <= Number(max[1]) : false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      onchange: null,
      dispatchEvent: () => false,
    };
  }) as unknown as typeof window.matchMedia;
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
});
beforeEach(() => {
  setWidth(1440);
  where.pathname = "/inventory";
  where.search = "";
  window.history.replaceState(null, "", "/inventory");
});
afterEach(cleanup);

// ------------------------------------------------------------------------------------------------------------ fixture

const COMPLEX_FIELD = "Listing.complexName";
const LOW_RISE = "[MAU] Khu thấp tầng";
const TOWERS = "[MAU] Khu căn hộ";
const NGOC_TRAI = "[MAU] Ngọc Trai";
const SAN_HO = "[MAU] San Hô";
/** Row (dãy) → its complex: two rows in each complex of the low-rise project. */
const ROWS_OF: Readonly<Record<string, string>> = {
  LK05: NGOC_TRAI,
  LK06: NGOC_TRAI,
  LK07: SAN_HO,
  LK08: SAN_HO,
};

const base = (id: string): Listing =>
  ({
    id,
    companyId: "c-mau",
    buildingName: "",
    standardStatus: "Active",
    version: 1,
    customFields: {},
    originalEntryTimestamp: "2026-12-01T02:00:00.000Z",
    listPrice: 9_000_000_000,
  }) as Listing;

/**
 * Twelve low-rise listings (three per row) and three apartments. The Ngọc Trai listings carry the complex name on the
 * listing (as the database read gives it); the San Hô listings borrow it from the catalog unit their link points at.
 */
function fixture(): {
  listings: Listing[];
  listingUnits: Pick<ListingUnit, "listingId" | "upi">[];
  units: InventoryUnit[];
} {
  const listings: Listing[] = [];
  const listingUnits: Pick<ListingUnit, "listingId" | "upi">[] = [];
  const units: InventoryUnit[] = [];
  for (const [row, complex] of Object.entries(ROWS_OF))
    for (let n = 1; n <= 3; n++) {
      const id = `tt-${row}-${n}`;
      const upi = `upi:mau:${row}-${n}`;
      const own = complex === NGOC_TRAI ? { complexName: complex } : {};
      listings.push({
        ...base(id),
        buildingName: row,
        unitNumber: `${row}-${String(n).padStart(2, "0")}`,
        subdivisionName: LOW_RISE,
        ...own,
      } as Listing);
      listingUnits.push({ listingId: id, upi });
      units.push({
        upi,
        livingArea: 90,
        ...(complex === SAN_HO ? { complexName: complex } : {}),
      } as InventoryUnit);
    }
  for (let n = 1; n <= 3; n++) {
    const id = `ch-${n}`;
    const upi = `upi:mau:ch-${n}`;
    listings.push({
      ...base(id),
      buildingName: "[MAU] Toà A",
      unitNumber: `A-0${n}.01`,
      subdivisionName: TOWERS,
    } as Listing);
    listingUnits.push({ listingId: id, upi });
    units.push({ upi, livingArea: 70 } as InventoryUnit);
  }
  return { listings, listingUnits, units };
}

const ROWS = inventoryRows(fixture()) as GridRow[];
const PLACES: BuildingPlace[] = [
  ...Object.entries(ROWS_OF).map(([building, complex]) => ({
    project: LOW_RISE,
    complex,
    building,
  })),
  { project: TOWERS, building: "[MAU] Toà A" },
];

/** Headers of the page (src/app/(app)/inventory/page.tsx): every column's word from the label table. */
const HEADERS = {
  "Listing.unitNumber": label("Unit"),
  "Listing.buildingName": label("Building"),
  "Listing.subdivisionName": label("Subdivision"),
  [COMPLEX_FIELD]: label("Complex"),
  "Listing.standardStatus": label("StandardStatus"),
  "Listing.listPrice": label("ListPrice"),
  "Unit.livingArea": label("LivingArea"),
  "Unit.bedroomsTotal": label("BedroomsTotal"),
  "Listing.lastConfirmedAt": label("LastConfirmedAt"),
} as InventoryHeaders;
const COMPLEX = label("Complex");
const BUILDING = label("Building");

function grid(addressFilters?: readonly string[]) {
  return render(
    <InventoryGrid
      title={label("Inventory")}
      headers={HEADERS}
      rows={ROWS}
      state="ready"
      emptyWhy="x"
      reloadLabel="Tải lại"
      {...(addressFilters ? { addressFilters } : {})}
    />,
  );
}

// ----------------------------------------------------------------------------------------------------------- measures

/** The header names of the grid, in order, without their filter boxes; throws the pinned message without the column. */
function headerNames(container: HTMLElement): string[] {
  const names = [...container.querySelectorAll("thead th")].map((th) => {
    const copy = th.cloneNode(true) as HTMLElement;
    copy.querySelectorAll('[data-slot="column-filter"]').forEach((el) => el.remove());
    return copy.textContent?.trim() ?? "";
  });
  const at = names.indexOf(COMPLEX);
  if (at === -1 || names[at - 1] !== label("Subdivision")) throw new Error("no complex column");
  return names;
}

/** The filter box of a column, found by its accessible name; the complex box missing is the pinned red. */
function filterBox(header: string): HTMLInputElement {
  const box = screen.queryByLabelText(`Lọc cột ${header}`);
  if (!box) throw new Error(header === COMPLEX ? "no complex column" : `no filter box: ${header}`);
  return box as HTMLInputElement;
}

const shownIds = () =>
  [...document.querySelectorAll("tbody tr[data-row-id]")]
    .map((tr) => tr.getAttribute("data-row-id") ?? "")
    .filter((id) => !id.startsWith("nhom:"))
    .sort();
const footer = () => document.querySelector("[data-slot=region-footer-count]")?.textContent;
const idsOf = (pick: (r: GridRow) => boolean) =>
  ROWS.filter(pick)
    .map((r) => r.id)
    .sort();
const NGOC_TRAI_IDS = idsOf((r) => r.id.startsWith("tt-LK05") || r.id.startsWith("tt-LK06"));
const LK05_IDS = idsOf((r) => r.id.startsWith("tt-LK05"));

function type(box: HTMLInputElement, value: string) {
  act(() => {
    fireEvent.change(box, { target: { value } });
  });
}

/** The `filter=` values of the current address. */
const addressFilterValues = () =>
  new URLSearchParams(window.location.search).getAll("filter").map((v) => decodeURIComponent(v));

// -------------------------------------------------------------------------------------------------------------- cases

describe("bang hang phan khu (E5)", () => {
  it("rows carry the complex from the listing or its catalog unit; an apartment's cell is empty", () => {
    expect(ROWS).toHaveLength(15);
    const complexOf = (id: string) => ROWS.find((r) => r.id === id)?.[COMPLEX_FIELD];
    if (complexOf("tt-LK05-1") === undefined) throw new Error("no complex column");
    expect(complexOf("tt-LK05-1")).toBe(NGOC_TRAI);
    expect(complexOf("tt-LK07-2")).toBe(SAN_HO);
    expect(complexOf("ch-1")).toBeNull();
    const fields = inventoryColumns(HEADERS).map((c) => c.field);
    if (!fields.includes(COMPLEX_FIELD)) throw new Error("no complex column");
    expect(fields.slice(0, 4)).toEqual([
      "Listing.unitNumber",
      "Listing.buildingName",
      "Listing.subdivisionName",
      COMPLEX_FIELD,
    ]);
  });

  it("the complex column stands right after the project column, its header from the label table, with a filter box", () => {
    expect(COMPLEX).toBe("Phân khu");
    const { container } = grid();
    const names = headerNames(container);
    expect(names.slice(1, 5)).toEqual([label("Unit"), BUILDING, label("Subdivision"), COMPLEX]);
    expect(filterBox(COMPLEX)).toBeTruthy();
    expect(filterBox(BUILDING)).toBeTruthy();
    expect(footer()).toBe("15 dòng");
    const drawn = (id: string) =>
      container.querySelector(`tr[data-row-id="${id}"] td[data-col-id="${COMPLEX_FIELD}"]`);
    expect(drawn("tt-LK05-1")?.textContent?.trim()).toBe(NGOC_TRAI);
    // An apartment has no complex: its cell is drawn, with no name in it.
    expect(drawn("ch-1")).not.toBeNull();
    expect(drawn("ch-1")?.textContent).not.toMatch(/[\p{L}\p{N}]/u);
  });

  it("both filters hold together: a row text found in two complexes keeps only the rows of the complex typed", async () => {
    grid();
    type(filterBox(BUILDING), "LK0");
    await waitFor(() => expect(footer()).toBe("12 / 15 dòng"));
    type(filterBox(COMPLEX), "ngọc trai");
    await waitFor(() => expect(shownIds()).toEqual(NGOC_TRAI_IDS));
    expect(footer()).toBe("6 / 15 dòng");
  });

  it("typing a complex, then a row, keeps that row's units of that complex, counted; the address carries both", async () => {
    grid();
    type(filterBox(COMPLEX), "ngọc trai");
    await waitFor(() => expect(shownIds()).toEqual(NGOC_TRAI_IDS));
    expect(footer()).toBe("6 / 15 dòng");
    type(filterBox(BUILDING), "LK05");
    await waitFor(() => expect(shownIds()).toEqual(LK05_IDS));
    expect(footer()).toBe("3 / 15 dòng");
    await waitFor(() =>
      expect(addressFilterValues().sort()).toEqual(
        [`${COMPLEX_FIELD}:ngọc trai`, "Listing.buildingName:LK05"].sort(),
      ),
    );
  });

  it("the address opens the same grid: both boxes filled, the same rows", async () => {
    const values = [`${COMPLEX_FIELD}:ngọc trai`, "Listing.buildingName:LK05"];
    window.history.replaceState(
      null,
      "",
      `/inventory?${new URLSearchParams(values.map((v) => ["filter", v]))}`,
    );
    grid(values);
    await waitFor(() => expect(shownIds()).toEqual(LK05_IDS));
    expect(footer()).toBe("3 / 15 dòng");
    expect(filterBox(COMPLEX).value).toBe("ngọc trai");
    expect(filterBox(BUILDING).value).toBe("LK05");
  });

  it("an empty complex box filters nothing: the apartments stay", async () => {
    grid();
    type(filterBox(COMPLEX), "san hô");
    await waitFor(() => expect(footer()).toBe("6 / 15 dòng"));
    type(filterBox(COMPLEX), "");
    await waitFor(() => expect(footer()).toBe("15 dòng"));
    expect(shownIds()).toEqual(idsOf(() => true));
  });

  it("at 360 px the filter sheet has the complex, and the running filter is a chip", async () => {
    setWidth(360);
    grid();
    fireEvent.click(document.querySelector("[data-slot=phone-filter-button]")!);
    const box = await screen.findByRole("textbox", { name: `Lọc cột ${COMPLEX}` }).catch(() => {
      throw new Error("no complex column");
    });
    type(box as HTMLInputElement, "san hô");
    await waitFor(() =>
      expect(
        [...document.querySelectorAll("[data-slot=phone-card]")]
          .map((c) => c.getAttribute("data-row-id") ?? "")
          .sort(),
      ).toEqual(idsOf((r) => r.id.startsWith("tt-LK07") || r.id.startsWith("tt-LK08"))),
    );
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    const chips = await waitFor(() => {
      const found = document.querySelector<HTMLElement>("[data-slot=phone-filter-chips]");
      if (!found) throw new Error("no chip row");
      return found;
    });
    expect(within(chips).getByRole("button", { name: `Bỏ lọc ${COMPLEX}` })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Lọc (1)" })).toBeTruthy();
  });

  it("the geo tree reads project → complex → row", () => {
    const tree = geoTree(ROWS, PLACES);
    const shape = tree.map((p) => ({
      kind: p.kind,
      name: p.name,
      count: p.count,
      children: p.children.map((c) => ({
        kind: c.kind,
        name: c.name,
        count: c.count,
        children: c.children.map((b) => `${b.kind}:${b.name}:${b.count}`),
      })),
    }));
    expect(shape).toEqual([
      {
        kind: "project",
        name: LOW_RISE,
        count: 12,
        children: [
          {
            kind: "complex",
            name: NGOC_TRAI,
            count: 6,
            children: ["building:LK05:3", "building:LK06:3"],
          },
          {
            kind: "complex",
            name: SAN_HO,
            count: 6,
            children: ["building:LK07:3", "building:LK08:3"],
          },
        ],
      },
      {
        kind: "project",
        name: TOWERS,
        count: 3,
        children: [{ kind: "building", name: "[MAU] Toà A", count: 3, children: [] }],
      },
    ]);
  });
});
