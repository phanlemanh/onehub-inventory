import type { Listing, ListingStandardStatus, OwnerCallOutcome, Role } from "@/generated/ontology";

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
  /** DT-3: the reminder frame, present only when the read gave reminder marks. */
  reminders?: ReminderFrame;
}

export interface TodayOptions {
  /** listing id → ISO instant of the viewer's latest phone reveal today. */
  reveals?: ReadonlyMap<string, string>;
  /** Threshold in days, a whole number ≥ 1. Defaults to PRICE_HELD_DAYS. */
  heldDays?: number;
  /** DT-3: listing id → reminder marks; given, the queue carries the reminder frame. */
  marks?: ReadonlyMap<string, ReminderMarks>;
}

// DT-3 (hom-nay-nhac-coc-va-tam-ngung): units in Pending or Hold for too long come back
// to their holder in a frame of their own, apart from «Gọi chỉnh giá», so the fresh-stock line keeps its two numbers.

/** The statuses that have a reminder. */
export type ReminderStatus = "Pending" | "Hold";

/** Days a unit may stay in the status, uncalled, before its holder is reminded (Hỏi-1). */
export const REMINDER_DAYS: Readonly<Record<ReminderStatus, number>> = { Pending: 7, Hold: 30 };

const isReminderStatus = (s: ListingStandardStatus | undefined): s is ReminderStatus =>
  s === "Pending" || s === "Hold";

/** One StatusChanged event of a listing: `to` is the new status, null when the event did not change the status. */
export interface StatusEventMark {
  to: ListingStandardStatus | null;
  at: string;
}

/** One call to the owner of a listing. */
export interface CallMark {
  outcome: OwnerCallOutcome;
  at: string;
}

/** The two marks the reminder clock starts from. */
export interface ReminderMarks {
  /** When the unit entered its current status; the day it entered the inventory when no event says so (Hỏi-2). */
  statusSince?: string;
  /** The latest call someone answered: a NoAnswer call is not a mark (Hỏi-3). */
  answeredAt?: string;
}

export interface TodayReminder {
  listing: Listing;
  status: ReminderStatus;
  /** Whole calendar days since the unit entered its status. */
  days: number;
  /** The latest phone reveal of today by the viewer, as an ISO instant, or null. */
  revealedAt: string | null;
}

export interface ReminderFrame {
  items: readonly TodayReminder[];
  /** Pending and Hold listings kept by the holders. */
  kept: number;
  /** Of those, the ones whose clock is counted and not yet due: the frame's measure (Hỏi-4). */
  asked: number;
}

const later = (a: string | undefined, b: string | undefined): string | undefined =>
  a === undefined ? b : b === undefined ? a : Date.parse(a) >= Date.parse(b) ? a : b;

/** The reminder marks of a listing from its status events and its calls. */
export function reminderMarksOf(
  listing: Listing,
  events: readonly StatusEventMark[],
  calls: readonly CallMark[],
): ReminderMarks {
  const entered = events
    .filter((e) => e.to !== null && e.to === listing.standardStatus)
    .reduce<string | undefined>((acc, e) => later(acc, e.at), undefined);
  const answered = calls
    .filter((c) => c.outcome !== "NoAnswer")
    .reduce<string | undefined>((acc, c) => later(acc, c.at), undefined);
  const statusSince = entered ?? listing.originalEntryTimestamp;
  return {
    ...(statusSince ? { statusSince } : {}),
    ...(answered ? { answeredAt: answered } : {}),
  };
}

const daysSince = (today: string, at: string): number => dayNumber(today) - dayNumber(vnDay(at));

function compareReminders(a: TodayReminder, b: TodayReminder): number {
  const revealed = Number(a.revealedAt !== null) - Number(b.revealedAt !== null);
  if (revealed !== 0) return revealed;
  if (a.days !== b.days) return b.days - a.days;
  return a.listing.id < b.listing.id ? -1 : a.listing.id > b.listing.id ? 1 : 0;
}

/** The frame once the viewer revealed an owner's number from it: the item takes the mark and is sorted again. */
export function revealReminder(frame: ReminderFrame, listingId: string, at: string): ReminderFrame {
  const items = frame.items.map((i) => (i.listing.id === listingId ? { ...i, revealedAt: at } : i));
  return { ...frame, items: [...items].sort(compareReminders) };
}

/**
 * The Pending and Hold units the holders should call their owner about today: the clock starts at the later of entering
 * the status and the latest answered call, and the unit is due once it has run REMINDER_DAYS of its status.
 */
export function todayReminders(
  listings: readonly Listing[],
  holders: ReadonlySet<string>,
  today: string,
  marks: ReadonlyMap<string, ReminderMarks>,
  reveals: ReadonlyMap<string, string> = new Map(),
): ReminderFrame {
  const items: TodayReminder[] = [];
  let kept = 0;
  let asked = 0;
  for (const listing of listings) {
    const status = listing.standardStatus;
    if (!isReminderStatus(status)) continue;
    if (listing.listAgentKey === undefined || !holders.has(listing.listAgentKey)) continue;
    kept += 1;
    const m = marks.get(listing.id) ?? {};
    const start = later(m.statusSince, m.answeredAt);
    if (start === undefined || m.statusSince === undefined) continue;
    if (daysSince(today, start) < REMINDER_DAYS[status]) {
      asked += 1;
      continue;
    }
    const revealedAt = reveals.get(listing.id) ?? null;
    items.push({ listing, status, days: daysSince(today, m.statusSince), revealedAt });
  }
  return { items: items.sort(compareReminders), kept, asked };
}

function latestMark(listing: Listing): string | null {
  const marks = [listing.priceSetAt, listing.lastConfirmedAt].filter((m): m is string =>
    Boolean(m),
  );
  if (marks.length === 0) return null;
  return marks.reduce((a, b) => (Date.parse(a) >= Date.parse(b) ? a : b));
}

/**
 * Row ZL-5: when the present round of asking the owner about a unit began — the latest of the four moments that decide
 * whether the unit is on Today: price set, owner confirmed, status entered, call answered. Null when none is recorded.
 */
export function roundStart(listing: Listing, marks: ReminderMarks = {}): string | null {
  const stated = later(marks.statusSince, marks.answeredAt);
  return later(latestMark(listing) ?? undefined, stated) ?? null;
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
  const queue: TodayQueue = { items, held: kept.length, due: items.length };
  return options.marks
    ? { ...queue, reminders: todayReminders(listings, holders, today, options.marks, reveals) }
    : queue;
}

/** The role Today is for: the list agent, who keeps units and calls their owners (row 14). */
export const TODAY_ROLE: Role = "ListAgent";

/** Whether a session with these roles has a Today list. */
export function hasToday(roles: readonly Role[]): boolean {
  return roles.includes(TODAY_ROLE);
}
