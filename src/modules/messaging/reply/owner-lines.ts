// The one door to the lines of a conversation for what the machine suggests (row ZL-8a, on top of row ZL-6). Somebody who
// sells and buys has both sides in one conversation, and only what is said on the owner's side may be read for them as an
// owner. A line is let in by name: with no side, an unclear one, or a side of later code, it stays out.
// tests/goi-y-mot-cho-doc-tin.test.ts holds that nothing else of the suggestion reads the lines.
import type { DbClient } from "@/modules/identity/server";

const ON_OWNERS_SIDE = "e.transaction_side = 'list'";
/**
 * What was said: the notes and the turns of a conversation are the company's own, and what did not leave was never said.
 * Migration 086 says the same in app.reply_all_owners.
 */
const SAID = "e.kind in ('in', 'out') and e.delivery is distinct from 'not-sent'";

/** Stands in a query where the table would. */
export const OWNER_LINES = `(
  select e.conversation_id, e.seq, e.kind, e.body, e.text, e.cut, e.wrote_at, e.arrived_at, e.author_name
    from conversation_entries e where ${SAID} and ${ON_OWNERS_SIDE})`;

/**
 * Holds the sides of a conversation as they are until this transaction ends: who places a line waits for it, and it waits for
 * them. The key a new record takes of the conversation is too weak for that. False when this person may not hold it: then its
 * sides are not known for sure.
 *
 * The order in which rows are held, for whoever adds a lock here:
 *   a press            conversation (share), suggestion, unit
 *   placing a line     channel, conversation, line, sides (app.messaging_set_entry_side)
 *   a message, a send  channel, conversation, line, sides
 *   marking it done    conversation, sides
 *   an erasure         contact, channel, conversation, suggestion
 *   an opening         a suggestion of its own, conversation (key share), count of the day
 * A press never asks for the channel or a stronger hold of the conversation, so no two of these wait for each other in a ring.
 * What gives a unit an owner can (a merge of two contacts, an owner added): it holds the unit, then asks for the channel and the
 * conversation at its commit. With it a ring of two is possible, by the record's own key and without this lock too, and one of
 * three: the press waits for the unit, the merge for the channel, and who places a line, holding the channel, for the press.
 * Postgres throws one out: a press runs again (record.ts); a merge, or the placing of a line, is undone whole and is asked for again.
 */
export async function holdSides(client: DbClient, talkId: string): Promise<boolean> {
  const { rows } = await client.query("select 1 from conversations where id = $1 for share", [
    talkId,
  ]);
  return rows.length > 0;
}

/**
 * Whether a reply, and the question it answers, are on the owner's side now. Not so when a line within the reply is of the
 * buyer or is not placed yet. Between the question and the reply a line of the buyer holds nothing: it is known to be no part.
 * Nor while a line of theirs nobody has placed stands right before the reply or anywhere after it: it may be a part of it. Nor
 * while a line of the company nobody has placed is what the reply, or a courtesy after it, answers: «được em» to a price that was
 * offered, read without the offer, looks like the old price kept. It is waited for for a day, and after that until the owner has answered and the company says something else to them.
 * Nor right after talk of the buying when nobody but the machine placed the reply: it may be the bid of a buyer.
 *
 * The database answers it past the rules of who reads which line (migration 086). Whoever keeps the unit is not let see a line
 * of the buyer or one that is not placed, so with their own rights «none was found» would say nothing. Yes comes only to
 * somebody who keeps a unit of this owner, and only when there is a line at all.
 */
export async function isAllOwners(
  client: DbClient,
  talkId: string,
  { asked, from, to }: { asked: { seq: number } | null; from: number; to: number },
): Promise<boolean> {
  const { rows } = await client.query("select app.reply_all_owners($1, $2, $3, $4) as theirs", [
    talkId,
    from,
    to,
    asked?.seq ?? null,
  ]);
  return (rows as { theirs: boolean }[])[0]?.theirs === true;
}
