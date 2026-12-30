// What went to buyers through the brokerage's own account (row ZL-8, AC-7): a reading of the messages themselves, with no book beside
// them. Whoever may read a message may read its row, and nobody else: the row rules of the messages decide.
import { readContactBriefs } from "@/modules/contacts/server";
import type { DbClient } from "@/modules/identity/server";
import { readUnitsById } from "@/modules/listings/server";

import type { NotSentReason } from "./conversation";
import { wordsBefore } from "./send-units";
import type { SentCard, SentOutcome, SentRecord, SentRow, UnitMoved } from "./sent";

type Row = {
  entryId: string;
  conversationId: string;
  contactId: string;
  sentAt: Date;
  sender: string | null;
  units: number;
  outcome: SentOutcome;
  repliedAt: Date | null;
  press: string | null;
  text: string;
  why: NotSentReason | UnitMoved | null;
};
/**
 * `repliedAt`: the first thing the buyer wrote after this message and before the next one with units that went, by when they wrote it
 * and not by when it arrived. A message that did not go has no reply.
 */
const PRESS =
  "case when e.author_user_id::text = current_setting('app.user_id', true) then e.request_id::text end";
const SENT = `
  select e.id::text as "entryId", v.id::text as "conversationId", v.contact_id::text as "contactId", e.wrote_at as "sentAt",
         e.author_name as sender, n.units, e.delivery as outcome, r.at as "repliedAt", e.text, e.why, ${PRESS} as press
    from conversation_entries e
    join conversations v on v.id = e.conversation_id
   cross join lateral (select count(*)::int as units from conversation_cards c where c.entry_id = e.id and c.for_buyer) n
    left join lateral (
      select min(i.wrote_at) as at from conversation_entries i
       where i.conversation_id = e.conversation_id and i.kind = 'in' and i.wrote_at > e.wrote_at and e.delivery <> 'not-sent'
         and not exists (select from conversation_entries o join conversation_cards c on c.entry_id = o.id and c.position = 1 and c.for_buyer
                          where o.conversation_id = e.conversation_id and o.kind = 'out' and o.delivery <> 'not-sent'
                            and o.wrote_at > e.wrote_at and o.wrote_at <= i.wrote_at)) r on true
   where e.kind = 'out' and n.units > 0 and v.contact_id is not null and ($1::uuid is null or e.id = $1)
   order by e.wrote_at desc, e.seq desc`;

async function readRows(
  client: DbClient,
  entryId: string | null,
): Promise<(SentRow & Pick<Row, "text" | "why">)[]> {
  const rows = (await client.query(SENT, [entryId])).rows as Row[];
  const names = new Map(
    (await readContactBriefs(client, [...new Set(rows.map((row) => row.contactId))])).map(
      ({ id, name }) => [id, name] as const,
    ),
  );
  return rows.flatMap(({ sentAt, sender, repliedAt, press, ...row }) => {
    const buyer = names.get(row.contactId);
    if (buyer === undefined) return [];
    return {
      ...row,
      buyer,
      sender: sender ?? "—",
      sentAt: sentAt.toISOString(),
      ...(repliedAt && { repliedAt: repliedAt.toISOString() }),
      ...(press && { press }),
    };
  });
}

export async function readSent(client: DbClient): Promise<{ sent: SentRow[] }> {
  const rows = await readRows(client, null);
  return { sent: rows.map(({ text: _, why: __, ...row }) => row) };
}

type CardRow = {
  entryId: string;
  position: number;
  listingId: string;
  text: string;
  moved: SentCard["moved"] | null;
};
type Under = { cards: SentCard[]; texts: string[] };
/** The units each of these messages carried, by the number the buyer saw; a message without units is not among them. */
export async function readUnitsUnder(
  client: DbClient,
  entryIds: readonly string[],
): Promise<Map<string, Under>> {
  if (entryIds.length === 0) return new Map();
  const { rows } = await client.query(
    `select c.entry_id::text as "entryId", c.position, c.listing_id::text as "listingId", c.text, c.moved
       from conversation_cards c
      where c.entry_id = any($1::uuid[]) and c.for_buyer order by c.entry_id, c.position`,
    [entryIds],
  );
  const cards = rows as CardRow[];
  const codes = new Map(
    (await readUnitsById(client, [...new Set(cards.map((card) => card.listingId))])).map(
      ({ listingId, unitCode }) => [listingId, unitCode] as const,
    ),
  );
  const under = new Map<string, Under>();
  for (const { entryId, position, listingId, text, moved } of cards) {
    const before = under.get(entryId) ?? { cards: [], texts: [] };
    const card = { position, listingId, code: codes.get(listingId) ?? "", ...(moved && { moved }) };
    under.set(entryId, {
      ...before,
      cards: [...before.cards, card],
      texts: [...before.texts, text],
    });
  }
  return under;
}

export async function readSentRecord(
  client: DbClient,
  entryId: string,
): Promise<SentRecord | "not-found"> {
  const [row] = await readRows(client, entryId);
  if (!row) return "not-found";
  const { cards, texts } = (await readUnitsUnder(client, [entryId])).get(entryId) ?? {
    cards: [],
    texts: [],
  };
  const { why, ...rest } = row;
  return {
    ...rest,
    words: wordsBefore(row.text, texts),
    ...(why && { why }),
    cards,
  };
}
