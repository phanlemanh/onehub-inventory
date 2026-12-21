// Row DT-7 (_acceptance/bo-truong-theo-loai-hinh, AC-4, AC-5, Hỏi-2 a, Hỏi-5 a): what the new-unit draft holds of the
// unit's values. The kind the draft shows is the subtype the person chose, else the chosen catalog unit's; each typed
// value is read by the save door's own reader, and only the fields of that kind are sent (typedAttributesFor, the same
// rule the add door runs again). Pure and browser-safe.
import { typedAttributesFor, type TypedUnitAttributes } from "../add-listing-attributes";
import { fieldsFor, subtypeOf, type UnitSubtype } from "../field-set";
import { LAND_ROAD_FIELDS, landRoadFits, type LandRoadField } from "../land-road";
import { UNIT_ATTRIBUTE_FIELDS, attributeFits, type UnitAttributeField } from "../unit-attributes";

import { isLandChoice, readLandDraft, type LandDraft } from "./land-road-edit";
import type { DraftState, DraftUnitField } from "./record-parts/draft-rules";
import { LAND_ROAD_COPY, UNIT_ATTRIBUTE_COPY as COPY } from "./unit-attribute-copy";
import { ATTRIBUTE_NONE, readAttributeDraft, type AttributesDraft } from "./unit-attributes-edit";

/** The chosen catalog unit's subtype, the value the draft follows until the person chooses one. */
export function catalogSubTypeOf(s: Pick<DraftState, "chosen">): string | null {
  // A pending unit has no catalog value: the machine's guess from its project or building stands in (Hỏi-4 a).
  return s.chosen?.propertySubType ?? null;
}

/** The subtype the person chose in the draft; undefined while it follows the catalog. */
export function chosenSubTypeOf(s: Pick<DraftState, "unitValues">): string | undefined {
  const typed = s.unitValues.propertySubType;
  return typed && typed !== ATTRIBUTE_NONE ? typed : undefined;
}

/** The kind the draft shows now. */
export function draftKindOf(s: Pick<DraftState, "chosen" | "unitValues">): UnitSubtype | null {
  return subtypeOf(chosenSubTypeOf(s) ?? catalogSubTypeOf(s));
}

/** The draft's values as the record editor's draft: empty text, or following the catalog, where nothing was typed. */
export function attributesDraftFrom(s: Pick<DraftState, "unitValues">): AttributesDraft {
  return {
    livingArea: s.unitValues.livingArea ?? "",
    floor: s.unitValues.floor ?? "",
    bedroomsTotal: s.unitValues.bedroomsTotal ?? "",
    directionFaces: s.unitValues.directionFaces ?? ATTRIBUTE_NONE,
    propertySubType: s.unitValues.propertySubType ?? ATTRIBUTE_NONE,
  };
}

/** Row DT-8: the draft's land and road values as the record editor's draft. */
export function landDraftFrom(s: Pick<DraftState, "unitValues">): LandDraft {
  const draft = {} as Record<LandRoadField, string>;
  for (const f of LAND_ROAD_FIELDS)
    draft[f] = s.unitValues[f] ?? (isLandChoice(f) ? ATTRIBUTE_NONE : "");
  return draft;
}

const isLand = (field: string): field is LandRoadField =>
  (LAND_ROAD_FIELDS as readonly string[]).includes(field);

export type DraftUnitValues =
  | { ok: true; values: TypedUnitAttributes }
  | { ok: false; errors: Partial<Record<DraftUnitField, string>> };

/**
 * What the draft sends of the unit's values: each value of a field the kind shows, read by its own reader (Hỏi-2 a). A
 * value the kind hides is not read at all, so a wrong one there never stops the save.
 */
export function draftUnitValues(s: Pick<DraftState, "chosen" | "unitValues">): DraftUnitValues {
  const shown = new Set<string>(fieldsFor(draftKindOf(s)));
  const draft = attributesDraftFrom(s);
  const read: Partial<Record<DraftUnitField, string | number>> = {};
  const errors: Partial<Record<DraftUnitField, string>> = {};
  for (const field of UNIT_ATTRIBUTE_FIELDS) {
    if (!shown.has(field)) continue;
    const value = readAttributeDraft(field, draft);
    if (!value.ok) errors[field] = COPY.problem(field, value.problem, draft[field]);
    else if (value.value !== null) read[field] = value.value;
  }
  // Row DT-8 (AC-4): the land and road values of the kind, each by its own reader; a wrong one is named under its input.
  const land = landDraftFrom(s);
  for (const field of LAND_ROAD_FIELDS) {
    if (!shown.has(field)) continue;
    const value = readLandDraft(field, land);
    if (!value.ok) errors[field] = LAND_ROAD_COPY.problem(field, value.problem, land[field]);
    else if (value.value !== null) read[field] = value.value;
  }
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  // Each reader gave its field's own type; the add door's rule checks every value once more.
  const kept = typedAttributesFor(read as TypedUnitAttributes, catalogSubTypeOf(s));
  if (kept.ok) return { ok: true, values: kept.values };
  // A value its reader took but the rule refuses (a number past what the column holds) is named under its input, so the
  // save never stops without a word (S4 round 2, decision 0056 L3).
  const refused = Object.fromEntries(
    Object.entries(read)
      .filter(([field, value]) =>
        isLand(field)
          ? !landRoadFits(field, value)
          : !attributeFits(field as UnitAttributeField, value),
      )
      .map(([field]) => [
        field,
        isLand(field)
          ? LAND_ROAD_COPY.problem(field, "not-positive", String(read[field]))
          : COPY.outOfRange(field as UnitAttributeField),
      ]),
  );
  return { ok: false, errors: refused };
}
