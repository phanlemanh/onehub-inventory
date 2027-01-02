// The scene of row ZL-8 (gui-can-qua-zalo-cua-san) on this lane's Postgres: the people and buyers of row ZL-8a, and twelve units a
// list agent keeps that may go to a customer. A line of a message is written by the owner of the tables in the same transaction as
// its units, in somebody's name, so that a refusal is that of the rule for the units and of nothing before it.
import pg from "pg";

import type { DbClient } from "@/modules/identity/with-company";
import { SET_CONTEXT_SQL, SET_ROLE_SQL } from "@/modules/identity/with-company";

import { dropWorld, type World } from "./bang-quyen-world";
import {
  ABLE,
  bring,
  code,
  look,
  saw,
  message,
  nameOf as called,
  one,
  poll,
  rows,
  unit,
} from "./hop-thu-world";
import type { Reader } from "./khach-bang";
import { buyerWorld, person, PERSON, PHONES, zaloOf, type BuyerWorld } from "./khach-world";

/** A mark in its shape; whether it is the unit's own is asked by no rule of this file. */
export const MARK = "0".repeat(64);
export interface SendWorld extends BuyerWorld {
  /** Twelve units of A that may go, all kept by D. */
  ready: string[];
  /** A unit of the other brokerage. */
  theirs: string;
  /** The owner of the tables once more, for the transactions of `store`: a role once taken leaves its mark on a connection. */
  writer: pg.Client;
}

/** Everything a unit needs to go to a customer; `number` stands in for a unit of the catalog. */
export async function mayGo(w: World, listing: string, number: string): Promise<void> {
  await w.db.owner.query(
    `update listings set standard_status = 'Active', occupant_type = 'Vacant', legal_status = 'Sổ hồng', furnished = 'Partially'
      where id = $1`,
    [listing],
  );
  await w.db.owner.query(
    `with typed as (
       insert into company_pending_units (company_id, raw_code) select company_id, $2 from listings where id = $1
       returning id, company_id)
     insert into listing_pending_units (listing_id, company_id, pending_unit_id, open)
     select $1, company_id, id, true from typed`,
    [listing, number],
  );
}

export async function sendWorld(suffix: string): Promise<SendWorld> {
  const w = await buyerWorld(`gui_${suffix}`);
  const ready: string[] = [];
  for (let n = 1; n <= 12; n += 1) {
    const listing = await unit(w, PERSON.D, w.contacts.A);
    await mayGo(w, listing, `MAU-${String(n).padStart(2, "0")}`);
    ready.push(listing);
  }
  const { id: theirs } = await one<{ id: string }>(
    w,
    `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
     values (gen_random_uuid(), $1, 'Active', 3000000000, $2, '[Tên]') returning id`,
    [w.B, w.id.Y],
  );
  await poll(w, ABLE);
  // M and Q were found on Zalo by their numbers and wrote to the brokerage, so whoever looks after them may write to them.
  for (const [of, who] of [
    ["M", "K"],
    ["Q", "K2"],
  ] as const) {
    await look(w, PERSON[who], w.contacts[of], PHONES[of], saw(zaloOf(of), "friend"));
    await bring(w, await message(w, zaloOf(of), "[lời]"));
  }
  const writer = new pg.Client({ connectionString: w.db.url });
  await writer.connect();
  return Object.assign(w, { ready, theirs, writer });
}
/** One more buyer of K, found on Zalo as a friend, who wrote to the brokerage: K may write to them. */
export async function buyerInTouch(
  w: World,
  zalo: string,
): Promise<{ contact: string; conversation: string }> {
  const contact = await person(w, ["Buyer"]);
  const { phones } = await one<{ phones: string }>(w, "select phones from contacts where id = $1", [
    contact,
  ]);
  await look(w, PERSON.K, contact, phones, saw(zalo, "friend"));
  await bring(w, await message(w, zalo, "[lời]"));
  const { id } = await one<{ id: string }>(
    w,
    "select id from conversations where contact_id = $1",
    [contact],
  );
  return { contact, conversation: id };
}
export async function dropSendWorld(w: SendWorld | undefined): Promise<void> {
  await w?.writer.end();
  if (w) await dropWorld(w);
}

export type Card = { listing: string; position: number; forBuyer?: boolean };
export const cardsOf = (listings: readonly string[]): Card[] =>
  listings.map((listing, i) => ({ listing, position: i + 1 }));
/** The units of one message, in one statement, as the door writes them. */
export const writeCards = (
  c: Pick<DbClient, "query">,
  company: string,
  entry: string,
  cards: Card[],
) =>
  c.query(
    `insert into conversation_cards (company_id, entry_id, position, listing_id, text, mark, for_buyer)
     select $1, $2, x.position, x.listing, 'Căn hộ', $3, coalesce(x.for_buyer, true)
       from jsonb_to_recordset($4::jsonb) x (position smallint, listing uuid, for_buyer boolean)`,
    [company, entry, MARK, JSON.stringify(cards.map((x) => ({ ...x, for_buyer: x.forBuyer })))],
  );

export type Written = { entry: string } | { refused: string; by: string };
/**
 * One message of `who` in a conversation with these units, written by them under the API role. `author`: in whose name the line is;
 * `delivery`: how it went; `earlier`: the line is of a transaction before; `text`: what it says.
 */
export async function store(
  w: SendWorld,
  who: Reader,
  conversation: string,
  cards: Card[],
  more: { author?: Reader; delivery?: string; earlier?: true; as?: "owner"; text?: string } = {},
): Promise<Written> {
  const person = PERSON[who];
  const o = w.writer;
  await o.query("begin");
  try {
    const { rows: line } = await o.query<{ id: string }>(
      `insert into conversation_entries (company_id, conversation_id, kind, text, author_user_id, author_name, delivery, request_id,
                                         wrote_at)
       values ($1, $2, 'out', $7, $3, $4, $5, gen_random_uuid(), now() - case when $6 then interval '1 second' else '0' end)
       returning id`,
      [
        ...[w.A, conversation, w.id[PERSON[more.author ?? who]], await called(w, person)],
        ...[more.delivery ?? "sending", more.earlier ?? false, more.text ?? "[lời]"],
      ],
    );
    const entry = line[0]!.id;
    if (!more.as) {
      await o.query(SET_CONTEXT_SQL, [w.id[person], w.A]);
      await o.query(SET_ROLE_SQL);
    }
    await writeCards(o as unknown as DbClient, w.A, entry, cards);
    await o.query("commit");
    return { entry };
  } catch (error) {
    await o.query("rollback");
    const { constraint, message } = error as { constraint?: string; message: string };
    if (!code(error)) throw error;
    return { refused: code(error)!, by: constraint ?? message };
  }
}
export const stored = (w: World, entry: string) =>
  rows<{ position: number; listing_id: string }>(
    w,
    "select position, listing_id from conversation_cards where entry_id = $1 order by position",
    [entry],
  );
