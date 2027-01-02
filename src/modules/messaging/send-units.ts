// Units sent to one buyer in one message (row ZL-8, decision 0108). The text is built here by the one redaction rule and never comes
// from a browser, which only says which text it showed. The marks of the units are read before the text is built and once more after
// the message is stored: a difference takes everything back, so the text and the marks are always of one reading. When the service
// takes the message, the database asks the marks again.
import type { DbClient, OpenedDoor } from "@/modules/identity/server";
import { readAsShown } from "@/modules/listings/server";
import {
  customerCopies,
  MAX_MESSAGE_CHARS,
  messageDigest,
  notSendableWhy,
  unitsMessage,
  type CustomerCopy,
  type PublicWords,
} from "@/modules/sharing";

import { MAY_SEND_TO } from "./buyer-list";
import type { EntryView } from "./conversation";
import { readLine } from "./conversation-store";
import type { PlaceRefusal } from "./tasks";
import { placeTask } from "./tasks";

type Who = OpenedDoor["ctx"];
/** A unit as it is now: its text with the names of the fields left out of it, or why it cannot go. The browser knows which text it showed, and so which one is another. */
export type UnitNow = { listingId: string } & (
  Omit<CustomerCopy, "id"> | { gone: "not-active" | "not-ready" | "removed" }
);
export type PressedUnits = {
  requestId: string;
  listingIds: readonly string[];
  words: string;
  digest: string;
};
/** `entry`: the line the inbox shows, of a message that was sent again from there. */
type Sent = { taskId: string; entryId: string; entry?: EntryView | null };
export type SendAnswer =
  | Sent
  | "not-found"
  | "bad-request"
  | { refused: "units-moved"; units: UnitNow[] }
  | { refused: "another-press" | PlaceRefusal };

/** «Removed» is also the answer for a unit of another brokerage and for none at all. */
async function readUnitsNow(
  client: DbClient,
  who: Who,
  ids: readonly string[],
  words: PublicWords,
): Promise<UnitNow[]> {
  const shown = await readAsShown(client, who.userId, ids);
  return ids.map((listingId): UnitNow => {
    const unit = shown.get(listingId);
    if (!unit) return { listingId, gone: "removed" };
    const gone = notSendableWhy(unit.listing);
    if (gone) return { listingId, gone };
    const catalog = unit.catalog ? { [listingId]: unit.catalog } : {};
    const { copyText, heldBack } = customerCopies([unit.listing], words, catalog)[0]!;
    return { listingId, copyText, ...(heldBack && { heldBack }) };
  });
}
async function readMarks(client: DbClient, who: Who, ids: readonly string[]) {
  const { rows } = await client.query(
    `select app.unit_card_mark($1, x.id) as mark from unnest($2::uuid[]) with ordinality x (id, n) order by x.n`,
    [who.companyId, ids],
  );
  return (rows as { mark: string | null }[]).map(({ mark }) => mark);
}
const same = (a: readonly unknown[], b: readonly unknown[]) =>
  a.length === b.length && a.every((value, i) => value === b[i]);

/** Whether this person may send units to whoever this conversation is with. */
async function isTheirBuyer(client: DbClient, conversationId: string): Promise<boolean> {
  const { rowCount } = await client.query(
    `select from conversations v join contacts c on c.id = v.contact_id where v.id = $1 and ${MAY_SEND_TO}`,
    [conversationId],
  );
  return rowCount === 1;
}

type Stored = { entryId: string; conversationId: string; text: string; listingIds: string[] };
const STORED = `
  select e.id::text as "entryId", e.conversation_id::text as "conversationId", e.text,
         array(select c.listing_id::text from conversation_cards c where c.entry_id = e.id and c.for_buyer order by c.position) as "listingIds"
    from conversation_entries e`;

/** The text of each unit of a stored message, as it went. */
async function textsOf(client: DbClient, entryId: string): Promise<string[]> {
  const { rows } = await client.query(
    "select text from conversation_cards where entry_id = $1 order by position",
    [entryId],
  );
  return (rows as { text: string }[]).map((card) => card.text);
}

/**
 * One press. The press itself is looked for first, under a lock of its own, whatever changed since: the browser repeats a press whose
 * answer was lost, and a reason given for one that was stored would make a second message of it. It is the same press when it has the
 * same buyer, units in their order and words: not the digest, which is another one once a price has changed (AC-6).
 */
export async function sendUnits(
  client: DbClient,
  who: Who,
  conversationId: string,
  { requestId, listingIds, words, digest }: PressedUnits,
  publicWords: PublicWords,
): Promise<SendAnswer> {
  await client.query(
    `select pg_advisory_xact_lock(hashtextextended(
       'messaging_press:' || current_setting('app.company_id', true) || ':' || $1, 0))`,
    [requestId],
  );
  const { rows } = await client.query(
    `${STORED} where e.request_id = $1 and e.kind = 'out' and e.author_user_id = $2`,
    [requestId, who.userId],
  );
  const [stored] = rows as Stored[];
  if (stored) {
    const isIt =
      stored.conversationId === conversationId &&
      same(stored.listingIds, listingIds) &&
      unitsMessage(words, await textsOf(client, stored.entryId)) === stored.text;
    if (!isIt) return { refused: "another-press" };
    return placedAs(client, requestId, conversationId, stored.text);
  }
  if (!(await isTheirBuyer(client, conversationId))) {
    // Nothing new is placed in no conversation: this only hears whether the press was stored before the buyer was lost.
    const heard = await placeTask(client, {
      ...{ kind: "send-text", requestId, conversationId: null, text: "" },
    });
    return heard.placed && heard.entryId
      ? { taskId: heard.taskId, entryId: heard.entryId }
      : "not-found";
  }

  const marks = await readMarks(client, who, listingIds);
  const now = await readUnitsNow(client, who, listingIds, publicWords);
  const texts = now.flatMap((unit) => ("copyText" in unit ? [unit.copyText] : []));
  const text = unitsMessage(words, texts);
  if (texts.length < now.length || (await messageDigest(text)) !== digest)
    return { refused: "units-moved", units: now };
  if (text.length > MAX_MESSAGE_CHARS) return "bad-request";

  await client.query("savepoint press");
  const placed = await placedAs(client, requestId, conversationId, text);
  if (typeof placed !== "object" || !("entryId" in placed)) return placed;
  // A press of theirs whose first buyer they lost is hidden from the look above, and heard only here.
  if (!(await isOfThisPress(client, placed.entryId, conversationId)))
    return { refused: "another-press" };
  const isWhole =
    (await storeUnits(client, who, placed.entryId, listingIds, texts, marks)) &&
    same(await readMarks(client, who, listingIds), marks);
  if (isWhole) return placed;
  await client.query("rollback to savepoint press");
  return {
    refused: "units-moved",
    units: await readUnitsNow(client, who, listingIds, publicWords),
  };
}

async function isOfThisPress(client: DbClient, entryId: string, conversationId: string) {
  const { rowCount } = await client.query(
    "select from conversation_entries where id = $1 and conversation_id = $2 and wrote_at = now()",
    [entryId, conversationId],
  );
  return rowCount === 1;
}

async function placedAs(
  client: DbClient,
  requestId: string,
  conversationId: string,
  text: string,
): Promise<SendAnswer> {
  const placed = await placeTask(client, { kind: "send-text", requestId, conversationId, text });
  if (!placed.placed) return placed.why === "not-allowed" ? "not-found" : { refused: placed.why };
  return { taskId: placed.taskId, entryId: placed.entryId! };
}

/** False when a unit was removed meanwhile: the rule of the table says so once the removal is through. */
async function storeUnits(
  client: DbClient,
  who: Who,
  entryId: string,
  ids: readonly string[],
  texts: readonly string[],
  marks: readonly (string | null)[],
): Promise<boolean> {
  if (marks.includes(null)) return false;
  try {
    await client.query(
      `insert into conversation_cards (company_id, entry_id, position, listing_id, text, mark, for_buyer)
       select $1, $2, x.n, x.id, x.text, x.mark, true
         from unnest($3::uuid[], $4::text[], $5::text[]) with ordinality x (id, text, mark, n)`,
      [who.companyId, entryId, ids, texts, marks],
    );
    return true;
  } catch (error) {
    const { constraint, code } = error as { constraint?: string; code?: string };
    // 42501: the unit left what this person reads between two statements.
    if (constraint === "conversation_cards_unit_here" || code === "42501") return false;
    throw error;
  }
}

/** The words in front of the units of a stored message. */
export function wordsBefore(text: string, units: readonly string[]): string {
  const bare = unitsMessage("", units);
  return text.endsWith(bare) ? text.slice(0, -bare.length).trimEnd() : "";
}

/** «Gửi lại»: the message is built anew, and goes only when it is still the same, letter for letter; otherwise only what changed is named. */
export async function sendUnitsAgain(
  client: DbClient,
  who: Who,
  conversationId: string,
  { requestId, again }: { requestId: string; again: string },
  publicWords: PublicWords,
): Promise<SendAnswer> {
  const { rows } = await client.query(`${STORED} where e.id = $1 and e.conversation_id = $2`, [
    again,
    conversationId,
  ]);
  const [stored] = rows as Stored[];
  if (!stored || stored.listingIds.length === 0) return "not-found";
  const texts = await textsOf(client, again);
  const words = wordsBefore(stored.text, texts);
  const digest = await messageDigest(stored.text);
  const { listingIds } = stored;
  const answer = await sendUnits(
    client,
    who,
    conversationId,
    { requestId, listingIds, words, digest },
    publicWords,
  );
  if (typeof answer !== "object") return answer;
  if ("entryId" in answer) return { ...answer, entry: await readLine(client, answer.entryId) };
  if (!("units" in answer)) return answer;
  const others = answer.units.filter(
    (unit, n) => !("copyText" in unit) || unit.copyText !== texts[n],
  );
  return { ...answer, units: others.length > 0 ? others : answer.units };
}
