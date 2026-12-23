// Row DT-7 (_acceptance/bo-truong-theo-loai-hinh): the one place that answers which kind a unit is, which fields its
// screens show, which fields its completeness counts, and which property subtype the machine guesses. Every list
// comes from the generated constants of ontology/entities/Unit.yaml; none is written here. Safe in the browser.
import { FIELD_DISPLAY, UNIT_COMPLETENESS_FIELDS, UNIT_FIELD_SETS } from "../../generated/display";
import { isApartment, isLand, isLowRise, type Unit } from "../../generated/ontology";

export type UnitSubtype = keyof typeof UNIT_FIELD_SETS;
export type UnitField = (typeof UNIT_FIELD_SETS)[UnitSubtype][number];
/** A field of the unit that some kind counts towards completeness (DT-7, Hỏi-1 a). */
export type CountedUnitField = (typeof UNIT_COMPLETENESS_FIELDS)[UnitSubtype][number];

const SUBTYPES = Object.keys(UNIT_FIELD_SETS) as UnitSubtype[];
const IS_SUBTYPE: Readonly<Record<UnitSubtype, (unit: Unit) => boolean>> = {
  Apartment: isApartment,
  LowRise: isLowRise,
  Land: isLand,
};

/** The kind of a unit by its property subtype (rule of each subtype in the model); none for an empty or unknown one. */
export function subtypeOf(propertySubType: string | null | undefined): UnitSubtype | null {
  if (!propertySubType) return null;
  const unit = { propertySubType } as Unit;
  return SUBTYPES.find((kind) => IS_SUBTYPE[kind](unit)) ?? null;
}

const SHARED: readonly UnitField[] = (UNIT_FIELD_SETS.Apartment as readonly UnitField[]).filter(
  (field) => SUBTYPES.every((kind) => (UNIT_FIELD_SETS[kind] as readonly string[]).includes(field)),
);

/** Every field of any kind's set, each once, in the order the sets first name them. */
export const ALL_UNIT_FIELDS: readonly UnitField[] = [
  ...new Set(SUBTYPES.flatMap((kind) => UNIT_FIELD_SETS[kind] as readonly UnitField[])),
];

/**
 * Where a screen puts a field of a set (DT-7 E1, supervisor 18/12): in the unit section; the unit number in the record's
 * head («toà · mã căn», row 3h); nowhere while the model declares no display for it (DT-4 d-20261218T050416Z-11, the
 * three lengths until DT-8); and the property type nowhere either, as it follows from the subtype.
 */
export type FieldPlace = "unit" | "head" | "hidden" | "derived";

export function placeOf(field: UnitField): FieldPlace {
  if (field === "unitNumber") return "head";
  if (field === "propertyType") return "derived";
  return `Unit.${field}` in FIELD_DISPLAY ? "unit" : "hidden";
}

/** The fields of a kind its unit section shows, in the model's order. */
export function unitSectionFields(subtype: UnitSubtype | null): readonly UnitField[] {
  return fieldsFor(subtype).filter((field) => placeOf(field) === "unit");
}

/** The fields a screen shows for a kind, in the model's order; a unit of no kind shows the part every kind shares. */
export function fieldsFor(subtype: UnitSubtype | null): readonly UnitField[] {
  return subtype ? UNIT_FIELD_SETS[subtype] : SHARED;
}

/** The fields of a kind counted towards completeness; a unit of no kind counts none (its kind is what is missing). */
export function countedFor(subtype: UnitSubtype | null): readonly CountedUnitField[] {
  return subtype ? UNIT_COMPLETENESS_FIELDS[subtype] : [];
}

/** What a save keeps: only the typed fields of the kind chosen at save time (DT-7 Hỏi-2). */
export function keepOnSave<T extends Partial<Record<string, unknown>>>(
  values: T,
  subtype: UnitSubtype | null,
): Partial<T> {
  const shown = new Set<string>(fieldsFor(subtype));
  return Object.fromEntries(
    Object.entries(values).filter(([field]) => shown.has(field)),
  ) as Partial<T>;
}

export interface SubTypeGuessInput {
  own: string | null;
  stack: readonly (string | null)[];
  project: readonly (string | null)[];
}

export interface SubTypeGuess {
  value: string;
  from: "catalog" | "stack" | "project";
}

const onlyValue = (values: readonly (string | null)[]): string | null => {
  const known = new Set(values.filter((value): value is string => Boolean(value)));
  return known.size === 1 && values.every(Boolean) ? ([...known][0] ?? null) : null;
};

/** Rule unit-subtype-guess: the unit's own catalog value, else the one its stack shares, else the one its project shares. */
export function guessSubType(input: SubTypeGuessInput): SubTypeGuess | null {
  if (input.own) return { value: input.own, from: "catalog" };
  const stack = onlyValue(input.stack);
  if (stack) return { value: stack, from: "stack" };
  const project = onlyValue(input.project);
  return project ? { value: project, from: "project" } : null;
}

/** A catalog unit as the guess reads it (the catalog module's UnitAround, by shape). */
export interface UnitAroundRead {
  subdivisionKey: string;
  /** Absent for a unit in no row (row DT-9): it is never part of a waiting unit's building. */
  buildingName?: string;
  propertySubType: string | null;
}

/** A building's name as people write it: case, accents and spaces folded. */
const foldBuilding = (name: string): string =>
  name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/gi, "d")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

/**
 * Rule unit-subtype-guess for a unit with no catalog value of its own (a pending unit with a project, Hỏi-4 a): the
 * subtype every unit of its building shares, else the one every unit of its project shares; none for no project.
 */
export function guessAround(
  around: readonly UnitAroundRead[],
  project: string | null,
  building: string | null,
): SubTypeGuess | null {
  if (!project) return null;
  const inProject = around.filter((unit) => unit.subdivisionKey === project);
  const stack = building
    ? inProject.filter(
        ({ buildingName }) => buildingName && foldBuilding(buildingName) === foldBuilding(building),
      )
    : [];
  return guessSubType({
    own: null,
    stack: stack.map((unit) => unit.propertySubType),
    project: inProject.map((unit) => unit.propertySubType),
  });
}
