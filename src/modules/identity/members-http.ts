// HTTP side of members (row 9): plain Request in, Response out, so the route files stay one line and tests call these
// directly. Error bodies are fixed codes. A person without a session, or signed in without a chosen company, is
// unauthenticated here; a member who is not a company admin is forbidden and the body names nobody.
import { z } from "zod";

import { tokenFrom } from "./http";
import { readSession, sessionContext } from "./login";
import {
  inviteMember,
  listMembers,
  lockMember,
  removeMember,
  setMemberRoles,
  unlockMember,
  type MembersDeps,
} from "./members";
import type { ActionName } from "./permissions";
import { requireAction } from "./require-action";
import { MEMBER_NAME_MAX, ROLES } from "./roles";
import { writesForAnother } from "./tab-owner";

export type MembersErrorCode =
  | "unauthenticated"
  | "forbidden"
  | "not-member"
  | "already-member"
  | "last-admin"
  | "conflict"
  | "self"
  | "already-locked"
  | "not-locked"
  | "still-holds"
  | "bad-request"
  | "server-error";

const STATUS: Record<MembersErrorCode, number> = {
  unauthenticated: 401,
  forbidden: 403,
  "not-member": 404,
  "already-member": 409,
  "last-admin": 409,
  conflict: 409,
  self: 409,
  "already-locked": 409,
  "not-locked": 409,
  "still-holds": 409,
  "bad-request": 400,
  "server-error": 500,
};

function error(code: MembersErrorCode): Response {
  return Response.json({ error: code }, { status: STATUS[code] });
}

const RoleSet = z
  .array(z.enum(ROLES))
  .min(1)
  .refine((r) => new Set(r).size === r.length);
const InviteBody = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  name: z.string().trim().min(1).max(MEMBER_NAME_MAX),
  roles: RoleSet,
});
/** `seen`: the roles the person had in front of them; a change made from other roles than the ones held now is refused. */
const RolesBody = z.object({ seen: RoleSet, roles: RoleSet });

async function body<T>(req: Request, schema: z.ZodType<T>): Promise<T | null> {
  try {
    const parsed = schema.safeParse(await req.json());
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export interface MembersHandlers {
  list(req: Request): Promise<Response>;
  invite(req: Request): Promise<Response>;
  setRoles(req: Request, userId: string): Promise<Response>;
  /** Row 18a: lock and unlock one member of the session's company — company admins only. */
  lock(req: Request, userId: string): Promise<Response>;
  unlock(req: Request, userId: string): Promise<Response>;
  /** Row 18c: remove one locked member who holds nothing any more — company admins only. */
  remove(req: Request, userId: string): Promise<Response>;
}

/** `getDeps` is resolved per request: null means members are not configured here (no database on a dev machine). */
export function createMembersHandlers(getDeps: () => MembersDeps | null): MembersHandlers {
  // Every handler names its action of the permission table (ontology/actions.yaml); a cell that does not allow it is
  // the same 403 body for every action, before any data is touched.
  async function guarded(
    req: Request,
    action: ActionName,
    fn: (deps: MembersDeps, ctx: { userId: string; companyId: string }) => Promise<Response>,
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
      console.error("[thanh-vien] lỗi máy chủ:", err instanceof Error ? err.message : "không rõ");
      return error("server-error");
    }
  }

  return {
    list: (req) =>
      guarded(req, "listMembers", async (deps, ctx) => {
        const members = await listMembers(deps, ctx);
        if (members === "forbidden") return error("forbidden");
        return Response.json({ members });
      }),

    invite: (req) =>
      guarded(req, "inviteMember", async (deps, ctx) => {
        const input = await body(req, InviteBody);
        if (!input) return error("bad-request");
        const result = await inviteMember(deps, ctx, input, new URL(req.url).origin);
        if (result.status !== "ok") return error(result.status);
        return Response.json({ member: { id: result.userId } });
      }),

    setRoles: (req, userId) =>
      guarded(req, "changeMemberRoles", async (deps, ctx) => {
        if (!z.uuid().safeParse(userId).success) return error("not-member");
        const input = await body(req, RolesBody);
        if (!input) return error("bad-request");
        const result = await setMemberRoles(deps, ctx, userId, {
          seen: input.seen,
          roles: input.roles,
        });
        if (result.status === "conflict")
          return Response.json(
            { error: "conflict", roles: result.roles },
            { status: STATUS.conflict },
          );
        if (result.status !== "ok") return error(result.status);
        return Response.json({ ok: true });
      }),

    lock: (req, userId) =>
      guarded(req, "lockMember", async (deps, ctx) => {
        if (!z.uuid().safeParse(userId).success) return error("not-member");
        const status = await lockMember(deps, ctx, userId);
        if (status !== "ok") return error(status);
        return Response.json({ ok: true });
      }),

    unlock: (req, userId) =>
      guarded(req, "unlockMember", async (deps, ctx) => {
        if (!z.uuid().safeParse(userId).success) return error("not-member");
        const status = await unlockMember(deps, ctx, userId);
        if (status !== "ok") return error(status);
        return Response.json({ ok: true });
      }),

    remove: (req, userId) =>
      guarded(req, "removeMember", async (deps, ctx) => {
        if (!z.uuid().safeParse(userId).success) return error("not-member");
        const status = await removeMember(deps, ctx, userId);
        if (status !== "ok") return error(status);
        return Response.json({ ok: true });
      }),
  };
}
