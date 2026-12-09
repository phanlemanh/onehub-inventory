// @vitest-environment jsdom
// Row 16 (gui-link) E7 on a phone: ticking units on the grid's cards (lối P2). The card's tile becomes the store's tick
// box at its top left, beside the card's link and never inside it; a tap anywhere on the tile ticks or unticks; the rest
// of the card still opens the record; a list that did not ask for ticking draws no box. The box's name is «Chọn căn
// <mã>». A break pair: a box drawn inside the card's link is named.
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { typedColumn } from "../src/components/candidate/column-kind";
import { DataRegion, type GridRow } from "../src/components/candidate/data-region";
import type { RegionPhoneList } from "../src/components/candidate/phone-list";
import { Checkbox } from "../src/components/ui/checkbox";
import { sampleUnits, subdivisionNameOf } from "../src/modules/catalog";
import { SAMPLE_COMPANY, buildSampleListings } from "../src/modules/listings";
import {
  INVENTORY_FIELDS,
  ListingCard,
  inventoryRows,
  listingView,
} from "../src/modules/listings/ui";
import { togglePick } from "../src/modules/sharing";
import { tallGridViewport } from "./virtual-viewport";

vi.setConfig({ testTimeout: 20_000 });

beforeAll(() => {
  tallGridViewport();
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 360 });
  window.matchMedia = ((query: string) => {
    const max = /max-width:\s*(\d+)px/.exec(query);
    return {
      matches: max ? 360 <= Number(max[1]) : false,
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
afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

const units = sampleUnits().map((u) => ({ ...u, subdivisionName: subdivisionNameOf(u) }));
const sample = buildSampleListings({ companyId: SAMPLE_COMPANY.id, units });
const rows = (
  inventoryRows({
    listings: sample.listings,
    listingUnits: sample.listingUnits,
    units,
  }) as GridRow[]
).slice(0, 6);
const HEADERS = {
  "Listing.unitNumber": "Mã",
  "Listing.buildingName": "B",
  "Listing.subdivisionName": "S",
  "Listing.standardStatus": "TT",
  "Listing.listPrice": "Giá",
  "Unit.livingArea": "DT",
  "Unit.bedroomsTotal": "PN",
  "Listing.lastConfirmedAt": "XN",
} as const;
const columns = INVENTORY_FIELDS.map((field) => typedColumn({ field, header: HEADERS[field] }));
const code = (row: GridRow) => String(row["Listing.unitNumber"] ?? "");
const tickName = (row: GridRow) => `Chọn căn ${code(row)}`;

const card = (row: GridRow, tile: boolean) => (
  <ListingCard
    layout="row"
    view={listingView(row, HEADERS)}
    priceLabel="Giá"
    building={String(row["Listing.buildingName"] ?? "")}
    noPhoto={tile ? "tile" : "none"}
  />
);

/** The phone list as Inventory gives it, with ticking on; `inside` draws the box inside the card instead (the break). */
function Harness({ select = true, inside = false }: { select?: boolean; inside?: boolean }) {
  const [picked, setPicked] = useState<string[]>([]);
  const list: RegionPhoneList<GridRow> = {
    label: (row) => `Căn ${code(row)}`,
    card: (row) =>
      inside ? (
        <span>
          <Checkbox aria-label={tickName(row)} />
          {card(row, false)}
        </span>
      ) : (
        card(row, !select)
      ),
    ...(select && !inside
      ? {
          select: {
            ticked: (row: GridRow) => picked.includes(row.id),
            toggle: (row: GridRow) => setPicked((p) => togglePick(p, row.id)),
            label: tickName,
            tile: (row: GridRow) => (
              <span className="flex size-16 items-center justify-center rounded-md bg-muted">
                {String(row["Listing.buildingName"] ?? "")}
              </span>
            ),
          },
        }
      : {}),
  };
  return (
    <>
      <output data-slot="picked">{picked.join(",")}</output>
      <DataRegion
        title="Hàng"
        columns={columns}
        rows={rows}
        emptyWhy="x"
        phoneList={list}
        record={{ render: (row) => ({ title: code(row), body: null }) }}
      />
    </>
  );
}

const picked = () => document.querySelector("[data-slot=picked]")?.textContent ?? "";
const cards = () => [...document.querySelectorAll<HTMLElement>("[data-slot=phone-card]")];

/** What is wrong with ticking on the cards: names, where the box sits, what a tap on the tile and on the card does. */
function tickProblems(): string[] {
  const problems: string[] = [];
  const first = rows[0]!;
  const box = document.querySelector<HTMLElement>(`[aria-label="${tickName(first)}"]`);
  if (!box) return ["no tick box named «Chọn căn <mã>»"];
  if (box.closest("[data-slot=phone-card]")) return ["tick box inside the card's link"];
  const boxes = document.querySelectorAll('[data-slot="phone-card-select"] [role="checkbox"]');
  if (boxes.length !== cards().length) problems.push("a card without its tick box");
  // A tap on the tile, away from the box itself, ticks the unit and opens nothing.
  const tile = box.closest<HTMLElement>('[data-slot="phone-card-select"]')!;
  act(() => {
    fireEvent.click(tile);
  });
  if (picked() !== first.id) problems.push("a tap on the tile did not tick the unit");
  if (box.getAttribute("aria-checked") !== "true")
    problems.push("the box does not say it is ticked");
  if (new URLSearchParams(window.location.search).has("record"))
    problems.push("a tap on the tile opened the record");
  act(() => {
    fireEvent.click(box);
  });
  if (picked() !== "") problems.push("a tap on the box did not untick the unit");
  // The rest of the card still opens the record.
  act(() => {
    fireEvent.click(cards()[1]!);
  });
  if (new URLSearchParams(window.location.search).get("record") !== rows[1]!.id)
    problems.push("the card no longer opens the record");
  if (picked() !== "") problems.push("opening the record ticked a unit");
  return problems;
}

describe("ticking units on phone cards (E7)", () => {
  it("a list that does not ask for ticking draws no box", () => {
    render(<Harness select={false} />);
    expect(cards().length).toBe(rows.length);
    expect(document.querySelectorAll('[role="checkbox"]').length).toBe(0);
  });

  it("the tile is the tick box, beside the card's link; the card still opens the record", () => {
    render(<Harness />);
    expect(cards().length).toBe(rows.length);
    expect(tickProblems()).toEqual([]);
  });

  it("break: a tick box drawn inside the card's link is named", () => {
    render(<Harness inside />);
    expect(tickProblems()).toEqual(["tick box inside the card's link"]);
  });
});
