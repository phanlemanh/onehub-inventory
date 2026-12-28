import type { DbClient } from "../identity/server";
import type { Listing, ListingStandardStatus, OwnerCallOutcome } from "../../generated/ontology";

import { readInventory } from "./inventory-read";
import type { TodayData } from "./today-data";
import {
  reminderMarksOf,
  roundStart,
  todayQueue,
  vnDay,
  type CallMark,
  type ReminderMarks,
  type StatusEventMark,
} from "./today-queue";

// Row 14 (hom-nay): the read behind Today. It runs on a client already inside withCompany, and the holder set is always
// the one viewer it is given: no parameter from the browser reaches it (AC-2).
// DT-3: it also reads the reminder marks, for the viewer's own Pending and Hold listings only (AC-7).

export type { TodayData };

/** Reads the viewer's own phone reveals of today for these listings: listing id → ISO instant of the latest one. */
export type RevealsReader = (
  c: DbClient,
  listingIds: readonly string[],
) => Promise<ReadonlyMap<string, string>>;

/** No reveals: the reader until the contacts module gives one (row 14, Task 11). */
export const noReveals: RevealsReader = async () => new Map();

// The two reads only cut rows down to the latest one per key; which row counts is the rule's (reminderMarksOf).
const STATUS_EVENTS = `
  select l.listing_id::text as id, s.status, s.at
    from unnest($1::uuid[]) as l (listing_id)
   cross join lateral (
     select distinct on (change -> 'standardStatus' ->> 'to')
            change -> 'standardStatus' ->> 'to' as status, occurred_at as at
       from listing_events e
      where e.listing_id = l.listing_id and e.kind = 'StatusChanged' and e.change ? 'standardStatus'
      order by change -> 'standardStatus' ->> 'to', occurred_at desc, seq desc
   ) s
   order by l.listing_id, s.status`;

const CALLS = `
  select distinct on (listing_id, outcome) listing_id::text as id, outcome, called_at as at
    from owner_calls
   where listing_id = any($1::uuid[])
   order by listing_id, outcome, called_at desc`;

const iso = (at: unknown): string => (at instanceof Date ? at.toISOString() : String(at));

function grouped<R extends { id: string }, T>(
  rows: readonly R[],
  mark: (row: R) => T,
): Map<string, T[]> {
  const out = new Map<string, T[]>();
  for (const row of rows) out.set(row.id, [...(out.get(row.id) ?? []), mark(row)]);
  return out;
}

/** The reminder marks of these listings, read on a client inside withCompany. */
export async function readReminderMarks(
  c: DbClient,
  listings: readonly Listing[],
): Promise<ReadonlyMap<string, ReminderMarks>> {
  if (listings.length === 0) return new Map();
  const ids = listings.map((l) => l.id);
  const [events, calls] = [
    (await c.query(STATUS_EVENTS, [ids])).rows as { id: string; status: string; at: unknown }[],
    (await c.query(CALLS, [ids])).rows as { id: string; outcome: string; at: unknown }[],
  ];
  const eventsOf = grouped(events, (r): StatusEventMark => ({
    to: r.status as ListingStandardStatus,
    at: iso(r.at),
  }));
  const callsOf = grouped(calls, (r): CallMark => ({
    outcome: r.outcome as OwnerCallOutcome,
    at: iso(r.at),
  }));
  return new Map(
    listings.map((l) => [
      l.id,
      reminderMarksOf(l, eventsOf.get(l.id) ?? [], callsOf.get(l.id) ?? []),
    ]),
  );
}

const ROUND = `
  select id::text as id, standard_status as status, price_set_at as price, last_confirmed_at as confirmed,
         original_entry_timestamp as entered
    from listings where id = any($1::uuid[])`;

/** Row ZL-5: when the present round of asking about each of these units began (roundStart), on a client inside withCompany. */
export async function readRoundStarts(
  c: DbClient,
  ids: readonly string[],
): Promise<ReadonlyMap<string, string | null>> {
  if (ids.length === 0) return new Map();
  const rows = (await c.query(ROUND, [ids])).rows as {
    id: string;
    status: ListingStandardStatus;
    price: unknown;
    confirmed: unknown;
    entered: unknown;
  }[];
  const listings = rows.map(
    (row) =>
      ({
        id: row.id,
        standardStatus: row.status,
        ...(row.price ? { priceSetAt: iso(row.price) } : {}),
        ...(row.confirmed ? { lastConfirmedAt: iso(row.confirmed) } : {}),
        ...(row.entered ? { originalEntryTimestamp: iso(row.entered) } : {}),
      }) as Listing,
  );
  const marks = await readReminderMarks(c, listings);
  return new Map(listings.map((l) => [l.id, roundStart(l, marks.get(l.id))]));
}

/** The viewer's Today on a client inside withCompany, as of `now`. */
export async function readToday(
  c: DbClient,
  viewerId: string,
  now: Date,
  revealsOf: RevealsReader = noReveals,
): Promise<TodayData> {
  const { current } = await readInventory(c, viewerId);
  const holders = new Set([viewerId]);
  const own = current.filter((l) => l.listAgentKey === viewerId);
  const mine = own.map((l) => l.id);
  const reveals = mine.length > 0 ? await revealsOf(c, mine) : new Map<string, string>();
  const waiting = own.filter((l) => l.standardStatus === "Pending" || l.standardStatus === "Hold");
  const marks = await readReminderMarks(c, waiting);
  return { queue: todayQueue(current, holders, vnDay(now), { reveals, marks }) };
}
