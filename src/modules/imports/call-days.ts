import "server-only";

// Row NT-K (decision 0084): how many times a company has called Claude in one day, kept in import_ai_call_days
// (migration 052). Read by the suggest door only, which takes one call before it sends a request.
import type { DbClient } from "@/modules/identity/server";

/**
 * Takes one call of the day ($1, the moment of the call) for the company of the transaction, up to the limit ($2). One
 * statement: Postgres locks the row of the day, so of the calls that come at once only as many pass as are left. No row
 * comes back when the day is spent. The day is the one in Vietnam.
 */
export const TAKE_CALL_SQL = `insert into import_ai_call_days as d (company_id, day, calls)
values (app.current_company_id(), ($1::timestamptz at time zone 'Asia/Ho_Chi_Minh')::date, 1)
on conflict (company_id, day) do update set calls = d.calls + 1 where d.calls < $2
returning calls`;

/** The company has made every call of the day: the door answers «rate-limited», which is no fault of the server. */
export class CallsUsedUpError extends Error {}

/** Whether a call of the day was left, and is now taken. A limit of 0 never comes here: the guess is then off. */
export async function takeCall(c: DbClient, limit: number, now: Date): Promise<boolean> {
  return (await c.query(TAKE_CALL_SQL, [now.toISOString(), limit])).rowCount === 1;
}
