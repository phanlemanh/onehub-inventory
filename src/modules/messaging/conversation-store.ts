// The conversations of the person of the session (row ZL-2), read and changed under the row rules: who keeps a unit of the
// owner, whom it was given to, and whoever reads all of them (row ZL-3), and who looks after the buyer (row ZL-8a). What waits,
// what is done and the hour of the last line are asked of the sides this person reads, never of the conversation. A message that
// goes out is written by placeTask alone; here a person adds notes, places a line and marks a conversation done.
import {
  mayAddNumber,
  readContactBriefs,
  readContactPhones,
  readNumberHolder,
} from "@/modules/contacts/server";
import { sessionMemberName, type DbClient } from "@/modules/identity/server";
import {
  readHolders,
  readKeptUnits,
  readOwnedUnits,
  readUnitsById,
  type UnitBeside,
} from "@/modules/listings/server";

import {
  closedFor,
  endsWithLookup,
  isWaiting,
  sendBlock,
  type CardStop,
  type ConversationView,
  type EntryView,
  type InboxView,
  type NotSentReason,
  type Sender,
} from "./conversation";
import { buyerReach } from "./buyer-reach";
import type { EntrySide } from "./entry-side";
import { lockView, type LockFacts, type LockView, type OpenFacts } from "./lock";
import { readCardUnits, readMyUnits, readPhotoMarks } from "./on-line";
import type { InCharge } from "./places";
import { lookupScope, zaloPeopleOf } from "./relation-store";
import { readRecorded, readUnkept, type OpenDeps } from "./reply/store";
import { readUnitsUnder } from "./sent-store";
import {
  lookupPlaced,
  placeTask,
  readInboxState,
  type LookupPlaced,
  type PlaceRefusal,
} from "./tasks";

const PAGE = 50;

type EntryRow = {
  id: string;
  seq: string;
  kind: EntryView["kind"];
  body: Extract<EntryView, { kind: "in" }>["body"];
  text: string | null;
  cut: boolean;
  author: string | null;
  about: string | null;
  at: Date;
  delivery: Extract<EntryView, { kind: "out" }>["delivery"];
  why: NotSentReason | CardStop | null;
  side: EntrySide | null;
  listing: string | null;
  /** Of a photo that can be shown (row ZL-7). */
  photo: string | null;
  caption: string | null;
  gone: boolean;
  set: string | null;
  place: number | null;
  /** Of what the person of the session wrote, and of nothing else (row ZL-7). */
  press: string | null;
};
const ENTRY = `e.id::text as id, e.seq::text as seq, e.kind, e.body, e.text, e.cut, e.author_name as author, e.about_name as about,
               e.wrote_at as at, e.delivery, e.listing_id::text as listing,
               -- They still look after this buyer, so «no right any more» is not why it was stopped (row ZL-8a, AC-7).
               case when e.why = 'not-allowed' and e.transaction_side = 'buyer'
                     and e.author_user_id::text = current_setting('app.user_id', true) then null else e.why end as why,
               case when app.allowed('setEntrySide') = 'company' then e.transaction_side end as side,
               e.photo_key::text as photo, e.caption, e.picture_gone_at is not null as gone, e.photo_set as "set", e.photo_index as place,
               case when e.author_user_id::text = current_setting('app.user_id', true) then e.request_id::text end as press`;

/** `moves`: a line of this conversation may stand on the wrong side. In any other the side is told only while nobody has placed it. */
function entryView(row: EntryRow, moves: boolean): EntryView {
  const side = moves || row.side === "unclear" ? row.side : null;
  const base = { id: row.id, seq: Number(row.seq), ...(side && { side }) };
  const at = row.at.toISOString();
  if (row.kind === "in")
    return {
      ...base,
      kind: "in",
      body: row.body,
      ...(row.text !== null && { text: row.text }),
      ...(row.cut && { cut: true }),
      wroteAt: at,
    };
  if (row.kind === "assign")
    return { ...base, kind: "assign", author: row.author, to: row.about, at };
  if (row.kind === "confirm") return { ...base, kind: "confirm", author: row.author!, at };
  const written = {
    ...base,
    text: row.text!,
    author: row.author!,
    at,
    ...(row.press && { press: row.press }),
  };
  if (row.kind === "note") return { ...written, kind: "note" };
  return { ...written, kind: "out", delivery: row.delivery, ...(row.why && { why: row.why }) };
}

/** The entries of one conversation: each question with its unit and who may ask it again, each photo with where it went, each card with its unit. */
async function entryViews(
  client: DbClient,
  rows: readonly EntryRow[],
  moves: boolean,
): Promise<EntryView[]> {
  const went = rows.filter((row) => row.kind === "out").map((row) => row.id);
  const cards = await readCardUnits(client, went);
  const marks = await readPhotoMarks(
    client,
    rows.flatMap((row) => row.photo ?? []),
  );
  const ids = [
    ...new Set([
      ...rows.flatMap((row) => row.listing ?? []),
      ...[...cards.values()].flatMap((listing) => listing ?? []),
    ]),
  ];
  const units = new Map((await readHolders(client, ids)).map((of) => [of.listingId, of] as const));
  const under = await readUnitsUnder(client, went);
  return rows.map((row) => {
    const view = entryView(row, moves);
    if (view.kind === "in" && row.photo) {
      const photo = {
        ...(row.caption !== null && { caption: row.caption }),
        ...(row.gone && { gone: true as const }),
        ...marks.get(row.photo)!,
        ...(row.set !== null && { set: { id: row.set, index: row.place! } }),
      };
      return { ...view, photo };
    }
    if (view.kind !== "out") return view;
    const sent = under.get(row.id);
    if (sent) return { ...view, cards: sent.cards };
    const asked = row.listing ? units.get(row.listing) : undefined;
    const carried = cards.get(row.id);
    const card = carried ? units.get(carried) : undefined;
    return {
      ...view,
      // A removed unit is read by nobody. The message still asked about one: called a plain message, it could be sent again.
      ...(row.listing && {
        ask: !asked
          ? { gone: true as const }
          : asked.mine
            ? { unitCode: asked.unitCode, again: true as const }
            : { unitCode: asked.unitCode, holder: asked.holder },
      }),
      // Which unit it was is for who keeps it; that there was one, for everybody, because it is sent again in another way.
      ...(carried !== undefined && {
        card: card?.mine ? { listingId: card.listingId, code: card.unitCode } : {},
      }),
    };
  });
}

type ConversationState = {
  id: string;
  /** Empty for somebody unknown. */
  contactId: string | null;
  account: string;
  numberChanged: boolean;
  saved: boolean;
  claimed: boolean;
  claimedResult: "found" | "someone-else" | "nobody" | null;
};
const CONVERSATION = `v.id::text as id, v.contact_id::text as "contactId", v.account,
                      v.phone_changed_at is not null as "numberChanged", v.saved_contact is not null as saved,
                      v.claimed_phone is not null as claimed, v.claimed_result as "claimedResult"`;
/** Whether they ever wrote is asked of a function: they may have, in lines this person does not read. */
const WROTE = "app.messaging_wrote(v.id) as wrote";

/** The hour of a message this person wrote and nobody has placed: they read the line back, and not its side (row ZL-8a, AC-12). */
const OWN_HOUR = `case when e.kind = 'out' and e.transaction_side = 'unclear' and e.author_user_id::text = current_setting('app.user_id', true) then e.wrote_at end`;

/** One side of a conversation that the person of the session reads. */
type SideRow = {
  talk: string;
  status: "open" | "done";
  lastInSeq: string | null;
  lastDeliveredSeq: string | null;
  lastAt: Date | null;
};
const SIDES = `select conversation_id::text as talk, status, last_in_seq::text as "lastInSeq",
                      last_delivered_seq::text as "lastDeliveredSeq", last_entry_at as "lastAt" from conversation_sides`;
const place = (seq: string | null) => (seq === null ? null : Number(seq));
/** What the sides of one conversation say together: done when none is open, waiting when one waits. */
function standing(sides: readonly SideRow[]) {
  const hours = sides.flatMap(({ lastAt }) => (lastAt ? [lastAt.toISOString()] : []));
  return {
    status: sides.length > 0 && sides.every((side) => side.status === "done") ? "done" : "open",
    waiting: sides.some((side) =>
      isWaiting({
        status: side.status,
        lastInSeq: place(side.lastInSeq),
        lastDeliveredSeq: place(side.lastDeliveredSeq),
      }),
    ),
    lastAt: hours.sort().at(-1) ?? null,
  } as const;
}

/** Whom a conversation was given to, as this person may know it; a conversation without a row says nothing. */
type Given = {
  talk: string;
  assignedTo: string | null;
  assignment: string | null;
  isBuyer: boolean | null;
  /** The one who gave it to the person of the session, who has not opened it since. */
  givenBy: string | null;
};
const GIVEN = `select g.conversation_id::text as talk, g.assigned_to::text as "assignedTo", g.assignment::text as assignment,
                      g.is_buyer as "isBuyer",
                      a.author_name as "givenBy"
                 from app.conversation_given() g
                 left join conversation_entries a
                   on a.id = g.assignment and g.assigned_to::text = current_setting('app.user_id', true) and g.seen_at is null`;
/** The conversations with a line the team lead still has to place, for whoever keeps a unit of the person. */
const UNCLEAR = "select u::text as talk from app.messaging_unclear() u";
/**
 * Whether a line may stand on the wrong side: a buyer who owns or owned a unit, or words on both sides. That the conversation was
 * given to somebody always stands on the owner's side and never moves. Asked for whoever may move one.
 */
const BOTH_SIDES = `select app.allowed('setEntrySide') = 'company' and (
    (select count(distinct e.transaction_side) from conversation_entries e
      where e.conversation_id = $1 and e.kind in ('in', 'out', 'note') and e.transaction_side in ('list', 'buyer')) = 2
    or exists (select from contacts c where c.id = $2 and c.contact_types && '{Buyer,Tenant}')
       and exists (select from listing_owners o
                    where o.contact_id = $2 or o.contact_id in (select m.id from contacts m where m.merged_into = $2))) is true as both`;
/** What is known of somebody who stands at no contact. A number that found them is not called unchecked: `lock` says what is left. */
function senderOf(talk: ConversationState): { sender?: Sender } {
  if (talk.contactId) return {};
  const claim = talk.claimedResult === "someone-else" ? talk.claimedResult : "unchecked";
  return {
    sender: {
      ...(talk.saved && { saved: true }),
      ...(talk.claimed && talk.claimedResult !== "found" && { claim }),
    },
  };
}
/** A contact, or what somebody was saved as, that was removed from the book: its conversation is nobody's to read. */
const isGone = (talk: ConversationState, who: People | undefined) =>
  !who || (!who.name && (talk.contactId !== null || talk.saved));
/**
 * Who a conversation is with and who looks after it. The database says it, because somebody it was given to may not read the
 * contact itself.
 */
type People = { id: string; name: string | null; inCharge: InCharge[] };
const PEOPLE = `select conversation_id::text as id, name, in_charge as "inCharge" from app.conversation_people()`;
/** The units beside it, for this person. */
const UNITS =
  "select conversation_id::text as talk, listing_id::text as unit from app.conversation_units()";

/** `owners: "all"` is a question, not a right: whoever may not look up everybody is answered as if it were not asked. */
export async function readInbox(
  client: DbClient,
  of: { owners?: "all" | undefined } = {},
): Promise<InboxView | "forbidden"> {
  const state = await readInboxState(client);
  if (!state) return "forbidden";
  const { finds, mine } = await buyerReach(client);
  const lookup = await lookupScope(client);
  const looksEverybodyUp = lookup === "company" && state.channel.state !== "not-connected";
  const asksEverybody = looksEverybodyUp && of.owners === "all";
  const everybody = asksEverybody ? await zaloPeopleOf(client, state) : null;
  const every = everybody?.relations ?? null;
  const units = new Map<string, string[]>();
  for (const unit of every ? await readOwnedUnits(client) : await readKeptUnits(client))
    for (const id of unit.ownerContactIds)
      units.set(id, [...(units.get(id) ?? []), unit.unitCode].filter(Boolean));
  const { rows: lookedAfter } = await client.query(
    "select b::text as id from app.my_buyer_contacts() b",
  );
  const buyers = new Set(
    (lookedAfter as { id: string }[]).map(({ id }) => id).filter((id) => !units.has(id)),
  );
  // Of everybody, who buys and owns nothing now is told with what is known of them (row ZL-8a).
  const isBuyerOnly = (id: string) => every?.[id]?.buyer ?? buyers.has(id);
  const owners = await readContactBriefs(
    client,
    every ? Object.keys(every) : [...units.keys(), ...buyers],
  );

  const talks = (await client.query(`select ${CONVERSATION} from conversations v`))
    .rows as ConversationState[];
  const sides = new Map<string, SideRow[]>();
  for (const side of (await client.query(SIDES)).rows as SideRow[])
    sides.set(side.talk, [...(sides.get(side.talk) ?? []), side]);
  const given = new Map(
    ((await client.query(GIVEN)).rows as Given[]).map((of) => [of.talk, of] as const),
  );
  const unclear = new Set(
    ((await client.query(UNCLEAR)).rows as { talk: string }[]).map(({ talk }) => talk),
  );
  const people = new Map(
    ((await client.query(PEOPLE)).rows as People[]).map((of) => [of.id, of] as const),
  );
  const beside = (await client.query(UNITS)).rows as { talk: string; unit: string }[];
  const codes = await readUnitsById(client, [...new Set(beside.map(({ unit }) => unit))]);
  const codesOf = (talk: string) => {
    const mine = new Set(beside.filter((of) => of.talk === talk).map(({ unit }) => unit));
    return codes.flatMap((of) => (mine.has(of.listingId) && of.unitCode ? [of.unitCode] : []));
  };
  const last = new Map(
    (
      (
        await client.query(
          `select v.id::text as talk, last.* from conversations v
             cross join lateral (select ${ENTRY}, ${OWN_HOUR} as own from conversation_entries e
                                  where e.conversation_id = v.id and e.kind in ('in', 'out') order by e.seq desc limit 1) last`,
        )
      ).rows as (EntryRow & { talk: string; own: Date | null })[]
    ).map((row) => [row.talk, { entry: entryView(row, false), own: row.own }] as const),
  );
  const standingOf = (talk: string) => {
    const { lastAt, ...state } = standing(sides.get(talk) ?? []);
    const own = last.get(talk)?.own?.toISOString() ?? "";
    return { ...state, lastAt: own > (lastAt ?? "") ? own : lastAt };
  };
  const found = new Set(
    talks.filter((t) => t.account === state.account && !t.numberChanged).map((t) => t.contactId),
  );
  // Who has written, or was written to, is answered in their conversation: an invitation is for the others.
  const spokenWith = new Set(
    talks.filter(({ id }) => standingOf(id).lastAt).map((t) => t.contactId),
  );
  const silent = owners.map((owner) => owner.id).filter((id) => !spokenWith.has(id));
  const zalo = everybody ?? (await zaloPeopleOf(client, state, silent));
  const isSilent = new Set(silent);
  return {
    channel: state.channel,
    ...(state.gap && { gap: state.gap }),
    held: state.held,
    dayHasRoom: state.room["find-user"],
    ...(zalo && { offer: zalo.offer }),
    ...(finds && {
      buyers: { dayHasRoom: state.buyerRoom["find-user"], ...(mine && { mine }) },
    }),
    conversations: talks
      .flatMap((talk) => {
        const entry = last.get(talk.id)?.entry;
        const of = people.get(talk.id);
        const { lastAt, ...state } = standingOf(talk.id);
        const beingRead = unclear.has(talk.id);
        const said = entry && lastAt ? { last: entry, lastAt } : null;
        if ((!said && !beingRead) || !of || isGone(talk, of)) return [];
        const { givenBy, isBuyer } = given.get(talk.id) ?? {};
        return {
          id: talk.id,
          contactId: talk.contactId,
          name: of.name,
          ...senderOf(talk),
          units: codesOf(talk.id),
          ...state,
          ...said,
          ...(beingRead && { beingRead: true as const }),
          inCharge: of.inCharge,
          ...(isBuyer && { isBuyer: true as const }),
          ...(givenBy && { givenBy }),
        };
      })
      // Without an hour last: its place must not tell when the line came that this person may not read.
      .sort((a, b) => (b.lastAt ?? "").localeCompare(a.lastAt ?? "") || a.id.localeCompare(b.id)),
    ...(looksEverybodyUp && { everyOwner: asksEverybody && !every ? "unread" : every !== null }),
    owners: owners
      .map(({ id, name, phones, version }) => ({
        contactId: id,
        name,
        units: units.get(id) ?? [],
        phones,
        ...(lookup && { version }),
        found: found.has(id),
        ...(isSilent.has(id) && zalo?.relations?.[id] && { relation: zalo.relations[id] }),
        ...(isBuyerOnly(id) && { buyer: true as const }),
      }))
      .sort((a, b) => a.name.localeCompare(b.name, "vi") || a.contactId.localeCompare(b.contactId)),
  };
}

type OneTalk = ConversationState & { wrote: boolean; talked: boolean };
const ONE_TALK = `${CONVERSATION}, ${WROTE},
  exists (select from conversation_sides s where s.conversation_id = v.id and s.last_entry_at is not null) as talked`;
const NEWEST = `select ${ONE_TALK} from conversations v where v.contact_id = $1
                 order by (select max(s.last_entry_at) from conversation_sides s where s.conversation_id = v.id) desc nulls last, v.id`;

/** Row ZL-8a: this person was given the conversation, and it stands still because it turned out to be with a buyer. */
async function isPaused(client: DbClient, conversation: string | undefined): Promise<boolean> {
  if (!conversation) return false;
  const { rows } = await client.query("select app.conversation_set_aside($1) as paused", [
    conversation,
  ]);
  return (rows[0] as { paused: boolean | null }).paused === true;
}
const NO_REPLIES: Pick<OpenDeps, "limits" | "now"> = {
  limits: { shut: "no-key", perDay: 0 },
  now: () => new Date(),
};

/**
 * One conversation: the newest of the contact, or the one that is named; of an owner no message was exchanged with, the one
 * of the person their relation speaks of, so that the sentence and the receiver are the same person (row ZL-4). A named one
 * is found by its own id under whatever contact it stands now, so that it stays open through a merge, and with somebody
 * unknown it stands under none; `address` does not have to be that contact. Who may read it is the row rule's to say, not the
 * address's: unknown and unreadable are answered alike. `replies`: whether owners' replies are read (row ZL-6), which is off when
 * nobody says.
 */
export async function readConversation(
  client: DbClient,
  address: string | null,
  of: { conversation?: string; before?: number },
  replies: Pick<OpenDeps, "limits" | "now"> = NO_REPLIES,
): Promise<ConversationView | "forbidden" | "not-found" | "assignment-paused"> {
  const state = await readInboxState(client);
  if (!state) return "forbidden";
  const under = async (contact: string) =>
    (await client.query(NEWEST, [contact])).rows as OneTalk[];
  const found = of.conversation
    ? ((
        await client.query(`select ${ONE_TALK} from conversations v where v.id = $1`, [
          of.conversation,
        ])
      ).rows as OneTalk[])
    : address
      ? await under(address)
      : [];
  const silent = !of.conversation && found.length > 0 && !found.some((t) => t.talked);
  const relation =
    silent && address
      ? (await zaloPeopleOf(client, state, [address]))?.relations?.[address]
      : undefined;
  const talk = found.find((t) => t.id === relation?.conversationId) ?? found[0];
  if (!talk) return (await isPaused(client, of.conversation)) ? "assignment-paused" : "not-found";
  const { contactId } = talk;
  const talks = of.conversation && contactId ? await under(contactId) : found;
  const [who] = (await client.query(`${PEOPLE} where conversation_id = $1`, [talk.id]))
    .rows as People[];
  if (!who || isGone(talk, who)) return "not-found";
  const entries = (
    await client.query(
      `select ${ENTRY} from conversation_entries e
        where e.conversation_id = $1 and ($2::bigint is null or e.seq < $2) order by e.seq desc limit $3`,
      [talk.id, of.before ?? null, PAGE + 1],
    )
  ).rows as EntryRow[];
  const beside = (await client.query(`${UNITS} where conversation_id = $1`, [talk.id])).rows as {
    unit: string;
  }[];
  const ids = beside.map(({ unit }) => unit);
  const keptUnits: UnitBeside[] = await readUnitsById(client, ids);
  const where = { numberChanged: talk.numberChanged, sameAccount: talk.account === state.account };
  const closed = closedFor(where);
  const usable = talks.filter((t) => t.account === state.account && !t.numberChanged);
  const asIs = sendBlock({
    channel: state.channel.state,
    wrote: talk.wrote,
    ...where,
    foundOnAccount: usable.length > 0,
  });
  // Whether this person may write first to somebody who never wrote is for the database to say, as at the press (row ZL-5); a
  // friend whose contact was just merged is locked like anybody else.
  const open =
    asIs === "never-wrote" && !closed && (await mayGoFirst(client, talk.id)) ? null : asIs;
  const { mayFind, ...held } = open === null ? await lockOf(client, talk.id, contactId) : {};
  const block = held.lock ? "locked" : open;
  const find = contactId && endsWithLookup(block) ? await lookupOf(client, contactId) : null;
  const merged = block === null ? await mergeOf(client, talk.id) : null;
  const { sender } = senderOf(talk);
  const ofBuyer =
    sender?.claim === "unchecked" && !held.lock && (await isBuyersNumber(client, talk.id));
  const { status, waiting } = standing(
    (await client.query(`${SIDES} where conversation_id = $1`, [talk.id])).rows as SideRow[],
  );
  const [given] = (await client.query(`${GIVEN} where g.conversation_id = $1`, [talk.id]))
    .rows as Given[];
  const beingRead = (await client.query(`${UNCLEAR} where u = $1`, [talk.id])).rows.length > 0;
  const [{ both } = { both: false }] = (await client.query(BOTH_SIDES, [talk.id, contactId]))
    .rows as { both: boolean }[];
  const correctable = talk.claimed && (!contactId || held.lock?.why.startsWith("claimed"));
  return {
    id: talk.id,
    contactId,
    name: who.name,
    ...(sender && {
      sender: { ...sender, ...(mayFind && { find: true }), ...(ofBuyer && { ofBuyer }) },
    }),
    inCharge: who.inCharge,
    assignedTo: given?.assignedTo ?? null,
    assignment: given?.assignment ?? null,
    ...(given?.isBuyer && { isBuyer: true }),
    units: keptUnits.map((unit) => unit.unitCode).filter(Boolean),
    status,
    waiting,
    ...(beingRead && { beingRead: true }),
    ...(both && { bothSides: true }),
    block,
    ...held,
    ...(merged && { merged }),
    ...(correctable && { correctable: true }),
    ...(find && { find }),
    ...(closed && { closed }),
    ...(closed && usable.some((t) => t.wrote) && { wroteElsewhere: true }),
    entries: await entryViews(client, entries.slice(0, PAGE).reverse(), both),
    more: entries.length > PAGE,
    keptUnits,
    myUnits: contactId ? await readMyUnits(client, contactId) : [],
    recorded: await readRecorded(client, talk.id),
    unkept: await readUnkept(client, { id: talk.id, beside: keptUnits }, replies),
  };
}

/** Whether the number somebody unknown gave is one of a buyer in the book, and not of the contact they were saved as. */
async function isBuyersNumber(client: DbClient, conversationId: string): Promise<boolean> {
  const { rows } = await client.query(
    `select claimed_phone as phone, saved_contact::text as saved from conversations
      where id = $1 and app.messaging_claimed_is(id) = 'buyer'`,
    [conversationId],
  );
  const [said] = rows as { phone: string; saved: string | null }[];
  const holder = said && (await readNumberHolder(client, said.phone));
  return Boolean(holder) && holder !== said!.saved;
}

/** The merge to be told of above the box, until a message of ours arrived after it. A lock says its own words, so it is not asked then. */
async function mergeOf(
  client: DbClient,
  conversationId: string,
): Promise<ConversationView["merged"] | null> {
  const { rows } = await client.query("select app.messaging_merge_notice($1) as told", [
    conversationId,
  ]);
  const { told } = rows[0] as { told: { at: string; by: string; tail?: string } | null };
  return told && { ...told, at: new Date(told.at).toISOString() };
}

/**
 * Why a conversation that could be answered is locked, as migration 076 says, and what this person can do; of an open one, the
 * reminder, or that the number they gave can be looked up.
 */
async function lockOf(
  client: DbClient,
  conversationId: string,
  contactId: string | null,
): Promise<{ lock?: LockView; lateNumber?: true; mayFind?: true }> {
  const { rows } = await client.query(
    "select app.conversation_lock($1) as facts, app.allowed('unlockConversation') as unlock",
    [conversationId],
  );
  const { facts, unlock } = rows[0] as {
    facts: LockFacts | OpenFacts | null;
    unlock: string | null;
  };
  if (!facts) return {};
  if (facts.why === undefined) {
    return facts.reminder ? { lateNumber: true } : facts.find ? { mayFind: true } : {};
  }
  const lock = lockView(facts, {
    find: facts.find && (await mayLookUp(client, contactId)),
    unlock: unlock === "company",
    addNumber: contactId !== null && (await mayAddNumber(client, contactId)),
  });
  return lock ? { lock } : {};
}

async function mayGoFirst(client: DbClient, conversationId: string): Promise<boolean> {
  const { rows } = await client.query(
    "select coalesce(app.messaging_may_send($1), 'locked') = 'locked' as open",
    [conversationId],
  );
  return (rows as { open: boolean }[])[0]!.open;
}

/** Whether the person of the session may look up the numbers of this contact; of somebody at none, who may for the whole company. */
async function mayLookUp(client: DbClient, contactId: string | null): Promise<boolean> {
  const scope = await lookupScope(client);
  if (scope !== "own") return scope === "company";
  const { rows } = await client.query(
    "select $1::uuid in (select app.my_owner_contacts() union select app.my_buyer_contacts()) as may",
    [contactId],
  );
  return (rows[0] as { may: boolean | null }).may === true;
}

/** How many numbers of the owner the person of the session may look up; null when it is not theirs to do. */
async function lookupOf(
  client: DbClient,
  contactId: string,
): Promise<ConversationView["find"] | null> {
  if (!(await mayLookUp(client, contactId))) return null;
  const [owner] = await readContactBriefs(client, [contactId]);
  return {
    phones: (await readContactPhones(client, contactId)).length,
    version: owner?.version ?? 0,
  };
}

export async function readEntry(client: DbClient, where: string, values: unknown[]) {
  const { rows } = await client.query(
    `select ${ENTRY} from conversation_entries e where ${where}`,
    values,
  );
  return (await entryViews(client, rows as EntryRow[], false))[0] ?? null;
}

/** One line as the inbox shows it; null for whoever does not read it. */
export const readLine = (client: DbClient, entryId: string): Promise<EntryView | null> =>
  readEntry(client, "e.id = $1", [entryId]);

export type Written = { requestId: string; text: string };

/**
 * Whether these are the words of a message with units, or words in the place of one (row ZL-8, AC-3). Such a message goes again only
 * through its own door, which reads the units anew: as plain words nobody would ask whether they are still so. A press that is stored
 * is never one of them.
 */
async function hasUnits(
  client: DbClient,
  conversationId: string,
  { requestId, text, again }: Written & { again?: string },
): Promise<boolean> {
  const { rowCount } = await client.query(
    `select from conversation_entries e
      where e.conversation_id = $1 and e.kind = 'out' and (e.text = $2 or e.id = $3)
        and exists (select from conversation_cards c where c.entry_id = e.id and c.for_buyer)
        and not exists (select from conversation_entries p where p.request_id = $4)
      limit 1`,
    [conversationId, text, again ?? null, requestId],
  );
  return rowCount === 1;
}

/**
 * The message as stored, with the task that takes it away. In no conversation nothing new can be placed: a press that was
 * stored before, in one that cannot be read any more, answers with its task alone.
 */
export async function placeMessage(
  client: DbClient,
  conversationId: string | null,
  { requestId, text, ...about }: Written & { listingId?: string; again?: string },
): Promise<
  { entry: EntryView | null; taskId: string } | "forbidden" | "conflict" | { refused: PlaceRefusal }
> {
  // A line this person does not read is no line of theirs to send again: answered as one that is nowhere (row ZL-8a).
  if (about.again !== undefined) {
    const read = await client.query(
      "select 1 from conversation_entries where id = $1 and conversation_id = $2",
      [about.again, conversationId],
    );
    if (read.rows.length === 0) return "forbidden";
  }
  if (
    conversationId !== null &&
    (await hasUnits(client, conversationId, { requestId, text, ...about }))
  )
    return { refused: "has-units" };
  const placed = await placeTask(client, {
    kind: "send-text",
    conversationId,
    text,
    requestId,
    ...about,
  });
  if (!placed.placed) return placed.why === "not-allowed" ? "forbidden" : { refused: placed.why };
  if (conversationId === null) return { entry: null, taskId: placed.taskId };
  // The same request id used for another conversation is a mistake of the caller, not a message of this one.
  const entry = await readEntry(client, "e.id = $1 and e.conversation_id = $2", [
    placed.entryId,
    conversationId,
  ]);
  return entry ? { entry, taskId: placed.taskId } : "conflict";
}

/**
 * What became of presses of this person whose answers were lost: those that are stored, with their tasks. Only read: nothing is placed.
 * The message comes with it while this person can read it.
 */
export async function readStored(
  client: DbClient,
  requestIds: readonly string[],
): Promise<{ requestId: string; taskId: string; entry: EntryView | null }[]> {
  const { rows } = await client.query(
    `select request_id::text as "requestId", task_id::text as "taskId", entry_id::text as "entryId"
       from app.messaging_stored($1::uuid[])`,
    [requestIds],
  );
  const stored = rows as { requestId: string; taskId: string; entryId: string | null }[];
  const { rows: written } = await client.query(
    `select ${ENTRY} from conversation_entries e where e.id = any ($1::uuid[])`,
    [stored.map(({ entryId }) => entryId)],
  );
  const entries = await entryViews(client, written as EntryRow[], false);
  return stored.map(({ entryId, ...press }) => ({
    ...press,
    entry: entries.find(({ id }) => id === entryId) ?? null,
  }));
}

export async function sendMessage(
  client: DbClient,
  conversationId: string,
  written: Written & { listingId?: string; again?: string },
): Promise<EntryView | "forbidden" | "conflict" | { refused: PlaceRefusal }> {
  const placed = await placeMessage(client, conversationId, written);
  if (typeof placed !== "object" || "refused" in placed) return placed;
  return placed.entry ?? "conflict";
}

export async function addNote(
  client: DbClient,
  who: { userId: string; companyId: string },
  conversationId: string,
  { requestId, text }: Written,
): Promise<EntryView | "conflict" | "not-found"> {
  const readable = await client.query("select 1 from conversations where id = $1", [
    conversationId,
  ]);
  if (readable.rows.length === 0) return "not-found";
  await client.query(
    `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, request_id)
     values ($1, $2, 'note', $3, $4, $5, $6) on conflict (company_id, request_id) do nothing`,
    [
      who.companyId,
      conversationId,
      who.userId,
      (await sessionMemberName(client)) ?? "—",
      text,
      requestId,
    ],
  );
  return (
    (await readEntry(
      client,
      "e.request_id = $1 and e.conversation_id = $2 and e.kind = 'note' and e.author_user_id = $3",
      [requestId, conversationId, who.userId],
    )) ?? "conflict"
  );
}

/**
 * Done only covers what the person has seen, on every side they read or on none: a message that came since on one of them keeps
 * all of them open. The conversation is held first, as everything that writes a line does.
 */
export async function markConversation(
  client: DbClient,
  conversationId: string,
  { status, seenSeq }: { status: "open" | "done"; seenSeq: number },
): Promise<{ status: "open" | "done" } | "conflict" | "not-found"> {
  const held = await client.query("select 1 from conversations where id = $1 for no key update", [
    conversationId,
  ]);
  if (held.rows.length === 0) return "not-found";
  const changed = await client.query(
    `update conversation_sides set status = $2
      where conversation_id = $1
        and ($2 = 'open' or not exists (select 1 from conversation_sides s
                                         where s.conversation_id = $1 and coalesce(s.last_in_seq, 0) > $3))`,
    [conversationId, status, seenSeq],
  );
  return changed.rowCount ? { status } : "conflict";
}

/** Says which side a line belongs to that the machine could not place, or puts right what somebody said before. */
export async function setEntrySide(
  client: DbClient,
  conversationId: string,
  entryId: string,
  side: "list" | "buyer",
): Promise<{ side: "list" | "buyer" } | "forbidden" | "not-found" | { refused: "not-unclear" }> {
  const { rows: here } = await client.query(
    "select 1 from conversation_entries where id = $1 and conversation_id = $2",
    [entryId, conversationId],
  );
  const { rows } = await client.query(
    "select app.allowed('setEntrySide') = 'company' as may, case when $3 then app.messaging_set_entry_side($1, $2) end as said",
    [entryId, side, here.length > 0],
  );
  const { may, said } = rows[0] as {
    may: boolean | null;
    said: "set" | "not-found" | "not-allowed" | "not-unclear" | null;
  };
  if (!may || said === "not-allowed") return "forbidden";
  if (said === "not-unclear") return { refused: said };
  return said === "set" ? { side } : "not-found";
}

/** Looks up the number a conversation still has to be checked by. */
export async function findForConversation(
  client: DbClient,
  { requestId, conversationId }: { requestId: string; conversationId: string },
): Promise<LookupPlaced | { refused: PlaceRefusal } | "forbidden"> {
  const placed = await placeTask(client, {
    kind: "find-user",
    conversationId,
    card: false,
    requestId,
  });
  if (placed.placed) return lookupPlaced(placed);
  return placed.why === "not-allowed" ? "forbidden" : { refused: placed.why };
}

/** Looks one number of an owner up, by its place among the owner's numbers: no number comes in or goes out. */
export async function findOwner(
  client: DbClient,
  { requestId, contactId, phone }: { requestId: string; contactId: string; phone: number },
): Promise<LookupPlaced | { found: true } | { refused: PlaceRefusal } | "forbidden"> {
  const state = await readInboxState(client);
  const numbers = await readContactPhones(client, contactId);
  const number = numbers[phone];
  if (!state || !number) return "forbidden";
  // Which number a conversation came from is not kept, so it answers only for an owner with a single one.
  if (numbers.length === 1) {
    const { rows } = await client.query(
      "select 1 from conversations where contact_id = $1 and account = $2 and phone_changed_at is null limit 1",
      [contactId, state.account],
    );
    if (rows.length) return { found: true };
  }
  const placed = await placeTask(client, {
    kind: "find-user",
    phone: number,
    contactId,
    card: false,
    requestId,
  });
  if (placed.placed) return lookupPlaced(placed);
  return placed.why === "not-allowed" ? "forbidden" : { refused: placed.why };
}
