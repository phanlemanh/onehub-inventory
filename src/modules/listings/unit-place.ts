// The place of a unit (row DT-6, them-can-theo-vi-tri; decision 0095): its project, its tower or row, and its number.
// Pure and browser-safe. The add door asks samePlace before it makes a pending unit, the draft asks savedCode for the code
// of a new one, and every screen of the row reads the place line here, so «the same place» has one meaning. A tower is
// optional everywhere: a unit without one is at the same place as another without one, never at no place at all.
import { fold } from "@/modules/company-config";
import { readLowRiseCode, readUnitCode } from "@/modules/catalog";
import { EMPTY } from "@/lib/format";

import type { FoundUnit } from "./unit-search-types";

/** Where a unit stands inside its project. */
export interface Place {
  building?: string | null | undefined;
  unit: string;
}

/** The word a person may put before a tower's or a row's name, folded («toa s1.05», «day lk01»). */
const LEADING_WORD = /^(toa|day)\s+(?=\S)/;

/**
 * The text two spellings of one tower, or of one unit number, share (AC-5): without case, marks, spaces, the word
 * in front, and leading zeros. Null when nothing is left to compare.
 */
export function placeKey(text: string | null | undefined): string | null {
  const key = fold(text ?? "")
    .replace(LEADING_WORD, "")
    .replace(/\s+/g, "")
    .replace(/^0+(?=\d)/, "");
  return key === "" ? null : key;
}

/** The keys of a place. A number that is a whole code («BT-07») says its tower itself, unless another one is named. */
function keysOf(place: Place): { building: string | null; unit: string | null } {
  const building = placeKey(place.building);
  const said = placeOfCode(place.unit);
  if (said && (building === null || building === placeKey(said.building)))
    return { building: placeKey(said.building), unit: placeKey(said.unit) };
  return { building, unit: placeKey(place.unit) };
}

/** Whether two places of one project are one place; no tower equals no tower, and only that. */
export function samePlace(a: Place, b: Place): boolean {
  const [x, y] = [keysOf(a), keysOf(b)];
  return x.building === y.building && x.unit === y.unit;
}

/** A catalog unit as its place is compared: its tower if it is in one, its number, and the catalog's codes of it. */
export interface CatalogPlace {
  buildingName?: string | null | undefined;
  unitNumber: string;
  codes: readonly string[];
}

/** The places a catalog unit goes by: its own, and what each code of it says (a unit in no row can be «LK09-07», 07). */
const placesOf = (u: CatalogPlace): Place[] => [
  { building: u.buildingName, unit: u.unitNumber },
  ...u.codes.map((code) => ({ unit: code })),
];

/** Whether the catalog unit stands at this place, by any of the ways it is written. */
export function standsAt(u: CatalogPlace, place: Place): boolean {
  // «BT» and «12-05» are the code «BT-12-05», which its reader splits another way.
  const building = placeKey(place.building);
  const joined = building ? { unit: `${building}-${place.unit.trim()}` } : place;
  return placesOf(u).some((own) => samePlace(own, place) || samePlace(own, joined));
}

/** Whether a place is in this tower, or a catalog unit in no row says it is; null asks for those that name none. */
export const inBuilding = (place: Place, building: string | null): boolean =>
  keysOf(place).building === placeKey(building);

/** The same of a catalog unit in no row: listed without a tower, and in the tower its number or a code of it says. */
export const rowlessInBuilding = (u: CatalogPlace, building: string | null): boolean =>
  placeKey(building) === null || placesOf(u).some((own) => inBuilding(own, building));

const two = (part: string): string => part.replace(/^\d(?=\D|$)/, (digit) => `0${digit}`);

/** «tower-number» as a person writes it («S1.05-1260»), which no form of the catalog's reader takes. */
const JOINED = /^(\S*\d\S*)-(\d{1,4}[a-z]?)$/i;

/** The tower and the number a typed code names: as the catalog's readers take it, else as «tower-number». */
function placeOfCode(typed: string): Place | null {
  const code = typed.trim();
  const lowRise = readLowRiseCode(code);
  if (lowRise) return { building: lowRise.row, unit: lowRise.number };
  const read = readUnitCode(code);
  if ("building" in read)
    return { building: read.building, unit: `${two(read.floor)}${read.stack}` };
  const joined = JOINED.exec(code);
  return joined ? { building: joined[1]!, unit: joined[2]! } : null;
}

/**
 * The place a typed search text names by itself, to start the three fields from (AC-5): the tower and number of a code,
 * else a single word with a digit in it, which is a unit's whole number («S9.07» in no row). Words name no unit: null.
 */
export function placeOfTyped(typed: string): Place | null {
  const text = typed.trim();
  return placeOfCode(text) ?? (/^\S*\d\S*$/.test(text) ? { unit: text } : null);
}

/**
 * Whether a typed text is a whole code that no reader splits («ZZ-12.08»): it stands as the unit's number, and is saved as
 * it is. A bare number («12», «12A») is not one: with its tower it makes «LK09-12».
 */
export const isWholeCode = (typed: string): boolean =>
  placeOfCode(typed.trim()) === null && placeOfTyped(typed) !== null && /[-.]/.test(typed);

/** The place of a waiting unit: what was typed for it, else what its code says; a code nobody reads is its number. */
export function placeOfPending(p: {
  rawCode: string;
  buildingText?: string | null | undefined;
  unitText?: string | null | undefined;
}): Place {
  const code = p.buildingText && p.unitText ? null : placeOfCode(p.rawCode);
  // A code that says another number than the one typed says nothing of the tower either («BT-07» typed as the number).
  const read = code && p.unitText && placeKey(code.unit) !== placeKey(p.unitText) ? null : code;
  return {
    building: p.buildingText ?? read?.building ?? null,
    unit: p.unitText ?? read?.unit ?? p.rawCode,
  };
}

/**
 * The code a new unit is saved with (design.md, «Cửa ghi»): the person's own text while a reader takes it for this very
 * place; otherwise «tower-number», or the number alone without a tower.
 */
export function savedCode(typed: string, place: Place): string {
  const text = typed.trim();
  const read = text === "" ? null : placeOfCode(text);
  if (read && samePlace(read, place)) return text;
  const unit = place.unit.trim();
  const building = place.building?.trim();
  return building ? `${building}-${unit}` : unit;
}

/** The three parts of a place as a person reads them; null where the part is not known. */
export interface PlaceParts {
  project: string | null;
  building: string | null;
  unit: string | null;
}

export function placeParts(unit: FoundUnit): PlaceParts {
  if (unit.kind === "unit")
    return {
      project: unit.subdivisionName || null,
      building: unit.buildingName || null,
      unit: unit.unitNumber || null,
    };
  const place = placeOfPending(unit);
  return {
    project: unit.project?.name ?? null,
    building: place.building ?? null,
    unit: place.unit,
  };
}

/** «dự án › toà › căn» (AC-3); a part nobody knows is «—», never left out. */
export const placeText = (p: PlaceParts): string =>
  [p.project, p.building, p.unit].map((part) => part?.trim() || EMPTY).join(" › ");

/** The one label beside a place: the catalog has the unit, or it waits to be matched. */
export type PlaceBadge = "InCatalog" | "PendingUnit";

/** The label of a unit; null is a unit about to be made, which will wait (AC-3). */
export const placeBadge = (unit: FoundUnit | null): PlaceBadge =>
  unit?.kind === "unit" ? "InCatalog" : "PendingUnit";

/** The code of a unit reached by its place: the one a person would type for it. */
export function codeAtPlace(
  unit:
    | Pick<Extract<FoundUnit, { kind: "pending" }>, "kind" | "rawCode">
    | Pick<Extract<FoundUnit, { kind: "unit" }>, "kind" | "unitNumber" | "buildingName">,
): string {
  if (unit.kind === "pending") return unit.rawCode;
  const building = unit.buildingName;
  // A unit number that already says its tower is the whole code.
  if (building && placeKey(placeOfCode(unit.unitNumber)?.building) === placeKey(building))
    return unit.unitNumber;
  return savedCode("", { building, unit: unit.unitNumber });
}
