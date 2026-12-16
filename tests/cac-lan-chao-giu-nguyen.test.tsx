// @vitest-environment jsdom
// «Các lần chào» of the unit record: the six things row 1024 keeps while the layout changes (AC-5 of
// _acceptance/sua-tin-rao-cat-gia-1024): words, order, mark, arrow links, whole-day hints, turning to another listing.
// The wanted values are written down, not read from the component; each of the six has a break that names it.
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

import { sampleInventoryRows, sampleRecords } from "../src/app/(app)/inventory-sample-rows";
import { label } from "../src/modules/company-config";
import {
  ListingRecordFull,
  listingView,
  type InventoryField,
  type ListingRecordData,
  type RecordLabels,
} from "../src/modules/listings/ui";

beforeAll(() => {
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
});
afterEach(cleanup);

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
  propertyTypeValues: {
    Condominium: label("SubTypeCondominium"),
    Townhouse: label("SubTypeTownhouse"),
    "Single Family Residence": label("SubTypeSingleFamily"),
    "Unimproved Land": label("SubTypeLand"),
  },
};

const records = sampleRecords(new Date("2026-11-13T03:00:00Z"));
const id = Object.keys(records).find((k) => records[k]!.listings.length === 3)!;

function openRecord(): HTMLElement {
  const data: ListingRecordData = records[id]!;
  const row = sampleInventoryRows().find((r) => r.id === id)!;
  return render(<ListingRecordFull view={listingView(row, HEADERS)} data={data} labels={LABELS} />)
    .container;
}

/** What the list says on d6a708b56, before the layout changed. */
const WANTED = [
  {
    number: "Lần 3 · đang xem",
    status: "Đang giao dịch",
    price: "5,71 tỷ · 01/10/26",
    hint: "5,71 tỷ · 01/10/2026",
  },
  {
    number: "Lần 2",
    status: "Ngừng hẳn",
    price: "5,51 tỷ · 14/06/26",
    hint: "5,51 tỷ · 14/06/2026",
  },
  { number: "Lần 1", status: "Đã bán", price: "5,11 tỷ · 02/03/25", hint: "5,11 tỷ · 02/03/2025" },
] as const;

const NUMBER = '[data-slot="listing-in-view"], [data-slot="listing-other"]';
const linesOf = (root: ParentNode) => [
  ...root.querySelectorAll<HTMLElement>('[data-slot="listings-of-unit"] li'),
];

/** The kept things that are no longer so, by name; empty when all five that can be read without a click hold. */
function keptErrors(root: ParentNode): string[] {
  const lines = linesOf(root).map((li) => {
    const number = li.querySelector(NUMBER);
    const price = li.querySelector('[data-slot="listing-price-day"]');
    return {
      number: number?.textContent ?? "",
      status: li.querySelector("[data-status]")?.textContent ?? "",
      price: price?.textContent ?? "",
      hint: price?.getAttribute("title") ?? "",
      marked: number?.getAttribute("aria-current") === "true",
      link: number?.tagName === "BUTTON" && number.lastElementChild?.tagName === "svg",
    };
  });
  const same = (pick: (l: { status: string; price: string }) => string) =>
    lines.map(pick).join("|") === WANTED.map(pick).join("|");
  return [
    lines.map((l) => l.number).join("|") === WANTED.map((w) => w.number).join("|") ? "" : "order",
    same((l) => `${l.status} ${l.price}`) ? "" : "words",
    lines.map((l) => l.marked).join() === "true,false,false" ? "" : "mark",
    lines.map((l) => l.link).join() === "false,true,true" ? "" : "arrow links",
    lines.map((l) => l.hint).join("|") === WANTED.map((w) => w.hint).join("|") ? "" : "day hints",
  ].filter(Boolean);
}

/** The sixth: a press on an earlier listing turns the record to it. */
function pickErrors(root: HTMLElement): string[] {
  fireEvent.click(linesOf(root)[2]!.querySelector(NUMBER)!);
  const inView = linesOf(root).map((li) => li.querySelector("[aria-current]")?.textContent ?? "");
  return inView.join("|") === "||Lần 1 · đang xem" ? [] : ["picking"];
}

describe("LC-5 · what the listings keep", () => {
  it("LC-5 · words, order, mark, arrow links, whole-day hints and picking are as before", () => {
    const root = openRecord();
    expect(keptErrors(root)).toEqual([]);
    expect(pickErrors(root)).toEqual([]);
  });

  const BREAKS: readonly [name: string, change: (lines: HTMLElement[]) => void][] = [
    ["words", ([li]) => li!.querySelector("[data-status]")!.append("!")],
    ["order", ([, second, third]) => second!.before(third!)],
    ["mark", ([li]) => li!.querySelector(NUMBER)!.removeAttribute("aria-current")],
    ["arrow links", ([, li]) => li!.querySelector(`${NUMBER} svg`)!.remove()],
    [
      "day hints",
      ([li]) => {
        const price = li!.querySelector('[data-slot="listing-price-day"]')!;
        price.setAttribute("title", price.textContent!);
      },
    ],
  ];
  it.each(BREAKS)("LC-5 · break: %s", (name, change) => {
    const root = openRecord();
    change(linesOf(root));
    expect(keptErrors(root)).toContain(name);
  });

  it("LC-5 · break: picking", () => {
    const root = openRecord();
    const number = linesOf(root)[2]!.querySelector(NUMBER)!;
    number.replaceWith(number.cloneNode(true));
    expect(pickErrors(root)).toEqual(["picking"]);
  });
});
