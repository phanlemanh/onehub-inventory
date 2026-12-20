// Row 2d (bang-hang-theo-dia-ly), E1, E3, E6: the geography tree read from the grid's own rows and the catalog, the
// filters a place asks for, and the place a set of filters amounts to.
//   tree — built from sampleInventoryRows() and sampleBuildingPlaces() (the real writers, no hand-written rows), it
//     matches a matrix of 10 places written ahead, in catalog order and parent → child. Breaks: drop every row of
//     S1.02 → «noi mat: S1.02»; an empty building in the catalog → «noi rong hien: <toà>».
//   filters — each of the 10 places filters exactly its rows, by id set, with the counts written ahead.
//   placeFor — 7 cases written ahead, plus «Park 1» against «Park 10»; each pins «noi lech: <ca>».
import { describe, expect, it } from "vitest";

import {
  sampleBuildingPlaces,
  sampleInventoryRows,
} from "../../../app/(app)/inventory-sample-rows";
import type { GridRow } from "../../../components/candidate/data-region";
import { filterRows, type ColumnFilters } from "../../../components/candidate/grid-view";
import { flattenLinks, linkHref, type NavLink } from "../../../components/templates/nav-items";

import {
  geoFiltersFor,
  geoHref,
  geoSections,
  geoTree,
  placeFor,
  withoutPlace,
  type BuildingPlace,
  type GeoNode,
} from "./geo-tree";
import { INVENTORY_FIELDS, inventoryColumns, type InventoryField } from "./inventory-rows";

const ROWS = sampleInventoryRows() as GridRow[];
const PLACES = sampleBuildingPlaces();
const HEADERS = Object.fromEntries(INVENTORY_FIELDS.map((f) => [f, f])) as Record<
  InventoryField,
  string
>;
const COLUMNS = inventoryColumns(HEADERS);
// Names of the two lone buildings, read from the catalog's places so the words stay the catalog's own (the label rule
// of tests/language.test.ts); the matrix still pins where they stand and what they hold.
const lone = (project: string) => PLACES.find((p) => p.project.startsWith(project))!.building;
const E1 = lone("Vinhomes Ocean Park 2");
const C1 = lone("Vinhomes Ocean Park 3");
const P1 = "Vinhomes Ocean Park 1";
const P2 = "Vinhomes Ocean Park 2 – The Empire";
const P3 = "Vinhomes Ocean Park 3 – The Crown";

/** The 10 places written ahead: name, depth, rows. */
const MATRIX: [string, number, number][] = [
  [P1, 0, 36],
  ["The Sapphire 1", 1, 36],
  ["S1.01", 2, 6],
  ["S1.02", 2, 9],
  ["S1.03", 2, 10],
  ["S1.05", 2, 11],
  [P2, 0, 12],
  [E1, 1, 12],
  [P3, 0, 12],
  [C1, 1, 12],
];

function walk(nodes: readonly GeoNode[], depth = 0): [string, number, number][] {
  return nodes.flatMap((n) => [
    [n.name, depth, n.count] as [string, number, number],
    ...walk(n.children, depth + 1),
  ]);
}

/** Every place of the matrix shows, and nothing else; throws naming the first one missing or extra. */
function checkPlaces(tree: readonly GeoNode[], want: readonly [string, number, number][]): void {
  const got = walk(tree);
  for (const w of want) if (!got.some((g) => g[0] === w[0])) throw new Error(`noi mat: ${w[0]}`);
  for (const g of got)
    if (!want.some((w) => w[0] === g[0])) throw new Error(`noi rong hien: ${g[0]}`);
  expect(got).toEqual(want);
}

const node = (tree: readonly GeoNode[], name: string): GeoNode =>
  flat(tree).find((n) => n.name === name)!;
const flat = (nodes: readonly GeoNode[]): GeoNode[] =>
  nodes.flatMap((n) => [n, ...flat(n.children)]);
const ids = (rows: readonly GridRow[]) => rows.map((r) => r.id).sort();

describe("tree", () => {
  const tree = geoTree(ROWS, PLACES);

  it("10 places written ahead, in catalog order, parent → child", () => {
    expect(MATRIX).toHaveLength(10);
    checkPlaces(tree, MATRIX);
  });

  it("break: dropping every row of S1.02 is caught", () => {
    const without = ROWS.filter((r) => r["Listing.buildingName"] !== "S1.02");
    expect(() => checkPlaces(geoTree(without, PLACES), MATRIX)).toThrow("noi mat: S1.02");
  });

  it("break: an empty building in the catalog would be caught", () => {
    const bad = geoTree(ROWS, PLACES);
    bad[0]!.children[0]!.children.push({
      kind: "building",
      key: "x",
      name: "S1.09",
      count: 0,
      children: [],
    });
    expect(() => checkPlaces(bad, MATRIX)).toThrow("noi rong hien: S1.09");
  });

  it("a place without rows does not show; a building the catalog does not know stands under its project", () => {
    const places: BuildingPlace[] = [
      ...PLACES,
      { project: P1, complex: "The Sapphire 1", building: "S1.09" },
    ];
    expect(walk(geoTree(ROWS, places)).map((w) => w[0])).not.toContain("S1.09");
    const stray = [...ROWS, { ...ROWS[0]!, id: "la", "Listing.buildingName": "[MAU] Lạ" }];
    const p1 = geoTree(stray, PLACES)[0]!;
    expect(p1.children.map((c) => c.name)).toEqual(["The Sapphire 1", "[MAU] Lạ"]);
  });

  it("no rows: an empty tree, and the second column says so in one group", () => {
    expect(geoTree([], PLACES)).toEqual([]);
    const words = {
      all: "Tất cả",
      emptyTitle: "[nhóm rỗng]",
      empty: "[câu sàn rỗng]",
    };
    // Row BH-1: the empty company's group is drawn as the column with places is, under the same head.
    expect(geoSections([], words)).toEqual([
      {
        title: "[nhóm rỗng]",
        heading: "[nhóm rỗng]",
        foldable: true,
        items: [],
        empty: words.empty,
      },
    ]);
    const full = geoSections(tree, words);
    expect(full.map((s) => s.title)).toEqual([P1, P2, P3]);
    expect(full.some((s) => s.empty)).toBe(false);
  });

  it("the second column's entries: the project's own line first, complexes holding their buildings, no counts", () => {
    const [p1, p2] = geoSections(tree, { all: "Tất cả", emptyTitle: "", empty: "" });
    // Row BH-1 (the owner's trial): the project's own line is its name, and it opens the whole project.
    expect(p1!.items.map((i) => i.title)).toEqual([P1, "The Sapphire 1"]);
    // The trial drops «Tất cả» from every group: it is not drawn anywhere in the column's entries.
    const every = geoSections(tree, { all: "Tất cả", emptyTitle: "", empty: "" }).flatMap((s) =>
      flattenLinks(s.items).map((l) => l.title),
    );
    expect(every).not.toContain("Tất cả");
    expect(p1!.items[0]!.href).toBe(geoHref(tree[0]!.key));
    expect([p1!.foldable, p2!.foldable]).toEqual([true, true]);
    expect(p1!.items[1]!.children!.map((i) => i.title)).toEqual([
      "S1.01",
      "S1.02",
      "S1.03",
      "S1.05",
    ]);
    expect(p2!.items.map((i) => i.title)).toEqual([P2, E1]);
    expect(JSON.stringify(p1)).not.toMatch(/"count"/);
  });
});

/**
 * VP5 (AC-5): a place's address opened from `search` on the inventory keeps the other filters of the open address and
 * names the place alone; throws «mat loc khac» when a filter is dropped, «noi lech» when the place is not its own.
 */
function checkPlaceAddress(link: NavLink, search: string, kept: Record<string, string>): void {
  const url = new URL(linkHref(link, "/inventory", search), "http://x");
  if (url.pathname !== "/inventory") throw new Error("noi lech");
  for (const [k, v] of Object.entries(kept))
    if (url.searchParams.get(k) !== v) throw new Error("mat loc khac");
  const own = new URL(link.href, "http://x").searchParams.getAll("place");
  if (JSON.stringify(url.searchParams.getAll("place")) !== JSON.stringify(own))
    throw new Error("noi lech");
  for (const gone of ["building", "subdivision", "view"])
    if (url.searchParams.has(gone)) throw new Error("noi lech");
}

describe("a place's address (VP5)", () => {
  const tree = geoTree(ROWS, PLACES);
  const links = geoSections(tree, { all: "Tất cả", emptyTitle: "", empty: "" }).flatMap((s) =>
    flattenLinks(s.items),
  );
  // Everything the inventory address can hold: a status shortcut, a unit code, an open record (kept); a place, the
  // top-bar search's building and project, a saved view (dropped).
  const open =
    "status=Active&unit=S1.0301&record=r1&place=old&building=S1.01&subdivision=P&view=v1";
  const kept = { status: "Active", unit: "S1.0301", record: "r1" };

  it("every place keeps the open address's other filters, so a press before the page comes alive keeps them", () => {
    expect(links).toHaveLength(10);
    for (const link of links) checkPlaceAddress(link, open, kept);
  });

  it("with nothing else open a place's address is its own; from another screen too", () => {
    for (const link of links) {
      expect(linkHref(link, "/inventory", "")).toBe(link.href);
      expect(linkHref(link, "/contacts", "status=Active")).toBe(link.href);
    }
  });

  it("an entry that does not keep the address opens its own href, as the status shortcuts do", () => {
    const shortcut: NavLink = { href: "/inventory?status=Pending", title: "[trạng thái]" };
    expect(linkHref(shortcut, "/inventory", open)).toBe(shortcut.href);
  });

  it("break: a place without what it keeps drops the status filter", () => {
    const bare: NavLink = { ...links[2]!, keepAddress: undefined };
    expect(() => checkPlaceAddress(bare, open, kept)).toThrow("mat loc khac");
    const greedy: NavLink = { ...links[2]!, keepAddress: { except: [] } };
    expect(() => checkPlaceAddress(greedy, open, kept)).toThrow("noi lech");
  });
});

/** Every row in `want` is among `got`; throws otherwise. */
function checkTakesAll(got: readonly string[], want: readonly string[]): void {
  if (want.some((id) => !got.includes(id))) throw new Error("bo sot dong ten thua cach");
}

describe("filters", () => {
  const tree = geoTree(ROWS, PLACES);

  it.each(MATRIX)("%s filters exactly its rows", (name, _depth, count) => {
    const n = node(tree, name);
    const got = ids(filterRows(ROWS, COLUMNS, geoFiltersFor(tree, [n.key])));
    const project = n.key.split("›")[0];
    const buildings = new Set(
      flat([n])
        .filter((x) => x.kind === "building")
        .map((x) => x.name),
    );
    const want = ids(
      ROWS.filter(
        (r) =>
          r["Listing.subdivisionName"] === project &&
          (n.kind === "project" || buildings.has(String(r["Listing.buildingName"]))),
      ),
    );
    for (const id of got) if (!want.includes(id)) throw new Error(`thua dong: ${id}`);
    expect(got).toEqual(want);
    expect(got).toHaveLength(count);
  });

  it("a complex asks for its project and its buildings; a project for its name only", () => {
    expect(geoFiltersFor(tree, [node(tree, "The Sapphire 1").key])).toEqual({
      "Listing.subdivisionName": [P1],
      "Listing.buildingName": ["S1.01", "S1.02", "S1.03", "S1.05"],
    });
    expect(geoFiltersFor(tree, [node(tree, P2).key])).toEqual({ "Listing.subdivisionName": [P2] });
    expect(geoFiltersFor(tree, ["khong-co"])).toEqual({});
  });

  it("names with stray spaces (a Sheet import, row 7d) show once and a pick takes their rows", () => {
    // Two rows of S1.03 whose names carry spaces at the ends and inside; the stored values stay as they are.
    const messy = ROWS.filter((r) => r["Listing.buildingName"] === "S1.03")
      .slice(0, 2)
      .map((r, i) => ({
        ...r,
        id: `long-${i}`,
        "Listing.subdivisionName": ` ${P1.replace(" ", "  ")} `,
        "Listing.buildingName": "S1.03  ",
      }));
    const rows = [...ROWS, ...messy];
    const t = geoTree(rows, PLACES);
    expect(flat(t).filter((x) => x.name === "S1.03")).toHaveLength(1);
    const got = filterRows(rows, COLUMNS, geoFiltersFor(t, [node(t, "S1.03").key]));
    checkTakesAll(ids(got), ["long-0", "long-1"]);
    expect(got).toHaveLength(node(tree, "S1.03").count + 2);
    expect(messy[0]!["Listing.buildingName"]).toBe("S1.03  ");
  });

  it("break: a pick that misses the rows with stray spaces is caught", () => {
    expect(() => checkTakesAll(["a"], ["long-0", "long-1"])).toThrow("bo sot dong ten thua cach");
  });

  it("withoutPlace keeps every other filter", () => {
    expect(
      withoutPlace({
        "Listing.subdivisionName": [P1],
        "Listing.buildingName": "S1",
        "Listing.standardStatus": "Active",
      }),
    ).toEqual({ "Listing.standardStatus": "Active" });
  });
});

describe("placeFor", () => {
  const tree = geoTree(ROWS, PLACES);
  const key = (name: string) => node(tree, name).key;
  const CASES: [string, ColumnFilters, string | null][] = [
    ["dự án", geoFiltersFor(tree, [key(P1)]), key(P1)],
    ["phân khu", geoFiltersFor(tree, [key("The Sapphire 1")]), key("The Sapphire 1")],
    ["toà", geoFiltersFor(tree, [key("S1.03")]), key("S1.03")],
    [
      "thiếu một toà",
      { "Listing.subdivisionName": [P1], "Listing.buildingName": ["S1.01", "S1.02", "S1.03"] },
      null,
    ],
    ["chữ một phần", { "Listing.subdivisionName": "park" }, null],
    ["chữ trọn tên toà", { "Listing.buildingName": "s1.02" }, key("S1.02")],
    ["không lọc", { "Listing.standardStatus": "Active" }, null],
  ];

  it.each(CASES)("%s", (name, filters, want) => {
    const got = placeFor(tree, ROWS, COLUMNS, filters)?.key ?? null;
    if (got !== want) throw new Error(`noi lech: ${name}`);
  });

  it("7 cases written ahead", () => expect(CASES).toHaveLength(7));

  it("«Park 1» typed takes «Park 10» too, so no place lights; picked, it lights Park 1", () => {
    const ten = ROWS.filter((r) => r["Listing.subdivisionName"] === P2).map((r) => ({
      ...r,
      id: `10-${r.id}`,
      "Listing.subdivisionName": "Vinhomes Ocean Park 10",
    }));
    const rows = [...ROWS, ...ten];
    const t = geoTree(rows, PLACES);
    const p1 = t.find((n) => n.name === P1)!;
    expect(placeFor(t, rows, COLUMNS, { "Listing.subdivisionName": P1 })).toBeNull();
    expect(placeFor(t, rows, COLUMNS, { "Listing.subdivisionName": [P1] })?.key).toBe(p1.key);
  });
});

// Row DT-5a (ten-du-an-can-cho-ra-mat), E8: a unit the catalog does not have may carry a project and no building.
describe("khong ten toa (DT-5a)", () => {
  const BOTH = "[MAU] Khu Một";
  const BARE = "[MAU] Khu Hai";
  const row = (id: string, project: string, building: string): GridRow => ({
    ...ROWS[0]!,
    id,
    "Listing.subdivisionName": project,
    "Listing.buildingName": building,
  });
  const rows = [
    row("a1", BOTH, "[MAU] M1"),
    row("a2", BOTH, "[MAU] M1"),
    row("a3", BOTH, ""),
    row("b1", BARE, ""),
    row("b2", BARE, " "),
    row("c1", "", ""),
  ];
  const tree = geoTree(rows, []);

  /** The project stands on the tree with this count; throws the pinned message otherwise. */
  function checkProject(nodes: readonly GeoNode[], name: string, count: number): GeoNode {
    const n = nodes.find((x) => x.name === name);
    if (!n) throw new Error(`tree has no project «${name}»`);
    if (n.count !== count)
      throw new Error(`project «${name}» counts ${n.count}, expected ${count}`);
    return n;
  }

  it("khong ten toa: a project counts and opens its units without a building, beside those with one", () => {
    const both = checkProject(tree, BOTH, 3);
    expect(both.children.map((n) => [n.kind, n.name, n.count])).toEqual([
      ["building", "[MAU] M1", 2],
    ]);
    expect(ids(filterRows(rows, COLUMNS, geoFiltersFor(tree, [both.key])))).toEqual([
      "a1",
      "a2",
      "a3",
    ]);
  });

  it("khong ten toa: a project whose units all lack a building stands on the tree and opens them", () => {
    const bare = checkProject(tree, BARE, 2);
    expect(bare.children).toEqual([]);
    expect(ids(filterRows(rows, COLUMNS, geoFiltersFor(tree, [bare.key])))).toEqual(["b1", "b2"]);
    expect(placeFor(tree, rows, COLUMNS, geoFiltersFor(tree, [bare.key]))?.key).toBe(bare.key);
  });

  it("khong ten toa: one tower written with other spaces is one building, under its complex", () => {
    const spaced = [row("d1", BOTH, "[MAU]  M1"), row("d2", BOTH, "[MAU] M1")];
    const loose = { project: BOTH, building: "[MAU]  M1" };
    const placed = { project: BOTH, complex: "[MAU] Khu A", building: "[MAU] M1" };
    const under = (nodes: readonly GeoNode[]): unknown[] =>
      nodes.map((n) => [n.name, n.count, under(n.children)]);
    expect(under(geoTree(spaced, [loose, { ...loose, building: "[MAU] M1" }]))).toEqual([
      [BOTH, 2, [["[MAU] M1", 2, []]]],
    ]);
    for (const places of [
      [placed, loose],
      [loose, placed],
    ])
      expect(under(geoTree(spaced, places))).toEqual([
        [BOTH, 2, [["[MAU] Khu A", 2, [["[MAU] M1", 2, []]]]]],
      ]);
  });

  it("khong ten toa: no place without a name, and a unit without a project stays off the tree", () => {
    expect(tree.map((n) => n.name)).toEqual([BOTH, BARE]);
    expect(flat(tree).filter((n) => n.name.trim() === "")).toEqual([]);
  });
});
