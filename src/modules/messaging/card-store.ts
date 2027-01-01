// The card of a unit in a message (row ZL-7, decision 0106). Its text is built here, by the one redaction rule, and never comes
// from a browser: a browser only says which text it showed. Whether the unit may go is the database's to say, before the text
// is built and again right after, and once more when the chat service takes the message.
import type { DbClient, OpenedDoor } from "@/modules/identity/server";
import { readAsShown, readUnitsById } from "@/modules/listings/server";
import { withCard, type PublicUnitField, type PublicWords } from "@/modules/sharing";
import { unitCard } from "@/modules/sharing/server";

import type { CardStop, EntryView } from "./conversation";
import { placeMessage, readEntry, sendMessage, type Written } from "./conversation-store";
import { LIMITS } from "./service-protocol";
import type { PlaceRefusal } from "./tasks";

type Who = OpenedDoor["ctx"];
/** `code` and `heldBack`, the fields left out of the text, are for the person alone; they stand in no message. */
export type ShownCard = {
  listingId: string;
  code: string;
  text: string;
  digest: string;
  heldBack?: readonly PublicUnitField[];
};
export type Pressed = Written & { card?: { listingId: string; digest: string }; again?: string };
/**
 * `card-moved`: a message that is sent again, about a unit that reads otherwise now. `has-units`: words alone that are those of a
 * message with a unit, so that nobody would look at the unit.
 */
export type CardRefusal =
  | { refused: CardStop; card?: ShownCard }
  | { refused: "card-moved" | "has-units" }
  | { refused: PlaceRefusal };

type Unit = { who: Who; contactId: string | null; listingId: string; words: PublicWords };

async function refusal(client: DbClient, { who, contactId, listingId }: Unit, mark: string | null) {
  const { rows } = await client.query("select app.unit_card_refusal($1, $2, $3, $4, $5) as why", [
    who.companyId,
    who.userId,
    contactId,
    listingId,
    mark,
  ]);
  return (rows[0] as { why: CardStop | null }).why;
}

/** The card as it would go now, with the mark of the unit it was built from; or why there is none. */
async function cardNow(
  client: DbClient,
  unit: Unit,
): Promise<{ shown: ShownCard; mark: string } | { why: CardStop }> {
  const { who, listingId, words } = unit;
  const { rows } = await client.query("select app.unit_card_mark($1, $2) as mark", [
    who.companyId,
    listingId,
  ]);
  const { mark } = rows[0] as { mark: string | null };
  const why = await refusal(client, unit, mark);
  if (why) return { why };
  const read = (await readAsShown(client, who.userId, [listingId])).get(listingId);
  const [named] = await readUnitsById(client, [listingId]);
  if (!read || !named || mark === null) return { why: "unit-not-kept" };
  const card = unitCard(read, words);
  if ("why" in card) return { why: `unit-${card.why}` };
  return { shown: { listingId, code: named.unitCode, ...card }, mark };
}

/** Whose conversation it is, when this person may read it. */
async function talkOf(client: DbClient, conversationId: string) {
  const { rows } = await client.query(
    `select contact_id::text as "contactId" from conversations where id = $1`,
    [conversationId],
  );
  return (rows as { contactId: string | null }[])[0] ?? null;
}

/** The card for the person to look at before they press. */
export async function readCard(
  client: DbClient,
  who: Who,
  conversationId: string,
  listingId: string,
  words: PublicWords,
): Promise<ShownCard | { refused: CardStop } | "not-found"> {
  const talk = await talkOf(client, conversationId);
  if (!talk) return "not-found";
  const now = await cardNow(client, { who, contactId: talk.contactId, listingId, words });
  return "why" in now ? { refused: now.why } : now.shown;
}

type Stored = { listingId: string; card: string; text: string };
/** The unit a message to an owner carried, with its words as they went. One with the units of a buyer goes again by its own door (row ZL-8). */
async function storedCard(client: DbClient, conversationId: string, entryId: string) {
  const { rows } = await client.query(
    `select c.listing_id::text as "listingId", c.text as card, e.text
       from conversation_cards c join conversation_entries e on e.id = c.entry_id
      where e.id = $1 and e.conversation_id = $2 and not c.for_buyer`,
    [entryId, conversationId],
  );
  return (rows as Stored[])[0] ?? null;
}

/** Whether these are the words of a message of this conversation that carried a unit. */
async function saysACard(client: DbClient, conversationId: string, text: string) {
  const { rows } = await client.query(
    `select 1 from conversation_cards c join conversation_entries e on e.id = c.entry_id
      where e.conversation_id = $1 and e.text = any($2::text[]) limit 1`,
    [conversationId, [text, text.trim()]],
  );
  return rows.length > 0;
}

/** A press that is stored already, by the person who pressed. */
const pressedBefore = (client: DbClient, who: Who, conversationId: string, requestId: string) =>
  readEntry(
    client,
    "e.request_id = $1 and e.conversation_id = $2 and e.kind = 'out' and e.author_user_id = $3",
    [requestId, conversationId, who.userId],
  );

/**
 * Words with no unit named. A tab opened before this row sends a message with a card again as the words it reads, and nobody would
 * look at the unit: those are refused, unless the press is stored already.
 */
async function sendWords(client: DbClient, who: Who, conversationId: string, written: Pressed) {
  if (await saysACard(client, conversationId, written.text))
    return (
      (await pressedBefore(client, who, conversationId, written.requestId)) ?? {
        refused: "has-units" as const,
      }
    );
  return sendMessage(client, conversationId, written);
}

/**
 * One press of «Gửi» or «Gửi lại». The press itself is looked for first, under a lock of its own: the browser repeats a press
 * whose answer was lost and takes any reason to mean that nothing was stored, so a reason given for a stored one would send the
 * card twice. The unit is written beside the message in the same transaction, or neither is.
 */
export async function sendPressed(
  client: DbClient,
  who: Who,
  conversationId: string,
  { card, ...written }: Pressed,
  words: PublicWords | undefined,
): Promise<EntryView | "forbidden" | "conflict" | "bad-request" | CardRefusal> {
  const { requestId, text, again } = written;
  const repeated = !card && again ? await storedCard(client, conversationId, again) : null;
  const listingId = card?.listingId ?? repeated?.listingId;
  if (!listingId) return sendWords(client, who, conversationId, written);
  if (!words) throw new Error("the words of a card are missing");

  await client.query(
    `select pg_advisory_xact_lock(hashtextextended(
       'messaging_press:' || current_setting('app.company_id', true) || ':' || $1, 0))`,
    [requestId],
  );
  const before = await pressedBefore(client, who, conversationId, requestId);
  if (before) return before;
  const talk = await talkOf(client, conversationId);
  if (!talk) {
    // Nothing new can be placed in no conversation: this only hears whether the press was stored before it was closed.
    const heard = await placeMessage(client, null, { requestId, text });
    return typeof heard === "object" && "taskId" in heard ? "conflict" : heard;
  }

  const unit = { who, contactId: talk.contactId, listingId, words };
  const now = await cardNow(client, unit);
  if (repeated && ("why" in now || now.shown.text !== repeated.card))
    return { refused: "card-moved" };
  if ("why" in now) return { refused: now.why };
  if (card && card.digest !== now.shown.digest) return { refused: "unit-changed", card: now.shown };
  const whole = repeated?.text ?? withCard(text, now.shown.text);
  if (whole.length > LIMITS.sendChars) return "bad-request";
  const late = await refusal(client, unit, now.mark);
  if (late && repeated) return { refused: "card-moved" };
  if (late === "unit-changed") {
    const next = await cardNow(client, unit);
    return "why" in next ? { refused: next.why } : { refused: late, card: next.shown };
  }
  if (late) return { refused: late };

  const placed = await placeMessage(client, conversationId, {
    requestId,
    text: whole,
    ...(again && { again }),
  });
  if (typeof placed !== "object" || "refused" in placed) return placed;
  if (placed.entry?.kind !== "out") return "conflict";
  await client.query(
    "insert into conversation_cards (company_id, entry_id, listing_id, text, mark) values ($1, $2, $3, $4, $5)",
    [who.companyId, placed.entry.id, listingId, now.shown.text, now.mark],
  );
  return { ...placed.entry, card: { listingId, code: now.shown.code } };
}
