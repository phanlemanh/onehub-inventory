// Members of a company and their roles (row 9, decision 0022). Every call goes through the one door, withCompany, with
// the person and company of the session, and reaches company_members only through the four narrow functions of
// migration 003: they check that the caller is a company admin and touch the session's company only.
import type { Role } from "../../generated/ontology";

import type { InviteSender } from "./invite-mail";
import { canonicalRoles, isRole } from "./roles";
import { withCompany, type CompanyContext, type DbClient, type DbPool } from "./with-company";

export interface MembersDeps {
  pool: DbPool;
  invite: InviteSender;
}

export interface MemberRow {
  userId: string;
  name: string;
  email: string;
  roles: Role[];
  invitedByName: string | null;
  invitedAt: string | null;
  /** Locked in this company (row 18a): no door of the company opens for them; their rows stay. */
  locked: boolean;
}

export interface InviteInput {
  email: string;
  name: string;
  roles: readonly Role[];
}

export type InviteResult =
  { status: "ok"; userId: string } | { status: "already-member" | "forbidden" };
/** `conflict`: another person changed the roles after the caller saw them; `roles` are the ones held now. */
export type SetRolesResult =
  | { status: "ok" | "not-member" | "last-admin" | "forbidden" }
  | { status: "conflict"; roles: Role[] };
/** Row 18a, app.member_lock(): the caller may not lock themselves, nor the last company admin still working. */
export type LockResult =
  "ok" | "self" | "last-admin" | "not-member" | "already-locked" | "forbidden";
export type UnlockResult = "ok" | "not-member" | "not-locked" | "forbidden";
/**
 * Row 18c, app.member_remove(): only a locked person who no longer holds an open listing or contact is removed; a
 * person already removed, or of another company, is not a member.
 */
export type RemoveResult =
  "ok" | "self" | "not-member" | "not-locked" | "still-holds" | "forbidden";

/** Postgres «insufficient_privilege», raised by app.member_list() for a caller who is not a company admin. */
const FORBIDDEN_SQLSTATE = "42501";

function roles(value: unknown): Role[] {
  return Array.isArray(value) ? canonicalRoles(value.filter(isRole)) : [];
}

/** The roles the session's person holds in the session's company; none outside it. */
export async function memberRoles(
  deps: Pick<MembersDeps, "pool">,
  ctx: CompanyContext,
): Promise<Role[]> {
  if (!ctx.companyId) return [];
  return withCompany(deps.pool, ctx, async (client) => {
    const { rows } = await client.query("select app.member_roles() as roles");
    return roles((rows[0] as { roles: unknown }).roles);
  });
}

export async function listMembers(
  deps: Pick<MembersDeps, "pool">,
  ctx: CompanyContext,
): Promise<MemberRow[] | "forbidden"> {
  try {
    return await withCompany(deps.pool, ctx, async (client) => {
      const { rows } = await client.query(
        "select user_id, name, email, roles, invited_by_name, invited_at, locked_at from app.member_list()",
      );
      return (rows as Record<string, unknown>[]).map((r) => ({
        userId: String(r["user_id"]),
        name: String(r["name"]),
        email: String(r["email"]),
        roles: roles(r["roles"]),
        invitedByName: (r["invited_by_name"] as string | null) ?? null,
        invitedAt: r["invited_at"] ? new Date(r["invited_at"] as string).toISOString() : null,
        locked: r["locked_at"] !== null && r["locked_at"] !== undefined,
      }));
    });
  } catch (err) {
    if ((err as { code?: string }).code === FORBIDDEN_SQLSTATE) return "forbidden";
    throw err;
  }
}

/**
 * Adds a person to the session's company and sends one invitation mail, in one transaction: a mail that fails rolls
 * the person back. An email that already has an account elsewhere answers exactly like a new one.
 */
export async function inviteMember(
  deps: MembersDeps,
  ctx: CompanyContext,
  input: InviteInput,
  origin: string,
): Promise<InviteResult> {
  return withCompany(deps.pool, ctx, async (client) => {
    const { rows } = await client.query(
      "select status, user_id from app.member_invite($1, $2, $3)",
      [input.email, input.name, canonicalRoles(input.roles)],
    );
    const row = rows[0] as { status: string; user_id: string | null };
    if (row.status === "already-member" || row.status === "forbidden")
      return { status: row.status };
    const names = await client.query(
      "select c.name as company, m.name as inviter from companies c join company_members m on m.company_id = c.id where m.user_id = $1",
      [ctx.userId],
    );
    const who = names.rows[0] as { company: string; inviter: string };
    await deps.invite({
      email: input.email.trim().toLowerCase(),
      companyName: who.company,
      inviterName: who.inviter,
      roles: input.roles,
      origin,
    });
    return { status: "ok", userId: String(row.user_id) };
  });
}

/** The company's lock of app.member_set_roles(): the same key, or two changes would not wait for each other. */
const LOCK_MEMBERS_SQL =
  "select pg_advisory_xact_lock(hashtext('thanh-vien:' || app.current_company_id()::text))";

const sameRoles = (a: readonly Role[], b: readonly Role[]) =>
  canonicalRoles(a).join() === canonicalRoles(b).join();

/**
 * Changes one member's roles from the set the caller saw (`seen`) to `roles`. A person whose roles changed meanwhile
 * keeps them: the answer is `conflict` with the roles held now. Each step is its own statement after the lock, so it
 * reads what the change before it committed. Someone who already holds exactly `roles` is a success without a write:
 * the caller may be sending again after an answer the network lost.
 */
export async function setMemberRoles(
  deps: Pick<MembersDeps, "pool">,
  ctx: CompanyContext,
  userId: string,
  change: { seen: readonly Role[]; roles: readonly Role[] },
): Promise<SetRolesResult> {
  return withCompany(deps.pool, ctx, async (client): Promise<SetRolesResult> => {
    await client.query(LOCK_MEMBERS_SQL);
    // Asked again under the lock: the change just waited for may have taken this right away.
    const may = await client.query("select app.allowed('changeMemberRoles') as scope");
    if ((may.rows[0] as { scope: string | null }).scope !== "company")
      return { status: "forbidden" };
    const held = await client.query("select roles from app.member_list() where user_id = $1", [
      userId,
    ]);
    const row = held.rows[0] as { roles: unknown } | undefined;
    if (!row) return { status: "not-member" };
    const now = roles(row.roles);
    if (sameRoles(now, change.roles)) return { status: "ok" };
    if (!sameRoles(now, change.seen)) return { status: "conflict", roles: now };
    const { rows } = await client.query("select app.member_set_roles($1, $2) as status", [
      userId,
      canonicalRoles(change.roles),
    ]);
    return {
      status: (rows[0] as { status: Exclude<SetRolesResult["status"], "conflict"> }).status,
    };
  });
}

/** Locks one member of the session's company (row 18a): their rows stay, no door of the company opens for them. */
export async function lockMember(
  deps: Pick<MembersDeps, "pool">,
  ctx: CompanyContext,
  userId: string,
): Promise<LockResult> {
  return withCompany(deps.pool, ctx, async (client) => {
    const { rows } = await client.query("select app.member_lock($1) as status", [userId]);
    return (rows[0] as { status: LockResult }).status;
  });
}

/** Unlocks one member of the session's company (row 18a): every door their roles open is open again. */
export async function unlockMember(
  deps: Pick<MembersDeps, "pool">,
  ctx: CompanyContext,
  userId: string,
): Promise<UnlockResult> {
  return withCompany(deps.pool, ctx, async (client) => {
    const { rows } = await client.query("select app.member_unlock($1) as status", [userId]);
    return (rows[0] as { status: UnlockResult }).status;
  });
}

/**
 * Removes one locked member of the session's company who holds nothing any more (row 18c): their row stays for history,
 * they leave the members list, and no door of the company opens for them until they are invited again.
 */
export async function removeMember(
  deps: Pick<MembersDeps, "pool">,
  ctx: CompanyContext,
  userId: string,
): Promise<RemoveResult> {
  return withCompany(deps.pool, ctx, async (client) => {
    const { rows } = await client.query("select app.member_remove($1) as status", [userId]);
    return (rows[0] as { status: RemoveResult }).status;
  });
}

/**
 * The display name of the session's own member, read inside a transaction another module already opened with
 * withCompany. Other modules record "who changed it" through this function and never read company_members themselves.
 * Null when the session's person has no member row in the session's company.
 */
export async function sessionMemberName(client: DbClient): Promise<string | null> {
  const { rows } = await client.query(
    "select name from company_members where user_id::text = current_setting('app.user_id', true)",
  );
  const row = rows[0] as { name: string } | undefined;
  return row?.name ?? null;
}

/** The name of the session's own company, inside a transaction opened with withCompany. */
export async function sessionCompanyName(client: DbClient): Promise<string | null> {
  const { rows } = await client.query(
    "select name from companies where id = app.current_company_id()",
  );
  return (rows[0] as { name: string } | undefined)?.name ?? null;
}
