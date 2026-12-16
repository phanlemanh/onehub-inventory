// The inventory by place (roadmap row 2d): project → complex → building, the column filters one place asks for, and
// the place a set of filters amounts to. Pure and safe on the server: it reads only the rows the
// grid already has (SP-1: no new way of reading data) and where each building stands in the catalog.
import type { TypedColumn } from "@/components/candidate/column-kind";
import {
  filterIsEmpty,
  filterRows,
  foldText,
  type ColumnFilter,
  type ColumnFilters,
  wholeName,
} from "@/components/candidate/grid-view";
import type { GridRow } from "@/components/candidate/data-region";
import type { NavLink, NavSection } from "@/components/templates/app-shell";

import { SEARCH_PARAM } from "./inventory-rows";
import { QUERY_WORD } from "./query-words";
import { SAVED_VIEW_PARAM } from "./saved-view-api";

/** Where one building stands: its project and, when public, its complex (row 7d). */
export interface BuildingPlace {
  project: string;
  complex?: string;
  building: string;
}

export type GeoKind = "project" | "complex" | "building";

/** One place of the tree, with the number of rows it holds (read in tests and the footer; never drawn on the entry). */
export interface GeoNode {
  kind: GeoKind;
  /** The address parameter value that opens this place. */
  key: string;
  name: string;
  count: number;
  children: GeoNode[];
}

/** The inventory address parameter of a place (one or several, for picking several buildings). */
export const GEO_PARAM = QUERY_WORD.place;
const SEP = "›";

const keyOf = (...parts: (string | undefined)[]): string =>
  parts.filter((p) => p !== undefined).join(SEP);

/**
 * The tree of places that hold at least one row, in the order the catalog lists them; a building the catalog does not
 * know stands directly under its project. Buildings without a complex stand directly under their project too.
 */
export function geoTree(rows: readonly GridRow[], places: readonly BuildingPlace[]): GeoNode[] {
  const count = new Map<string, number>();
  for (const r of rows) {
    const p = wholeName(String(r["Listing.subdivisionName"] ?? ""));
    const b = wholeName(String(r["Listing.buildingName"] ?? ""));
    if (!p || !b) continue;
    count.set(keyOf(p, b), (count.get(keyOf(p, b)) ?? 0) + 1);
  }
  const known = places.map((x) => ({
    ...x,
    project: wholeName(x.project),
    building: wholeName(x.building),
  }));
  for (const k of count.keys()) {
    const [project, building] = k.split(SEP) as [string, string];
    if (!known.some((x) => x.project === project && x.building === building))
      known.push({ project, building });
  }
  const projects: GeoNode[] = [];
  for (const place of known) {
    const n = count.get(keyOf(place.project, place.building)) ?? 0;
    if (n === 0) continue;
    let project = projects.find((x) => x.name === place.project);
    if (!project) {
      project = {
        kind: "project",
        key: keyOf(place.project),
        name: place.project,
        count: 0,
        children: [],
      };
      projects.push(project);
    }
    project.count += n;
    let parent = project;
    if (place.complex) {
      let complex = project.children.find((x) => x.kind === "complex" && x.name === place.complex);
      if (!complex) {
        complex = {
          kind: "complex",
          key: keyOf(place.project, place.complex),
          name: place.complex,
          count: 0,
          children: [],
        };
        project.children.push(complex);
      }
      complex.count += n;
      parent = complex;
    }
    parent.children.push({
      kind: "building",
      key: keyOf(place.project, place.complex ?? "", place.building),
      name: place.building,
      count: n,
      children: [],
    });
  }
  return projects;
}

function findNode(nodes: readonly GeoNode[], key: string): GeoNode | null {
  for (const n of nodes) {
    if (n.key === key) return n;
    const found = findNode(n.children, key);
    if (found) return found;
  }
  return null;
}

const buildingsUnder = (n: GeoNode): string[] =>
  n.kind === "building" ? [n.name] : n.children.flatMap(buildingsUnder);

/**
 * The column filters the chosen places ask for: whole names in the project and building columns. A project alone
 * filters the project column only; a complex or building also filters the building column to its buildings.
 */
export function geoFiltersFor(tree: readonly GeoNode[], keys: readonly string[]): ColumnFilters {
  const projects = new Set<string>();
  const buildings = new Set<string>();
  let wholeProject = false;
  for (const key of keys) {
    const node = findNode(tree, key);
    if (!node) continue;
    projects.add(key.split(SEP)[0]!);
    if (node.kind === "project") wholeProject = true;
    else for (const b of buildingsUnder(node)) buildings.add(b);
  }
  if (projects.size === 0) return {};
  const filters: ColumnFilters = { "Listing.subdivisionName": [...projects] };
  if (!wholeProject && buildings.size > 0) filters["Listing.buildingName"] = [...buildings];
  return filters;
}

/**
 * TRIAL: the rows of one place, read from the address, for a grid whose place is not a column filter. No place, or one
 * the tree does not hold, is every row.
 */
export function rowsOfPlace<R extends GridRow>(
  rows: readonly R[],
  tree: readonly GeoNode[],
  key: string | null,
): readonly R[] {
  const node = key === null ? null : findNode(tree, key);
  if (!node || key === null) return rows;
  const project = key.split(SEP)[0]!;
  const buildings = node.kind === "project" ? null : new Set(buildingsUnder(node));
  return rows.filter(
    (r) =>
      wholeName(String(r[PROJECT] ?? "")) === project &&
      (buildings === null || buildings.has(wholeName(String(r[BUILDING] ?? "")))),
  );
}

/** TRIAL: which level of the tree a place stands at, or null for every unit. */
export function placeKind(tree: readonly GeoNode[], key: string | null): GeoKind | null {
  return key === null ? null : (findNode(tree, key)?.kind ?? null);
}

/** TRIAL: one place the top-bar search offers, with the places it stands in. */
export interface PlaceFound {
  kind: GeoKind;
  key: string;
  name: string;
  /** The project, and the complex, above it; empty for a project. */
  within: string;
}

/**
 * TRIAL: the places whose name holds the typed text, accents and case aside: projects first, then complexes, then
 * buildings. The top-bar search is the only search of places, so it finds all three levels of the column.
 */
export function placesFound(tree: readonly GeoNode[], typed: string): PlaceFound[] {
  const text = foldText(typed.trim());
  if (text === "") return [];
  const order: readonly GeoKind[] = ["project", "complex", "building"];
  const found = flatten(tree).filter((n) => foldText(n.name).includes(text));
  return order.flatMap((kind) =>
    found
      .filter((n) => n.kind === kind)
      .map(({ key, name }) => ({
        kind,
        key,
        name,
        within: key.split(SEP).slice(0, -1).filter(Boolean).join(` ${SEP} `),
      })),
  );
}

/** The inventory address that opens one place. */
export function geoHref(key: string): string {
  return `/inventory?${new URLSearchParams({ [GEO_PARAM]: key })}`;
}

const PROJECT = "Listing.subdivisionName";
const BUILDING = "Listing.buildingName";

function flatten(nodes: readonly GeoNode[]): GeoNode[] {
  return nodes.flatMap((n) => [n, ...flatten(n.children)]);
}

const sameFilter = (a: ColumnFilter | undefined, b: ColumnFilter | undefined): boolean =>
  JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/**
 * The place the project and building filters amount to (AC-4): the place whose rows are exactly the rows those two
 * filters let through — typed or picked. A place whose own filters are the ones set wins (a complex and its project
 * may hold the same rows); otherwise the highest such place. None when no place holds exactly those rows.
 */
export function placeFor(
  tree: readonly GeoNode[],
  rows: readonly GridRow[],
  columns: readonly TypedColumn[],
  filters: ColumnFilters,
): GeoNode | null {
  const geo: ColumnFilters = {};
  if (!filterIsEmpty(filters[PROJECT])) geo[PROJECT] = filters[PROJECT];
  if (!filterIsEmpty(filters[BUILDING])) geo[BUILDING] = filters[BUILDING];
  if (Object.keys(geo).length === 0) return null;
  const ids = (filtered: readonly GridRow[]) =>
    filtered
      .map((r) => r.id)
      .sort()
      .join("\n");
  const geoColumns = columns.filter((c) => c.field === PROJECT || c.field === BUILDING);
  const here = ids(filterRows(rows, geoColumns, geo));
  const nodes = flatten(tree).filter(
    (n) => ids(filterRows(rows, geoColumns, geoFiltersFor(tree, [n.key]))) === here,
  );
  return (
    nodes.find((n) => {
      const own = geoFiltersFor(tree, [n.key]);
      return sameFilter(own[PROJECT], geo[PROJECT]) && sameFilter(own[BUILDING], geo[BUILDING]);
    }) ??
    nodes[0] ??
    null
  );
}

/** Filters without the project and building columns: what a picked place leaves as it was (AC-5). */
export function withoutPlace(filters: ColumnFilters): ColumnFilters {
  return Object.fromEntries(
    Object.entries(filters).filter(([field]) => field !== PROJECT && field !== BUILDING),
  ) as ColumnFilters;
}

/**
 * What a place does not carry over from the open inventory address (AC-5, VP5): the place itself and the top-bar
 * search's building and project, which the place replaces, and a saved view, which a place leaves. The rest — a status
 * shortcut, a unit code, an open record — rides along, so a press before the page comes alive keeps the other filters
 * as a press after it does.
 */
const PLACE_KEEPS: NavLink["keepAddress"] = {
  except: [GEO_PARAM, SEARCH_PARAM.building, SEARCH_PARAM.subdivision, SAVED_VIEW_PARAM],
};

const linkOf = (n: GeoNode): NavLink => ({
  href: geoHref(n.key),
  title: n.name,
  keepAddress: PLACE_KEEPS,
  ...(n.children.length > 0 ? { children: n.children.map(linkOf) } : {}),
});

/**
 * The second column's groups for the tree (option D, approved 2026-11-14): one group per project titled with its
 * name, holding «Tất cả» (the whole project), then its complexes (each with its buildings under it) and buildings,
 * like every other entry of the column — no counts. A company without units gets one group saying so.
 */
export function geoSections(
  tree: readonly GeoNode[],
  words: { all: string; emptyTitle: string; empty: string },
): NavSection[] {
  if (tree.length === 0) return [{ title: words.emptyTitle, items: [], empty: words.empty }];
  // TRIAL: the three levels stay as signed; each project, and each complex in it, folds (owner's word of 2026-12-16).
  return tree.map((project) => ({
    title: project.name,
    foldable: true,
    items: [
      { href: geoHref(project.key), title: project.name, keepAddress: PLACE_KEEPS },
      ...project.children.map(linkOf),
    ],
  }));
}
