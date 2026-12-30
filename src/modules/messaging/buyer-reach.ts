// Whether the person of the session has to do with buyers, for the inbox and for the panel of a person (row ZL-8a).
import type { DbClient } from "@/modules/identity/server";

/** What buyers are to the person of the session (row ZL-8a). */
export type BuyerReach = {
  /** They may look somebody up or invite somebody, owner or buyer: a company admin may do neither. */
  acts: boolean;
  /** They may look a buyer up: their own, or everybody's. */
  finds: boolean;
  /** They look after buyers of their own: and after nobody else, or after owners beside them. */
  mine?: "only" | "beside";
};

const REACH = `
select app.allowed('findOwnerOnZalo') is not null or app.allowed('sendFriendInvitation') is not null as acts,
       coalesce(app.allowed('findOwnerOnZalo') = 'company', false) as everybody,
       coalesce('BuyerAgent' = any (app.member_roles()), false) as agent,
       exists (select from app.permissions p
                where p.action = 'viewConversations' and p.role = any (app.member_roles()) and p.role <> 'BuyerAgent') as beside`;

export async function buyerReach(client: DbClient): Promise<BuyerReach> {
  const { rows } = await client.query(REACH);
  const { acts, everybody, agent, beside } = rows[0] as Record<
    "acts" | "everybody" | "agent" | "beside",
    boolean
  >;
  return { acts, finds: everybody || agent, ...(agent && { mine: beside ? "beside" : "only" }) };
}
