// Pure rules of the full unit record (roadmap row 3b, _acceptance/ho-so-du-thong-tin): how complete a listing is, how
// long ago it was confirmed with the owner, the listings of one unit newest first, and the unit kind. Safe in the browser.
import type { Listing, ListingUnit } from "../../generated/ontology";
import type { ConceptCode } from "../../generated/labels";
import { countedFor, subtypeOf, type CountedUnitField } from "./field-set";

/** The five parts a listing should have, in the order the record names what is missing (after onehub-quy-hang). */
export const COMPLETENESS_PARTS = [
  "listPrice",
  "furnished",
  "legalStatus",
  "financing",
  "occupantType",
] as const;
export type CompletenessPart = (typeof COMPLETENESS_PARTS)[number];

/** A part completeness may find missing: a part of the listing, a counted field of the unit, or the unit's kind. */
export type MissingPart = CompletenessPart | CountedUnitField | "propertySubType";

/** The concept that names each missing part on a screen (the words come from ontology/labels.yaml). */
export const MISSING_PART_CONCEPT: Readonly<Record<MissingPart, ConceptCode>> = {
  listPrice: "ListPrice",
  furnished: "Furnished",
  legalStatus: "LegalStatus",
  financing: "Financing",
  occupantType: "OccupantType",
  livingArea: "LivingArea",
  directionFaces: "DirectionFaces",
  floor: "UnitFloorLocation",
  bedroomsTotal: "BedroomsTotal",
  stories: "Stories",
  lotSizeArea: "LotSizeArea",
  propertySubType: "PropertySubType",
};

/** Whether a missing part is one of the five parts of the listing, not a field of its unit. */
export const isListingPart = (part: MissingPart): part is CompletenessPart =>
  (COMPLETENESS_PARTS as readonly string[]).includes(part);

/** What completeness reads of the unit: its kind and the fields a kind may count. */
export type CompletenessUnit = { propertySubType?: string | null } & Partial<
  Record<CountedUnitField, unknown>
>;

export interface Completeness {
  have: number;
  need: number;
  missing: MissingPart[];
}

/** Whether a part of a listing has a value: absent, null, an empty or blank text is no value; zero is one. */
export const hasValue = (value: unknown): boolean =>
  value !== null && value !== undefined && !(typeof value === "string" && value.trim() === "");

/**
 * How complete one listing is, by the kind of its unit (DT-7, Hỏi-1 a): the five parts of the listing, then the fields
 * the unit's kind counts, in the model's order. A unit of no known kind needs its kind as a sixth part; a unit that was
 * not given is such a unit. The one rule of the record, its call mode and every count of it.
 */
export function completeness(
  listing: Partial<Pick<Listing, CompletenessPart>>,
  unit: CompletenessUnit = {},
): Completeness {
  const kind = subtypeOf(unit.propertySubType);
  const counted = countedFor(kind);
  // A unit with no kind names the type first (Hỏi-3 a): it decides which other unit fields count.
  const parts: readonly MissingPart[] = kind
    ? [...COMPLETENESS_PARTS, ...counted]
    : ["propertySubType", ...COMPLETENESS_PARTS];
  const valueOf = (part: MissingPart): unknown =>
    part === "propertySubType" ? null : isListingPart(part) ? listing[part] : unit[part];
  const missing = parts.filter((part) => !hasValue(valueOf(part)));
  return { have: parts.length - missing.length, need: parts.length, missing };
}

/** Vietnam has no daylight saving time: its calendar day is the UTC instant shifted by seven hours. */
const VIETNAM_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const vietnamDay = (ms: number): number => Math.floor((ms + VIETNAM_OFFSET_MS) / DAY_MS);

/**
 * Whole calendar days, on the Vietnam calendar, from the last confirmation with the owner to `now`; null when the
 * listing was never confirmed. A confirmation at 06:00 this morning in Vietnam is today, not yesterday (as UTC would
 * count it); a date in the future counts as today.
 */
export function confirmationAge(
  lastConfirmedAt: string | null | undefined,
  now: Date,
): number | null {
  if (!lastConfirmedAt) return null;
  const then = Date.parse(lastConfirmedAt);
  if (Number.isNaN(then)) return null;
  return Math.max(0, vietnamDay(now.getTime()) - vietnamDay(then));
}

/** One listing of a unit with its number: the oldest is 1. */
export interface NumberedListing<L> {
  listing: L;
  number: number;
}

/**
 * Every listing of the company on one unit, newest first by the time it was created; numbered so the oldest is «Lần 1».
 * A listing without a creation time sorts as the oldest.
 */
export function listingsOfUnit<L extends Pick<Listing, "id" | "originalEntryTimestamp">>(
  upi: string,
  listings: readonly L[],
  links: readonly Pick<ListingUnit, "listingId" | "upi">[],
): NumberedListing<L>[] {
  const onUnit = new Set(links.filter((x) => x.upi === upi).map((x) => x.listingId));
  const time = (l: L) =>
    l.originalEntryTimestamp ? Date.parse(l.originalEntryTimestamp) : -Infinity;
  const sorted = listings.filter((l) => onUnit.has(l.id)).sort((a, b) => time(b) - time(a));
  return sorted.map((listing, i) => ({ listing, number: sorted.length - i }));
}

/** The unit kind read from its bedrooms, as onehub-quy-hang shows it: «Studio», «2PN»; null when bedrooms are unknown. */
export function unitKind(bedroomsTotal: number | null | undefined): string | null {
  if (bedroomsTotal === null || bedroomsTotal === undefined) return null;
  return bedroomsTotal === 0 ? "Studio" : `${bedroomsTotal}PN`;
}
