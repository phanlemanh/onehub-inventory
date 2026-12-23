"use client";
// The steps of a place (row DT-6, AC-4), behind the draft's tower and unit fields: the towers of the project chosen, then
// the units of the tower chosen, or those of the project without a tower. GET /api/v1/catalog/units?project= and
// &building=. A project the person is only naming has nothing to ask yet.
import type { ProjectChoice } from "@/modules/company-config";

import { SEARCH_CODE_LIMIT, type PlaceBuildings, type PlaceUnits } from "../../unit-search-types";

import { readUnitsDoor, useAsked, type Asked } from "./draft-asked";
import { isFoundUnit } from "./draft-suggest";

/** The project as the door takes it, or null for none and for one not made yet. */
export function projectQuery(choice: ProjectChoice | null | undefined): string | null {
  if (!choice) return null;
  if ("subdivisionKey" in choice) return `catalog:${choice.subdivisionKey}`;
  if ("pendingSubdivisionId" in choice) return `company:${choice.pendingSubdivisionId}`;
  return null;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

const isBuildings = (body: unknown): body is PlaceBuildings =>
  isObject(body) &&
  Array.isArray(body.buildings) &&
  body.buildings.every((name) => typeof name === "string");

const isUnits = (body: unknown): body is PlaceUnits =>
  isObject(body) &&
  Array.isArray(body.units) &&
  body.units.every(isFoundUnit) &&
  isObject(body.keepers);

/** The towers and rows of one project; null asks nothing. */
export const usePlaceBuildings = (
  project: string | null,
): { view: Asked<PlaceBuildings>; retry: () => void } =>
  useAsked(project, (q, signal) => readUnitsDoor({ project: q }, isBuildings, signal));

/** The units of one tower; an empty `building` asks for those of the project without one. */
export function usePlaceUnits(
  project: string | null,
  building: string,
  onAnswer?: (found: PlaceUnits) => void,
): { view: Asked<PlaceUnits>; retry: () => void } {
  const name = building.trim();
  const question =
    project === null || name.length > SEARCH_CODE_LIMIT ? null : JSON.stringify([project, name]);
  return useAsked(
    question,
    (q, signal) => {
      const [of, tower] = JSON.parse(q) as [string, string];
      return readUnitsDoor({ project: of, building: tower }, isUnits, signal);
    },
    onAnswer,
  );
}
