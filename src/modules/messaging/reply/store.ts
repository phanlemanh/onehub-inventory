import "server-only";

// Reading a reply when somebody who keeps a unit of the owner opens the conversation (row ZL-6, AC-1, AC-3, AC-6, AC-8). A
// reply is read once whoever opens it, on however many screens: a row is claimed first, in a short transaction, and the
// machine is asked outside of any. What it is offered for is worked out at every opening, from the units as they are then.
import { readContactBriefs } from "@/modules/contacts/server";
import type { DbClient } from "@/modules/identity/server";
import type { UnitFacts } from "@/modules/listings";
import {
  listingUnitCodes,
  ownerHasUnitElsewhere,
  readReplyUnits,
  readUnkeptUnits,
  REPLY_TRANSACTION,
  type UnitBeside,
  type UnkeptUnit,
} from "@/modules/listings/server";

import type { Within } from "../inbox-http";
import type { AskDeps } from "./ask";
import { type Burst, type BurstWords, currentBurst, type Line, TOO_OLD_MS, wordsOf } from "./burst";
import { type Offer, offersOf, type Reading, SUGGESTED_BY_STATUS, unitAsked } from "./judge";
import type { Names } from "./outgoing";
import { isAllOwners, OWNER_LINES } from "./owner-lines";
import { readBurst } from "./reading";
import { isReadingOn, type ReadingLimits, takeReading } from "./switch";
import type { RecordedLine, ReplyAnswer, ShownOffer, ShownOffers } from "./view";

/** A claim older than this was left behind: the machine is given up after 10 seconds. */
const CLAIM_MS = 30_000;
const ASK_AGAIN_MS = 1000;
/** More than any reply and the question before it; older lines say nothing of today. */
const LINES = 200;

export interface Talk {
  id: string;
  contactId: string;
  locked: boolean;
}

/**
 * The conversation, when the person of the session may read it. `locked`: nothing may be sent in it, for whatever reason row
 * ZL-3 finds that who writes may not be the owner (app.conversation_lock, migration 076), the number that changed among them;
 * a conversation of a former account can no more be told. It reads, and holds no row: never app.messaging_state, which holds
 * the channel. This is the one place row ZL-6 asks for the lock.
 */
export async function readTalk(client: DbClient, id: string): Promise<Talk | null> {
  const { rows } = await client.query(
    `select id::text as id, contact_id::text as "contactId", coalesce(app.conversation_lock(id) ? 'why', false) as locked
       from conversations where id = $1 and contact_id is not null`,
    [id],
  );
  return (rows as Talk[])[0] ?? null;
}

type Said = Line & { author: string | null };
type LineRow = Omit<Said, "seq"> & { seq: string };

/**
 * What came and what left, and nothing else of the conversation: its notes, who it was given to and what a call confirmed are
 * the company's own, and what did not leave was never said. A new kind of line stays out until it is named here.
 */
export async function readLines(client: DbClient, talkId: string): Promise<Said[]> {
  const { rows } = await client.query(
    `select seq::text as seq, kind, body, text, cut, wrote_at as "wroteAt", arrived_at as "arrivedAt", author_name as author
       from ${OWNER_LINES} said
      where conversation_id = $1
      order by seq desc limit ${LINES}`,
    [talkId],
  );
  return (rows as LineRow[]).map((row) => ({ ...row, seq: Number(row.seq) }));
}

export interface Row {
  id: string;
  /** What was read for it: from the company's question, or else the first line of the reply, to the last line. */
  fromSeq: number;
  toSeq: number;
  /** The lines that were read, each by its place; null for a reading of before migration 086. */
  readLines: number[] | null;
  state: "reading" | "none" | "failed" | "suggested";
  reads: number;
  startedAt: Date;
  reading: Reading | null;
  recordedToSeq: number | null;
  dismissed: boolean;
}

async function readRows(client: DbClient, talkId: string): Promise<Row[]> {
  const { rows } = await client.query(
    `select s.id::text as id, s.from_seq::text as "fromSeq", s.to_seq::text as "toSeq", s.read_lines::text[] as "readLines", s.state, s.reads, s.started_at as "startedAt", s.outcome,
            s.price::text as price, s.price_bare::text as bare, s.recorded_to_seq::text as "recordedToSeq",
            exists (select 1 from owner_reply_dismissals d
                     where d.suggestion_id = s.id and d.user_id::text = current_setting('app.user_id', true)) as dismissed
       from owner_reply_suggestions s where s.conversation_id = $1 order by s.to_seq desc`,
    [talkId],
  );
  type Stored = Omit<Row, "fromSeq" | "toSeq" | "readLines" | "recordedToSeq" | "reading"> & {
    fromSeq: string;
    toSeq: string;
    readLines: string[] | null;
    recordedToSeq: string | null;
    outcome: Reading["outcome"] | null;
    price: string | null;
    bare: string | null;
  };
  return (rows as Stored[]).map(({ outcome, price, bare, ...row }) => {
    const said = bare ?? price;
    return {
      ...row,
      fromSeq: Number(row.fromSeq),
      toSeq: Number(row.toSeq),
      readLines: row.readLines?.map(Number) ?? null,
      recordedToSeq: row.recordedToSeq === null ? null : Number(row.recordedToSeq),
      reading: outcome && {
        outcome,
        price: said === null ? null : { bare: bare !== null, value: Number(said) },
      },
    };
  });
}

/**
 * Every name that is hidden before the words leave: the owner's, and those of the company's people, who left it or not.
 * Null when the owner, or the people of the company, cannot be read: then it is not known whom to hide, and nothing leaves.
 */
export async function namesFor(
  client: DbClient,
  talk: Talk,
  lines: readonly Said[],
): Promise<Names | null> {
  const [owner] = await readContactBriefs(client, [talk.contactId]);
  // Everybody who ever was of the brokerage, for hiding them alone: nothing of this answer goes to a screen.
  const { rows } = await client.query("select name from app.reply_names_to_hide($1)", [talk.id]);
  const members = (rows as { name: string }[]).map((row) => row.name);
  if (!owner?.name.trim() || members.length === 0) return null;
  const wrote = lines.flatMap((line) => line.author ?? []);
  return {
    owner: [owner.name],
    company: [...new Set([...members, ...wrote])],
  };
}

/** The units a reply can still say something new of. */
const open = (units: readonly UnitFacts[], burst: Burst): UnitFacts[] =>
  units.filter(
    (unit) =>
      SUGGESTED_BY_STATUS[unit.status] !== undefined &&
      (unit.changedAt === null || unit.changedAt.getTime() <= burst.wroteAt.getTime()),
  );

export async function offersFor(
  client: DbClient,
  talk: Talk,
  of: { reading: Reading; burst: Burst; units: readonly UnitFacts[]; about: string | null },
): Promise<ShownOffers | null> {
  const words = wordsOf(of.burst);
  const offers = offersOf(of.reading, words, of.units, {
    elsewhere: await ownerHasUnitElsewhere(client, talk.contactId),
    askedLast: unitAsked(words, of.units) ?? of.about,
  });
  if (offers === null) return null;
  const shown = (offer: Offer): ShownOffer => ({
    ...offer,
    transaction: of.units.find((unit) => unit.listingId === offer.listingId)!.transaction,
  });
  return offers.kind === "one"
    ? { kind: "one", offer: shown(offers.offer) }
    : { kind: "pick", offers: offers.offers.map(shown) };
}

export const offerOf = (offers: ShownOffers | null, listingId: string): ShownOffer | undefined =>
  offers === null
    ? undefined
    : (offers.kind === "one" ? [offers.offer] : offers.offers).find(
        (o) => o.listingId === listingId,
      );

/** What was found of a suggestion when a person presses on it. */
export type Standing = {
  row: Row;
  burst: Burst;
  units: UnitFacts[];
  /** The last line there is, whoever wrote it. */
  newest: number;
};

/**
 * The suggestion a person presses on; "moved" when a line it was read from is no longer on the owner's side, or one it was not
 * read from is now a part of the reply; "newer" when the owner has said something since; null when there is none such.
 */
export async function standingOf(
  client: DbClient,
  talk: Talk,
  suggestionId: string,
): Promise<Standing | "newer" | "moved" | null> {
  const rows = await readRows(client, talk.id);
  const row = rows.find((one) => one.id === suggestionId);
  if (!row || row.state !== "suggested") return null;
  const lines = await readLines(client, talk.id);
  if (lostALine(row, lines)) return "moved";
  // As it was when it was read: time passing alone makes no reply older, and a line that came since is one too fresh.
  const burst = currentBurst(lines, rows, row.startedAt);
  if (!("to" in burst) || burst.to !== row.toSeq) return "newer";
  if (!isReadFrom(row, burst) || !(await isAllOwners(client, talk.id, burst))) return "moved";
  const newest = Math.max(...lines.map((line) => line.seq));
  return { row, burst, units: await readReplyUnits(client, talk.contactId), newest };
}

/** Where the reading of a reply begins: the question goes with it, so it counts as much as the words do. */
function readFrom(burst: Burst): number {
  return burst.asked?.seq ?? burst.from;
}

/** The lines whose words the machine is given: the question, then the reply. */
function linesOfReading(burst: Burst): number[] {
  return [...(burst.asked ? [burst.asked] : []), ...burst.said].map((line) => line.seq);
}

/** Whether the reply as it stands is what was read: a line placed since may have made it longer, with the same two ends. */
function isReadFrom(row: Row, burst: Burst): boolean {
  return row.readLines?.join() === linesOfReading(burst).join();
}

/** Whether a line that was read is the owner's no more: what was read of it is over, and is not read again without it. */
function lostALine(row: Row, lines: readonly Said[]): boolean {
  const theirs = new Set(lines.map((line) => line.seq));
  return row.readLines?.some((seq) => !theirs.has(seq)) ?? false;
}

const NOTHING: ReplyAnswer = { suggestion: null };
type Claim = { id: string; reads: number; words: BurstWords; names: Names };

/** The readings of the day are used up: thrown, so that the claim made just before is undone. */
class DaySpent extends Error {}

export interface OpenDeps {
  limits: ReadingLimits;
  ask: AskDeps;
  now(): Date;
}

async function claim(
  client: DbClient,
  talk: Talk,
  burst: Burst,
  row: Row | undefined,
  { limits, now }: OpenDeps,
): Promise<{ id: string; reads: number } | null> {
  const at = now();
  const { rows } = row
    ? await client.query(
        `update owner_reply_suggestions set state = 'reading', reads = reads + 1, started_at = $2, from_seq = $5, read_lines = $6,
                outcome = null, price = null, price_bare = null
          where id = $1 and reads = $3 and reads < 2 and started_at = $4
            and (state in ('reading', 'failed') or read_lines is distinct from $6)
          returning id::text as id, reads`,
        [row.id, at, row.reads, row.startedAt, readFrom(burst), linesOfReading(burst)],
      )
    : await client.query(
        `insert into owner_reply_suggestions (company_id, conversation_id, from_seq, to_seq, started_at, read_lines)
         values (app.current_company_id(), $1, $2, $3, $4, $5)
         on conflict (conversation_id, to_seq) do nothing returning id::text as id, reads`,
        [talk.id, readFrom(burst), burst.to, at, linesOfReading(burst)],
      );
  const mine = (rows as { id: string; reads: number }[])[0];
  if (!mine) return null;
  if (!(await takeReading(client, limits.perDay, at))) throw new DaySpent();
  return mine;
}

/** What there is to show now, or the reading this opening has to do. */
async function readTurn(
  client: DbClient,
  id: string,
  about: string | null,
  deps: OpenDeps,
  /** Whether a reply nobody has read yet may be claimed, and so paid for. */
  mayClaim = true,
): Promise<ReplyAnswer | { claim: Claim } | "forbidden" | "not-found"> {
  if (deps.limits.shut || deps.limits.perDay < 1 || !(await isReadingOn(client))) return NOTHING;
  const talk = await readTalk(client, id);
  if (!talk) return "not-found";
  const units = await readReplyUnits(client, talk.contactId);
  if (units.length === 0) return "forbidden";
  if (talk.locked) return NOTHING;
  const now = deps.now();
  const lines = await readLines(client, talk.id);
  const rows = await readRows(client, talk.id);
  const burst = currentBurst(lines, rows, now);
  if (!("to" in burst)) return burst.none === "wait" ? { ...NOTHING, again: burst.ms } : NOTHING;
  const left = open(units, burst);
  if (left.length === 0) return NOTHING;

  const row = rows.find((one) => one.toSeq === burst.to);
  // Asked at every opening, so also of a reply that was read before one of its lines was placed with the buyer.
  if (row && lostALine(row, lines)) return NOTHING;
  if (!(await isAllOwners(client, talk.id, burst))) return NOTHING;
  if (row?.dismissed) return NOTHING;
  // What was read of a part of the reply says nothing of the whole: it is read once more, as a reading that failed is.
  const whole = row !== undefined && isReadFrom(row, burst);
  if (whole && row.state === "none") return NOTHING;
  if (whole && row.reading) {
    // All the units, not only those left: a unit already recorded still tells which one the words are about.
    const offers = await offersFor(client, talk, { reading: row.reading, burst, units, about });
    return offers ? { suggestion: { id: row.id, under: row.toSeq, offers } } : NOTHING;
  }
  if (row?.state === "reading" && now.getTime() - row.startedAt.getTime() < CLAIM_MS)
    return { ...NOTHING, again: ASK_AGAIN_MS };
  if (row && row.reads >= 2) return NOTHING;
  if (!mayClaim) return { ...NOTHING, again: ASK_AGAIN_MS };

  // Asked before the claim, so that a reply that cannot be sent spends no reading.
  const names = await namesFor(client, talk, lines);
  if (!names) return NOTHING;
  const mine = await claim(client, talk, burst, row, deps);
  // Somebody else claimed it at this very moment.
  if (!mine) return { ...NOTHING, again: ASK_AGAIN_MS };
  return { claim: { ...mine, words: wordsOf(burst), names } };
}

/** Writes how a reading ended, where the row is still this claim. */
async function settle(client: DbClient, mine: Claim, got: Reading | null | "failed") {
  const reading = got === "failed" ? null : got;
  const price = reading?.price ?? null;
  await client.query(
    `update owner_reply_suggestions set state = $3, outcome = $4, price = $5, price_bare = $6
      where id = $1 and reads = $2 and state = 'reading'`,
    [
      mine.id,
      mine.reads,
      got === "failed" ? "failed" : reading ? "suggested" : "none",
      reading?.outcome ?? null,
      price && !price.bare ? Math.round(price.value) : null,
      price?.bare ? price.value : null,
    ],
  );
}

/**
 * The suggestion under the owner's last reply, for the person of the session.
 * @param about the unit the person came from, which stands first among several when the company named none
 */
export async function openReply(
  within: Within,
  id: string,
  about: string | null,
  deps: OpenDeps,
): Promise<ReplyAnswer | "forbidden" | "not-found"> {
  const seen = await within((client) => readTurn(client, id, about, deps)).catch((err: unknown) => {
    if (err instanceof DaySpent) return NOTHING;
    throw err;
  });
  if (typeof seen === "string" || !("claim" in seen)) return seen;
  const got = await readBurst(seen.claim.words, seen.claim.names, deps.ask);
  await within((client) => settle(client, seen.claim, got));
  // A reading that failed is tried again at a later opening, not at once.
  if (got === "failed" || got === null) return NOTHING;
  // The owner may have written again meanwhile: that reply is read at the next opening, not claimed here and left.
  const after = await within((client) => readTurn(client, id, about, deps, false));
  return typeof after !== "string" && "claim" in after
    ? { ...NOTHING, again: ASK_AGAIN_MS }
    : after;
}

/** Sets a suggestion aside for the person of the session alone. */
export async function dismiss(
  client: DbClient,
  who: { userId: string },
  id: string,
  suggestionId: string,
): Promise<{ dismissed: true } | "not-found"> {
  const { rowCount } = await client.query(
    `insert into owner_reply_dismissals (company_id, conversation_id, suggestion_id, user_id)
     select s.company_id, s.conversation_id, s.id, $3 from owner_reply_suggestions s
      where s.id = $1 and s.conversation_id = $2
     on conflict (suggestion_id, user_id) do nothing`,
    [suggestionId, id, who.userId],
  );
  if (rowCount === 1) return { dismissed: true };
  const { rows } = await client.query(
    "select 1 from owner_reply_dismissals where suggestion_id = $1 and conversation_id = $2 and user_id = $3",
    [suggestionId, id, who.userId],
  );
  return rows.length > 0 ? { dismissed: true } : "not-found";
}

type RecordRow = Omit<RecordedLine, "unitCode" | "transaction" | "price" | "at" | "under"> & {
  price: string | null;
  at: Date;
  under: string;
  requestId?: string;
};
const RECORD = `r.listing_id::text as "listingId", r.outcome, r.price::text as price, r.recorded_name as by,
                r.recorded_at as at, r.to_seq::text as under`;

async function linesOf(client: DbClient, rows: RecordRow[]): Promise<RecordedLine[]> {
  const codes = new Map(
    (await listingUnitCodes(client, [...new Set(rows.map((row) => row.listingId))])).map(
      ({ id, code }) => [id, code],
    ),
  );
  return rows.map(({ requestId: _requestId, ...row }) => ({
    ...row,
    unitCode: codes.get(row.listingId) ?? "",
    transaction: REPLY_TRANSACTION,
    price: row.price === null ? null : Number(row.price),
    at: row.at.toISOString(),
    under: Number(row.under),
  }));
}

/**
 * What was recorded from the replies of one conversation, the oldest first, for a person who keeps the unit, whom the
 * conversation is given to, or who reads every conversation of the brokerage. Who recorded it and keeps the unit no more does
 * not get the line.
 */
export async function readRecorded(client: DbClient, talkId: string): Promise<RecordedLine[]> {
  const { rows } = await client.query(
    `select ${RECORD} from owner_reply_records r
      where r.conversation_id = $1
        and (app.listing_kept_by_me(r.listing_id) or (select app.allowed('viewConversations')) = 'company'
             or (r.conversation_id, r.listing_id) in (select u.conversation_id, u.listing_id from app.conversation_units() u))
      order by r.recorded_at, r.listing_id`,
    [talkId],
  );
  return linesOf(client, rows as RecordRow[]);
}

/** One unit already recorded from one suggestion, for whoever recorded it or may read the line. */
export async function recordedFrom(
  client: DbClient,
  of: { talkId: string; suggestionId: string; listingId: string },
): Promise<{ line: RecordedLine; requestId: string } | null> {
  const { rows } = await client.query(
    `select ${RECORD}, r.request_id::text as "requestId" from owner_reply_records r
      where r.conversation_id = $1 and r.suggestion_id = $2 and r.listing_id = $3`,
    [of.talkId, of.suggestionId, of.listingId],
  );
  const [row] = rows as RecordRow[];
  if (!row) return null;
  return { line: (await linesOf(client, [row]))[0]!, requestId: row.requestId! };
}

/**
 * The owner's units nobody keeps, while a reply of these days cannot be recorded for want of a keeper. Only while the
 * brokerage has reading on: without it the conversation looks as it did before row ZL-6.
 */
export async function readUnkept(
  client: DbClient,
  talk: { id: string; beside: readonly UnitBeside[] },
  { limits, now }: Pick<OpenDeps, "limits" | "now">,
): Promise<UnkeptUnit[]> {
  if (limits.shut || limits.perDay < 1 || !(await isReadingOn(client))) return [];
  const { rows } = await client.query(
    `select 1 from ${OWNER_LINES} said where conversation_id = $1 and kind = 'in' and wrote_at > $2 limit 1`,
    [talk.id, new Date(now().getTime() - TOO_OLD_MS)],
  );
  return rows.length === 0 ? [] : readUnkeptUnits(client, talk.beside);
}
