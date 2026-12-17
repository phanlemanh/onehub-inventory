// Reading the admin log (row 19a, AC-7, AC-8): GET /api/v1/admin-log?kind=<filter>&after=<cursor> answers the company's
// lines newest first, LOG_PAGE at a time, with the cursor of the next page when there is one. Read with viewAdminLog,
// through the door, under the API role; the table's own rule reads nothing to anyone else. Names come from
// app.admin_log_people; a reveal's unit code from the listings module, which the route hands in.
import {
  decodeCursor,
  encodeCursor,
  FILTER_KINDS,
  LOG_PAGE,
  LOG_QUERY,
  logView,
  OLD_LOG_QUERY,
  parseLogFilter,
  type AdminLogEntry,
  type AdminLogView,
  type Cursor,
  type LogFilter,
} from "./admin-log";
import type { DoorError, OpenedDoor } from "./action-door";
import type { ActionName } from "./permissions";
import type { DbClient, DbPool } from "./with-company";

/** The unit code of each listing (listings module: listingUnitCodes). */
export type UnitCodes = (
  client: DbClient,
  ids: readonly string[],
) => Promise<{ id: string; code: string }[]>;

export interface AdminLogBody {
  entries: AdminLogView[];
  next: string | null;
}

interface Row {
  id: number;
  at: string;
  at_exact: string;
  actor: string | null;
  actor_roles: string[] | null;
  kind: AdminLogEntry["kind"];
  subject_user: string | null;
  roles_before: string[] | null;
  roles_after: string[] | null;
  part: AdminLogEntry["part"];
  change: AdminLogEntry["change"];
  item: string | null;
  reveal_from: AdminLogEntry["revealFrom"];
  listing_id: string | null;
  listings_to: string | null;
  contacts_to: string | null;
  listings_count: number | null;
  contacts_count: number | null;
}

/** One page of the log of the session's company, newest first; `next` when more lines follow. */
export async function readAdminLog(
  client: DbClient,
  q: { filter: LogFilter; cursor: Cursor | null },
  unitCodes: UnitCodes,
): Promise<AdminLogBody> {
  const { rows } = await client.query(
    `select id::int as id, to_json(at)#>>'{}' as at,
            to_char(at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') as at_exact,
            actor::text, actor_roles, kind, subject_user::text, roles_before, roles_after, part, change, item,
            reveal_from, listing_id::text, listings_to::text, contacts_to::text, listings_count, contacts_count
       from admin_events
      where kind = any($1::text[])
        and ($2::timestamptz is null or (at, id) < ($2::timestamptz, $3::bigint))
      order by at desc, id desc
      limit $4`,
    [FILTER_KINDS[q.filter], q.cursor?.at ?? null, q.cursor?.id ?? 0, LOG_PAGE + 1],
  );
  const page = (rows as Row[]).slice(0, LOG_PAGE);
  const last = page[page.length - 1];
  const next =
    rows.length > LOG_PAGE && last ? encodeCursor({ at: last.at_exact, id: last.id }) : null;

  const people = [
    ...new Set(
      page
        .flatMap((r) => [r.actor, r.subject_user, r.listings_to, r.contacts_to])
        .filter((x): x is string => x !== null),
    ),
  ];
  const names = new Map<string, string>();
  if (people.length > 0) {
    const named = await client.query(
      "select user_id::text, name from app.admin_log_people($1::uuid[])",
      [people],
    );
    for (const r of named.rows as { user_id: string; name: string }[]) names.set(r.user_id, r.name);
  }
  const listings = [
    ...new Set(page.map((r) => r.listing_id).filter((x): x is string => x !== null)),
  ];
  const codes = new Map((await unitCodes(client, listings)).map((r) => [r.id, r.code]));

  const entries = page.map((r) =>
    logView(
      {
        id: r.id,
        at: new Date(r.at).toISOString(),
        actor: r.actor,
        actorRoles: r.actor_roles,
        kind: r.kind,
        subjectUser: r.subject_user,
        rolesBefore: r.roles_before,
        rolesAfter: r.roles_after,
        part: r.part,
        change: r.change,
        item: r.item,
        revealFrom: r.reveal_from,
        unitCode: (r.listing_id && codes.get(r.listing_id)) || null,
        listingsTo: r.listings_to,
        contactsTo: r.contacts_to,
        listingsCount: r.listings_count,
        contactsCount: r.contacts_count,
      },
      names,
    ),
  );
  return { entries, next };
}

export interface AdminLogDeps {
  door(req: Request, action: ActionName): Promise<OpenedDoor | DoorError>;
  withCompany<T>(
    pool: DbPool,
    ctx: { userId: string; companyId: string },
    fn: (client: DbClient) => Promise<T>,
  ): Promise<T>;
  unitCodes: UnitCodes;
}

export interface AdminLogHandlers {
  read(req: Request): Promise<Response>;
}

type Problem = DoorError | "bad-request";
const STATUS: Record<Problem, number> = {
  unauthenticated: 401,
  forbidden: 403,
  "bad-request": 400,
  "server-error": 500,
};
const error = (code: Problem) => Response.json({ error: code }, { status: STATUS[code] });

export function createAdminLogHandlers(deps: AdminLogDeps): AdminLogHandlers {
  return {
    async read(req) {
      try {
        const url = new URL(req.url);
        if (OLD_LOG_QUERY.some((word) => url.searchParams.has(word))) return error("bad-request");
        const filter = parseLogFilter(url.searchParams.get(LOG_QUERY.kind));
        const raw = url.searchParams.get(LOG_QUERY.after);
        const cursor = raw === null ? null : decodeCursor(raw);
        if (filter === null || (raw !== null && cursor === null)) return error("bad-request");
        const door = await deps.door(req, "viewAdminLog");
        if (typeof door === "string") return error(door);
        const body = await deps.withCompany(door.pool, door.ctx, (c) =>
          readAdminLog(c, { filter, cursor }, deps.unitCodes),
        );
        return Response.json(body);
      } catch {
        return error("server-error");
      }
    },
  };
}
