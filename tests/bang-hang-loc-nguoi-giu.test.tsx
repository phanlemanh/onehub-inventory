// @vitest-environment jsdom
// Row BH-6 on the real grid: the keeper filter (E2 «loc-mot-gia-tri», «loc-ket-hop», AC-2, AC-3) and, Hỏi-3 (a), the
// phone card's keeper line, which the head of a record does not have.
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { filterOptions } from "@/components/candidate/data-region";
import type { ColumnFilters } from "@/components/candidate/grid-view";
import type { Listing } from "@/generated/ontology";

import { label } from "@/modules/company-config";
import {
  INVENTORY_FIELDS,
  KEEPER_FIELD,
  InventoryGrid,
  ListingCard,
  NOBODY_KEY,
  inventoryColumns,
  inventoryRows,
  keeperLabels,
  listingView,
  type InventoryHeaders,
} from "@/modules/listings/ui";

import { tallGridViewport } from "./virtual-viewport";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
vi.setConfig({ testTimeout: 20_000 });
beforeAll(() => {
  tallGridViewport();
  // Desktop width (matches: false), as the other grid tests: the grid draws its table, not the phone cards.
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
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

const HEADERS = Object.fromEntries(INVENTORY_FIELDS.map((f) => [f, `h:${f}`])) as InventoryHeaders;
const ROW = {
  id: "r1",
  "Listing.unitNumber": "[MAU] A-01",
  "Listing.buildingName": "[MAU] A",
  "Listing.standardStatus": "Active",
  "Listing.listPrice": 3_000_000_000,
  "Unit.livingArea": 70,
  "Unit.bedroomsTotal": 2,
  [KEEPER_FIELD]: NOBODY_KEY,
};
const keeperLine = (container: HTMLElement) =>
  container.querySelector('[data-slot="listing-card-keeper"]')?.textContent ?? null;

afterEach(cleanup);

describe("the phone card's keeper line (Hỏi-3 a)", () => {
  it("a card in the list reads «<keeper word> · <name>», under the facts", () => {
    const { container } = render(
      <ListingCard
        layout="row"
        view={listingView(ROW, HEADERS)}
        priceLabel="Giá"
        keeper={{ label: label("ListAgent"), name: "[Tên] P" }}
      />,
    );
    expect(keeperLine(container)).toBe(`${label("ListAgent")} · [Tên] P`);
    const facts = container.querySelector('[data-slot="listing-card-facts"]');
    const keeper = container.querySelector('[data-slot="listing-card-keeper"]');
    expect(facts!.compareDocumentPosition(keeper!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("a unit nobody keeps says so in words", () => {
    const { container } = render(
      <ListingCard
        layout="row"
        view={listingView(ROW, HEADERS)}
        priceLabel="Giá"
        keeper={{ label: label("ListAgent"), name: label("NoListAgent") }}
      />,
    );
    expect(keeperLine(container)).toBe(`${label("ListAgent")} · ${label("NoListAgent")}`);
  });

  it("without the keeper's words, and at the head of a record, the card has no keeper line", () => {
    const view = listingView(ROW, HEADERS);
    const row = render(<ListingCard layout="row" view={view} priceLabel="Giá" />);
    expect(keeperLine(row.container)).toBeNull();
    cleanup();
    const head = render(
      <ListingCard view={view} priceLabel="Giá" keeper={{ label: "x", name: "[Tên] P" }} />,
    );
    expect(keeperLine(head.container)).toBeNull();
  });
});

// ---- E2: six units written before — X and V nobody keeps, Y and two more of P, W of Q ----------------------------------

const P = "00000000-0000-4000-8000-0000000000b1";
const Q = "00000000-0000-4000-8000-0000000000b2";
const KEEPERS = { [P]: "[Tên] P", [Q]: "[Tên] Q" } as const;

function unit(
  code: string,
  keeper: string | null,
  status: Listing["standardStatus"] = "Active",
): Listing {
  return {
    id: `id-${code}`,
    companyId: "c",
    buildingName: "[MAU] A",
    unitNumber: code,
    standardStatus: status,
    listPrice: 3_000_000_000,
    version: 1,
    ...(keeper
      ? { listAgentKey: keeper, listAgentFullName: KEEPERS[keeper as keyof typeof KEEPERS] }
      : {}),
  };
}

const SIX = [
  unit("X", null),
  unit("V", null, "Pending"),
  unit("Y", P),
  unit("W", Q),
  unit("P1", P, "Pending"),
  unit("P2", P),
];
const ROWS = inventoryRows({ listings: SIX, listingUnits: [], units: [] });
const NOBODY_WORD = label("NoListAgent");
const KEEPER_WORDS = { header: label("ListAgent"), valueLabels: keeperLabels(SIX, NOBODY_WORD) };

function gridWith(filters: ColumnFilters) {
  return render(
    <InventoryGrid
      title="Bảng hàng"
      headers={HEADERS}
      rows={ROWS}
      state="ready"
      emptyWhy="x"
      reloadLabel="Tải lại"
      keeperColumn={KEEPER_WORDS}
      filters={filters}
    />,
  );
}

const shownCodes = (container: HTMLElement): string[] =>
  [...container.querySelectorAll("tbody tr[data-row-id]")]
    .map((tr) => (tr.getAttribute("data-row-id") ?? "").replace(/^id-/, ""))
    .sort();
const footerCount = (container: HTMLElement) =>
  container.querySelector('[data-slot="region-footer-count"]')?.textContent?.trim() ?? "";

/** The units a filter on nobody shows that someone keeps: the red side of «loc-mot-gia-tri». */
function keptInNobody(codes: readonly string[]): string[] {
  const kept = new Set(SIX.filter((l) => l.listAgentKey).map((l) => l.unitNumber));
  return codes
    .filter((c) => kept.has(c))
    .map((c) => `loc-mot-gia-tri: lọc chưa ai giữ còn căn ${c}`);
}

describe("loc-mot-gia-tri (E2, AC-2)", () => {
  it("the value list holds the nobody word and each keeper's name once, never a code", () => {
    const keeper = inventoryColumns(
      HEADERS,
      [],
      undefined,
      undefined,
      undefined,
      KEEPER_WORDS,
    ).find((c) => c.field === KEEPER_FIELD)!;
    const options = filterOptions(keeper, ROWS);
    expect(options.map((o) => o.label).sort()).toEqual([NOBODY_WORD, "[Tên] P", "[Tên] Q"].sort());
    expect(options.map((o) => o.value).sort()).toEqual([NOBODY_KEY, P, Q].sort());
  });

  it("nobody on the grid shows exactly X and V, the footer says 2 of 6, the chip says the word", () => {
    const { container } = gridWith({ [KEEPER_FIELD]: [NOBODY_KEY] });
    const codes = shownCodes(container);
    expect(keptInNobody(codes)).toEqual([]);
    expect(codes).toEqual(["V", "X"]);
    expect(footerCount(container)).toContain("2 / 6");
    const strip = container.querySelector('[data-slot="filter-strip"]')?.textContent ?? "";
    expect(strip).toContain(NOBODY_WORD);
    expect(strip).not.toContain(NOBODY_KEY);
  });

  it("each cell of the drawn grid reads the keeper's name or the nobody word, never the code (AC-1)", () => {
    const { container } = gridWith({});
    const words = Object.fromEntries(
      [...container.querySelectorAll("tbody tr[data-row-id]")].map((tr) => [
        (tr.getAttribute("data-row-id") ?? "").replace(/^id-/, ""),
        tr.querySelector(`td[data-col-id="${KEEPER_FIELD}"]`)?.textContent,
      ]),
    );
    expect(words).toEqual({
      X: NOBODY_WORD,
      V: NOBODY_WORD,
      Y: "[Tên] P",
      W: "[Tên] Q",
      P1: "[Tên] P",
      P2: "[Tên] P",
    });
  });

  it("break: a kept unit let into the nobody filter is named", () => {
    expect(keptInNobody(["X", "Y"])).toEqual(["loc-mot-gia-tri: lọc chưa ai giữ còn căn Y"]);
  });
});

describe("loc-ket-hop (E2, AC-3)", () => {
  it("nobody and the status «Active» together show X alone", () => {
    const { container } = gridWith({
      [KEEPER_FIELD]: [NOBODY_KEY],
      "Listing.standardStatus": ["Active"],
    });
    expect(shownCodes(container)).toEqual(["X"]);
  });

  it("P and Q show the four units of the two keepers; no filter shows all six", () => {
    const two = gridWith({ [KEEPER_FIELD]: [P, Q] });
    expect(shownCodes(two.container)).toEqual(["P1", "P2", "W", "Y"]);
    const strip = two.container.querySelector('[data-slot="filter-strip"]')?.textContent ?? "";
    expect(strip).not.toContain(P);
    cleanup();
    expect(shownCodes(gridWith({}).container)).toEqual(["P1", "P2", "V", "W", "X", "Y"]);
  });
});
