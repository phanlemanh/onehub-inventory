// The switch of a company for reading what its owners reply (row ZL-6, AC-7): off until its admin turns it on, and on only
// while the server's two marks stand. The marks are asked again at every reading, so taking one away stops every company.
import { sessionMemberName, type DbClient } from "@/modules/identity/server";

import type { Shut } from "./release";
import type { ReadingView } from "./view";

/** The server's side of the switch: why it is shut, and the readings of a day. */
export interface ReadingLimits {
  shut: Shut | null;
  perDay: number;
}

export async function isReadingOn(client: DbClient): Promise<boolean> {
  const { rows } = await client.query("select reading from owner_reply_switches");
  return (rows as { reading: boolean }[])[0]?.reading ?? false;
}

const DAY = "($1::timestamptz at time zone 'Asia/Ho_Chi_Minh')::date";

export async function readReading(
  client: DbClient,
  { shut, perDay }: ReadingLimits,
  now: Date,
): Promise<ReadingView> {
  const { rows } = await client.query(
    `select s.reading as on, s.changed_name as by, s.changed_at as since,
            coalesce((select d.calls from owner_reply_call_days d where d.day = ${DAY}), 0) as calls
       from (select 1) one left join owner_reply_switches s on true`,
    [now.toISOString()],
  );
  const row = rows[0] as { on: boolean | null; by: string; since: Date; calls: number };
  return {
    on: row.on ?? false,
    ...(row.on && { by: row.by, since: row.since.toISOString() }),
    shut,
    spent: row.calls >= perDay,
    perDay,
  };
}

/** Turning it off always works; turning it on is refused while the server is shut. */
export async function setReading(
  client: DbClient,
  who: { userId: string },
  on: boolean,
  limits: ReadingLimits,
  now: Date,
): Promise<ReadingView | { refused: Shut }> {
  if (on && limits.shut) return { refused: limits.shut };
  // Pressed again with nothing to change, the name and the day of whoever changed it last stay.
  await client.query(
    `insert into owner_reply_switches as s (company_id, reading, changed_by, changed_name, changed_at)
     values (app.current_company_id(), $1, $2, $3, $4)
     on conflict (company_id) do update
        set reading = excluded.reading, changed_by = excluded.changed_by, changed_name = excluded.changed_name,
            changed_at = excluded.changed_at
      where s.reading <> excluded.reading`,
    [on, who.userId, (await sessionMemberName(client)) ?? "—", now.toISOString()],
  );
  return readReading(client, limits, now);
}

/**
 * Takes one reading of the day, in one statement, so twenty openings at once with one left get one. `perDay` is 1 or more:
 * 0 is «off» and never comes here.
 */
export async function takeReading(client: DbClient, perDay: number, now: Date): Promise<boolean> {
  const { rowCount } = await client.query(
    `insert into owner_reply_call_days as d (company_id, day, calls) values (app.current_company_id(), ${DAY}, 1)
     on conflict (company_id, day) do update set calls = d.calls + 1 where d.calls < $2`,
    [now.toISOString(), perDay],
  );
  return rowCount === 1;
}
