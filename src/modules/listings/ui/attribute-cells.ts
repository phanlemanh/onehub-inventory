// The five unit attributes as cells of the inventory grid (rows 3h and 3i). A cell holds the effective value, a sub type
// by its code (its column shows the word), and a write sends one `unitAttributes` change; an empty cell sends null,
// which takes the catalog's value again. A floor belongs to an apartment only (row DT-7).
import type { FieldKey } from "@/components/candidate/column-kind";
import type { GridRow } from "@/components/candidate/data-region";
import type { ListingPropertySubType } from "@/generated/ontology";

import { DIRECTION_VALUES } from "../../catalog";
import { foldWords } from "../edit-rules";
import { fieldsFor, subtypeOf } from "../field-set";
import type { OwnLandRoad } from "../land-road";
import { ownSourceOf, type OwnField, type UnitAttributesChange } from "../save-door";
import {
  PROPERTY_SUB_TYPES,
  effectiveAttributes,
  readBedrooms,
  readDirection,
  readFloor,
  readLivingArea,
  restoredSource,
  type AttributeRead,
  type CatalogAttributes,
  type OwnAttributes,
  type UnitAttributeField,
} from "../unit-attributes";

import type { CustomCellField } from "./listing-cell-edit";
import type { UnitAttributeWords } from "./unit-attribute-copy";

/** The grid column of each attribute: the keys the grid has always used for the unit's facts. */
export const ATTRIBUTE_COLUMN: Readonly<Record<UnitAttributeField, FieldKey>> = {
  livingArea: "Unit.livingArea",
  floor: "Unit.floor",
  bedroomsTotal: "Unit.bedroomsTotal",
  directionFaces: "Unit.directionFaces",
  propertySubType: "Unit.propertySubType",
};

/** The attributes the grid shows, in the order of their columns. */
export const GRID_ATTRIBUTES: readonly UnitAttributeField[] = [
  "livingArea",
  "bedroomsTotal",
  "propertySubType",
  "floor",
  "directionFaces",
];

/** Whether a unit of this property type has a floor; a unit of no known type has none. */
export const floorFits = (subType: string | null | undefined): boolean =>
  fieldsFor(subtypeOf(subType)).includes("floor");

/** A property type by the word the grid shows, whatever its case or marks; one word for two types is not guessed. */
export function readSubType(
  raw: string,
  words: UnitAttributeWords,
): AttributeRead<ListingPropertySubType> {
  const text = foldWords(raw);
  if (text === "") return { ok: false, problem: "empty" };
  const found = PROPERTY_SUB_TYPES.filter((s) => foldWords(words.subTypes[s]) === text);
  return found.length === 1
    ? { ok: true, value: found[0]! }
    : { ok: false, problem: "not-an-option" };
}

/** A pasted word as the value of an attribute, by the reader its cell uses. */
export function readAttribute(
  attribute: UnitAttributeField,
  raw: string,
  words: UnitAttributeWords,
): AttributeRead<string | number> {
  switch (attribute) {
    case "livingArea":
      return readLivingArea(raw);
    case "bedroomsTotal":
      return readBedrooms(raw);
    case "floor":
      return readFloor(raw);
    case "directionFaces":
      return readDirection(raw);
    case "propertySubType":
      return readSubType(raw, words);
  }
}

/** The attribute a grid column shows, if it shows one. */
export function attributeOfColumn(key: string): UnitAttributeField | undefined {
  return (Object.keys(ATTRIBUTE_COLUMN) as UnitAttributeField[]).find(
    (f) => ATTRIBUTE_COLUMN[f] === key,
  );
}

/** The cells of the given attributes as typed cells: numbers, a floor, and two single choices. */
export function attributeCellFields(
  fields: readonly UnitAttributeField[],
  words: UnitAttributeWords,
): CustomCellField[] {
  return fields.map((attribute) => {
    const base = {
      code: attribute,
      key: ATTRIBUTE_COLUMN[attribute],
      header: words.names[attribute],
      attribute,
    };
    if (attribute === "directionFaces")
      return { ...base, kind: "single_select", options: DIRECTION_VALUES };
    if (attribute === "propertySubType")
      return {
        ...base,
        kind: "single_select",
        options: PROPERTY_SUB_TYPES,
        labels: words.subTypes,
      };
    return {
      ...base,
      kind: attribute === "floor" ? "text" : "number",
      options: [],
    };
  });
}

/** The five cells of a listing: its effective values, a sub type by its code, no floor on a unit that has none. */
export function attributeCells(
  own: OwnAttributes,
  catalog: CatalogAttributes | null | undefined,
): Partial<GridRow> {
  const e = effectiveAttributes(own, catalog);
  const subType = e.propertySubType.value;
  return {
    "Unit.livingArea": e.livingArea.value,
    "Unit.floor": floorFits(subType) ? e.floor.value : null,
    "Unit.bedroomsTotal": e.bedroomsTotal.value,
    "Unit.directionFaces": e.directionFaces.value,
    "Unit.propertySubType": subType,
  } as Partial<GridRow>;
}

/** The five cells of a listing once `changes` are taken; null follows the catalog again. A new type moves the floor too. */
export function cellsAfter(
  own: OwnAttributes,
  catalog: CatalogAttributes | null | undefined,
  changes: Partial<Record<UnitAttributeField, string | number | boolean | null>>,
): Partial<GridRow> {
  const next: Record<string, unknown> = { ...own };
  for (const [field, value] of Object.entries(changes)) {
    next[field] = value ?? undefined;
    next[ownSourceOf(field as UnitAttributeField)] = value === null ? undefined : "Typed";
  }
  return attributeCells(next as OwnAttributes, catalog);
}

/**
 * The change one cell sends; null takes the catalog's value again. The value goes as it is: a sub type code the model
 * does not have is refused by the save door, never turned into «the catalog's again».
 */
export function attributeChange(
  attribute: UnitAttributeField,
  value: string | number | boolean | null,
): UnitAttributesChange {
  return { field: "unitAttributes", [attribute]: value } as UnitAttributesChange;
}

/** The change that puts back what a listing held of `attributes` before an edit: its own values and their sources. */
export function attributeUndo(
  before: OwnAttributes & OwnLandRoad,
  attributes: readonly OwnField[],
): UnitAttributesChange {
  const back: UnitAttributesChange = { field: "unitAttributes" };
  const sources: NonNullable<UnitAttributesChange["sources"]> = {};
  for (const f of attributes) {
    const value = before[f];
    (back as Record<string, unknown>)[f] = value ?? null;
    const source = restoredSource(before[ownSourceOf(f) as keyof typeof before]);
    if (value !== undefined && source) sources[f] = source;
  }
  return Object.keys(sources).length > 0 ? { ...back, sources } : back;
}
