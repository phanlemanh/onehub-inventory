// What another module may show of a contact beside its own rows (row ZL-2): the name and how many numbers there are, never a
// number; and the numbers themselves for a door that acts on one, through the one privileged function that gives them.
import type { DbClient } from "@/modules/identity/server";

export interface ContactBrief {
  id: string;
  name: string;
  phones: number;
}

/** The contacts of these ids the person of the session may see. */
export async function readContactBriefs(
  client: DbClient,
  ids: readonly string[],
): Promise<ContactBrief[]> {
  if (ids.length === 0) return [];
  const { rows } = await client.query(
    `select id::text as id, full_name as name, phone_count as phones
       from contacts where id = any($1::uuid[]) and removed_at is null`,
    [ids],
  );
  return rows as ContactBrief[];
}

/** The names of the people of the brokerage, for a rule that hides them (row ZL-6); none for a role that sees no contacts. */
export async function readMemberNames(client: DbClient): Promise<string[]> {
  const { rows } = await client.query("select name from app.contact_members()");
  return (rows as { name: string }[]).map((row) => row.name);
}

/**
 * The contact in use that has this number, for whoever may see contacts; one of them when two have it. `buys`: neither a seller nor a
 * landlord by its kinds.
 */
export async function readNumberHolder(
  client: DbClient,
  phone: string,
): Promise<{ id: string; buys: boolean } | null> {
  const { rows } = await client.query(
    `select c.id::text as id, not c.contact_types && array['Seller', 'Landlord'] as buys
       from contacts c where c.id = app.contact_for_phone($1) and c.removed_at is null`,
    [phone],
  );
  return (rows as { id: string; buys: boolean }[])[0] ?? null;
}

/** Whether the person of the session may write a number into this contact: the rule of its guard (migration 044), as yes or no. */
export async function mayAddNumber(client: DbClient, id: string): Promise<boolean> {
  const { rows } = await client.query(
    `select app.allowed('updateContact') = 'company'
            or (app.allowed('updateContact') = 'own' and c.owner_member::text = current_setting('app.user_id', true)
                and cardinality(app.contact_phones(c.id)) > 0) as may
       from contacts c where c.id = $1 and c.removed_at is null`,
    [id],
  );
  return (rows as { may: boolean | null }[])[0]?.may === true;
}

/** The numbers of one contact, in their order; none when the person of the session may not see them. */
export async function readContactPhones(client: DbClient, id: string): Promise<string[]> {
  const { rows } = await client.query("select app.contact_phones($1) as phones", [id]);
  return (rows[0] as { phones: string[] | null } | undefined)?.phones ?? [];
}
