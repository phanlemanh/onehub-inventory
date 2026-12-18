// @vitest-environment jsdom
// Row BH-1 (bang-hang-cot-trai-gap): the inventory's second column folds each project and complex, as the owner's trial
// of 16/12 does (branch claude/ban-thu-bo-cuc-bang-hang, commits 211e91f01 and a1d0c1de5).
//   E1 «three levels» — the «Bảng hàng» group with «Tất cả hàng», the «Dự án» head once, one line per project in the
//     tree's order, each line a link; an open project holds its complexes and loose buildings, an open complex its
//     buildings; no search box, no count. Breaks: a count → «entry <tên> shows a count»; a search box → «column has a
//     search box»; a complex left out → «complex <tên> missing»; each project drawn as a group → «project <tên> is a
//     group, expected a line».
//   E4 «default folds» — with no place nothing inside a project shows, for 3 × 8 × 15 and for 3 × 20 with no complex; a
//     place opens its own branch only; two places in two projects light the later one and open its branch only.
//     Breaks: every branch open → «default shows <n> entries, at most <m>»; two projects open → «projects <a> and <b>
//     open together»; two entries lit → «two entries lit».
//   E5 «column follows the place» — what a person opened holds until the place changes, then the column follows it.
//     Breaks: «branch of <tên> stayed folded», «own fold of <tên> survived a place change».
import { cleanup, fireEvent, render, within } from "@testing-library/react";
import { createElement, useEffect, type ComponentProps, type ReactNode } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { navFor } from "../src/app/(app)/nav";
import type { GridRow } from "../src/components/candidate/data-region";
import { AppShell } from "../src/components/templates/app-shell";
import {
  PlaceChangeProvider,
  usePlaceChange,
} from "../src/components/templates/app-shell/place-change";
import { FRAME_COPY } from "../src/components/templates/frame-copy";
import { label } from "../src/modules/company-config";
import { SessionRoles } from "../src/modules/identity/ui";
import { geoHref, geoSections, geoTree, type GeoNode } from "../src/modules/listings/ui";
import type { BuildingPlace } from "../src/modules/listings/ui/geo-tree";

const where = vi.hoisted(() => ({ pathname: "/inventory", search: "" }));
vi.mock("next/navigation", () => ({
  usePathname: () => where.pathname,
  useSearchParams: () => new URLSearchParams(where.search),
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));

const COPY = FRAME_COPY.secondColumn;
const EMPTY = `Chưa có ${label("Unit").toLocaleLowerCase("vi")} nào trên ${label("Inventory")}.`;
const WORDS = { all: COPY.all, emptyTitle: label("Subdivision"), empty: EMPTY };
const ALL = `${COPY.all} ${label("Listing").toLocaleLowerCase("vi")}`;

// ---- trees written ahead ---------------------------------------------------------------------------------------------

/** One row per building, so every place written here is in the tree. */
function treeOf(places: readonly BuildingPlace[]): GeoNode[] {
  const rows = places.map(
    (p, i) =>
      ({
        id: `r${i}`,
        "Listing.subdivisionName": p.project,
        "Listing.buildingName": p.building,
      }) as GridRow,
  );
  return geoTree(rows, places);
}

/** Three projects: one with a complex and a building straight under it, one with buildings only, one with a complex. */
const SMALL: BuildingPlace[] = [
  { project: "[MAU] Dự án A", complex: "[MAU] Khu A1", building: "A1.01" },
  { project: "[MAU] Dự án A", complex: "[MAU] Khu A1", building: "A1.02" },
  { project: "[MAU] Dự án A", complex: "[MAU] Khu A2", building: "A2.01" },
  { project: "[MAU] Dự án A", building: "[MAU] Toà A-L" },
  { project: "[MAU] Dự án B", building: "B.01" },
  { project: "[MAU] Dự án B", building: "B.02" },
  { project: "[MAU] Dự án C", complex: "[MAU] Khu C1", building: "C1.01" },
];

/** Three projects × eight complexes × fifteen rows of houses (360 rows), the company AC-4 measures. */
const BIG: BuildingPlace[] = [1, 2, 3].flatMap((p) =>
  [1, 2, 3, 4, 5, 6, 7, 8].flatMap((c) =>
    Array.from({ length: 15 }, (_, d) => ({
      project: `[MAU] Dự án ${p}`,
      complex: `[MAU] Phân khu ${p}.${c}`,
      building: `D${p}${c}-${String(d + 1).padStart(2, "0")}`,
    })),
  ),
);

/** Three projects × twenty rows of houses with no complex. */
const LOOSE: BuildingPlace[] = [1, 2, 3].flatMap((p) =>
  Array.from({ length: 20 }, (_, d) => ({
    project: `[MAU] Khu ${p}`,
    building: `L${p}-${String(d + 1).padStart(2, "0")}`,
  })),
);

const flat = (nodes: readonly GeoNode[]): GeoNode[] =>
  nodes.flatMap((n) => [n, ...flat(n.children)]);
const nodeIn = (tree: readonly GeoNode[], name: string) => flat(tree).find((n) => n.name === name)!;
const searchOf = (...keys: string[]) => {
  const q = new URLSearchParams();
  for (const k of keys)
    q.append("place", new URL(geoHref(k), "http://x").searchParams.get("place")!);
  return q.toString();
};

// ---- the column as a person sees it ----------------------------------------------------------------------------------

/** The shell as the inventory draws it, with `nav` in its second column (no JSX: the boundary names a .ts file). */
function shellOf(nav: ReturnType<typeof navFor>, inside: ReactNode): ReactNode {
  // The providers take their children as the third argument; the props are typed without them.
  const roles = { roles: ["ListAgent"] } as unknown as ComponentProps<typeof SessionRoles>;
  const shell = createElement(
    AppShell,
    { nav, roles: ["ListAgent"] } as ComponentProps<typeof AppShell>,
    inside,
  );
  return createElement(SessionRoles, roles, createElement(PlaceChangeProvider, null, shell));
}

function draw(tree: readonly GeoNode[]) {
  // A fresh element each time, as the router hands the shell a new address: the hooks read the moved place.
  const node = () =>
    shellOf(
      navFor({ geography: geoSections(tree, WORDS) }),
      createElement("p", { key: where.search }, "lưới"),
    );
  const drawn = render(node());
  return { ...drawn, again: () => drawn.rerender(node()) };
}

const column = () => document.querySelector<HTMLElement>('[data-slot="app-shell-second-column"]')!;
const heads = () =>
  [...column().querySelectorAll('[data-sidebar="group-label"]')].map((e) => e.textContent ?? "");
const lines = () => [...column().querySelectorAll<HTMLElement>('[data-slot="place-project"]')];
const lineOf = (name: string) => lines().find((li) => li.querySelector("a")?.textContent === name);
const arrow = (name: string) =>
  within(column()).queryByRole("button", { name: COPY.openPlace(name) }) ??
  within(column()).queryByRole("button", { name: COPY.closePlace(name) });
const press = (name: string) => fireEvent.click(arrow(name)!);
const openProjects = () =>
  lines()
    .filter((li) => li.querySelector('[data-sidebar="menu-sub"]'))
    .map((li) => li.querySelector("a")!.textContent!);
const shown = (name: string) =>
  within(column()).queryAllByRole("link", { name, exact: true } as never).length > 0;
const lit = () =>
  [...column().querySelectorAll('a[aria-current="true"]')].map((a) => a.textContent?.trim());

/** Names a column may show: the places of the tree and the column's own words; anything else counts something. */
function namesOf(tree: readonly GeoNode[]): Set<string> {
  return new Set([
    ALL,
    COPY.all,
    label("Inventory"),
    label("Subdivision"),
    EMPTY,
    ...flat(tree).map((n) => n.name),
  ]);
}

/** E1: the three levels of the trial; throws the pinned message of the first thing that differs. */
function checkThreeLevels(tree: readonly GeoNode[]): void {
  const col = column();
  if (col.querySelector('input, [role="searchbox"]')) throw new Error("column has a search box");
  const names = namesOf(tree);
  const walker = document.createTreeWalker(col, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = (n.textContent ?? "").trim();
    if (text && !names.has(text)) {
      const entry = n.parentElement?.closest("a")?.textContent ?? text;
      throw new Error(`entry ${entry} shows a count`);
    }
  }
  for (const p of tree)
    if (heads().includes(p.name)) throw new Error(`project ${p.name} is a group, expected a line`);
  expect(heads()).toEqual([label("Inventory"), label("Subdivision")]);
  const first = col.querySelector('[data-sidebar="group"]')!;
  expect(
    within(first as HTMLElement)
      .getAllByRole("link")
      .map((a) => a.textContent),
  ).toEqual([ALL]);
  expect(lines().map((li) => li.querySelector("a")?.textContent)).toEqual(tree.map((p) => p.name));
  for (const p of tree) {
    expect(lineOf(p.name)!.querySelector("a")!.getAttribute("href")).toBe(geoHref(p.key));
    // A long name is cut in its line as in the trial; the line carries it whole for the pointer (owner, 2026-12-18).
    expect(lineOf(p.name)!.querySelector("a")!.getAttribute("title")).toBe(p.name);
    if (!p.children.length) continue;
    if (openProjects()[0] !== p.name) press(p.name);
    for (const c of p.children) {
      if (!shown(c.name)) throw new Error(`complex ${c.name} missing`);
      if (c.kind !== "complex") continue;
      press(c.name);
      const inside = c.children.map((b) => b.name);
      for (const b of inside) if (!shown(b)) throw new Error(`complex ${c.name} missing`);
    }
  }
}

/** E4: entries drawn inside the projects; throws when more than `most` show. */
function checkDefault(most: number): void {
  const n = lines().reduce((sum, li) => sum + li.querySelectorAll("a").length - 1, 0);
  if (n > most) throw new Error(`default shows ${n} entries, at most ${most}`);
}

/** E4: one project open at most, one entry lit at most. */
function checkOneBranch(): void {
  const open = openProjects();
  if (open.length > 1) throw new Error(`projects ${open[0]} and ${open[1]} open together`);
  if (lit().length > 1) throw new Error("two entries lit");
}

/** E5: the branch of the place shows; throws naming the place when its branch stayed folded. */
function checkFollows(place: string): void {
  if (!shown(place)) throw new Error(`branch of ${place} stayed folded`);
}

/** E5: what a person folded by hand is gone once the place changes. */
function checkOwnGone(name: string, expectedOpen: string): void {
  if (openProjects().includes(name) && name !== expectedOpen)
    throw new Error(`own fold of ${name} survived a place change`);
}

beforeAll(() => {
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
  Element.prototype.scrollIntoView ??= () => {};
});
beforeEach(() => {
  where.pathname = "/inventory";
  where.search = "";
});
afterEach(cleanup);

// ---- E1 --------------------------------------------------------------------------------------------------------------

describe("E1 — three levels", () => {
  const tree = treeOf(SMALL);

  it("the trial's column: «Bảng hàng», «Dự án», one line per project, complexes and buildings inside", () => {
    draw(tree);
    checkThreeLevels(tree);
    // A building straight under its project and the buildings of a complex have no arrow.
    for (const b of ["[MAU] Toà A-L", "A1.01", "B.01"]) expect(arrow(b)).toBeNull();
    // A project with no complex still opens to its buildings.
    press("[MAU] Dự án B");
    expect(shown("B.01") && shown("B.02")).toBe(true);
  });

  it("break: a count drawn in an entry is caught", () => {
    draw(tree);
    press("[MAU] Dự án A");
    within(column())
      .getByRole("link", { name: "[MAU] Khu A1" })
      .insertAdjacentHTML("beforeend", "<span>12</span>");
    expect(() => checkThreeLevels(tree)).toThrow("entry [MAU] Khu A112 shows a count");
  });

  it("break: a search box in the column is caught", () => {
    draw(tree);
    column().insertAdjacentHTML("beforeend", '<input type="search">');
    expect(() => checkThreeLevels(tree)).toThrow("column has a search box");
  });

  it("break: a complex left out of the tree is caught", () => {
    draw(treeOf(SMALL.filter((p) => p.complex !== "[MAU] Khu A2")));
    expect(() => checkThreeLevels(tree)).toThrow("complex [MAU] Khu A2 missing");
  });

  it("break: each project drawn as a group, as before the row, is caught", () => {
    const nav = navFor({
      geography: geoSections(tree, WORDS).map(({ foldable: _f, heading: _h, ...s }) => s),
    });
    render(shellOf(nav, createElement("p", null, "lưới")));
    expect(() => checkThreeLevels(tree)).toThrow(
      "project [MAU] Dự án A is a group, expected a line",
    );
  });
});

// ---- E4 --------------------------------------------------------------------------------------------------------------

describe("E4 — default folds", () => {
  const big = treeOf(BIG);
  const loose = treeOf(LOOSE);

  it("no place: 3 × 8 × 15 and 3 × 20 show only «Tất cả hàng» and the project names", () => {
    for (const tree of [big, loose]) {
      cleanup();
      draw(tree);
      checkDefault(0);
      expect(lines()).toHaveLength(3);
      checkOneBranch();
    }
  });

  it("break: every branch open is caught", () => {
    draw(big);
    press("[MAU] Dự án 1");
    press("[MAU] Phân khu 1.1");
    expect(() => checkDefault(0)).toThrow("default shows 23 entries, at most 0");
  });

  it("five addresses: none, a project, a complex, a building in a complex, two places", () => {
    const row = nodeIn(big, "D25-07");
    const cases: [string, string[], string | null, string | null][] = [
      ["", [], null, null],
      [searchOf(nodeIn(big, "[MAU] Dự án 2").key), ["[MAU] Dự án 2"], null, "[MAU] Dự án 2"],
      [
        searchOf(nodeIn(big, "[MAU] Phân khu 2.5").key),
        ["[MAU] Dự án 2"],
        "D25-01",
        "[MAU] Phân khu 2.5",
      ],
      [searchOf(row.key), ["[MAU] Dự án 2"], "D25-07", "D25-07"],
      [searchOf(nodeIn(big, "D13-02").key, row.key), ["[MAU] Dự án 2"], "D25-07", "D25-07"],
    ];
    for (const [search, open, inside, light] of cases) {
      cleanup();
      where.search = search;
      draw(big);
      checkOneBranch();
      expect(openProjects()).toEqual(open);
      if (inside) checkFollows(inside);
      // With no place the screen's own entry is the lit one, as before the row.
      expect(lit()).toEqual([light ?? ALL]);
      // Only the complex of the place is open: no building of another complex shows.
      expect(shown("D24-01")).toBe(false);
      expect(shown("D13-02")).toBe(false);
    }
  });

  it("break: two projects open and two entries lit are caught", () => {
    where.search = searchOf(nodeIn(big, "D13-02").key, nodeIn(big, "D25-07").key);
    draw(big);
    const other = lines().find((li) => li.querySelector("a")!.textContent === "[MAU] Dự án 1")!;
    other.insertAdjacentHTML("beforeend", '<ul data-sidebar="menu-sub"></ul>');
    expect(() => checkOneBranch()).toThrow(
      "projects [MAU] Dự án 1 and [MAU] Dự án 2 open together",
    );
    other.querySelector('[data-sidebar="menu-sub"]')!.remove();
    other.querySelector("a")!.setAttribute("aria-current", "true");
    expect(() => checkOneBranch()).toThrow("two entries lit");
  });

  it("one project and one complex at a time: opening another folds the first", () => {
    draw(big);
    press("[MAU] Dự án 1");
    press("[MAU] Phân khu 1.2");
    press("[MAU] Phân khu 1.3");
    expect(shown("D12-01")).toBe(false);
    expect(shown("D13-01")).toBe(true);
    press("[MAU] Dự án 3");
    expect(openProjects()).toEqual(["[MAU] Dự án 3"]);
    press("[MAU] Dự án 3");
    expect(openProjects()).toEqual([]);
    expect(arrow("[MAU] Dự án 3")!.getAttribute("aria-expanded")).toBe("false");
  });
});

// ---- E5 --------------------------------------------------------------------------------------------------------------

describe("E5 — the column follows the place", () => {
  const big = treeOf(BIG);

  it("a person's fold holds until the place changes, then the column follows the new place", () => {
    where.search = searchOf(nodeIn(big, "D12-03").key);
    const { again } = draw(big);
    // Open another complex by its arrow while the place is in complex 1.2: it opens, 1.2 folds.
    press("[MAU] Phân khu 1.4");
    expect(shown("D14-01")).toBe(true);
    expect(shown("D12-03")).toBe(false);
    // The place moves to a row of houses in another project: its branch opens, what the person opened is gone.
    where.search = searchOf(nodeIn(big, "D36-09").key);
    again();
    checkFollows("D36-09");
    checkOwnGone("[MAU] Dự án 1", "[MAU] Dự án 3");
    expect(shown("D14-01")).toBe(false);
    // Folding the open project by its arrow, then pressing its name again, opens it again.
    press("[MAU] Dự án 3");
    expect(openProjects()).toEqual([]);
    fireEvent.click(within(lineOf("[MAU] Dự án 3")!).getByRole("link", { name: "[MAU] Dự án 3" }));
    expect(openProjects()).toEqual(["[MAU] Dự án 3"]);
  });

  it("coming back to an earlier place follows it again, not the fold made there before (S4 round 1)", () => {
    // Open D12-03, open project 3 by its arrow, move to D36-09, then come back to D12-03 (browser Back, or its name).
    where.search = searchOf(nodeIn(big, "D12-03").key);
    const { again } = draw(big);
    press("[MAU] Dự án 3");
    expect(openProjects()).toEqual(["[MAU] Dự án 3"]);
    where.search = searchOf(nodeIn(big, "D36-09").key);
    again();
    where.search = searchOf(nodeIn(big, "D12-03").key);
    again();
    checkOwnGone("[MAU] Dự án 3", "[MAU] Dự án 1");
    checkFollows("D12-03");
    expect(openProjects()).toEqual(["[MAU] Dự án 1"]);
  });

  it("a saved view's place, told by the screen (its address carries the view only), opens its branch unlit", () => {
    where.search = "view=v1";
    // The inventory screen tells the column the place the open view shows, as inventory-grid.tsx does.
    const Screen = () => {
      const { setShown } = usePlaceChange();
      useEffect(() => setShown(geoHref(nodeIn(big, "[MAU] Phân khu 2.5").key)), [setShown]);
      return null;
    };
    render(shellOf(navFor({ geography: geoSections(big, WORDS) }), createElement(Screen)));
    checkFollows("[MAU] Phân khu 2.5");
    expect(shown("D25-07")).toBe(true);
    expect(lit()).toEqual([ALL]);
  });

  it("break: a branch left folded and a person's fold kept are caught", () => {
    draw(big);
    expect(() => checkFollows("D36-09")).toThrow("branch of D36-09 stayed folded");
    press("[MAU] Dự án 1");
    expect(() => checkOwnGone("[MAU] Dự án 1", "[MAU] Dự án 3")).toThrow(
      "own fold of [MAU] Dự án 1 survived a place change",
    );
  });
});

// ---- AC-9: an empty company ------------------------------------------------------------------------------------------

describe("E9 — a company with no unit draws the same column", () => {
  it("«Bảng hàng», «Dự án» and the sentence, no entry of the old kind", () => {
    draw([]);
    expect(heads()).toEqual([label("Inventory"), label("Subdivision")]);
    expect(column().textContent).toContain(EMPTY);
    expect(column().querySelector('[data-slot="place-fold"]')).toBeNull();
    expect(column().querySelectorAll('[data-sidebar="menu-sub"]')).toHaveLength(0);
  });
});
