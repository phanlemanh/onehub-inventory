import type { Listing, Role } from "@/generated/ontology";

// Row 14 (hom-nay): the one rule behind the «Gọi chỉnh giá» list and the fresh-stock line. Both read the same result, so
// the line can never count by a second definition (AC-12). Pure: no clock, no database, no settings.

/** Days a price may stand still before the list agent should call the owner (Hỏi-2: fixed at 10 for this row). */
export const PRICE_HELD_DAYS = 10;

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** The calendar day in Vietnam (UTC+7, no daylight saving) of an instant, as YYYY-MM-DD. */
export function vnDay(at: string | Date): string {
  const ms = (typeof at === "string" ? Date.parse(at) : at.getTime()) + VN_OFFSET_MS;
  return new Date(ms).toISOString().slice(0, 10);
}

function dayNumber(day: string): number {
  return Math.floor(Date.parse(`${day}T00:00:00Z`) / DAY_MS);
}

export type TodayReason = "price-held" | "never-confirmed";

export interface TodayItem {
  listing: Listing;
  /** Whole calendar days since the later of price set and owner confirmed; null when neither was ever recorded. */
  heldDays: number | null;
  reason: TodayReason;
  /** The latest phone reveal of today by the viewer, as an ISO instant, or null. */
  revealedAt: string | null;
}

export interface TodayQueue {
  items: readonly TodayItem[];
  /** N: Active listings kept by the holders. */
  held: number;
  /** M: listings in the list; always items.length. */
  due: number;
}

export interface TodayOptions {
  /** listing id → ISO instant of the viewer's latest phone reveal today. */
  reveals?: ReadonlyMap<string, string>;
  /** Threshold in days, a whole number ≥ 1. Defaults to PRICE_HELD_DAYS. */
  heldDays?: number;
}

function latestMark(listing: Listing): string | null {
  const marks = [listing.priceSetAt, listing.lastConfirmedAt].filter((m): m is string =>
    Boolean(m),
  );
  if (marks.length === 0) return null;
  return marks.reduce((a, b) => (Date.parse(a) >= Date.parse(b) ? a : b));
}

function itemOf(
  listing: Listing,
  today: string,
  threshold: number,
  reveals: ReadonlyMap<string, string>,
): TodayItem | null {
  const mark = latestMark(listing);
  const revealedAt = reveals.get(listing.id) ?? null;
  if (mark === null) return { listing, heldDays: null, reason: "never-confirmed", revealedAt };
  const heldDays = dayNumber(today) - dayNumber(vnDay(mark));
  return heldDays >= threshold ? { listing, heldDays, reason: "price-held", revealedAt } : null;
}

/** Sort: not yet revealed today first; within each part, never confirmed first, then longest held, then by id. */
function compareItems(a: TodayItem, b: TodayItem): number {
  const revealed = Number(a.revealedAt !== null) - Number(b.revealedAt !== null);
  if (revealed !== 0) return revealed;
  const held = (b.heldDays ?? Number.POSITIVE_INFINITY) - (a.heldDays ?? Number.POSITIVE_INFINITY);
  if (held !== 0 && !Number.isNaN(held)) return held;
  return a.listing.id < b.listing.id ? -1 : a.listing.id > b.listing.id ? 1 : 0;
}

/**
 * The listings the holders should call the owner about today, and the two counts of the fresh-stock line.
 * `holders` is the set of list agents whose listings count; the read door passes only the person of the session.
 * `today` is the Vietnam calendar day (see vnDay).
 */
export function todayQueue(
  listings: readonly Listing[],
  holders: ReadonlySet<string>,
  today: string,
  options: TodayOptions = {},
): TodayQueue {
  const threshold = options.heldDays ?? PRICE_HELD_DAYS;
  if (!Number.isInteger(threshold) || threshold < 1) {
    throw new RangeError(
      `todayQueue: heldDays must be a whole number of at least 1, got ${threshold}`,
    );
  }
  const reveals = options.reveals ?? new Map<string, string>();
  const kept = listings.filter(
    (l) =>
      l.standardStatus === "Active" && l.listAgentKey !== undefined && holders.has(l.listAgentKey),
  );
  const items = kept
    .map((l) => itemOf(l, today, threshold, reveals))
    .filter((i): i is TodayItem => i !== null)
    .sort(compareItems);
  return { items, held: kept.length, due: items.length };
}

/** The role Today is for: the list agent, who keeps units and calls their owners (row 14). */
export const TODAY_ROLE: Role = "ListAgent";

/** Whether a session with these roles has a Today list. */
export function hasToday(roles: readonly Role[]): boolean {
  return roles.includes(TODAY_ROLE);
}
