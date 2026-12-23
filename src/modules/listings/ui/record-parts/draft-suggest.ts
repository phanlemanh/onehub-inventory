// What the search input's suggestion list shows (roadmap row 12, AC-2, AC-11; row DT-6, AC-1, AC-2): the units that have
// the typed code, alone; without one, the projects, towers and units the words fit, then the near codes (label
// IsThisTheUnit); the way to point at the place; and the search's own line. Nothing is chosen for the person here. Pure:
// the draft, the add row and «Gắn sang căn khác» draw the same list.
import { label, type ProjectOption } from "@/modules/company-config";

import { codeAtPlace, placeParts } from "../../unit-place";
import type {
  FoundUnit,
  PlaceBuilding,
  PlaceSearch,
  UnitKeeper,
  UnitKeepers,
  UnitSearch,
} from "../../unit-search-types";

import { DRAFT_COPY } from "./draft-copy";
import { kindWord, PLACE_COPY } from "../place-copy";
import { codeOf } from "./draft-rules";

/**
 * What the search by words gave: its answer, that it failed, or that nobody waited for it, since a unit this list may show
 * has the code itself. The last two are never one value: only a failure is worth «Thử lại».
 */
export type WordsAnswer = PlaceSearch | "failed" | "not-asked";

/** Where a search stands: nothing to search, typed and waiting, more than a second, failed, or answered. */
export type SearchView =
  | { status: "idle" }
  | { status: "waiting" }
  | { status: "slow" }
  | { status: "failed" }
  | { status: "done"; result: UnitSearch; places: WordsAnswer };

/** One unit to choose, with the code it goes in by and who keeps its open listing. */
export interface UnitRow {
  key: string;
  kind: "unit";
  unit: FoundUnit;
  code: string;
  /** Null: nobody keeps it, or it has no open listing. */
  keeper: UnitKeeper | null;
  /** The row says its place on a second line: it was found by words, or its code alone does not tell which it is. */
  placed?: true;
}

/** One row of the list: a unit, a project or a tower to start the place from, the way to the place, or «Thử lại». */
export type Suggestion =
  | UnitRow
  | { key: string; kind: "project"; project: ProjectOption }
  | { key: string; kind: "building"; building: PlaceBuilding }
  | { key: string; kind: "place"; text: string }
  | { key: string; kind: "retry" };

/** A group of rows; a group with a title carries it in the list itself (AC-11: no box of its own). */
export interface SuggestionGroup {
  key: string;
  label: string | null;
  items: readonly Suggestion[];
}

const keyOf = (unit: FoundUnit): string =>
  unit.kind === "unit" ? `unit:${unit.upi}` : `pending:${unit.pendingId}`;

export const keeperOf = (unit: FoundUnit, keepers: UnitKeepers | undefined): UnitKeeper | null =>
  unit.openListingId ? (keepers?.[unit.openListingId] ?? null) : null;

const unitRow = (
  unit: FoundUnit,
  code: string,
  keepers: UnitKeepers | undefined,
  placed = false,
): UnitRow => ({
  key: keyOf(unit),
  kind: "unit",
  unit,
  code,
  keeper: keeperOf(unit, keepers),
  ...(placed ? { placed } : {}),
});

const projectKey = (p: ProjectOption): string =>
  p.source === "catalog" ? `catalog:${p.subdivisionKey}` : `company:${p.pendingSubdivisionId}`;

/** Whether a list may show the unit: the move takes units of the catalog only (PATCH {field:"unit", upi}). */
const fitsList = (byPlace: boolean) => (u: FoundUnit) => byPlace || u.kind === "unit";

/** The units this list may show that have the typed code itself: a low-rise code's in every project, then the others. */
export function exactUnits(result: UnitSearch, byPlace: boolean): FoundUnit[] {
  const lowRise = result.lowRise ?? [];
  const held = new Set(lowRise.map(keyOf));
  return [...lowRise, ...result.units.filter((u) => !held.has(keyOf(u)))].filter(fitsList(byPlace));
}

/** What of an answer this list may show. */
function shownOf(view: Extract<SearchView, { status: "done" }>, byPlace: boolean) {
  const fits = fitsList(byPlace);
  const found = typeof view.places === "string" ? null : view.places;
  const words = found?.units.filter(fits) ?? [];
  const said = new Set(words.map(keyOf));
  return {
    exact: exactUnits(view.result, byPlace),
    words,
    projects: byPlace ? (found?.projects ?? []) : [],
    buildings: byPlace ? (found?.buildings ?? []) : [],
    near: view.result.near.filter((u) => fits(u) && !said.has(keyOf(u))),
    keepers: found?.keepers,
    more: found?.more ?? false,
    /** The words could not be asked: the answer is not whole. */
    halfFailed: view.places === "failed",
  };
}

/**
 * The groups of the list. `byPlace`: the list also offers projects, towers and the way to the three fields; the move
 * dialog does not, since a listing moves to a catalog unit that is there.
 */
export function suggestionGroups(
  view: SearchView,
  typed: string,
  byPlace: boolean,
): readonly SuggestionGroup[] {
  const retry: Suggestion = { key: "retry", kind: "retry" };
  const place: Suggestion[] = byPlace
    ? [{ key: "place", kind: "place", text: PLACE_COPY.pointAt() }]
    : [];
  const placeGroup: SuggestionGroup = { key: "place", label: null, items: place };
  const filled = (groups: SuggestionGroup[]) => groups.filter((g) => g.items.length > 0);
  if (view.status === "failed")
    return filled([{ key: "retry", label: null, items: [retry] }, placeGroup]);
  if (view.status !== "done") return [];
  const { result } = view;
  const { exact, words, projects, buildings, near, keepers, halfFailed } = shownOf(view, byPlace);
  if (exact.length > 0) {
    // A low-rise code without its project names units of several places, and the one meant may be in none of them.
    if (result.lowRise?.length)
      return filled([
        {
          key: "found",
          label: label("Unit"),
          items: exact.map((u) => unitRow(u, typed, result.keepers, true)),
        },
        placeGroup,
      ]);
    return [
      { key: "found", label: null, items: exact.map((u) => unitRow(u, typed, result.keepers)) },
    ];
  }
  const last = [...(halfFailed ? [retry] : []), ...place];
  return filled([
    {
      key: "projects",
      label: label("Subdivision"),
      items: projects.map((project) => ({
        key: `project:${projectKey(project)}`,
        kind: "project",
        project,
      })),
    },
    {
      key: "buildings",
      label: PLACE_COPY.buildingLabel(),
      items: buildings.map((b) => ({
        key: `building:${projectKey(b.project)}:${b.name}`,
        kind: "building",
        building: b,
      })),
    },
    {
      key: "units",
      label: label("Unit"),
      items: words.map((u) => unitRow(u, codeAtPlace(u), keepers, true)),
    },
    // The way to the place ends the near group, as «none of these».
    ...(near.length > 0
      ? [
          {
            key: "near",
            label: label("IsThisTheUnit"),
            items: [...near.map((n) => unitRow(n, n.code, result.keepers, true)), ...last],
          },
        ]
      : [{ key: "place", label: null, items: last }]),
  ]);
}

/** The search's own line at the top of the list, or null. */
export function statusLine(view: SearchView, typed: string, byPlace: boolean): string | null {
  if (view.status === "slow") return DRAFT_COPY.searching;
  if (view.status === "failed") return DRAFT_COPY.searchFailed;
  if (view.status !== "done") return null;
  const { exact, words, projects, buildings, near, more, halfFailed } = shownOf(view, byPlace);
  if (exact.length > 0) return null;
  if (halfFailed) return DRAFT_COPY.searchFailed;
  if (more) return PLACE_COPY.more;
  const found = words.length + projects.length + buildings.length + near.length > 0;
  return found ? null : DRAFT_COPY.notInCatalog(typed);
}

/** The words of a unit's one line: «S1.05-1260 · S1 · <dự án>» for a catalog unit, the code and label PendingUnit for a pending one. */
function unitLine(u: FoundUnit): string {
  if (u.kind === "pending")
    // Row DT-5: one code can wait in two projects, so the row says which.
    return [DRAFT_COPY.pendingLine(u.rawCode), u.buildingText, u.project?.name]
      .filter(Boolean)
      .join(" · ");
  return [codeOf(u), u.buildingName, u.complexName ?? u.subdivisionName]
    .filter(Boolean)
    .join(" · ");
}

/** The words of a row on one line. */
export function suggestionText(s: Suggestion): string {
  switch (s.kind) {
    case "retry":
      return DRAFT_COPY.retry;
    case "place":
      return s.text;
    case "project":
      return s.project.name;
    case "building":
      return s.building.name;
    case "unit":
      return s.placed && suggestionDetail(s) ? s.code : unitLine(s.unit);
  }
}

/**
 * The second line of a row, or null (AC-1): a unit's project, tower and kind, and that it waits when it does; a tower's
 * project; what tells a project from another of its name.
 */
export function suggestionDetail(s: Suggestion): string | null {
  const parts = (() => {
    switch (s.kind) {
      case "unit": {
        const at = placeParts(s.unit);
        if (!s.placed || !at.project) return [];
        const waits = s.unit.kind === "pending" ? label("PendingUnit") : null;
        return [at.project, at.building, kindWord(s.unit.propertySubType), waits];
      }
      case "building":
        return [s.building.project.name];
      case "project":
        return s.project.source === "company" ? [label("CompanyMadeProject")] : [s.project.hint];
      default:
        return [];
    }
  })();
  return parts.filter(Boolean).join(" · ") || null;
}

/**
 * The unit a search chooses by itself: exactly one unit for the code still typed (ST-inventory-them-can-mot-can). A
 * low-rise code that came without its project is never settled for the person, even with one unit (DT-6, AC-2).
 */
export function soleUnit(result: UnitSearch, typed: string, byPlace: boolean): FoundUnit | null {
  if (result.code !== typed.trim() || result.lowRise?.length) return null;
  const units = result.units.filter(fitsList(byPlace));
  return units.length === 1 ? units[0]! : null;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

/** Whether one entry of an answer is a unit the list knows how to read. */
export const isFoundUnit = (u: unknown): u is FoundUnit =>
  isObject(u) && (u.kind === "unit" || u.kind === "pending");

/** Whether an answer of the search has its shape; anything else reads as a failed search. */
export function isUnitSearch(body: unknown): body is UnitSearch {
  return (
    isObject(body) &&
    typeof body.code === "string" &&
    Array.isArray(body.units) &&
    Array.isArray(body.near) &&
    (body.lowRise === undefined || Array.isArray(body.lowRise)) &&
    [...body.units, ...body.near, ...((body.lowRise as unknown[] | undefined) ?? [])].every(
      isFoundUnit,
    )
  );
}

/** Whether an answer of the search by words has its shape. */
export function isPlaceSearch(body: unknown): body is PlaceSearch {
  return (
    isObject(body) &&
    typeof body.text === "string" &&
    Array.isArray(body.projects) &&
    Array.isArray(body.buildings) &&
    Array.isArray(body.units) &&
    body.units.every(isFoundUnit) &&
    typeof body.more === "boolean" &&
    isObject(body.keepers)
  );
}
