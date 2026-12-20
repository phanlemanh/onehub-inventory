// The write door of speed samples over HTTP (row 20a, decision 0086): plain Request in, Response out, so the route file
// stays one line and tests call it directly. It opens the identity module's shared action door for recordWebVitals
// before it reads the body; a batch is checked whole and written in one transaction, so one bad number writes nothing.
// Fields the browser should not send (a name, a phone, a path) are dropped by the schema, never stored. Error bodies are
// fixed codes; nothing of the body is logged.
import { z } from "zod";

import type { ActionName } from "@/modules/identity";
import type { DbClient, DbPool, DoorError, OpenedDoor } from "@/modules/identity/server";

import {
  FORM_FACTORS,
  WEB_VITAL_BATCH_MAX,
  WEB_VITAL_METRICS,
  WEB_VITAL_SCREENS,
  valueInRange,
  type WebVitalSampleInput,
} from "./web-vital";

export type WebVitalsErrorCode = DoorError | "bad-request";

const STATUS: Record<WebVitalsErrorCode, number> = {
  unauthenticated: 401,
  forbidden: 403,
  "bad-request": 400,
  "server-error": 500,
};

function error(code: WebVitalsErrorCode): Response {
  return Response.json({ error: code }, { status: STATUS[code] });
}

const Sample = z
  .object({
    metric: z.enum(WEB_VITAL_METRICS),
    value: z.number(),
    screen: z.enum(WEB_VITAL_SCREENS),
    formFactor: z.enum(FORM_FACTORS),
  })
  .refine((s) => valueInRange(s.metric, s.value));

/** The body: one batch of 1 to 10 samples. Unknown fields at either level are dropped, not stored. */
export const WebVitalsBody = z.object({
  samples: z.array(Sample).min(1).max(WEB_VITAL_BATCH_MAX),
});

/** Reads the body as JSON whatever its content type: sendBeacon may send it as text/plain. */
async function readBatch(req: Request): Promise<WebVitalSampleInput[] | null> {
  try {
    const parsed = WebVitalsBody.safeParse(JSON.parse(await req.text()));
    return parsed.success ? parsed.data.samples : null;
  } catch {
    return null;
  }
}

/** Writes one batch for the company of the session, all rows or none (the caller's transaction). */
export async function insertSamples(
  client: DbClient,
  companyId: string,
  samples: readonly WebVitalSampleInput[],
): Promise<void> {
  const params: unknown[] = [companyId];
  const rows = samples.map((s) => {
    params.push(s.metric, s.value, s.screen, s.formFactor);
    const n = params.length;
    return `($1, $${n - 3}, $${n - 2}, $${n - 1}, $${n})`;
  });
  await client.query(
    `insert into web_vital_samples (company_id, metric, value, screen, form_factor) values ${rows.join(", ")}`,
    params,
  );
}

/** What the handler needs from the identity module: its shared door and its query door. */
export interface WebVitalsDeps {
  door(req: Request, action: ActionName): Promise<OpenedDoor | DoorError>;
  withCompany<T>(
    pool: DbPool,
    ctx: { userId: string; companyId: string },
    fn: (client: DbClient) => Promise<T>,
  ): Promise<T>;
}

export interface WebVitalsHandlers {
  record(req: Request): Promise<Response>;
}

export function createWebVitalsHandlers(deps: WebVitalsDeps): WebVitalsHandlers {
  return {
    async record(req) {
      try {
        const door = await deps.door(req, "recordWebVitals");
        if (typeof door === "string") return error(door);
        const samples = await readBatch(req);
        if (!samples) return error("bad-request");
        await deps.withCompany(door.pool, door.ctx, (client) =>
          insertSamples(client, door.ctx.companyId, samples),
        );
        return new Response(null, { status: 204 });
      } catch (err) {
        console.error(
          "[so-do-toc-do] lỗi máy chủ:",
          err instanceof Error ? err.message : "không rõ",
        );
        return error("server-error");
      }
    },
  };
}
