// The answer of the unit-code search (roadmap row 12, AC-2, AC-3, AC-11): GET /api/v1/catalog/units?code=. Pure and
// browser-safe, so the draft and «Gắn sang căn khác» read the wire shape without importing the server code that builds
// it (unit-search.ts re-exports these).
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
      | "buildingName"
      | "floor"
      | "livingArea"
      | "bedroomsTotal"
      | "directionFaces"
      | "propertySubType"
    > {
  subdivisionName: string;
  complexName?: string;
}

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
}
