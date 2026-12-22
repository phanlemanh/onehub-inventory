// Row DT-7 (_acceptance/bo-truong-theo-loai-hinh, AC-4, AC-5, Hỏi-2 a, Hỏi-5 a): which of the unit values typed in the
// new-unit draft a new listing keeps. Each must pass the save door's rule for its attribute; then only the fields of
// the unit's kind stay — the kind typed in the draft, else the catalog unit's — so a value typed under another kind and
// hidden since is dropped, never refused. The draft runs the same rule before it sends. Pure and browser-safe.
import type { AddListingBody } from "./add-listing-body";
import { keepOnSave, subtypeOf } from "./field-set";
import { LAND_ROAD_FIELDS, landRoadFits, type LandRoadValues } from "./land-road";
import { attributeFits, UNIT_ATTRIBUTE_FIELDS, type UnitAttributeValues } from "./unit-attributes";

/** The values typed in the draft: the five of row 3h and the eight land and road values of DT-8. */
export type TypedUnitAttributes = Partial<UnitAttributeValues & LandRoadValues>;

export type TypedAttributesRead = { ok: true; values: TypedUnitAttributes } | { ok: false };

/**
 * Whether every typed value passes the save door's rule for its attribute. The rule does not depend on the unit's kind, so
 * the add door reads it before it writes anything, the pending unit of a code typed by hand included.
 */
export function typedAttributesFit(typed: AddListingBody["unitAttributes"]): boolean {
  if (!typed) return true;
  return (
    UNIT_ATTRIBUTE_FIELDS.every(
      (field) => typed[field] === undefined || attributeFits(field, typed[field]),
    ) &&
    LAND_ROAD_FIELDS.every(
      (field) => typed[field] === undefined || landRoadFits(field, typed[field]),
    )
  );
}

/** The values a new listing keeps of `typed`, for a unit whose catalog subtype is `catalogSubType`; not ok on a bad one. */
export function typedAttributesFor(
  typed: AddListingBody["unitAttributes"],
  catalogSubType: string | null,
): TypedAttributesRead {
  if (!typed) return { ok: true, values: {} };
  if (!typedAttributesFit(typed)) return { ok: false };
  const kind = subtypeOf(typed.propertySubType ?? catalogSubType);
  return { ok: true, values: keepOnSave(typed as TypedUnitAttributes, kind) };
}
