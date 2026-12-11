// Row dang-nhap-giu-du-bo-loc, eval E1: the inventory address a redirect builds keeps every value of every word.
// The matrix is written ahead, one row per case; a failing row names the word whose repeated value was dropped.
// Break direction (evidence/do-truoc-khi-sua.txt): with the page's old reading (first value only) every row that
// repeats a word is red with «repeated value dropped: <word>», and the single-value rows stay green.
import { describe, expect, it } from "vitest";

import { typedColumn } from "../src/components/candidate/column-kind";
import { loginHref } from "../src/components/templates/page-state";
import { safeNext } from "../src/modules/identity";
import { writeFilterAddress } from "../src/modules/listings/ui/filter-address";
import { geoHref } from "../src/modules/listings/ui/geo-tree";
import {
  englishQuery,
  inventoryAddress,
  inventoryParams,
} from "../src/modules/listings/ui/query-words";
import { placeToWrite } from "../src/modules/listings/ui/use-filter-address";

type Query = Record<string, string | string[] | undefined>;

/** The record Next hands a page for an address: one value as a string, a repeated word as a list. */
function queryOf(params: URLSearchParams): Query {
  const query: Query = {};
  for (const word of new Set(params.keys())) {
    const values = params.getAll(word);
    query[word] = values.length === 1 ? values[0] : values;
  }
  return query;
}

const given = (value: string | string[] | undefined): string[] =>
  ([] as (string | undefined)[]).concat(value).filter((v): v is string => v !== undefined);

const PRICE = typedColumn({ field: "Listing.listPrice", header: "Giá chào" });
const BUILDING = typedColumn({ field: "Listing.buildingName", header: "Toà" });

const FROM_FILTER_WRITER = queryOf(
  writeFilterAddress(
    new URLSearchParams("place=vinhomes-ocean-park-1"),
    { "Listing.listPrice": "<=50", "Listing.buildingName": "S1" },
    [PRICE, BUILDING],
  ),
);
const FROM_PLACE_WRITER = queryOf(
  new URLSearchParams([
    ...new URL(geoHref("Vinhomes Ocean Park 1"), "http://x").searchParams,
    ...new URL(geoHref("Vinhomes Ocean Park 1/S1.03"), "http://x").searchParams,
  ]),
);

const MATRIX: readonly { name: string; query: Query }[] = [
  { name: "01 no word", query: {} },
  { name: "02 one filter", query: { filter: "Listing.listPrice:<=50" } },
  {
    name: "03 two filters on two columns",
    query: { filter: ["Listing.listPrice:<=50", "Listing.buildingName:S1"] },
  },
  {
    name: "04 three filters, two on one column",
    query: {
      filter: ["Listing.bedroomsTotal:2", "Listing.bedroomsTotal:3", "Listing.listPrice:<=50"],
    },
  },
  { name: "05 two places", query: { place: ["p1", "p1/S1.03"] } },
  {
    name: "06 status, two places and one filter",
    query: { status: "Active,Pending", place: ["p1", "p2"], filter: "Listing.listPrice:<=50" },
  },
  {
    name: "07 one filter with Vietnamese marks and spaces",
    query: { filter: "Listing.directionFaces:Đông Nam" },
  },
  {
    name: "08 one filter with & : %",
    query: { filter: "Listing.publicRemarks:giảm 5% & tặng:xe" },
  },
  {
    name: "09 an open record and two filters",
    query: { record: "r-1", filter: ["Listing.listPrice:<=50", "Listing.buildingName:S1"] },
  },
  { name: "10 one saved view", query: { view: "v-1" } },
  { name: "11 an absent word beside a present one", query: { view: undefined, status: "Active" } },
  {
    name: "12 two filters with Vietnamese marks and spaces",
    query: { filter: ["Listing.directionFaces:Đông Nam", "Listing.directionFaces:Tây Bắc"] },
  },
  {
    name: "13 two filters with & : %",
    query: {
      filter: ["Listing.publicRemarks:giảm 5% & tặng:xe", "Listing.publicRemarks:100%&a=b"],
    },
  },
  {
    name: "14 two places with Vietnamese marks and spaces",
    query: { place: ["Khu đô thị Đại An", "Khu đô thị Đại An/Toà Hoa Sữa"] },
  },
  { name: "15 two places with & and %", query: { place: ["A&B", "50% xanh"] } },
  {
    name: "16 place, filter, place in turn",
    query: queryOf(new URLSearchParams("place=A&filter=Listing.listPrice%3A%3C%3D50&place=B")),
  },
  { name: "17 an address the filter writer wrote", query: FROM_FILTER_WRITER },
  { name: "18 two places the place writer wrote", query: FROM_PLACE_WRITER },
];

describe("the inventory address keeps every value of every word", () => {
  it("has the eighteen rows of the matrix, each under its own name", () => {
    expect(MATRIX).toHaveLength(18);
    expect(new Set(MATRIX.map((row) => row.name)).size).toBe(18);
  });

  it("the two writer rows carry what the writers wrote", () => {
    expect(given(FROM_FILTER_WRITER["filter"])).toHaveLength(2);
    expect(given(FROM_PLACE_WRITER["place"])).toHaveLength(2);
  });

  it.each(MATRIX)("$name", ({ query }) => {
    const address = inventoryAddress(query);
    const read = new URL(address, "http://x");
    expect(read.pathname, "the address left the inventory").toBe("/inventory");
    for (const [word, value] of Object.entries(query)) {
      expect(read.searchParams.getAll(word), `repeated value dropped: ${word}`).toEqual(
        given(value),
      );
    }
    expect(
      [...new Set(read.searchParams.keys())].sort(),
      "a word the address was not given",
    ).toEqual(
      Object.keys(query)
        .filter((word) => given(query[word]).length > 0)
        .sort(),
    );
  });

  it("an address with no word is exactly /inventory", () => {
    expect(inventoryAddress({})).toBe("/inventory");
    expect(inventoryAddress({ view: undefined })).toBe("/inventory");
  });

  it("keeps an empty value: a present word is not an absent one", () => {
    expect(inventoryParams({ filter: ["", "Listing.listPrice:<=50"] }).getAll("filter")).toEqual([
      "",
      "Listing.listPrice:<=50",
    ]);
  });
});

describe("the sign-in page brings the person back to that address", () => {
  it.each(MATRIX)("$name", ({ query }) => {
    const address = inventoryAddress(query);
    const next = new URL(loginHref(address), "http://x").searchParams.get("next");
    expect(next, "next= did not carry the address").toBe(address);
    expect(safeNext(next), "the sign-in page would return home instead").toBe(address);
  });

  it("an address with forty filters still returns to the inventory", () => {
    const filter = Array.from({ length: 40 }, (_, i) => `Listing.buildingName:Toà số ${i}`);
    const address = inventoryAddress({ filter });
    const next = new URL(loginHref(address), "http://x").searchParams.get("next");
    expect(safeNext(next)).toBe(address);
    expect(
      new URL(address, "http://x").searchParams.getAll("filter"),
      "repeated value dropped: filter",
    ).toEqual(filter);
  });
});

describe("an old link word keeps its repeated values", () => {
  it("vung twice becomes place twice, in order", () => {
    const english = englishQuery({ vung: ["Khu A", "Khu A/Toà 1"], status: "Active" });
    expect(english?.getAll("place"), "repeated value dropped: place").toEqual([
      "Khu A",
      "Khu A/Toà 1",
    ]);
    expect(english?.getAll("status")).toEqual(["Active"]);
  });
});

// The grid's address writer, once the page has opened (AC-2): the place the project and building filters amount to is
// written to `place=`. Several places together are no single place of the tree, so the writer is told none (null);
// while those two filters are still the ones the page opened with, the address keeps its `place=` values.
describe("the grid's address writer keeps the places the page opened with", () => {
  const PROJECT = "Listing.subdivisionName";
  const BUILDING = "Listing.buildingName";
  const twoBuildings = { [PROJECT]: ["Khu A"], [BUILDING]: ["S1.03", "S1.05"] };

  it("two places opened, no single place found, the place filters unchanged: place= is left as it is", () => {
    const now = { ...twoBuildings, "Listing.listPrice": "<=50" };
    expect(placeToWrite(null, twoBuildings, now), "repeated value dropped: place").toBeUndefined();
  });

  it("a place the address names that the tree does not hold: left as it is while nothing changed", () => {
    expect(placeToWrite(null, {}, { "Listing.listPrice": "<=50" })).toBeUndefined();
  });

  it("the person changed the building filter: the places go", () => {
    expect(
      placeToWrite(null, twoBuildings, { [PROJECT]: ["Khu A"], [BUILDING]: ["S1.03"] }),
    ).toBeNull();
  });

  it("the person cleared the place filters: the places go", () => {
    expect(placeToWrite(null, twoBuildings, {})).toBeNull();
  });

  it("a single place found is written whatever the page opened with", () => {
    expect(placeToWrite("Khu A›S1.03", twoBuildings, twoBuildings)).toBe("Khu A›S1.03");
  });

  it("an unknown place (undefined) stays unknown", () => {
    expect(placeToWrite(undefined, twoBuildings, {})).toBeUndefined();
  });
});

// Row bo-chip-cho-nha-dia-chi, eval E1 (rows 7-14 of the matrix in its design.md; rows 1-6 are the cases above, kept
// word for word): the keep rule holds only while the place filters have NEVER left the ones the page opened with. The
// fourth argument says they have. Break direction (evidence/do-truoc-khi-sua.txt): on the writer of main a4d0ce1b,
// which reads no fourth argument, rows 7 and 8 are red with «place= kept after the place filters moved».
describe("the grid's address writer stops keeping the opening places once the place filters moved", () => {
  const PROJECT = "Listing.subdivisionName";
  const BUILDING = "Listing.buildingName";
  const twoBuildings = { [PROJECT]: ["Khu A"], [BUILDING]: ["S1.03", "S1.05"] };
  const oneBuilding = { [PROJECT]: ["Khu A"], [BUILDING]: ["S1.03"] };
  const MOVED = "place= kept after the place filters moved";

  it("7 · opened with no place, a building picked then both chips removed: place= goes (AC-1)", () => {
    expect(placeToWrite(null, {}, {}, true), MOVED).toBeNull();
  });

  it("8 · opened with two buildings, changed, then back to the same two: place= goes (AC-4)", () => {
    expect(placeToWrite(null, twoBuildings, twoBuildings, true), MOVED).toBeNull();
  });

  it("9 · opened with no place, never moved: place= is left as it is (AC-3)", () => {
    expect(placeToWrite(null, {}, {}, false)).toBeUndefined();
  });

  it("10 · opened with two buildings, never moved, another filter changed: place= is left (AC-2)", () => {
    const now = { ...twoBuildings, "Listing.listPrice": "<=50" };
    expect(placeToWrite(null, twoBuildings, now, false)).toBeUndefined();
  });

  it("11 · moved, and the filters now amount to one place: that place is written", () => {
    expect(placeToWrite("Khu A›S1.03", {}, oneBuilding, true)).toBe("Khu A›S1.03");
  });

  it("12 · moved, the place not known yet: it stays unknown", () => {
    expect(placeToWrite(undefined, twoBuildings, oneBuilding, true)).toBeUndefined();
  });

  it("13 · opened on one place of the tree, moved, back on it: that place is written", () => {
    expect(placeToWrite("Khu A›S1.03", oneBuilding, oneBuilding, true)).toBe("Khu A›S1.03");
  });

  it("14 · opened with two buildings, moved and still different, no single place: place= goes", () => {
    expect(placeToWrite(null, twoBuildings, {}, true)).toBeNull();
  });
});
