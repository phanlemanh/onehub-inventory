// The inventory by place (roadmap row 2d): project → complex → building, the column filters one place asks for, and
// the place a set of filters amounts to. Pure and safe on the server: it reads only the rows the
// grid already has (SP-1: no new way of reading data) and where each building stands in the catalog.
import type { TypedColumn } from "@/components/candidate/column-kind";
import {
  filterIsEmpty,
  filterRows,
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

// Row DT-5: a project the company made has any name a person types, the separator too, so a name is written without it.
// Every other name is written as it is: the addresses people saved keep opening their place.
const written = (name: string): string => name.replaceAll("\\", "\\\\").replaceAll(SEP, "\\-");
const readBack = (part: string): string =>
  part.replace(/\\([\\-])/g, (_, c: string) => (c === "-" ? SEP : c));

const keyOf = (...parts: (string | undefined)[]): string =>
  parts
    .filter((p) => p !== undefined)
    .map(written)
    .join(SEP);

/**
 * The tree of places that hold at least one row, in the order the catalog lists them; a building the catalog does not
 * know stands directly under its project. Buildings without a complex stand directly under their project too. A row with
 * a project and no building (row DT-5a: a unit the catalog does not have) counts at its project, which opens it.
 */
export function geoTree(rows: readonly GridRow[], places: readonly BuildingPlace[]): GeoNode[] {
  const count = new Map<string, number>();
  const atProject = new Map<string, number>();
  for (const r of rows) {
    const p = wholeName(String(r["Listing.subdivisionName"] ?? ""));
    const b = wholeName(String(r["Listing.buildingName"] ?? ""));
    if (!p) continue;
    if (!b) {
      atProject.set(p, (atProject.get(p) ?? 0) + 1);
      continue;
    }
    count.set(keyOf(p, b), (count.get(keyOf(p, b)) ?? 0) + 1);
  }
  // One entry for each building: the places come by their raw text, and a file may write one tower with other spaces.
  // The one that names its complex stays, so a waiting unit never takes a catalog tower off its complex.
  const known: BuildingPlace[] = [];
  for (const x of places) {
    const place = { ...x, project: wholeName(x.project), building: wholeName(x.building) };
    const at = known.findIndex((k) => k.project === place.project && k.building === place.building);
    if (at < 0) known.push(place);
    else if (place.complex && !known[at]!.complex) known[at] = place;
  }
  for (const k of count.keys()) {
    const [project, building] = k.split(SEP).map(readBack) as [string, string];
    if (!known.some((x) => x.project === project && x.building === building))
      known.push({ project, building });
  }
  const projects: GeoNode[] = [];
  const projectOf = (name: string): GeoNode => {
    const found = projects.find((x) => x.name === name);
    if (found) return found;
    const made: GeoNode = { kind: "project", key: keyOf(name), name, count: 0, children: [] };
    projects.push(made);
    return made;
  };
  for (const place of known) {
    const n = count.get(keyOf(place.project, place.building)) ?? 0;
    if (n === 0) continue;
    const project = projectOf(place.project);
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
  for (const [name, n] of atProject) projectOf(name).count += n;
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
    projects.add(readBack(key.split(SEP)[0]!));
    if (node.kind === "project") wholeProject = true;
    else for (const b of buildingsUnder(node)) buildings.add(b);
  }
  if (projects.size === 0) return {};
  const filters: ColumnFilters = { "Listing.subdivisionName": [...projects] };
  if (!wholeProject && buildings.size > 0) filters["Listing.buildingName"] = [...buildings];
  return filters;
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
  // No unit yet: the projects' group says so, drawn as the column with places is (row BH-1).
  if (tree.length === 0)
    return [
      {
        title: words.emptyTitle,
        heading: words.emptyTitle,
        foldable: true,
        items: [],
        empty: words.empty,
      },
    ];
  // Each project, and each complex in it, folds under one heading (row BH-1, the owner's trial of 16/12): a company of
  // many buildings reaches one without scrolling past all. The project's own line opens the whole project.
  return tree.map((project) => ({
    title: project.name,
    foldable: true,
    heading: words.emptyTitle,
    items: [
      { href: geoHref(project.key), title: project.name, keepAddress: PLACE_KEEPS },
      ...project.children.map(linkOf),
    ],
  }));
}
