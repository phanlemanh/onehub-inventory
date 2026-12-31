// HTTP side of handovers (row 18a): plain Request in, Response out, so the route files stay one line and tests call
// these directly. Error bodies are fixed codes, as for members. Each handler names its action of the permission table
// and is refused with the same 403 body before any data is touched.
import { z } from "zod";

import {
  handOver,
  handoverRecipients,
  listHandovers,
  undoHandover,
  type HandoverDeps,
} from "./handover";
import { tokenFrom } from "./http";
import { readSession, sessionContext } from "./login";
import type { ActionName } from "./permissions";
import { requireAction } from "./require-action";
import { writesForAnother } from "./tab-owner";

export type HandoverErrorCode =
  | "unauthenticated"
  | "forbidden"
  | "not-member"
  | "not-handed-over"
  | "not-locked"
  | "recipient-locked"
  | "recipient-not-list-agent"
  | "nothing-to-hand-over"
  | "bad-request"
  | "server-error";

const STATUS: Record<HandoverErrorCode, number> = {
  unauthenticated: 401,
  forbidden: 403,
  "not-member": 404,
  "not-handed-over": 404,
  "not-locked": 409,
  "recipient-locked": 409,
  "recipient-not-list-agent": 409,
  "nothing-to-hand-over": 409,
  "bad-request": 400,
  "server-error": 500,
};

function error(code: HandoverErrorCode): Response {
  return Response.json({ error: code }, { status: STATUS[code] });
}

/** One locked member and the two receivers; a receiver may be absent only when there is nothing of that kind. */
const HandOverBody = z
  .object({
    from: z.uuid(),
    listingsTo: z.uuid().nullable(),
    contactsTo: z.uuid().nullable(),
  })
  .refine((b) => b.listingsTo !== null || b.contactsTo !== null);

async function body<T>(req: Request, schema: z.ZodType<T>): Promise<T | null> {
  try {
    const parsed = schema.safeParse(await req.json());
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export interface HandoverHandlers {
  /** GET /api/v1/handovers: the locked members to hand over and the members who can receive. */
  list(req: Request): Promise<Response>;
  /** POST /api/v1/handovers: hand over every unit and contact one locked member keeps. */
  create(req: Request): Promise<Response>;
  /** POST /api/v1/handovers/[id]/undo. */
  undo(req: Request, handoverId: string): Promise<Response>;
}

/** `getDeps` is resolved per request: null means handovers are not configured here (no database on a dev machine). */
export function createHandoverHandlers(getDeps: () => HandoverDeps | null): HandoverHandlers {
  async function guarded(
    req: Request,
    action: ActionName,
    fn: (deps: HandoverDeps, ctx: { userId: string; companyId: string }) => Promise<Response>,
  ): Promise<Response> {
    try {
      const deps = getDeps();
      if (!deps) return error("server-error");
      const session = await readSession(deps, tokenFrom(req));
      if (!session?.company) return error("unauthenticated");
      const ctx = { userId: sessionContext(session).userId, companyId: session.company.id };
      if (writesForAnother(req, ctx)) return error("unauthenticated");
      if ((await requireAction(deps, ctx, action)) === null) return error("forbidden");
      return await fn(deps, ctx);
    } catch (err) {
      console.error("[ban-giao] lỗi máy chủ:", err instanceof Error ? err.message : "không rõ");
      return error("server-error");
    }
  }

  return {
    list: (req) =>
      guarded(req, "listHandovers", async (deps, ctx) => {
        const [rows, recipients] = await Promise.all([
          listHandovers(deps, ctx),
          handoverRecipients(deps, ctx),
        ]);
        return Response.json({ rows, recipients });
      }),

    create: (req) =>
      guarded(req, "handOverMember", async (deps, ctx) => {
        const input = await body(req, HandOverBody);
        if (!input) return error("bad-request");
        const result = await handOver(deps, ctx, input);
        if (result.status !== "ok") return error(result.status);
        return Response.json({
          handover: { id: result.handoverId, listings: result.listings, contacts: result.contacts },
        });
      }),

    undo: (req, handoverId) =>
      guarded(req, "undoHandover", async (deps, ctx) => {
        if (!z.uuid().safeParse(handoverId).success) return error("not-handed-over");
        const result = await undoHandover(deps, ctx, handoverId);
        if (result.status !== "ok") return error(result.status);
        return Response.json({ restored: result.restored, kept: result.kept });
      }),
  };
}
