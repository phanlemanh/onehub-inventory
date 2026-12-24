// The door of the messaging service (row ZL-1, decision 0093): it reports how the connections it holds are and learns what
// to do, in one call. The service is no person and belongs to no company, so a key opens this door instead of a session,
// and the two functions it calls touch the two messaging tables only. Nothing of a report is ever logged.
import type { DbClient, DbPool } from "@/modules/identity/server";

import type { ServiceAnswer } from "./service-protocol";
import { readServiceRequest, serviceKeyAccepted } from "./service-request";

export interface ServiceDeps {
  /** MESSAGING_SERVICE_KEY, read on each call. */
  key(): string | undefined;
  /** Null when no database is configured here. */
  pool(): DbPool | null;
  withCompany<T>(
    pool: DbPool,
    ctx: { userId: string; companyId: null },
    fn: (client: DbClient) => Promise<T>,
  ): Promise<T>;
}

const STATUS = { unauthenticated: 401, "bad-request": 400, "server-error": 500 } as const;
const error = (code: keyof typeof STATUS) =>
  Response.json({ error: code }, { status: STATUS[code] });

/** The database's own code of an error, or its kind: its message may carry what the caller sent. */
export const errorCode = (err: unknown): string =>
  (err as { code?: string } | null)?.code ?? (err instanceof Error ? err.name : "unknown");

export function createServiceHandler(deps: ServiceDeps): (req: Request) => Promise<Response> {
  return async (req) => {
    try {
      if (!serviceKeyAccepted(req.headers.get("authorization"), deps.key()))
        return error("unauthenticated");
      const request = await readServiceRequest(req);
      if (!request) return error("bad-request");
      const pool = deps.pool();
      if (!pool) return error("server-error");
      const { instance, holds, channels, attempts } = request;
      const answer = await deps.withCompany(
        pool,
        { userId: "", companyId: null },
        async (client): Promise<ServiceAnswer> => {
          const ask = async <T>(sql: string, body: unknown): Promise<T> => {
            const { rows } = await client.query(sql, [instance, JSON.stringify(body)]);
            return (rows[0] as { answer: T }).answer;
          };
          const report = await ask<Pick<ServiceAnswer, "accepted">>(
            "select app.messaging_service_report($1, $2::jsonb) as answer",
            { channels, attempts },
          );
          const work = await ask<Pick<ServiceAnswer, "channels" | "attempts">>(
            "select app.messaging_service_work($1, $2::jsonb) as answer",
            holds,
          );
          return { ...report, ...work };
        },
      );
      return Response.json(answer, { headers: { "cache-control": "no-store" } });
    } catch (err) {
      console.error("[messaging] service call failed:", errorCode(err));
      return error("server-error");
    }
  };
}
