// Row DT-9 (ma-can-khong-co-day), the tree of places with units in no row. Filter of
// _acceptance/ma-can-khong-co-day/rang/chay.sh: «noi» — E7, the place half: what each place holds, the filters it asks
// for, the place those filters give back, and the addresses people saved before this row.
// The rows are written by hand, each expected set beside them. Sample names only: [MAU].
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { placesOf, rowsOf } from "@/app/(app)/inventory-view";
import { sampleBuildingPlaces, sampleInventoryRows } from "@/app/(app)/inventory-sample-rows";
import type { GridRow } from "@/components/candidate/data-region";
import { filterRows, type ColumnFilters } from "@/components/candidate/grid-view";
import type { InventoryData } from "@/modules/listings";
import { openingFilters } from "@/modules/listings/ui/filter-address";
import {
  geoFiltersFor,
  geoHref,
  geoTree,
  placeFor,
  withoutPlace,
  type BuildingPlace,
  type GeoNode,
} from "@/modules/listings/ui/geo-tree";
import {
  COMPLEX_FIELD,
  INVENTORY_FIELDS,
  inventoryColumns,
  placeGroupOf,
  type InventoryHeaders,
} from "@/modules/listings/ui/inventory-rows";

const PROJECT = "Listing.subdivisionName";
const BUILDING = "Listing.buildingName";
const COLUMNS = inventoryColumns({
  ...Object.fromEntries(INVENTORY_FIELDS.map((f) => [f, f])),
  [COMPLEX_FIELD]: COMPLEX_FIELD,
} as unknown as InventoryHeaders);

const P = "[MAU] Dự án P";
const Q = "[MAU] Dự án Q";
const R = "[MAU] Dự án R";
const T = "[MAU] Dự án T";
const A = "[MAU] Khu A";
const B = "[MAU] Khu B";
const C = "[MAU] Khu C";

const row = (id: string, project: string, complex: string | null, building: string): GridRow =>
  ({ id, [PROJECT]: project, [COMPLEX_FIELD]: complex, [BUILDING]: building }) as GridRow;

const ROWS: GridRow[] = [
  // P: complex B and then A hold units in no row, C holds both kinds, and D's name is also a building's of P.
  row("pb1", P, B, ""),
  row("pa1", P, A, ""),
  row("pa2", P, A, ""),
  row("pc1", P, C, ""),
  row("pc2", P, C, "LK01"),
  row("pc3", P, C, "LK02"),
  row("pd1", P, "LK09", ""),
  row("pd2", P, null, "LK09"),
  // Q: its complex has the name of P's.
  row("qa1", Q, A, ""),
  // R: a project with no complex; one unit waits for the catalog, an apartment without its building.
  row("r1", R, null, ""),
  row("r2", R, null, " "),
  // T: rows only, as before this row.
  row("t1", T, A, "LK01"),
  row("t2", T, A, "LK02"),
  // No known project.
  row("x1", "", null, ""),
];
const PLACES: BuildingPlace[] = [
  { project: P, complex: C, building: "LK01" },
  { project: P, complex: C, building: "LK02" },
  { project: P, building: "LK09" },
  { project: T, complex: A, building: "LK01" },
  { project: T, complex: A, building: "LK02" },
];

/** Every place, written before the code: the path of names and the ids of its rows. */
const HOLDS: readonly (readonly [path: string, ids: readonly string[]])[] = [
  [P, ["pa1", "pa2", "pb1", "pc1", "pc2", "pc3", "pd1", "pd2"]],
  [`${P} / ${C}`, ["pc1", "pc2", "pc3"]],
  [`${P} / ${C} / LK01`, ["pc2"]],
  [`${P} / ${C} / LK02`, ["pc3"]],
  [`${P} / toà LK09`, ["pd2"]],
  // The complexes the catalog lists no row of come after the places it lists, by name.
  [`${P} / ${A}`, ["pa1", "pa2"]],
  [`${P} / ${B}`, ["pb1"]],
  [`${P} / LK09`, ["pd1"]],
  [T, ["t1", "t2"]],
  [`${T} / ${A}`, ["t1", "t2"]],
  [`${T} / ${A} / LK01`, ["t1"]],
  [`${T} / ${A} / LK02`, ["t2"]],
  [Q, ["qa1"]],
  [`${Q} / ${A}`, ["qa1"]],
  [R, ["r1", "r2"]],
];

const flat = (nodes: readonly GeoNode[], at = ""): { path: string; node: GeoNode }[] =>
  nodes.flatMap((node) => {
    // A building straight under its project says so: a complex of the same name stands beside it.
    const name = at !== "" && node.kind === "building" && !at.includes(" / ") ? "toà " : "";
    const path = at === "" ? node.name : `${at} / ${name}${node.name}`;
    return [{ path, node }, ...flat(node.children, path)];
  });
const ids = (rows: readonly GridRow[]) => rows.map((r) => r.id).sort();

describe("noi (E7)", () => {
  const tree = geoTree(ROWS, PLACES);
  const placed = new Map(flat(tree).map((x) => [x.path, x.node]));
  const at = (path: string): GeoNode => {
    const n = placed.get(path);
    if (!n) throw new Error(`no place «${path}»`);
    return n;
  };

  it("noi: the tree has each place once, with its number of units; a unit of no known project is on none", () => {
    expect(
      flat(tree)
        .map((x) => [x.path, x.node.count])
        .sort(),
      "two complexes read as one place",
    ).toEqual(HOLDS.map(([path, held]) => [path, held.length]).sort());
    expect(new Set(flat(tree).map((x) => x.node.key)).size, "two complexes read as one place").toBe(
      HOLDS.length,
    );
  });

  it("noi: the complexes the catalog lists no row of stand after its own, by name, whatever the order of the rows", () => {
    const names = (rows: readonly GridRow[]) =>
      geoTree(rows, PLACES)
        .find((n) => n.name === P)!
        .children.map((n) => `${n.kind} ${n.name}`);
    const want = [`complex ${C}`, "building LK09", `complex ${A}`, `complex ${B}`, "complex LK09"];
    expect(names(ROWS)).toEqual(want);
    expect(names([...ROWS].reverse())).toEqual(want);
  });

  it.each(HOLDS)(
    "noi: %s opens exactly its units, and its filters give the place back",
    (path, held) => {
      const node = at(path);
      const filters = geoFiltersFor(tree, [node.key]);
      expect(
        ids(filterRows(ROWS, COLUMNS, filters)),
        "opening a complex shows the whole project",
      ).toEqual(held);
      expect(placeFor(tree, ROWS, COLUMNS, filters)?.key, "place not lit after a pick").toBe(
        node.key,
      );
    },
  );

  it("noi: a complex with a unit in no row asks for its name; every other place asks what it asked before", () => {
    expect(geoFiltersFor(tree, [at(`${P} / ${C}`).key])).toEqual({
      [PROJECT]: [P],
      [COMPLEX_FIELD]: [C],
    });
    expect(geoFiltersFor(tree, [at(`${T} / ${A}`).key])).toEqual({
      [PROJECT]: [T],
      [BUILDING]: ["LK01", "LK02"],
    });
    expect(geoFiltersFor(tree, [at(`${P} / ${C} / LK01`).key])).toEqual({
      [PROJECT]: [P],
      [BUILDING]: ["LK01"],
    });
    expect(geoFiltersFor(tree, [at(P).key])).toEqual({ [PROJECT]: [P] });
  });

  it("noi: several places at once never hide a unit of one of them", () => {
    const shown = (...paths: string[]) =>
      ids(
        filterRows(
          ROWS,
          COLUMNS,
          geoFiltersFor(
            tree,
            paths.map((p) => at(p).key),
          ),
        ),
      );
    expect(shown(`${P} / ${A}`, `${P} / ${B}`)).toEqual(["pa1", "pa2", "pb1"]);
    expect(shown(`${P} / ${A}`, `${P} / ${C} / LK01`)).toEqual(
      expect.arrayContaining(["pa1", "pa2", "pc2"]),
    );
    expect(shown(`${P} / ${A}`, `${P} / toà LK09`)).toEqual(
      expect.arrayContaining(["pa1", "pa2", "pd2"]),
    );
  });

  it("noi: text typed in the complex column stays when another place is picked and lights nothing (Review Focus 3)", () => {
    const typed: ColumnFilters = { [COMPLEX_FIELD]: "khu a" };
    expect(placeFor(tree, ROWS, COLUMNS, typed), "typed complex lights a place").toBeNull();
    expect(withoutPlace({ ...typed, [PROJECT]: [T], [BUILDING]: ["LK01"] })).toEqual(typed);
    // With a place picked beside it the place stays lit, as today.
    expect(
      placeFor(tree, ROWS, COLUMNS, { ...typed, ...geoFiltersFor(tree, [at(T).key]) })?.key,
    ).toBe(at(T).key);
    // What a pick wrote goes with the pick.
    expect(withoutPlace(geoFiltersFor(tree, [at(`${P} / ${A}`).key]))).toEqual({});
  });

  it("noi: a reload with a complex open and a status chosen keeps both", () => {
    const page = geoFiltersFor(tree, [at(`${P} / ${A}`).key]);
    const read = { filters: { "Listing.standardStatus": ["Active"] } as ColumnFilters, dropped: 0 };
    expect(openingFilters(page, read, { tree, rows: ROWS, columns: COLUMNS })).toEqual({
      ...page,
      ...read.filters,
    });
  });
});

describe("noi: from the company's data (E7)", () => {
  const listing = (id: string, more: object) => ({ id, standardStatus: "Active", ...more });
  // One row of the catalog in complex C, one unit of C in no row, and a unit waiting for the catalog in that same row:
  // the person typed the row, the catalog knows its complex.
  const data = {
    current: [
      listing("wait", { subdivisionName: P, buildingName: "LK01" }),
      listing("known", { subdivisionName: P, buildingName: "LK01", complexName: C }),
      listing("loose", { subdivisionName: P, buildingName: "", complexName: C }),
      listing("alone", { subdivisionName: P, buildingName: "" }),
    ],
    earlier: [],
    listingUnits: ["wait", "known", "loose", "alone"].map((id) => ({
      listingId: id,
      upi: `u-${id}`,
    })),
    units: [
      { upi: "u-wait", subdivisionName: P, buildingName: "LK01" },
      { upi: "u-known", subdivisionName: P, buildingName: "LK01", complexName: C },
      { upi: "u-loose", subdivisionName: P, complexName: C },
      { upi: "u-alone", subdivisionName: P },
    ],
    waiting: { "u-wait": {} },
  } as unknown as InventoryData;

  it("noi: a complex opens the waiting unit of its row too, beside its units in no row", () => {
    const rows = rowsOf(data);
    const tree = geoTree(rows, placesOf(data));
    const complex = tree[0]!.children[0]!;
    expect([complex.kind, complex.name, complex.count]).toEqual(["complex", C, 3]);
    expect(
      ids(filterRows(rows, COLUMNS, geoFiltersFor(tree, [complex.key]))),
      "opening a complex misses a waiting unit",
    ).toEqual(["known", "loose", "wait"]);
    expect(tree[0]!.count).toBe(4);
  });
});

describe("noi: a waiting unit never moves a building the catalog knows (E7)", () => {
  /** The inventory as readInventory gives it: a listing says the project, complex and building of its unit. */
  const company = (
    units: readonly { id: string; complex?: string; building?: string; waits?: true }[],
  ) =>
    ({
      current: units.map((u) => ({
        id: u.id,
        standardStatus: "Active",
        subdivisionName: P,
        buildingName: u.building ?? "",
        ...(u.complex ? { complexName: u.complex } : {}),
      })),
      earlier: [],
      listingUnits: units.map((u) => ({ listingId: u.id, upi: `u-${u.id}` })),
      units: units.map((u) => ({
        upi: `u-${u.id}`,
        subdivisionName: P,
        ...(u.building ? { buildingName: u.building } : {}),
        ...(u.complex ? { complexName: u.complex } : {}),
      })),
      waiting: Object.fromEntries(units.filter((u) => u.waits).map((u) => [`u-${u.id}`, {}])),
    }) as unknown as InventoryData;
  const opened = (data: InventoryData, key: string) => {
    const rows = rowsOf(data);
    const filters = geoFiltersFor(geoTree(rows, placesOf(data)), [key]);
    return { filters, ids: ids(filterRows(rows, COLUMNS, filters)) };
  };

  it("noi: a building in no complex stays there, whatever complex a file gave a waiting unit in it", () => {
    const before = company([
      { id: "cat1", building: "LK01" },
      { id: "cat2", building: "LK01" },
    ]);
    const saved = geoTree(rowsOf(before), placesOf(before))[0]!.children[0]!.key;
    for (const at of [0, 2]) {
      const units: { id: string; complex?: string; building?: string; waits?: true }[] = [
        { id: "cat1", building: "LK01" },
        { id: "cat2", building: "LK01" },
      ];
      units.splice(at, 0, { id: "wait", building: "LK01", complex: "[MAU] Khu X", waits: true });
      const data = company(units);
      expect(opened(data, saved).ids, "old place address opens another place").toEqual([
        "cat1",
        "cat2",
        "wait",
      ]);
      expect(
        opened(data, saved).filters[BUILDING],
        "old place address opens another place",
      ).toEqual(["LK01"]);
      const cells = Object.fromEntries(rowsOf(data).map((r) => [r.id, r[COMPLEX_FIELD]]));
      expect(cells, "a waiting unit's complex is written on a catalog unit").toEqual({
        cat1: null,
        cat2: null,
        wait: "[MAU] Khu X",
      });
    }
  });

  it("noi: a complex opens every unit it counts, also a waiting one that writes the complex or the building its own way", () => {
    const data = company([
      { id: "cat", building: "LK 01", complex: C },
      { id: "loose", complex: C },
      { id: "other", building: "LK 01", complex: "Khu C", waits: true },
      { id: "spaced", building: "LK  01", waits: true },
    ]);
    const complex = geoTree(rowsOf(data), placesOf(data))[0]!.children[0]!;
    expect([complex.name, complex.count]).toEqual([C, 4]);
    expect(opened(data, complex.key).ids, "opening a complex misses a waiting unit").toEqual([
      "cat",
      "loose",
      "other",
      "spaced",
    ]);
  });
});

describe("noi: addresses saved before this row (E7)", () => {
  // Written by geoHref over these two trees at the commit this branch left main, before geo-tree.ts changed.
  const SAVED = JSON.parse(
    readFileSync(
      join(import.meta.dirname, "fixtures", "danh-muc", "dia-chi-noi-truoc-dt9.json"),
      "utf8",
    ),
  ) as { href: string; name: string; kind: string; ids: string[]; filters: ColumnFilters }[];
  // The apartment sample, and low-rise rows with a complex, a project with the separator in its name, a waiting unit.
  const S = "[MAU] Khu › 1";
  const rows = [
    ...(sampleInventoryRows() as GridRow[]),
    row("s1", S, null, "LK01"),
    row("s2", S, null, ""),
    row("t1", T, A, "LK01"),
    row("t2", T, A, "LK02"),
  ];
  const places = [...sampleBuildingPlaces(), ...PLACES.filter((p) => p.project === T)];

  it("noi: every saved address opens the same place with the same units and filters", () => {
    const tree = geoTree(rows, places);
    const now = flat(tree).map(({ node }) => {
      const filters = geoFiltersFor(tree, [node.key]);
      return {
        href: geoHref(node.key),
        name: node.name,
        kind: node.kind,
        ids: ids(filterRows(rows, COLUMNS, filters)),
        filters,
      };
    });
    expect(SAVED.length).toBeGreaterThan(14);
    expect(now, "old place address opens another place").toEqual(SAVED);
  });
});

describe("noi: a complex the catalog writes with stray spaces (E7)", () => {
  // A catalog file keeps the spaces inside a name (catalog-file.ts trims the ends only), and rows show them as one.
  const X = "[MAU] Khu X";
  const RAW = "[MAU] Khu  X";
  const unit = (id: string, building: string, complex: string) => ({ id, building, complex });
  const UNITS = [unit("row1", "LK01", RAW), unit("row2", "LK02", RAW), unit("loose", "", RAW)];
  const data = {
    current: UNITS.map((u) => ({
      id: u.id,
      standardStatus: "Active",
      subdivisionName: P,
      buildingName: u.building,
      complexName: u.complex,
    })),
    earlier: [],
    listingUnits: UNITS.map((u) => ({ listingId: u.id, upi: `u-${u.id}` })),
    units: UNITS.map((u) => ({
      upi: `u-${u.id}`,
      subdivisionName: P,
      ...(u.building ? { buildingName: u.building } : {}),
      complexName: u.complex,
    })),
  } as unknown as InventoryData;
  const rows = rowsOf(data);
  const tree = geoTree(rows, placesOf(data));
  const shown = (filters: ColumnFilters) => ids(filterRows(rows, COLUMNS, filters));

  it("noi: it is one entry that counts and opens its units in a row and in none", () => {
    expect(
      tree[0]!.children.map((n) => [n.kind, n.name, n.count]),
      "one complex stands twice on the tree",
    ).toEqual([["complex", X, 3]]);
    const complex = tree[0]!.children[0]!;
    expect(complex.children.map((n) => [n.name, n.count])).toEqual([
      ["LK01", 1],
      ["LK02", 1],
    ]);
    const filters = geoFiltersFor(tree, [complex.key]);
    expect(shown(filters), "a complex opens other units than it counts").toEqual([
      "loose",
      "row1",
      "row2",
    ]);
    expect(placeFor(tree, rows, COLUMNS, filters)?.key).toBe(complex.key);
  });

  it("noi: an address saved with the stray spaces opens the place and lights its entry", () => {
    const saved = (...parts: string[]) => {
      const filters = geoFiltersFor(tree, [parts.join("›")]);
      return [shown(filters), placeFor(tree, rows, COLUMNS, filters)?.name];
    };
    const message = "an address with stray spaces opens nothing";
    expect(saved(P, RAW), message).toEqual([["loose", "row1", "row2"], X]);
    expect(saved(P, RAW, "LK02"), message).toEqual([["row2"], "LK02"]);
  });

  it("noi: a complex with every unit in a row keeps its saved address and its saved view", () => {
    // What people hold today: the address says the name with its stray spaces, the view lists the buildings.
    const inRows = [...rows.filter((r) => r.id !== "loose"), row("other", P, null, "S9")];
    const placed = geoTree(inRows, [...placesOf(data), { project: P, building: "S9" }]);
    const view: ColumnFilters = { [PROJECT]: [P], [BUILDING]: ["LK01", "LK02"] };
    expect(
      geoFiltersFor(placed, [[P, RAW].join("›")]),
      "an address with stray spaces opens nothing",
    ).toEqual(view);
    expect(ids(filterRows(inRows, COLUMNS, view))).toEqual(["row1", "row2"]);
    expect(placeFor(placed, inRows, COLUMNS, view)?.name).toBe(X);
    // The same view once the complex has a unit in no row: the units it always showed, none more.
    expect(shown(view)).toEqual(["row1", "row2"]);
  });

  it("noi: the group of its units in no row reads the name as one", () => {
    const one = row("one", P, X, "");
    const two = row("two", P, RAW, "");
    const group = placeGroupOf([one, two]);
    expect(group(two)).toEqual(group(one));
    expect(group(one)?.label).toBe(X);
  });
});
