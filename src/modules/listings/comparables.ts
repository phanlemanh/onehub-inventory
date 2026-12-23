// Row 14b (can-cu-tra-gia, AC-2, AC-3): the pure rules of the «So giá» tab — which of the company's own listings in the
// same building are compared with the one being called, their band (low · middle · high of the net to seller) and how
// far a value stands from a base. Only the company's own listings (SP-1): the server hands in those of the same building
// key, under withCompany; nothing here reads the market. Nothing here proposes a price: the band is what the company has
// on offer, never what the owner should ask (Out of scope, «không gợi ý»).
import { feeVersionAt, netToSeller, type FeeScheduleVersion } from "@/modules/company-config";

import type { ListingFeeInclusion, ListingStandardStatus } from "../../generated/ontology";

/** At most this many comparable listings come back; the building's own stock, no paging. */
export const COMPARABLES_MAX = 200;

/** One listing of the same building, as the server read it. */
export interface ComparableCandidate {
  listingId: string;
  unitCode: string;
  livingArea: number | null;
  listPrice: number | null;
  feeInclusion: ListingFeeInclusion | null;
  transaction: "sale" | "lease";
  status: ListingStandardStatus;
  /** The company's own value of bedrooms (listings.bedrooms_total); it wins over the catalog's. */
  ownBedrooms: number | null;
  catalogBedrooms: number | null;
  /** Net to seller, as the inventory's NetToSeller column works it out; null when it cannot be. */
  net: number | null;
}

/** The listing being called. */
export interface ComparableSubject {
  listingId: string;
  ownBedrooms: number | null;
  catalogBedrooms: number | null;
}

export type ComparableScope = "same-bedrooms" | "whole-building";

/** The statuses a comparable is on offer in: Active and Pending. A sold listing never compares. */
const ON_OFFER: ReadonlySet<ListingStandardStatus> = new Set(["Active", "Pending"]);

/** Bedrooms of a listing: the company's own value, else the catalog's. */
export const bedroomsOf = (l: Pick<ComparableSubject, "ownBedrooms" | "catalogBedrooms">) =>
  l.ownBedrooms ?? l.catalogBedrooms;

/**
 * The comparables of `subject` among the listings of its building: on offer, for sale, with a price and a fee inclusion,
 * not the subject itself; of the same bedrooms when the subject has a bedroom count, else the whole building. Lowest net
 * first, those without a net last; at most COMPARABLES_MAX.
 */
export function pickComparables(
  subject: ComparableSubject,
  sameBuilding: readonly ComparableCandidate[],
): { scope: ComparableScope; items: ComparableCandidate[] } {
  const bedrooms = bedroomsOf(subject);
  const scope: ComparableScope = bedrooms === null ? "whole-building" : "same-bedrooms";
  const items = sameBuilding
    .filter(
      (c) =>
        c.listingId !== subject.listingId &&
        ON_OFFER.has(c.status) &&
        c.transaction === "sale" &&
        c.listPrice !== null &&
        c.feeInclusion !== null &&
        (bedrooms === null || bedroomsOf(c) === bedrooms),
    )
    .sort((a, b) => (a.net ?? Infinity) - (b.net ?? Infinity))
    .slice(0, COMPARABLES_MAX);
  return { scope, items };
}

/**
 * Net to seller of one listing exactly as the inventory's NetToSeller column gives it (withFees): under the fee schedule
 * version in force when its price was set. Never the list price of a fees-included listing.
 */
export function comparableNet(
  listing: {
    listPrice?: number | null;
    feeInclusion?: ListingFeeInclusion | null;
    priceSetAt?: string | null;
  },
  versions: readonly FeeScheduleVersion[],
  transaction: "sale" | "lease" = "sale",
): number | null {
  return netToSeller(
    listing.listPrice,
    listing.feeInclusion,
    feeVersionAt(versions, listing.priceSetAt).items,
    transaction,
  );
}

export interface Band {
  low: number;
  mid: number;
  high: number;
  count: number;
}

/**
 * Low, median and high of the values that are there; an even count takes the mean of the two middle values, rounded down
 * to the đồng. Fewer than two values make no band.
 */
export function bandOf(nets: readonly (number | null)[]): Band | null {
  const s = nets.filter((n): n is number => n !== null).sort((a, b) => a - b);
  if (s.length < 2) return null;
  const h = Math.floor(s.length / 2);
  const mid = s.length % 2 ? s[h]! : Math.floor((s[h - 1]! + s[h]!) / 2);
  return { low: s[0]!, mid, high: s[s.length - 1]!, count: s.length };
}

/** The band of comparables, always on their net to seller. */
export const bandOfComparables = (items: readonly Pick<ComparableCandidate, "net">[]) =>
  bandOf(items.map((i) => i.net));

export interface PercentOff {
  direction: "above" | "below" | "equal";
  /** One decimal, comma, no sign: the words carry the direction («7,5»). */
  percent: string;
}

/** How far `value` stands from `base`: |value − base| / base × 100. Nothing without a value or a base above 0. */
export function percentOff(value: number | null, base: number | null): PercentOff | null {
  if (value === null || base === null || base <= 0) return null;
  const tenths = Math.round((Math.abs(value - base) / base) * 1000);
  const direction = tenths === 0 ? "equal" : value > base ? "above" : "below";
  return { direction, percent: (tenths / 10).toFixed(1).replace(".", ",") };
}

/** One comparable as the tab shows it. */
export interface ComparableView {
  listingId: string;
  unitCode: string;
  livingArea: number | null;
  listPrice: number | null;
  feeInclusion: ListingFeeInclusion | null;
  net: number | null;
  status: ListingStandardStatus;
}

export interface ComparablesView {
  /** Net to seller of the listing being called; null when it cannot be worked out. */
  subjectNet: number | null;
  scope: ComparableScope;
  buildingName: string | null;
  /** Row DT-9: the unit is in the catalog and stands in no row, so no unit shares its building. Absent for any other. */
  noRow?: true;
  bedrooms: number | null;
  items: ComparableView[];
}
