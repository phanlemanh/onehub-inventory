// @vitest-environment jsdom
// Row BH-6 on the real grid: the keeper filter (E2 «loc-mot-gia-tri», «loc-ket-hop», AC-2, AC-3) and, Hỏi-3 (a), the
// phone card's keeper line, which the head of a record does not have.
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { filterOptions } from "@/components/candidate/data-region";
import { GRID_COPY } from "@/components/candidate/grid-copy";
import {
  EMPTY_VIEW,
  columnCellText,
  groupRows,
  type ColumnFilters,
  type GridView,
} from "@/components/candidate/grid-view";
import type { Listing } from "@/generated/ontology";
import { EMPTY } from "@/lib/format";

import { label } from "@/modules/company-config";
import { SavedViewState, type SavedView } from "@/modules/listings/saved-view";
import { storedView } from "@/modules/listings/ui/saved-view-api";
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

import type { InventoryCustomColumn } from "@/modules/listings/ui/inventory-rows";
import { savedViewLabels } from "../src/app/(app)/saved-view-labels";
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
  Element.prototype.getAnimations ??= () => [];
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

// ---- No code of a keeper is ever read by a person (AC-1, AC-2, AC-4): the whole class, not the cell alone -------------

const R = "00000000-0000-4000-8000-0000000000b3";
const CODE = new RegExp(`[0-9a-f]{8}-[0-9a-f]{4}-|${NOBODY_KEY}`);
/** The unit whose keeper came without a name: the database keeps the key and leaves the name out. */
const NAMELESS: Listing[] = [...SIX, { ...unit("N", null), listAgentKey: R }];

/** Every text and every spoken or hovered attribute of the page that holds a keeper's code. */
function codesRead(root: HTMLElement): string[] {
  const found: string[] = [];
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode())
    if (CODE.test(n.textContent ?? "")) found.push(`text: ${n.textContent}`);
  for (const el of root.querySelectorAll("*"))
    for (const name of [
      "title",
      "aria-label",
      "aria-description",
      "aria-valuetext",
      "placeholder",
      "alt",
    ])
      if (CODE.test(el.getAttribute(name) ?? "")) found.push(`${name}: ${el.getAttribute(name)}`);
  return found;
}

describe("khong-lo-ma (AC-1, AC-2, AC-4)", () => {
  const words = { header: label("ListAgent"), valueLabels: keeperLabels(NAMELESS, NOBODY_WORD) };
  const draw = (filters: ColumnFilters) =>
    render(
      <InventoryGrid
        title="Bảng hàng"
        headers={HEADERS}
        rows={inventoryRows({ listings: NAMELESS, listingUnits: [], units: [] })}
        state="ready"
        emptyWhy="x"
        reloadLabel="Tải lại"
        keeperColumn={words}
        filters={filters}
      />,
    );

  for (const [name, filters] of [
    ["no filter", {}],
    ["nobody", { [KEEPER_FIELD]: [NOBODY_KEY] }],
    ["two keepers", { [KEEPER_FIELD]: [P, Q] }],
    ["a keeper without a name", { [KEEPER_FIELD]: [R] }],
    ["a keeper no label knows", { [KEEPER_FIELD]: ["00000000-0000-4000-8000-0000000000ff"] }],
  ] as const)
    it(`cells, strip and chips show no code — filter: ${name}`, () => {
      draw(filters as ColumnFilters);
      expect(codesRead(document.body)).toEqual([]);
    });

  it("a unit whose keeper has no name reads the dash and is not among the units nobody keeps", () => {
    const { container } = draw({ [KEEPER_FIELD]: [NOBODY_KEY] });
    expect(shownCodes(container)).toEqual(["V", "X"]);
    cleanup();
    const all = draw({}).container;
    const keeperCell = (row: string) =>
      all.querySelector(`tr[data-row-id="id-${row}"] td[data-col-id="${KEEPER_FIELD}"]`)
        ?.textContent;
    expect(keeperCell("N")).toBe(EMPTY);
    expect(keeperCell("X")).toBe(NOBODY_WORD);
  });

  it("the open filter list shows no code and no line without words", async () => {
    const { container } = draw({});
    const open = container.querySelector<HTMLElement>(
      `th[data-col-id="${KEEPER_FIELD}"] [data-slot="column-filter"] button`,
    )!;
    await act(async () => void fireEvent.click(open));
    const list = document.querySelector<HTMLElement>('[data-slot="popover-content"]');
    expect(list?.textContent).toContain(NOBODY_WORD);
    expect(codesRead(document.body)).toEqual([]);
  });

  it("what a cell is copied, listed and grouped as is the dash for a keeper without a name, never the code", () => {
    const column = inventoryColumns(HEADERS, [], undefined, undefined, undefined, words).find(
      (c) => c.field === KEEPER_FIELD,
    )!;
    const rows = inventoryRows({ listings: NAMELESS, listingUnits: [], units: [] });
    expect(columnCellText(column, R)).toBe(EMPTY);
    expect(columnCellText(column, "00000000-0000-4000-8000-0000000000ff")).toBe("");
    const read = [
      ...filterOptions(column, rows).map((o) => o.label),
      ...groupRows(rows, column).map((g) => g.label),
    ];
    expect(read.filter((w) => w === "" || CODE.test(w))).toEqual([]);
  });

  it("break: the old cell, which drew the value itself, is named", () => {
    const box = document.createElement("div");
    box.innerHTML = `<span title="${P}">${NOBODY_KEY}</span>`;
    expect(codesRead(box)).toEqual([`text: ${NOBODY_KEY}`, `title: ${P}`]);
  });
});

// ---- AC-4: the page's first read failed, «Thử lại» reads it again: the grid learns the keepers only then -------------

describe("doc-loi-roi-doc-lai (AC-4)", () => {
  const gone = "00000000-0000-4000-8000-0000000000ff";
  const note = (container: HTMLElement) =>
    container.querySelector('[data-slot="filter-strip"]')?.textContent ?? "";
  const grid = (
    asked: readonly string[],
    failed: boolean,
    listings: Listing[] = SIX,
    own: readonly InventoryCustomColumn[] = [],
  ) => (
    <InventoryGrid
      customColumns={own}
      title="Bảng hàng"
      headers={HEADERS}
      rows={failed ? [] : inventoryRows({ listings, listingUnits: [], units: [] })}
      state={failed ? "error" : "ready"}
      live
      readFailed={failed}
      emptyWhy="x"
      reloadLabel="Tải lại"
      keeperColumn={{
        header: label("ListAgent"),
        valueLabels: keeperLabels(failed ? [] : listings, NOBODY_WORD),
      }}
      addressFilters={asked}
    />
  );

  it("the keeper filter of the address is on once the list is read, and no note said it did not apply", () => {
    const asked = [`${KEEPER_FIELD}:${P}`];
    const { container, rerender } = render(grid(asked, true));
    expect(note(container)).toBe("");
    rerender(grid(asked, false));
    expect(shownCodes(container)).toEqual(["P1", "P2", "Y"]);
    expect(note(container)).toContain("[Tên] P");
  });

  it("a keeper the list still does not have is told then, and the other filter stays on", () => {
    const asked = [`${KEEPER_FIELD}:${gone}`, `${KEEPER_FIELD}:${Q}`];
    const { container, rerender } = render(grid(asked, true));
    rerender(grid(asked, false));
    expect(shownCodes(container)).toEqual(["W"]);
    expect(note(container)).toContain(GRID_COPY.strip.unapplied(1));
    expect(note(container)).not.toContain(gone);
  });

  it("a later read that fails leaves the filter on, named, and in the address; so does the read after it", async () => {
    window.history.replaceState(null, "", "/inventory");
    const address = () => new URLSearchParams(window.location.search).getAll("filter");
    const asked = [`${KEEPER_FIELD}:${P}`];
    const { container, rerender } = render(grid([], false));
    // Picked by the person, so the grid writes the address from then on.
    await act(async () => {
      fireEvent.click(
        container.querySelector<HTMLElement>(
          `th[data-col-id="${KEEPER_FIELD}"] [data-slot="column-filter"] button`,
        )!,
      );
    });
    const option = [
      ...document.querySelectorAll<HTMLElement>('[role="button"][aria-pressed]'),
    ].find((el) => el.textContent?.includes("[Tên] P"))!;
    await act(async () => {
      fireEvent.click(option);
    });
    expect(shownCodes(container)).toEqual(["P1", "P2", "Y"]);
    expect(address()).toEqual(asked);
    rerender(grid([], true));
    expect(address()).toEqual(asked);
    rerender(grid([], false));
    expect(shownCodes(container)).toEqual(["P1", "P2", "Y"]);
    expect(address()).toEqual(asked);
    window.history.replaceState(null, "", "/");
  });

  it("a later read that fails takes nothing out of the address, the filter of a column it no longer gives included", async () => {
    // The class: the company's own columns and the places come from the same reads as the keepers' names.
    const own: InventoryCustomColumn[] = [{ code: "view", header: "Hướng nhìn", kind: "text" }];
    const asked = ["custom.view:hồ"];
    const address = () => new URLSearchParams(window.location.search).getAll("filter");
    window.history.replaceState(null, "", "/inventory");
    const { container, rerender } = render(grid([], false, SIX, own));
    await act(async () => {
      fireEvent.change(
        container.querySelector<HTMLInputElement>(
          'th[data-col-id="custom.view"] [data-slot="column-filter"] input',
        )!,
        { target: { value: "hồ" } },
      );
    });
    await vi.waitFor(() => expect(address()).toEqual(asked));
    rerender(grid([], true));
    expect(address()).toEqual(asked);
    rerender(grid([], false, SIX, own));
    expect(address()).toEqual(asked);
    window.history.replaceState(null, "", "/");
  });

  it("the keeper filtered on gives up the last unit: the strip still names them, the address keeps the filter", () => {
    window.history.replaceState(null, "", `/inventory?filter=${KEEPER_FIELD}:${Q}`);
    const asked = [`${KEEPER_FIELD}:${Q}`];
    // W goes from Q to P, and the page reads again: no listing names Q any more.
    const after = SIX.map((l) =>
      l.listAgentKey === Q ? { ...l, listAgentKey: P, listAgentFullName: KEEPERS[P] } : l,
    );
    const { container, rerender } = render(grid(asked, false));
    expect(shownCodes(container)).toEqual(["W"]);
    rerender(grid(asked, false, after));
    expect(shownCodes(container)).toEqual([]);
    expect(note(container)).toContain("[Tên] Q");
    expect(codesRead(document.body)).toEqual([]);
    expect(new URLSearchParams(window.location.search).getAll("filter")).toEqual(asked);
    // Opened afresh, the same address is told as not applying (the case below).
    window.history.replaceState(null, "", "/");
  });

  it("the note on a keeper the grid does not have, as the page opens, shows no code", () => {
    const { container } = render(grid([`${KEEPER_FIELD}:${gone}`], false));
    expect(note(container)).toContain(GRID_COPY.strip.unapplied(1));
    expect(codesRead(document.body)).toEqual([]);
    // Red side: the same strip with the code beside the sentence is named.
    const strip = container.querySelector('[data-slot="filter-strip"]')!;
    strip.append(` ${gone}`);
    expect(codesRead(document.body)).toEqual([`text:  ${gone}`]);
  });
});

// ---- AC-1, AC-4: a saved view and the keeper column. Each view goes through the writer, JSON and the reader it is
// stored with, as the saved-views door does -----------------------------------------------------------------------------

describe("goc-nhin-da-luu (AC-1, AC-4)", () => {
  const stored = (view: GridView): SavedView => ({
    id: "00000000-0000-4000-8000-0000000000a6",
    screen: "inventory",
    name: "[MAU] góc nhìn",
    view: SavedViewState.parse(JSON.parse(JSON.stringify(storedView(view)))),
  });
  const open = (view: GridView) =>
    render(
      <InventoryGrid
        title="Bảng hàng"
        headers={HEADERS}
        rows={inventoryRows({ listings: SIX, listingUnits: [], units: [] })}
        state="ready"
        emptyWhy="x"
        reloadLabel="Tải lại"
        keeperColumn={{ header: label("ListAgent"), valueLabels: keeperLabels(SIX, NOBODY_WORD) }}
        savedViews={[stored(view)]}
        openView={stored(view)}
        viewLabels={savedViewLabels()}
      />,
    );
  const columnsShown = (container: HTMLElement) => [
    ...new Set(
      [...container.querySelectorAll("th[data-col-id]")].map((th) =>
        th.getAttribute("data-col-id"),
      ),
    ),
  ];

  it("a view stored before the column, with another column hidden: the keeper column is shown, the hidden one stays hidden", () => {
    const { container } = open({ ...EMPTY_VIEW, hidden: ["Unit.livingArea"] });
    expect(columnsShown(container)).toContain(KEEPER_FIELD);
    expect(columnsShown(container)).not.toContain("Unit.livingArea");
  });

  it("a view stored with the keeper column hidden opens without it", () => {
    const { container } = open({ ...EMPTY_VIEW, hidden: [KEEPER_FIELD] });
    expect(columnsShown(container)).not.toContain(KEEPER_FIELD);
    expect(columnsShown(container)).toContain("Unit.livingArea");
  });

  it("a keeper filter picked while a view is open filters the grid and writes nothing beside view=", async () => {
    window.history.replaceState(null, "", "/inventory?view=a6");
    const { container } = open(EMPTY_VIEW);
    await act(async () => {
      fireEvent.click(
        container.querySelector<HTMLElement>(
          `th[data-col-id="${KEEPER_FIELD}"] [data-slot="column-filter"] button`,
        )!,
      );
    });
    await act(async () => {
      fireEvent.click(
        [...document.querySelectorAll<HTMLElement>('[role="button"][aria-pressed]')].find((el) =>
          el.textContent?.includes(NOBODY_WORD),
        )!,
      );
    });
    expect(shownCodes(container)).toEqual(["V", "X"]);
    expect(window.location.search).toBe("?view=a6");
    window.history.replaceState(null, "", "/");
  });
});
