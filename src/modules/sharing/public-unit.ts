// The redaction rule (roadmap row 16a, _acceptance/chep-cho-khach, PRODUCT-INVARIANTS SP-4, decision 0078): what of a
// unit may leave the company when a person copies it for a customer or shares it from the phone. This file is the
// rule's one home. PUBLIC_UNIT_FIELDS lists every field that may go out; a field not in the list is never built, so no
// screen has anything to hide. Photos go out only from the Public tab, named by place, never by an id.
// Pure and safe in the browser: the page builds the text on the server; the photos are chosen on the server by the
// listings module's public photo rule, and the phone only caps and names what it received.
import type { Listing, ListingFurnished, ListingPropertySubType } from "@/generated/ontology";
import { formatArea, formatCount, formatMoney } from "@/lib/format";
import { effectiveAttributes, type CatalogAttributes } from "@/modules/listings";

/** Floor band of a unit, from the leading digits of its floor: low up to 10, middle 11–20, high from 21. */
export type FloorBand = "low" | "middle" | "high";

/** The fields of a unit that may leave the company; nothing else does (Hỏi-1 of the scope gate). */
export const PUBLIC_UNIT_FIELDS = [
  "propertySubType",
  "bedrooms",
  "building",
  "project",
  "livingArea",
  "directionFaces",
  "furnished",
  "floorBand",
  "price",
] as const;

export type PublicUnitField = (typeof PUBLIC_UNIT_FIELDS)[number];

/** One unit as a customer may see it. Built only by publicUnit; every value may be missing. */
export type PublicUnit = {
  propertySubType: ListingPropertySubType | null;
  bedrooms: number | null;
  building: string | null;
  project: string | null;
  livingArea: number | null;
  directionFaces: string | null;
  furnished: ListingFurnished | null;
  floorBand: FloorBand | null;
  price: number | null;
};

/** The words the text is written with; the page passes the label table's words (ontology/labels.yaml). */
export interface PublicWords {
  subType: Readonly<Record<ListingPropertySubType, string>>;
  /** The value's own label, which already names the field (the label of FurnishedPartial, say). */
  furnished: Readonly<Record<ListingFurnished, string>>;
  /** «phòng ngủ», lower case, after the number. */
  bedrooms: string;
  building: string;
  project: string;
  direction: string;
  /** The whole band phrase, from the labels FloorBandLow, FloorBandMiddle, FloorBandHigh. */
  band: Readonly<Record<FloorBand, string>>;
  price: string;
}

/** The band of a floor as written on the listing («15A» → middle); null when it has no leading number above 0. */
export function floorBand(floor: string | null | undefined): FloorBand | null {
  const digits = /^\s*(\d+)/.exec(floor ?? "")?.[1];
  if (digits === undefined) return null;
  const n = Number(digits);
  if (n <= 0) return null;
  // Three bands, chosen at row 16a's scope gate (Hỏi-1): low 1–10, middle 11–20, high from 21.
  if (n <= 10) return "low";
  if (n <= 20) return "middle";
  return "high";
}

const text = (v: unknown): string | null =>
  typeof v === "string" && v.trim() !== "" ? v.trim() : null;
const num = (v: unknown): number | null =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null;

/**
 * The public part of a listing: each public field read by name, nothing copied wholesale. The five unit attributes are
 * the listing's effective ones, as the grid shows them (row 3h): its own value, else its catalog unit's.
 */
export function publicUnit(listing: Listing, catalogUnit?: CatalogAttributes | null): PublicUnit {
  const e = effectiveAttributes(listing, catalogUnit);
  const unit: PublicUnit = {
    propertySubType: e.propertySubType.value,
    bedrooms: num(e.bedroomsTotal.value),
    building: text(listing.buildingName),
    project: text(listing.subdivisionName),
    livingArea: num(e.livingArea.value),
    directionFaces: text(e.directionFaces.value),
    furnished: listing.furnished ?? null,
    floorBand: floorBand(e.floor.value),
    price: num(listing.listPrice),
  };
  return unit;
}

/**
 * The public part as the text a customer reads: four lines at most, a missing value left out (never a dash).
 * Line 1: sub-type · bedrooms · area. Line 2: building · project. Line 3: direction · furnished · floor band. Line 4:
 * price. The words come from the label table through `words`; the pinned shape is in tests/chep-cho-khach-luat-an.test.ts.
 */
export function publicUnitText(unit: PublicUnit, words: PublicWords): string {
  const line = (parts: (string | null)[]) => parts.filter((p): p is string => !!p).join(" · ");
  const lines = [
    line([
      unit.propertySubType ? words.subType[unit.propertySubType] : null,
      unit.bedrooms !== null ? `${formatCount(unit.bedrooms)} ${words.bedrooms}` : null,
      unit.livingArea !== null ? formatArea(unit.livingArea) : null,
    ]),
    line([
      unit.building ? `${words.building} ${unit.building}` : null,
      unit.project ? `${words.project} ${unit.project}` : null,
    ]),
    line([
      unit.directionFaces ? `${words.direction} ${unit.directionFaces}` : null,
      unit.furnished ? words.furnished[unit.furnished] : null,
      unit.floorBand ? words.band[unit.floorBand] : null,
    ]),
    line([unit.price !== null ? `${words.price} ${formatMoney(unit.price)}` : null]),
  ];
  return lines.filter((l) => l !== "").join("\n");
}

/** The most photos one share carries (the same number as row ZL-8's sample). */
export const SHARE_PHOTOS_MAX = 10;

/**
 * A photo the server already let out: the output of the listings module's public photo rule (row 15 AC-9), read through
 * the photo door with `?for=share`. Only Public photos in use ever arrive here; this step only caps and names them.
 */
export type SharedPhoto = { order: number; href: string };

/** The name of photo `index` (1-based) of the unit at `position` (1-based) in a send: named by place. */
export function photoFileName(position: number, index: number): string {
  return `can-${position}-anh-${index}.jpg`;
}

/** The files of the unit at `position` (1-based): in the rule's order (cover first), at most ten, named by place. */
export function sharePhotoFiles(
  photos: readonly SharedPhoto[],
  position: number,
): { href: string; fileName: string }[] {
  return [...photos]
    .sort((a, b) => a.order - b.order)
    .slice(0, SHARE_PHOTOS_MAX)
    .map((p, i) => ({ href: p.href, fileName: photoFileName(position, i + 1) }));
}
