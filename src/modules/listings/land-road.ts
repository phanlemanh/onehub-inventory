// A listing's own values of the eight land and road attributes of a low-rise unit (roadmap row DT-8,
// dat-va-duong-thap-tang): lot size area, building area total, lot width, lot depth, lot shape, road frontage type, road
// width and open sides. Same machine as the five of row 3h (unit-attributes.ts): each own value remembers its source and
// own Typed beats own File beats the catalog unit. One more step comes last: the road type and width of the unit's row
// (Building, migration 055) when the unit has none (AC-5). A list of its own, not joined to UNIT_ATTRIBUTE_FIELDS: those
// five also drive the grid, the sheet paste and the file import, which this row leaves as they are (AC-10, Hỏi-4 a).
// Pure and browser-safe.
import type { Listing, ListingLotShape, ListingRoadFrontageType } from "../../generated/ontology";

import { foldWords } from "./edit-rules";
import {
  sameAttribute,
  withoutThousands,
  type AttributeRead,
  type AttributeSource,
  type EffectiveSource,
} from "./unit-attributes";

/** The eight fields, in the order of the model (ontology/entities/Unit.yaml). */
export const LAND_ROAD_FIELDS = [
  "lotSizeArea",
  "buildingAreaTotal",
  "lotWidth",
  "lotDepth",
  "lotShape",
  "roadFrontageType",
  "roadWidth",
  "openSides",
] as const;
export type LandRoadField = (typeof LAND_ROAD_FIELDS)[number];

/** The fields the unit's row (Building) also holds: its road. */
export const ROW_ROAD_FIELDS = ["roadFrontageType", "roadWidth"] as const;
type RowRoadField = (typeof ROW_ROAD_FIELDS)[number];

export const LOT_SHAPES: readonly ListingLotShape[] = [
  "Regular",
  "WidensToBack",
  "NarrowsToBack",
  "Irregular",
];
export const ROAD_FRONTAGE_TYPES: readonly ListingRoadFrontageType[] = [
  "City Street",
  "Private Road",
  "Car Alley",
  "Motorbike Alley",
];

export interface LandRoadValues {
  lotSizeArea: number;
  buildingAreaTotal: number;
  lotWidth: number;
  lotDepth: number;
  lotShape: ListingLotShape;
  roadFrontageType: ListingRoadFrontageType;
  roadWidth: number;
  openSides: number;
}

/** The source property of each field on the listing: set and cleared with its value. */
export const LAND_SOURCE_OF = {
  lotSizeArea: "lotSizeAreaSource",
  buildingAreaTotal: "buildingAreaTotalSource",
  lotWidth: "lotWidthSource",
  lotDepth: "lotDepthSource",
  lotShape: "lotShapeSource",
  roadFrontageType: "roadFrontageTypeSource",
  roadWidth: "roadWidthSource",
  openSides: "openSidesSource",
} as const satisfies Record<LandRoadField, keyof Listing>;

/** The column of each land and road value on listings (migration 059); its source sits in `<column>_source`. */
export const LAND_COLUMN = {
  lotSizeArea: "lot_size_area",
  buildingAreaTotal: "building_area_total",
  lotWidth: "lot_width",
  lotDepth: "lot_depth",
  lotShape: "lot_shape",
  roadFrontageType: "road_frontage_type",
  roadWidth: "road_width",
  openSides: "open_sides",
} as const satisfies Record<LandRoadField, string>;
export type LandColumn = (typeof LAND_COLUMN)[LandRoadField];

/** The two areas and three lengths are numeric columns, which the database driver hands over as text. */
export const LAND_NUMERIC_FIELDS: readonly LandRoadField[] = [
  "lotSizeArea",
  "buildingAreaTotal",
  "lotWidth",
  "lotDepth",
  "roadWidth",
];

/** What a listing holds of the eight: its own values and their sources. */
export type OwnLandRoad = Partial<
  Pick<Listing, LandRoadField | (typeof LAND_SOURCE_OF)[LandRoadField]>
>;

/**
 * The eight a listing holds as its own, each with its source; a value without its source is not an own value (the
 * database keeps both or neither, migration 059), so it is left out. Empty when the listing holds none.
 */
export function ownLandRoadOf(l: OwnLandRoad): OwnLandRoad {
  const own: Record<string, unknown> = {};
  for (const f of LAND_ROAD_FIELDS) {
    const value = l[f];
    const source = l[LAND_SOURCE_OF[f]];
    if (value === undefined || value === null || source === undefined || source === null) continue;
    own[f] = value;
    own[LAND_SOURCE_OF[f]] = source;
  }
  return own as OwnLandRoad;
}

/** What the catalog unit says of the eight; numbers may come from Postgres as text. */
export type CatalogLandRoad = Partial<Record<LandRoadField, number | string | null>>;
/** What the unit's row says of its road. */
export type RowRoad = Partial<Record<RowRoadField, number | string | null>>;

/** One field as a screen shows it. */
export interface EffectiveLandRoad<V> {
  /** The value that wins: own, else the unit's, else the row's road; null when none has one. */
  value: V | null;
  source: EffectiveSource | null;
  /** The catalog's value (the unit's, else the row's road), whether it wins or not: what a revert to the catalog brings back. */
  catalogValue: V | null;
  /** An own value and a catalog value are both there and are not the same. */
  differs: boolean;
  /** The value shown is the row's road, not the unit's. */
  fromRow: boolean;
}
export type EffectiveLandRoads = { [K in LandRoadField]: EffectiveLandRoad<LandRoadValues[K]> };

const NUMBER_FIELDS = new Set<LandRoadField>([
  "lotSizeArea",
  "buildingAreaTotal",
  "lotWidth",
  "lotDepth",
  "roadWidth",
  "openSides",
]);

const present = (v: unknown): boolean =>
  v !== null && v !== undefined && !(typeof v === "string" && v.trim() === "");

/** A catalog value, typed; one that is not a value of the field counts as none. */
function catalogValueOf<K extends LandRoadField>(field: K, raw: unknown): LandRoadValues[K] | null {
  if (!present(raw)) return null;
  const value = NUMBER_FIELDS.has(field) && typeof raw === "string" ? Number(raw) : raw;
  return landRoadFits(field, value) ? (value as LandRoadValues[K]) : null;
}

const isRowRoad = (field: LandRoadField): field is RowRoadField =>
  (ROW_ROAD_FIELDS as readonly string[]).includes(field);

/**
 * The eight fields of a listing: own Typed › own File › the catalog unit › the row's road (road type and width only) ›
 * nothing. The catalog never overwrites an own value (rule own-value-beats-catalog, row 3h).
 */
export function effectiveLandRoad(
  listing: OwnLandRoad,
  unit: CatalogLandRoad | null | undefined,
  row: RowRoad | null | undefined,
): EffectiveLandRoads {
  const one = <K extends LandRoadField>(field: K): EffectiveLandRoad<LandRoadValues[K]> => {
    const fromUnit = catalogValueOf(field, unit?.[field]);
    const fromRowValue = isRowRoad(field) ? catalogValueOf(field, row?.[field]) : null;
    const catalogValue = fromUnit ?? fromRowValue;
    const rowWins = fromUnit === null && fromRowValue !== null;
    const own = listing[field];
    if (present(own))
      return {
        value: own as LandRoadValues[K],
        source: (listing[LAND_SOURCE_OF[field]] as AttributeSource | undefined) ?? "Typed",
        catalogValue,
        differs: catalogValue !== null && !sameAttribute(own, catalogValue),
        fromRow: false,
      };
    return {
      value: catalogValue,
      source: catalogValue === null ? null : "Catalog",
      catalogValue,
      differs: false,
      fromRow: rowWins,
    };
  };
  const out = {} as Record<LandRoadField, EffectiveLandRoad<unknown>>;
  for (const field of LAND_ROAD_FIELDS) out[field] = one(field);
  return out as EffectiveLandRoads;
}

const AREA_FIELDS = new Set<LandRoadField>(["lotSizeArea", "buildingAreaTotal"]);

/** A plain number with at most two decimals after a comma or a dot: «72,5», «5.5», «12,25». */
const PLAIN_MEASURE = /^\d+([.,]\d{1,2})?$/;

/**
 * A length or an area as brokers type it: «5,5», «5.5 m», «90 m2», «240,5 m²», «1.250 m²». A dot before groups of three
 * digits is a thousand in an area, as the input's own hint writes it; in a length, where it may as well be millimetres,
 * it is refused. Empty, words, zero, a negative number, three decimals or a number too long is refused, never guessed.
 */
function readMeasure(raw: string, area: boolean): AttributeRead<number> {
  const unit = area ? /\s*(m2|m²)$/ : /\s*m$/;
  const text = raw.trim().toLowerCase().replace(unit, "");
  if (text === "") return { ok: false, problem: "empty" };
  if (/^-\s*\d/.test(text)) return { ok: false, problem: "not-positive" };
  const plain = area ? withoutThousands(text) : text;
  if (plain === null) return { ok: false, problem: "dot-unclear" };
  if (!PLAIN_MEASURE.test(plain)) return { ok: false, problem: "not-a-number" };
  const value = Number(plain.replace(",", "."));
  if (!Number.isFinite(value)) return { ok: false, problem: "not-a-number" };
  return value > 0 ? { ok: true, value } : { ok: false, problem: "not-positive" };
}

/** Open sides: a whole number from 1 to 3. */
function readOpenSides(raw: string): AttributeRead<number> {
  const text = raw.trim();
  if (text === "") return { ok: false, problem: "empty" };
  if (/^\d+$/.test(text)) {
    const value = Number(text);
    return value >= 1 && value <= 3 ? { ok: true, value } : { ok: false, problem: "not-an-option" };
  }
  if (/^-?\d+([.,]\d+)?$/.test(text)) return { ok: false, problem: "not-whole" };
  return { ok: false, problem: "not-a-number" };
}

/** One of a field's values, as the model writes it; «car alley» reads as «Car Alley». */
function readOption<V extends string>(raw: string, options: readonly V[]): AttributeRead<V> {
  const text = foldWords(raw);
  if (text === "") return { ok: false, problem: "empty" };
  const found = options.find((o) => foldWords(o) === text);
  return found ? { ok: true, value: found } : { ok: false, problem: "not-an-option" };
}

/** Reads what was typed for one of the eight; the save door checks the result with `landRoadFits`. */
export function readLandRoad<K extends LandRoadField>(
  field: K,
  raw: string,
): AttributeRead<LandRoadValues[K]> {
  const read = ((): AttributeRead<unknown> => {
    if (field === "openSides") return readOpenSides(raw);
    if (field === "lotShape") return readOption(raw, LOT_SHAPES);
    if (field === "roadFrontageType") return readOption(raw, ROAD_FRONTAGE_TYPES);
    return readMeasure(raw, AREA_FIELDS.has(field));
  })();
  return read as AttributeRead<LandRoadValues[K]>;
}

/** Whether a value is one the save door takes for that field: the same limits as the readers, nothing they refuse. */
export function landRoadFits(field: LandRoadField, value: unknown): boolean {
  switch (field) {
    case "openSides":
      return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 3;
    case "lotShape":
      return (LOT_SHAPES as readonly unknown[]).includes(value);
    case "roadFrontageType":
      return (ROAD_FRONTAGE_TYPES as readonly unknown[]).includes(value);
    default:
      return typeof value === "number" && Number.isFinite(value) && value > 0;
  }
}
