// The answer of the unit-code search (roadmap row 12, AC-2, AC-3, AC-11): GET /api/v1/catalog/units?code=. Pure and
// browser-safe, so the draft and «Gắn sang căn khác» read the wire shape without importing the server code that builds
// it (unit-search.ts re-exports these).
import type { ProjectOption } from "@/modules/company-config";

import type { Unit } from "../../generated/ontology";

import { TYPED_LIMIT } from "./add-listing-body";
import type { KindFieldsRead } from "./inventory-data";
import type { PreviousListing } from "./reuse";

/**
 * The longest code the search takes: the add door's own limit (add-listing-body.ts, the length of a pending unit's code,
 * migration 010), so the search, the draft and the door can never disagree on it.
 */
export const SEARCH_CODE_LIMIT = TYPED_LIMIT;

/**
 * What the search reads of a catalog unit: the catalog's own fields, its project and its complex; with row DT-7, the
 * fields of its kind (the draft shows them as the record does).
 */
export interface FoundCatalogFields
  extends
    KindFieldsRead,
    Pick<
      Unit,
      | "upi"
      | "unitNumber"
      | "floor"
      | "livingArea"
      | "bedroomsTotal"
      | "directionFaces"
      | "propertySubType"
    > {
  subdivisionName: string;
  /** The tower or row; a unit of the catalog can be without one (row DT-9), so nothing here may count on it. */
  buildingName?: string;
  complexName?: string;
}

/** Who keeps an open listing, as its inventory row says it (row DT-6, AC-7). */
export interface UnitKeeper {
  name: string;
  /** The person who asks keeps it. */
  self: boolean;
}

/** The keepers of the open listings an answer names, by listing id; a listing nobody keeps is not in it. */
export type UnitKeepers = Readonly<Record<string, UnitKeeper>>;

/** One unit the search found: a catalog unit, or a pending unit of the company not yet matched to one. */
export type FoundUnit =
  | ({
      kind: "unit";
      unitKey: string;
      /** The pending unit of the company this catalog unit was matched from, when it came that way. */
      pendingId?: string;
      openListingId?: string;
      /** The unit's latest closed listing in the company, for «Lấy lại thông tin lần chào trước» (AC-12). */
      previous?: PreviousListing;
    } & FoundCatalogFields)
  | {
      kind: "pending";
      pendingId: string;
      rawCode: string;
      buildingText?: string;
      unitText?: string;
      /** The project the pending unit belongs to (row DT-5): the catalog's, or one the company made. */
      project?: { name: string; source: "catalog" | "company" };
      /** Row DT-7: the subtype the machine fills from its project or building (Hỏi-4 a); absent when none tells. */
      propertySubType?: string;
      openListingId?: string;
      previous?: PreviousListing;
    };

/** A near code (AC-11) with the unit it names. */
export type NearUnit = FoundUnit & { code: string };

/** What the search answers: the units of the code, none chosen; the near codes only when no unit was found. */
export interface UnitSearch {
  code: string;
  units: FoundUnit[];
  near: NearUnit[];
  /**
   * Row DT-6 (AC-2): every unit a low-rise code names when it comes without its project, catalog and waiting, each with
   * its project; never chosen for the person. Absent for any other code.
   */
  lowRise?: FoundUnit[];
  /** Who keeps the open listings among these units; absent when none is kept. */
  keepers?: UnitKeepers;
}

/** A tower or a row, with the project it is in. */
export interface PlaceBuilding {
  project: ProjectOption;
  name: string;
}

/** What the search answers for words (row DT-6, AC-1): projects, towers and units that fit, none chosen. */
export interface PlaceSearch {
  text: string;
  projects: ProjectOption[];
  buildings: PlaceBuilding[];
  units: FoundUnit[];
  /** There are more than these: the person types on to narrow it down. */
  more: boolean;
  keepers: UnitKeepers;
}

/** The towers of one project (AC-4). */
export interface PlaceBuildings {
  buildings: string[];
}

/** The units of one tower, or those of the project without a tower (AC-4). */
export interface PlaceUnits {
  units: FoundUnit[];
  keepers: UnitKeepers;
}

/** The most units, and the most projects or towers, the search by words answers. */
export const FOUND_UNITS_LIMIT = 8;
export const FOUND_PLACES_LIMIT = 5;
