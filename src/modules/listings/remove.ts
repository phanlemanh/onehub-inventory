// Row 18b (sua-go-xoa-du-lieu, Hỏi-5, Hỏi-9): removing a listing created by mistake. The database does the work in one
// privileged function, app.remove_listing (migration 040): it reads the company and the person from the session, checks
// removeListing («own» is the unit one keeps), refuses a sold or leased unit and a unit sent in a link, keeps the row with
// who removed it and when, and closes the unit's place so it can be offered again. The read rule of listings then hides
// it everywhere. This file shapes the body and maps the code to an answer.
import { z } from "zod";

import type { ActionName } from "@/modules/identity";
import type { DbClient, DbPool, DoorError, OpenedDoor } from "@/modules/identity/server";

export type RemoveRefusal = "not-found" | "conflict" | "forbidden" | "blocked";
export type RemoveBlock = "closed" | "shared";
export type RemoveResult = { ok: true } | { ok: false; code: RemoveRefusal; reason?: RemoveBlock };

const REFUSALS: readonly string[] = ["not-found", "conflict", "forbidden", "blocked"];
const BLOCKS: readonly string[] = ["closed", "shared"];

/** Removes one listing through app.remove_listing; answers its code, with the reason of a refusal. */
export async function removeListing(
  db: DbClient,
  input: { id: string; version: number },
): Promise<RemoveResult> {
  const { rows } = await db.query("select code, reason from app.remove_listing($1, $2)", [
    input.id,
    input.version,
  ]);
  const r = rows[0] as { code: string; reason: string | null } | undefined;
  if (r?.code === "ok") return { ok: true };
  if (r && REFUSALS.includes(r.code)) {
    const reason = r.reason && BLOCKS.includes(r.reason) ? (r.reason as RemoveBlock) : undefined;
    return { ok: false, code: r.code as RemoveRefusal, ...(reason ? { reason } : {}) };
  }
  throw new Error(`app.remove_listing answered an unknown code: ${r?.code ?? "none"}`);
}

/** DELETE /api/v1/listings/[id]: the version the person saw. */
const Body = z.object({ version: z.number().int().min(1) }).strict();

/** What the handler needs from the identity module: its shared door and its query door. */
export interface RemoveListingDeps {
  door(req: Request, action: ActionName): Promise<OpenedDoor | DoorError>;
  withCompany<T>(
    pool: DbPool,
    ctx: { userId: string; companyId: string },
    fn: (client: DbClient) => Promise<T>,
  ): Promise<T>;
}

type RemoveErrorCode = DoorError | RemoveRefusal | "bad-request";
const STATUS: Record<RemoveErrorCode, number> = {
  unauthenticated: 401,
  forbidden: 403,
  "not-found": 404,
  "bad-request": 400,
  conflict: 409,
  blocked: 409,
  "server-error": 500,
};

const error = (code: RemoveErrorCode, extra: Record<string, unknown> = {}) =>
  Response.json({ error: code, ...extra }, { status: STATUS[code] });

/** 204 removed · 404 not in the company or already removed · 409 conflict (with `latest`) or blocked (with `reason`). */
export function createRemoveListingHandler(
  deps: RemoveListingDeps,
): (req: Request, id: string) => Promise<Response> {
  return async (req, id) => {
    try {
      if (!z.uuid().safeParse(id).success) return error("not-found");
      let version: number;
      try {
        const parsed = Body.safeParse(await req.json());
        if (!parsed.success) return error("bad-request");
        version = parsed.data.version;
      } catch {
        return error("bad-request");
      }
      const door = await deps.door(req, "removeListing");
      if (typeof door === "string") return error(door);
      const answer = await deps.withCompany(door.pool, door.ctx, async (c) => {
        const result = await removeListing(c, { id, version });
        if (result.ok || result.code !== "conflict") return { result };
        const { rows } = await c.query("select version from listings where id = $1", [id]);
        return { result, latest: (rows[0] as { version: number } | undefined)?.version };
      });
      console.info(
        `[bang-hang] removeListing user=${door.ctx.userId} listing=${id} result=${
          answer.result.ok ? "ok" : answer.result.code
        }`,
      );
      if (answer.result.ok) return new Response(null, { status: 204 });
      const { code, reason } = answer.result;
      if (code === "blocked") return error(code, { reason });
      if (code === "conflict" && answer.latest !== undefined)
        return error(code, { latest: { version: answer.latest } });
      return error(code);
    } catch (err) {
      console.error("[bang-hang] lỗi máy chủ:", err instanceof Error ? err.message : "không rõ");
      return error("server-error");
    }
  };
}
