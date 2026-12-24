// What the view says of a unit's complex when two projects have one name (row DT-11): the catalog of VNRE brings
// projects of one name, so a name no longer says which project a unit is in. The key of the project does.
import { describe, expect, it } from "vitest";

import type { InventoryData } from "@/modules/listings";
import { geoTree, type GeoNode } from "@/modules/listings/ui";

import { placesOf, rowsOf } from "./inventory-view";

const NAME = "[MAU] Khu Đô Thị";
const COMPLEX = "[MAU] Khu Phía Đông";
const HERE = "mau-khu-mot";
const THERE = "mau-khu-hai";

const OWN = "00000000-0000-4000-8000-0000000000d1";

interface Said {
  id: string;
  projectKey?: string;
  complexName?: string;
  /** The project the company made that a waiting unit is in. */
  own?: string;
}

/** An inventory with one listing for each unit, every unit in a project of the same name; «wait» waits for the catalog. */
function inventory(units: readonly Said[]): InventoryData {
  return {
    current: units.map(({ id, complexName }) => ({
      id: `l-${id}`,
      standardStatus: "Active",
      subdivisionName: NAME,
      buildingName: "LK01",
      ...(complexName ? { complexName } : {}),
    })),
    earlier: [],
    listingUnits: units.map(({ id }) => ({ listingId: `l-${id}`, upi: id })),
    units: units.map(({ id, own: _own, ...unit }) => ({
      upi: id,
      unitNumber: id,
      subdivisionName: NAME,
      buildingName: "LK01",
      ...unit,
    })),
    waiting: Object.fromEntries(
      units
        .filter(({ id }) => id === "wait")
        .map(({ id, own }) => [id, own ? { project: { pendingSubdivisionId: own } } : {}]),
    ),
  } as unknown as InventoryData;
}

const complexesOf = (data: InventoryData) =>
  Object.fromEntries(rowsOf(data).map((r) => [r.id, r["Listing.complexName"] ?? null]));
const flat = (nodes: readonly GeoNode[]): [string, string, number][] =>
  nodes.flatMap((n) => [
    [n.kind, n.name, n.count] as [string, string, number],
    ...flat(n.children),
  ]);
const treeOf = (data: InventoryData) => flat(geoTree(rowsOf(data), placesOf(data)));

describe("two projects of one name, each with a row LK01", () => {
  const theirs = { id: "known", projectKey: THERE, complexName: COMPLEX };
  const BOTH = [theirs, { id: "wait", projectKey: HERE }];

  it.each([
    ["the complex read first", BOTH],
    ["the complex read last", BOTH.toReversed()],
  ])("a unit takes no complex from the other project: %s", (_, units) => {
    expect(complexesOf(inventory(units)), "the complex of another project of that name").toEqual({
      "l-known": COMPLEX,
      "l-wait": null,
    });
  });

  it("the tree puts the row under neither project's complex, and counts each unit once", () => {
    for (const units of [BOTH, BOTH.toReversed()])
      expect(treeOf(inventory(units)), "a unit stands in another project's complex").toEqual([
        ["project", NAME, 2],
        ["building", "LK01", 2],
      ]);
  });

  it("a waiting unit of the project itself still takes the complex of its row (row DT-9)", () => {
    const data = inventory([theirs, { id: "wait", projectKey: THERE }]);
    expect(complexesOf(data)).toEqual({ "l-known": COMPLEX, "l-wait": COMPLEX });
    expect(treeOf(data)).toEqual([
      ["project", NAME, 2],
      ["complex", COMPLEX, 2],
      ["building", "LK01", 2],
    ]);
  });

  it("the company's own project of that name never takes a building of the catalog off its complex", () => {
    const own: Said = { id: "wait", projectKey: OWN, own: OWN };
    const together = [
      ["project", NAME, 2],
      ["complex", COMPLEX, 2],
      ["building", "LK01", 2],
    ];
    const why = "a waiting unit took the catalog's row off its complex";
    for (const its of [own, { ...own, complexName: "[MAU] Khu Phía Tây" }])
      for (const units of [
        [theirs, its],
        [its, theirs],
      ]) {
        expect(treeOf(inventory(units)), why).toEqual(together);
        // The unit itself still says only what it was given: the complex is the other project's.
        expect(complexesOf(inventory(units))["l-wait"]).toBe(its.complexName ?? null);
      }
    // Alone, it stands where the company said.
    expect(treeOf(inventory([{ ...own, complexName: COMPLEX }]))).toEqual([
      ["project", NAME, 1],
      ["complex", COMPLEX, 1],
      ["building", "LK01", 1],
    ]);
  });

  it("a unit whose project has no key takes no complex from one that has", () => {
    expect(complexesOf(inventory([theirs, { id: "wait" }]))).toEqual({
      "l-known": COMPLEX,
      "l-wait": null,
    });
  });
});
