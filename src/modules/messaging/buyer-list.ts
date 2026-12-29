// Whom units can be sent to (row ZL-8, AC-4): the buyers and tenants the person of the session looks after, or every one of the
// brokerage. Nothing says that somebody was left out, or why. Under the row rules; a number is told by its last three digits alone.
import { foldText } from "@/components/candidate/grid-view";
import type { DbClient } from "@/modules/identity/server";

import type { Buyer, BuyersAsked, BuyersView } from "./buyers";

const AT_MOST = 50;

/** «Own»: their buyers who own no unit now (app.my_buyer_contacts). The brokerage: every buyer or tenant in use. */
export const MAY_SEND_TO = `
  c.removed_at is null and c.contact_types && '{Buyer,Tenant}'
  and ((select app.allowed('sendListings')) = 'company'
       or ((select app.allowed('sendListings')) = 'own' and c.id in (select app.my_buyer_contacts())))`;
const BUYERS = `
  select c.id::text as "contactId", c.full_name as name,
         case when c.phone_count > 1 then (select array_agg(right(p, 3) order by n) from unnest(app.contact_phones(c.id)) with ordinality x (p, n))
              else array_remove(array[c.phone_tail], null) end as tails
    from contacts c where ${MAY_SEND_TO} and ($1::uuid is null or c.id = $1)`;

function matches({ name, tails }: Buyer, words: readonly string[]): boolean {
  const said = foldText(name);
  // Three digits are the end of a number; a longer one is asked on the Contacts screen, where looking a number up is counted.
  if (words.length === 1 && /^\d{3}$/.test(words[0]!)) return tails.includes(words[0]!);
  return words.every((word) => said.includes(word));
}

export async function readBuyers(client: DbClient, asked: BuyersAsked): Promise<BuyersView> {
  const one = "contactId" in asked ? asked.contactId : null;
  const { rows } = await client.query(BUYERS, [one]);
  const words = "words" in asked ? foldText(asked.words).split(/\s+/).filter(Boolean) : [];
  const found = (rows as (Omit<Buyer, "tails"> & { tails: string[] | null })[])
    .map((row): Buyer => ({ ...row, tails: row.tails ?? [] }))
    .filter((buyer) => matches(buyer, words))
    .sort((a, b) => a.name.localeCompare(b.name, "vi") || a.contactId.localeCompare(b.contactId));
  return { buyers: found.slice(0, AT_MOST), ...(found.length > AT_MOST && { more: true }) };
}
