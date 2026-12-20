// Row DT-7 (_acceptance/bo-truong-theo-loai-hinh, AC-1, AC-2): the rows of the unit section of a record, for the kind of
// its unit. Which fields and in which order come from the model (field-set.ts); this file only names each field and
// writes its value. Pure.
import type { ConceptCode } from "@/generated/labels";
import { FIELD_DISPLAY } from "@/generated/display";
import { EMPTY, formatArea, formatLength } from "@/lib/format";

import {
  countedFor,
  subtypeOf,
  unitSectionFields,
  type UnitField,
  type UnitSubtype,
} from "../field-set";
import { LAND_ROAD_FIELDS } from "../land-road";
import { hasValue } from "../record";

/** A field the unit section may show: every field of a set but the two placed elsewhere. */
export type SectionField = Exclude<UnitField, "unitNumber" | "propertyType">;

/** The concept that names each field (the words come from ontology/labels.yaml). */
const FIELD_CONCEPT: Readonly<Record<SectionField, ConceptCode>> = {
  buildingName: "Building",
  propertySubType: "PropertySubType",
  livingArea: "LivingArea",
  directionFaces: "DirectionFaces",
  floor: "UnitFloorLocation",
  stack: "Stack",
  bedroomsTotal: "BedroomsTotal",
  stories: "Stories",
  finishLevel: "FinishLevel",
  lotPosition: "LotPosition",
  lowRiseType: "LowRiseType",
  lotSizeArea: "LotSizeArea",
  buildingAreaTotal: "BuildingAreaTotal",
  lotWidth: "LotWidth",
  lotDepth: "LotDepth",
  lotShape: "LotShape",
  streetName: "StreetName",
  roadFrontageType: "RoadFrontageType",
  roadWidth: "RoadWidth",
  openSides: "OpenSides",
  streetNumber: "StreetNumber",
};

/** The concept prefix of each chosen value of a field, as ontology/labels.yaml names it («Finish» + «Shell»). */
const VALUE_PREFIX: Partial<Readonly<Record<SectionField, string>>> = {
  finishLevel: "Finish",
  lotPosition: "Lot",
  lowRiseType: "LowRise",
  lotShape: "LotShape",
  roadFrontageType: "RoadFrontage",
};

/** One row of the unit section. */
export interface UnitFieldRow {
  field: SectionField;
  /** The row's data-field: `Unit.<field>`, but the building keeps the listing's copy of its name, as rows 3b and 3g read it. */
  key: `Unit.${SectionField}` | "Listing.buildingName";
  label: string;
  /** The value as the record writes it, or null for «Chưa có». */
  value: string | null;
}

export interface UnitFieldWords {
  /** A concept's word, with the company's own words. */
  word: (code: ConceptCode, options?: { alt?: boolean }) => string;
  /** The words the page already passes for some fields; they win over `word`. */
  known: Partial<Readonly<Record<SectionField, string>>>;
  /** The words of each property subtype. */
  subTypeValues: Readonly<Record<string, string>>;
  /** Fields kept even with no value: the edit state draws an input for each one the kind shows. */
  keep?: readonly SectionField[];
}

/** The value of a field as the record writes it; null when it has none. */
export function fieldValueText(
  field: SectionField,
  value: unknown,
  words: UnitFieldWords,
): string | null {
  if (!hasValue(value)) return null;
  if (field === "propertySubType") return words.subTypeValues[String(value)] ?? String(value);
  const prefix = VALUE_PREFIX[field];
  if (prefix) return words.word(`${prefix}${String(value).replace(/ /g, "")}` as ConceptCode);
  const kind = (FIELD_DISPLAY as Readonly<Record<string, string>>)[`Unit.${field}`];
  if (kind === "area") return formatArea(Number(value));
  // Row DT-8: lot width, lot depth and road width in metres («5,5 m»).
  if (kind === "length") return formatLength(Number(value));
  return String(value);
}

/**
 * The rows of the unit section for a unit: the fields of its kind in the model's order. A field with no value shows
 * «Chưa có» when the kind counts it towards completeness, and for the kind itself; any other empty field is left out.
 * A low-rise unit's building is named with the word's alternative (DT-7 Hỏi-6).
 */
export function unitFieldRows(
  unit: Readonly<Partial<Record<UnitField, unknown>>>,
  words: UnitFieldWords,
): UnitFieldRow[] {
  const kind: UnitSubtype | null = subtypeOf(
    typeof unit.propertySubType === "string" ? unit.propertySubType : null,
  );
  const counted: readonly string[] = countedFor(kind);
  const rows: UnitFieldRow[] = [];
  for (const field of unitSectionFields(kind) as readonly SectionField[]) {
    const value = fieldValueText(field, unit[field], words);
    // Row DT-8 (AC-1, E4): the eight land and road lines of a low-rise unit stay with «—» when empty, so a value taken
    // back to an empty catalog reads «—» instead of leaving the record.
    const kept =
      field === "propertySubType" ||
      counted.includes(field) ||
      (LAND_ROAD_FIELDS as readonly string[]).includes(field) ||
      words.keep?.includes(field);
    if (value === null && !kept) continue;
    const label =
      field === "buildingName" && kind === "LowRise"
        ? words.word("Building", { alt: true })
        : (words.known[field] ?? words.word(FIELD_CONCEPT[field]));
    rows.push({
      field,
      key: field === "buildingName" ? "Listing.buildingName" : `Unit.${field}`,
      label,
      value,
    });
  }
  return rows;
}

/** «Chưa có» for a row with no value. */
export const shownValue = (row: UnitFieldRow): string => row.value ?? EMPTY;
