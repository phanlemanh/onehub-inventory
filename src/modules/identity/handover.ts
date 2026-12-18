// Handing over the units and contacts of a locked member (row 18a, decision 0081). Every call goes through the one
// door, withCompany, and reaches the rows only through the narrow functions of migration 038: they check the permission
// table and touch the session's company only. A handover moves every unit and every contact the person still keeps, in
// one transaction; its undo gives back only the rows whose keeper is still the receiver.
import { withCompany, type CompanyContext, type DbPool } from "./with-company";

export interface HandoverDeps {
  pool: DbPool;
}

/** The last handover of a locked member, as the handover screen shows it. */
export interface LastHandover {
  id: string;
  at: string;
  listingsTo: string | null;
  contactsTo: string | null;
  undone: boolean;
}

/** A locked member who still keeps units or contacts, or whose last handover can still be undone. */
export interface HandoverRow {
  userId: string;
  name: string;
  listings: number;
  contacts: number;
  last: LastHandover | null;
}

/** A member who can receive: every working member of the company; units go only to a list agent. */
export interface Recipient {
  userId: string;
  name: string;
  listAgent: boolean;
}

export interface HandOverInput {
  from: string;
  listingsTo: string | null;
  contactsTo: string | null;
}

export type HandOverRefusal =
  | "not-locked"
  | "recipient-locked"
  | "recipient-not-list-agent"
  | "not-member"
  | "nothing-to-hand-over"
  | "forbidden";
export type HandOverResult =
  | { status: "ok"; handoverId: string; listings: number; contacts: number }
  | { status: HandOverRefusal };

export type UndoResult =
  | { status: "ok"; restored: { listings: number; contacts: number }; kept: number }
  | { status: "not-handed-over" | "forbidden" | "not-member" };

const iso = (v: unknown): string => new Date(v as string).toISOString();

/** Locked members with something left to hand over or undo; empty for a person the table does not allow. */
export async function listHandovers(
  deps: HandoverDeps,
  ctx: CompanyContext,
): Promise<HandoverRow[]> {
  return withCompany(deps.pool, ctx, async (client) => {
    const { rows } = await client.query(
      `select user_id, name, listings, contacts, handover_id, handed_over_at, listings_to_name, contacts_to_name,
              undone_at
         from app.handover_list()`,
    );
    return (rows as Record<string, unknown>[]).map((r) => ({
      userId: String(r["user_id"]),
      name: String(r["name"]),
      listings: Number(r["listings"]),
      contacts: Number(r["contacts"]),
      last: r["handover_id"]
        ? {
            id: String(r["handover_id"]),
            at: iso(r["handed_over_at"]),
            listingsTo: (r["listings_to_name"] as string | null) ?? null,
            contactsTo: (r["contacts_to_name"] as string | null) ?? null,
            undone: r["undone_at"] !== null && r["undone_at"] !== undefined,
          }
        : null,
    }));
  });
}

/** The members a handover may name; empty for a person the table does not allow. */
export async function handoverRecipients(
  deps: HandoverDeps,
  ctx: CompanyContext,
): Promise<Recipient[]> {
  return withCompany(deps.pool, ctx, async (client) => {
    const { rows } = await client.query(
      "select user_id, name, is_list_agent from app.handover_recipients()",
    );
    return (rows as Record<string, unknown>[]).map((r) => ({
      userId: String(r["user_id"]),
      name: String(r["name"]),
      listAgent: Boolean(r["is_list_agent"]),
    }));
  });
}

export async function handOver(
  deps: HandoverDeps,
  ctx: CompanyContext,
  input: HandOverInput,
): Promise<HandOverResult> {
  return withCompany(deps.pool, ctx, async (client) => {
    const { rows } = await client.query(
      "select status, handover_id, listings, contacts from app.member_hand_over($1, $2, $3)",
      [input.from, input.listingsTo, input.contactsTo],
    );
    const r = rows[0] as {
      status: string;
      handover_id: string | null;
      listings: number;
      contacts: number;
    };
    if (r.status !== "ok") return { status: r.status as HandOverRefusal };
    return {
      status: "ok",
      handoverId: String(r.handover_id),
      listings: Number(r.listings),
      contacts: Number(r.contacts),
    };
  });
}

/** Undoes a handover; a second call finds nothing left to give back and answers ok with zeros. */
export async function undoHandover(
  deps: HandoverDeps,
  ctx: CompanyContext,
  handoverId: string,
): Promise<UndoResult> {
  return withCompany(deps.pool, ctx, async (client) => {
    const { rows } = await client.query(
      "select status, restored_listings, restored_contacts, kept from app.member_hand_over_undo($1)",
      [handoverId],
    );
    const r = rows[0] as {
      status: string;
      restored_listings: number;
      restored_contacts: number;
      kept: number;
    };
    // Row 18c: the giver was removed from the company since (migration 050 answers 'removed'): nothing comes back,
    // and the screen says the person is no longer in the list, as for any other member who left it.
    if (r.status === "removed") return { status: "not-member" };
    if (r.status !== "ok") return { status: r.status as "not-handed-over" | "forbidden" };
    return {
      status: "ok",
      restored: { listings: Number(r.restored_listings), contacts: Number(r.restored_contacts) },
      kept: Number(r.kept),
    };
  });
}
