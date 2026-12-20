// @vitest-environment jsdom
// Row BH-6, Hỏi-3 (a): on the phone, the unit card in the list says who keeps the unit; the head of a record does not.
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { label } from "@/modules/company-config";
import {
  INVENTORY_FIELDS,
  KEEPER_FIELD,
  ListingCard,
  NOBODY_KEY,
  listingView,
  type InventoryHeaders,
} from "@/modules/listings/ui";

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
