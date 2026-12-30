import "server-only";

// One press records what an owner wrote as the result of a call (row ZL-6, AC-4, AC-5, AC-8), in one transaction with the
// change of the unit. The record goes in first: it takes the conversation, then the suggestion, then the unit, the order in
// which an erasure goes down (migration 085), and a second press at the same moment waits for it. Every question after it
// that is answered with no rolls all of it back.
import { sessionMemberName, type DbClient } from "@/modules/identity/server";
import {
  keepsListing,
  readReplyUnits,
  saveChange,
  type SaveInput,
} from "@/modules/listings/server";

import type { Within } from "../inbox-http";
import type { SuggestedOutcome } from "./judge";
import { holdSides } from "./owner-lines";
import { offerOf, offersFor, readTalk, recordedFrom, standingOf } from "./store";
import type { NotRecorded, Pressed } from "./view";

type CallChange = Extract<SaveInput["change"], { field: "call" }>;

export type Press = {
  /** The same press sent again carries the same one. */
  requestId: string;
  suggestionId: string;
  listingId: string;
  /** The version of the unit the person saw. */
  version: number;
} & (
  | { as: "offered"; outcome: SuggestedOutcome; price: number | null }
  | { as: "edited"; change: CallChange }
);

/** «forbidden» is the answer to whoever does not keep the unit: a refusal, and no news of the unit. */
export type PressAnswer = Pressed | "forbidden" | "not-found" | "bad-request";

/** An answer other than «recorded»: thrown, so that nothing written before it stays. */
class Stop extends Error {
  constructor(readonly answer: PressAnswer) {
    super("not recorded");
  }
}
const not = (why: Exclude<NotRecorded, "not-keeper">): Stop => new Stop({ notRecorded: why });

const saidIn = (press: Press) =>
  press.as === "offered"
    ? { outcome: press.outcome, price: press.price }
    : { outcome: press.change.outcome, price: press.change.listPrice ?? null };

/** An edited press may carry more than the result and the price: a note, details, a floor, a closing. */
const saysMore = (press: Press): boolean =>
  press.as === "edited" &&
  Object.entries(press.change).some(
    ([field, value]) => !["field", "outcome", "listPrice"].includes(field) && value != null,
  );

/** What stands already, for this press: the same thing recorded, or something else recorded before it. */
async function already(client: DbClient, talkId: string, press: Press): Promise<Pressed | null> {
  const found = await recordedFrom(client, { ...press, talkId });
  if (!found) return null;
  const { outcome, price } = saidIn(press);
  const same =
    found.requestId === press.requestId ||
    (!saysMore(press) &&
      found.line.outcome === outcome &&
      (price === null || found.line.price === price));
  return same ? { recorded: found.line } : { recordedBefore: found.line };
}

async function pressIn(
  client: DbClient,
  who: { userId: string },
  talkId: string,
  press: Press,
): Promise<Pressed> {
  // Recorded before is answered before anything is asked of the conversation, the unit or the lock.
  const before = await already(client, talkId, press);
  if (before) return before;
  if (!(await keepsListing(client, press.listingId))) throw new Stop("forbidden");
  // A unit that is not, or no longer, of the owner who wrote: the database refuses it (migration 085); here it is said why.
  const asked = await readTalk(client, talkId);
  if (asked) {
    const theirs = await readReplyUnits(client, asked.contactId);
    if (!theirs.some((unit) => unit.listingId === press.listingId)) throw not("changed");
  }

  // The conversation comes first of what is held, as above; from here on nobody moves a line of it to another side.
  if (!(await holdSides(client, talkId))) throw new Stop("not-found");
  const { outcome, price } = saidIn(press);
  const { rowCount } = await client.query(
    `insert into owner_reply_records
            (company_id, conversation_id, suggestion_id, listing_id, to_seq, request_id, outcome, edited, recorded_by, recorded_name)
     select s.company_id, s.conversation_id, s.id, $3, s.to_seq, $4, $5, $6, $7, $8
       from owner_reply_suggestions s where s.id = $1 and s.conversation_id = $2 and s.state = 'suggested'
     on conflict (suggestion_id, listing_id) do nothing`,
    [
      press.suggestionId,
      talkId,
      press.listingId,
      press.requestId,
      outcome,
      press.as === "edited",
      who.userId,
      (await sessionMemberName(client)) ?? "—",
    ],
  );
  // Another press went in while this one waited, or there is no such suggestion in this conversation.
  if (rowCount !== 1) {
    const meanwhile = await already(client, talkId, press);
    if (meanwhile) return meanwhile;
    throw new Stop("not-found");
  }

  const talk = await readTalk(client, talkId);
  const standing = talk && (await standingOf(client, talk, press.suggestionId));
  if (!talk || !standing) throw new Stop("not-found");
  if (typeof standing === "string") throw not(standing);
  if (talk.locked) throw not("locked");
  const { row, burst, units, newest } = standing;
  const unit = units.find((one) => one.listingId === press.listingId);
  if (!unit || unit.version !== press.version) throw not("changed");
  const offers = await offersFor(client, talk, {
    reading: row.reading!,
    burst,
    units,
    about: null,
  });
  const offer = offerOf(offers, press.listingId);
  if (!offer) throw not("changed");
  if (press.as === "offered") {
    if (offer.outcome !== outcome || offer.to !== price) throw not("changed");
    // The screen opens the result panel for these; what comes back from it is an edited press.
    if (offer.press === "review") throw new Stop("bad-request");
  }

  const change: CallChange =
    press.as === "edited"
      ? press.change
      : { field: "call", outcome: press.outcome, ...(price !== null && { listPrice: price }) };
  const saved = await saveChange(
    client,
    { ctx: who, scope: "own" },
    { id: press.listingId, version: press.version, change },
    { source: "ZaloMessage" },
  );
  if (saved.kind === "not-ready") throw new Stop({ notReady: saved.missing });
  if (saved.kind === "invalid") throw new Stop({ invalid: saved.why });
  if (saved.kind === "forbidden") throw new Stop("forbidden");
  if (saved.kind !== "saved") throw not("changed");

  await client.query(
    `update owner_reply_records set call_id = $3, price = $4, edited = $5
      where suggestion_id = $1 and listing_id = $2 and call_id is null`,
    [
      press.suggestionId,
      press.listingId,
      saved.callId,
      saved.listing.listPrice ?? null,
      outcome !== offer.outcome || price !== offer.to,
    ],
  );
  await client.query(
    "update owner_reply_suggestions set recorded_to_seq = greatest(recorded_to_seq, $2) where id = $1",
    [press.suggestionId, newest],
  );
  return { recorded: (await recordedFrom(client, { ...press, talkId }))!.line };
}

const codeOf = (err: unknown): string | undefined => (err as { code?: string } | null)?.code;
const DEADLOCK = "40P01";
const NO_CONVERSATION = "23503";
const NOT_ALLOWED = "42501";

/** Records one unit from one suggestion, or says why not; nothing is written unless it is recorded. */
export async function recordPress(
  within: Within,
  who: { userId: string },
  talkId: string,
  press: Press,
): Promise<PressAnswer> {
  const once = () => within((client) => pressIn(client, who, talkId, press));
  try {
    return await once().catch((err: unknown) => {
      if (codeOf(err) === DEADLOCK) return once();
      throw err;
    });
  } catch (err) {
    if (err instanceof Stop) return err.answer;
    // Erased while the press waited for it.
    if (codeOf(err) === NO_CONVERSATION) return "not-found";
    // The unit changed hands between the question and the write; the database asks again.
    if (codeOf(err) === NOT_ALLOWED) return "forbidden";
    throw err;
  }
}
