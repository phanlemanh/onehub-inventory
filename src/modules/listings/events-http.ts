// Reading a unit's history (row 3c, AC-10; decision 0057): GET /api/v1/listings/{id}/events answers the events of every
// listing of the unit that holds {id} — a pending unit: that listing only — newest first, at most HISTORY_LIMIT, and says
// so when there are more (never cut in silence). Read with viewListings, through the door, under the API role; another
// company's listing and an unknown id answer the same 404. Each event carries role codes only, never a name or a phone.
// Row 14a: the same read carries the unit's calls to the owner (owner_calls), newest first under the same limit, each
// call's note only for whom may see the owner's phone (owner-calls.ts).
import { z } from "zod";

import type { ActionName } from "@/modules/identity";
import type { DbClient, DbPool, DoorError, OpenedDoor } from "@/modules/identity/server";

import type { ListingEventKind } from "../../generated/ontology";

import { readOwnerCalls, type OwnerCallRead } from "./owner-calls";

/** The most events one read returns. */
export const HISTORY_LIMIT = 500;

/** One event as the record shows it. */
export interface EventView {
  kind: ListingEventKind;
  change: Record<string, unknown>;
  actorRoles: string[];
  /** The person reading made it: the line says «Bạn». */
  isMe: boolean;
  occurredAt: string;
  /** Which listing of the unit, oldest first: «Lần chào n» when the unit has more than one. */
  listingNumber: number;
}

/** One call to the owner as the record shows it (row 14a). */
export type CallView = Omit<OwnerCallRead, "listingId"> & { listingNumber: number };

export interface HistoryBody {
  events: EventView[];
  /** The unit's calls to the owner, newest first, at most HISTORY_LIMIT. */
  calls: CallView[];
  /** When the history begins (an ISO moment) for a unit with a listing older than it; null when every start is kept. */
  startedOn: string | null;
  /** More events exist than the HISTORY_LIMIT returned. */
  truncated: boolean;
}

export interface EventsDeps {
  door(req: Request, action: ActionName): Promise<OpenedDoor | DoorError>;
  withCompany<T>(
    pool: DbPool,
    ctx: { userId: string; companyId: string },
    fn: (client: DbClient) => Promise<T>,
  ): Promise<T>;
}

export interface EventsHandlers {
  read(req: Request, id: string): Promise<Response>;
}

const STATUS: Record<DoorError | "not-found", number> = {
  unauthenticated: 401,
  forbidden: 403,
  "not-found": 404,
  "server-error": 500,
};
const error = (code: DoorError | "not-found") =>
  Response.json({ error: code }, { status: STATUS[code] });

// The listings of the unit: the catalog unit's, or only the listing itself on a pending unit; numbered oldest first.
const UNIT_LISTINGS = `
  with target as (
    select l.id, lu.upi from listings l left join listing_units lu on lu.listing_id = l.id where l.id = $1
  )
  select l.id, row_number() over (order by l.original_entry_timestamp, l.id)::int as n,
         exists (select 1 from listing_events e where e.listing_id = l.id and e.kind = 'Created') as has_start
    from listings l
    left join listing_units lu on lu.listing_id = l.id
    join target t on l.id = t.id or (t.upi is not null and lu.upi = t.upi)`;

export function createEventsHandlers(deps: EventsDeps): EventsHandlers {
  return {
    async read(req, id) {
      try {
        if (!z.uuid().safeParse(id).success) return error("not-found");
        const door = await deps.door(req, "viewListings");
        if (typeof door === "string") return error(door);
        const body = await deps.withCompany<HistoryBody | null>(door.pool, door.ctx, async (c) => {
          const units = (await c.query(UNIT_LISTINGS, [id])).rows as {
            id: string;
            n: number;
            has_start: boolean;
          }[];
          if (units.length === 0) return null;
          const number = new Map(units.map((u) => [u.id, u.n]));
          const { rows } = await c.query(
            `select listing_id, kind, change, actor_roles, actor_user_id::text = current_setting('app.user_id', true)
                    as is_me, occurred_at
               from listing_events where listing_id = any($1::uuid[])
              order by occurred_at desc, seq desc
              limit $2`,
            [units.map((u) => u.id), HISTORY_LIMIT + 1],
          );
          const events = (
            rows as {
              listing_id: string;
              kind: ListingEventKind;
              change: Record<string, unknown>;
              actor_roles: string[];
              is_me: boolean;
              occurred_at: Date;
            }[]
          ).map((r): EventView => ({
            kind: r.kind,
            change: r.change,
            actorRoles: r.actor_roles,
            isMe: r.is_me,
            occurredAt: new Date(r.occurred_at).toISOString(),
            listingNumber: number.get(r.listing_id)!,
          }));
          // A listing older than the log has no start of its own: the history begins on the company's first event
          // (today when it has none), and nothing before it was written.
          let startedOn: string | null = null;
          if (units.some((u) => !u.has_start)) {
            const first = await c.query(
              "select coalesce(min(occurred_at), now()) as d from listing_events",
            );
            // The moment, not a day cut in the database's time zone (UTC): the record words it in Vietnam time.
            startedOn = new Date((first.rows[0] as { d: Date | string }).d).toISOString();
          }
          const calls = (
            await readOwnerCalls(
              c,
              units.map((u) => u.id),
              HISTORY_LIMIT + 1,
            )
          ).map(({ listingId, ...call }): CallView => ({
            ...call,
            listingNumber: number.get(listingId)!,
          }));
          return {
            events: events.slice(0, HISTORY_LIMIT),
            calls: calls.slice(0, HISTORY_LIMIT),
            startedOn,
            truncated: events.length > HISTORY_LIMIT || calls.length > HISTORY_LIMIT,
          };
        });
        if (!body) return error("not-found");
        return Response.json(body);
      } catch (err) {
        console.error("[lich-su] lỗi máy chủ:", err instanceof Error ? err.message : "không rõ");
        return error("server-error");
      }
    },
  };
}
