// The way a contact comes to be, for a door that already holds a transaction (row ZL-3): the inbox saves a stranger
// with it, and the door of Contacts adds one the same way.
import { randomUUID } from "node:crypto";

import type { DbClient, OpenedDoor } from "@/modules/identity/server";

import { CONTACT_TYPES, phoneDigits, type ContactInput, type ContactType } from "./contacts";
import { PHONE_SEPARATOR } from "./sample";

const isType = (t: string): t is ContactType => (CONTACT_TYPES as readonly string[]).includes(t);

const blankToNull = (s: string | null | undefined) => s?.trim() || null;

/** What a new contact is made of: whose it is follows from who adds it. */
export type NewContact = Omit<ContactInput, "ownerMember">;

/**
 * Adds a contact in the caller's transaction, with the caller in charge of it. The caller has asked
 * `contactInputProblems` first. `taken`: another contact has one of the numbers, nothing is
 * written, and the transaction goes on.
 */
export async function createContact(
  client: DbClient,
  who: OpenedDoor["ctx"],
  input: NewContact,
): Promise<{ id: string } | { taken: true }> {
  const digits = phoneDigits(input.phones);
  for (const number of digits) {
    const { rows } = await client.query("select app.contact_for_phone($1) as id", [number]);
    if ((rows[0] as { id: string | null } | undefined)?.id) return { taken: true };
  }
  const id = randomUUID();
  // Two people may save the same first number at once: the second insert waits for the first, then writes nothing. A
  // unique violation would break the caller's transaction instead. Only the first number is held by a key; two people
  // who share a later one at the same moment both get a contact, as through the door of Contacts. No conflict target is
  // named: naming one asks for the right to read the number, which this role does not have.
  const { rowCount } = await client.query(
    `insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by, owner_member,
                           email, lead_source, notes)
     values ($1, $2, $3, $4, $5, $6, $7, $7, $8, $9, $10)
     on conflict do nothing`,
    [
      id,
      who.companyId,
      input.fullName.trim(),
      [...new Set(input.contactTypes.filter(isType))],
      digits.join(PHONE_SEPARATOR),
      digits[0],
      who.userId,
      blankToNull(input.email),
      blankToNull(input.leadSource),
      blankToNull(input.notes),
    ],
  );
  return rowCount === 1 ? { id } : { taken: true };
}
