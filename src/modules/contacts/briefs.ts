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

/** The numbers of one contact, in their order; none when the person of the session may not see them. */
export async function readContactPhones(client: DbClient, id: string): Promise<string[]> {
  const { rows } = await client.query("select app.contact_phones($1) as phones", [id]);
  return (rows[0] as { phones: string[] | null } | undefined)?.phones ?? [];
}
