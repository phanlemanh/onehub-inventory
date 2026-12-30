// Messages from the rows of Today (row ZL-5, decision 0104), read under the row rules: the person of the session asks only about
// units they keep, and only a list agent has a Today: to every other role that may read conversations it is not found, while
// 403 stays the word of the permission table. The mark is worked out here at every reading, by markOf alone.
import { readContactBriefs } from "@/modules/contacts/server";
import type { DbClient } from "@/modules/identity/server";
import { hasToday } from "@/modules/listings";
import {
  keepsListing,
  readKeptUnits,
  readOwnerIds,
  readRoundStarts,
  readToday,
} from "@/modules/listings/server";
import type { Role } from "@/generated/ontology";

import { byCertainty } from "./certainty";
import {
  askedSince,
  markOf,
  type Ask,
  type AskMark,
  type AsksView,
  type AskSent,
  type AskView,
  type NextTasks,
  type TasksView,
  type NotOwner,
  type Reply,
  type Talk,
} from "./ask";
import type { ChannelState, SendBlock } from "./conversation";
import { placeMessage, readConversation, readStored, type Written } from "./conversation-store";
import { readTalksOf, zaloPeopleOf } from "./relation-store";
import { readInboxState, type InboxState, type PlaceRefusal } from "./tasks";

/** The last messages the drawer shows above its box. */
const SHOWN = 20;

async function rolesOf(client: DbClient): Promise<readonly Role[]> {
  const { rows } = await client.query("select app.member_roles() as roles");
  return (rows[0] as { roles: Role[] | null } | undefined)?.roles ?? [];
}

type AskRow = {
  id: string;
  listing: string;
  talk: string;
  contactId: string;
  seq: string;
  at: Date;
  delivery: Ask["delivery"];
  why: Ask["why"] | null;
};
const ASKS = `
  select e.id::text as id, e.listing_id::text as listing, v.id::text as talk, v.contact_id::text as "contactId",
         e.seq::text as seq, e.wrote_at as at, e.delivery, e.why
    from conversation_entries e join conversations v on v.id = e.conversation_id
   where e.kind = 'out' and e.listing_id = any ($1::uuid[]) and v.contact_id is not null
   order by e.seq`;

/**
 * Why it is not certain that the owner writes in a conversation, as app.messaging_unsure answers it; null: certain, or open. The
 * reason a lock names may be a change of the number or the account, which says nothing of the person: ask for `unsure`, never for
 * `why`. «offset 0»: asked once a conversation, however often it is read.
 */
const UNSURE = (talk: string) => `
  cross join lateral (select app.conversation_lock(${talk}.id) ->> 'unsure' as unsure offset 0) k`;

type ReplyRow = {
  contactId: string;
  seq: string;
  at: Date;
  body: Reply["body"];
  text: string | null;
};
/**
 * The conversations whose words answer a question that was put in conversation `v`. They may stand in another conversation than the
 * question, when the brokerage changed its account since. Not everybody under a contact is its owner: where that is not certain the
 * words answer nothing. Whoever was asked was certain at the press, and as long as nobody is certain now their answer stays, unless
 * what came after is about them: a merge is not, nor a number of the owner that was corrected, nor a call that named them. Once
 * somebody else is certain, by a number that stands or by a call, whoever was asked and is not was the wrong person.
 */
export const ANSWERERS = `
  select a.id
    from (select o.id, k.unsure, bool_or(k.unsure is null) over () as known
            from conversations o ${UNSURE("o")}
           where o.contact_id = v.contact_id) a
   where a.unsure is null or (a.id = v.id and not a.known and (
           a.unsure like 'merged%'
           or a.unsure = 'number-changed'
           or (a.unsure = 'claimed-other-person'
               and exists (select from conversation_entries c where c.conversation_id = a.id and c.kind = 'confirm'))))`;
/**
 * For each question, the newest words of its owner that came after it, and none that a team lead placed with the buying: whoever
 * keeps the unit and looks after the buyer reads those too. `seq` counts over all the conversations of the owner.
 */
const REPLIES = `
  select v.contact_id::text as "contactId", r.seq::text as seq, r.wrote_at as at, r.body, r.text
    from conversation_entries e join conversations v on v.id = e.conversation_id
   cross join lateral (
     select i.seq, i.wrote_at, i.body, i.text from conversation_entries i
      where i.conversation_id in (${ANSWERERS})
        and i.kind = 'in' and i.transaction_side <> 'buyer' and i.seq > e.seq and i.wrote_at > e.wrote_at
      order by i.wrote_at desc, i.seq desc limit 1) r
   where e.id = any ($1::uuid[])`;

/** Of the people these questions were put to, whose words wait for a team lead to say which side they belong to. */
const HELD = `
  select distinct v.contact_id::text as id
    from conversation_entries e join conversations v on v.id = e.conversation_id
   where e.id = any ($1::uuid[])
     and v.contact_id in (select h.contact_id from conversations h where h.id in (select app.messaging_unclear()))
     and exists (select from (${ANSWERERS}) h where h.id in (select app.messaging_unclear()))`;

type Asked = Ask & { id: string };
type Unit = { listingId: string; ownerContactIds: string[] };

/** The questions of the present round about each of these units; a unit nobody was asked about is not in the answer. */
async function readRounds(
  client: DbClient,
  units: readonly Unit[],
): Promise<Map<string, { asks: Asked[]; start: string | null }>> {
  const rows = (await client.query(ASKS, [units.map((unit) => unit.listingId)])).rows as AskRow[];
  const names = new Map(
    (await readContactBriefs(client, [...new Set(rows.map((row) => row.contactId))])).map(
      ({ id, name }) => [id, name] as const,
    ),
  );
  const starts = await readRoundStarts(client, [...new Set(rows.map((row) => row.listing))]);
  const rounds = new Map<string, { asks: Asked[]; start: string | null }>();
  for (const [listing, start] of starts) {
    // Whoever is no longer an owner of the unit answers for it no more.
    const owners = units.find((unit) => unit.listingId === listing)?.ownerContactIds ?? [];
    const asks = rows
      .filter(
        (row) =>
          row.listing === listing && owners.includes(row.contactId) && names.has(row.contactId),
      )
      .map(({ id, contactId, seq, at, delivery, why }) => ({
        id,
        contactId,
        name: names.get(contactId)!,
        seq: Number(seq),
        at: at.toISOString(),
        delivery,
        ...(why && { why }),
      }));
    const since = askedSince(asks, start) as Asked[];
    if (since.length > 0) rounds.set(listing, { asks: since, start });
  }
  return rounds;
}

/** Presses whose answers were lost; without one nothing is asked of the database. */
type Lost = { press?: string[] | undefined };
async function storedOf(client: DbClient, { press = [] }: Lost) {
  return press.length > 0 ? { stored: await readStored(client, press) } : {};
}

export async function readAsks(
  client: DbClient,
  lost: Lost = {},
): Promise<AsksView | "forbidden" | "not-found"> {
  if (!hasToday(await rolesOf(client))) return "not-found";
  const units = await readKeptUnits(client);
  // Reading the channel says that somebody is looking, and the service then asks every second. Whoever keeps no unit has nothing to
  // ask about and nothing to wait for, unless a press of theirs is still on its way.
  if (units.length === 0 && !lost.press?.length) return { zalo: null, reach: [], marks: {} };
  const state = await readInboxState(client);
  if (!state) return "forbidden";
  const rounds = await readRounds(client, units);
  const asked = [...rounds.values()].flatMap(({ asks }) => asks.map((ask) => ask.id));
  const replies = ((await client.query(REPLIES, [asked])).rows as ReplyRow[]).map(
    ({ contactId, seq, at, body, text }): Reply => ({
      contactId,
      seq: Number(seq),
      wroteAt: at.toISOString(),
      body,
      ...(text !== null && { text }),
    }),
  );
  const held = await client.query(HELD, [asked]);
  const heldOf = new Set((held.rows as { id: string }[]).map(({ id }) => id));
  const { state: channel } = state.channel;
  const zalo = channel === "not-connected" ? null : channel;
  const briefs = zalo
    ? await readContactBriefs(client, [...new Set(units.flatMap((unit) => unit.ownerContactIds))])
    : [];
  const numbered = new Set(briefs.filter(({ phones }) => phones > 0).map(({ id }) => id));
  const marks: Record<string, AskMark> = {};
  for (const { listingId, ownerContactIds } of units) {
    const round = rounds.get(listingId);
    const mark = round && markOf(round.asks, replies, round.start, ownerContactIds.length, heldOf);
    if (mark) marks[listingId] = mark;
  }
  return {
    zalo,
    reach: units
      .filter((unit) => unit.ownerContactIds.some((id) => numbered.has(id)))
      .map((unit) => unit.listingId),
    marks,
    ...(await storedOf(client, lost)),
  };
}

type Refusal = Exclude<SendBlock, "lost" | "expired" | "not-connected"> | "unit-moved";

/** The last lookup of the person of conversation `v` said they are a friend, as the database asks at the press (migration 079). */
const FRIEND = `exists (select from messaging_relations r
                         where r.conversation_id = v.id and r.relation = 'friend' and r.found_at >= r.looked_at)`;

/**
 * The conversation a question to this owner goes into. An owner with two numbers may be two people on the network: first whoever is
 * certainly the owner, as a record chooses too, for whoever is not may have written last; then the account connected now, the one
 * who can be written to, the one who wrote and a friend. It is chosen when a drawer opens, and never at a press.
 */
async function talkWith(
  client: DbClient,
  contactId: string,
  { account }: InboxState,
  replies?: Parameters<typeof readConversation>[3],
) {
  const { rows } = await client.query(
    `select v.id::text as chosen from conversations v ${UNSURE("v")} where v.contact_id = $1
      order by ${byCertainty("k.unsure")}, (v.account is not distinct from $2 and v.phone_changed_at is null) desc,
               (app.messaging_wrote(v.id) or ${FRIEND}) desc,
               not app.messaging_wrote(v.id), ${FRIEND} desc,
               (select max(s.last_entry_at) from conversation_sides s where s.conversation_id = v.id) desc nulls last, v.id limit 1`,
    [contactId, account],
  );
  const chosen = (rows as { chosen: string }[])[0]?.chosen;
  return chosen ? readTalk(client, contactId, chosen, replies) : "not-found";
}

/** The conversation the drawer shows: what is read and what is sent stay with it, as long as it is one of this owner's. */
async function talkShown(
  client: DbClient,
  contactId: string,
  conversationId: string,
  replies?: Parameters<typeof readConversation>[3],
) {
  const { rows } = await client.query(
    "select 1 as theirs from conversations where id = $1 and contact_id = $2",
    [conversationId, contactId],
  );
  return rows.length > 0 ? readTalk(client, contactId, conversationId, replies) : "not-found";
}

/** It was there a moment ago: whoever lost it meanwhile has no conversation here, whatever the reason. */
async function readTalk(
  client: DbClient,
  contactId: string,
  conversation: string,
  replies: Parameters<typeof readConversation>[3],
) {
  const talk = await readConversation(client, contactId, { conversation }, replies);
  return talk === "assignment-paused" ? "not-found" : talk;
}

/** What a press would be answered now. The database knows only that the channel is not ready; its state says what to call that. */
async function maySend(
  client: DbClient,
  conversationId: string,
  listingId: string,
  { state }: ChannelState,
): Promise<{ block: AskView["talk"]["block"] | "not-allowed"; opens: boolean }> {
  const { rows } = await client.query(
    `select app.messaging_may_send($1, $2) as why, app.messaging_wrote(v.id) or ${FRIEND} as opens
       from conversations v where v.id = $1`,
    [conversationId, listingId],
  );
  const { why, opens } = rows[0] as { why: Refusal | "offline" | "not-allowed"; opens: boolean };
  if (why !== "offline") return { block: why, opens };
  return { block: state === "connected" ? "lost" : state, opens };
}

/** One unit and one of its owners, for its keeper alone: a unit somebody else keeps is no unit here. */
export async function readAsk(
  client: DbClient,
  listingId: string,
  { owner, talk: shown, press }: { owner?: string | undefined; talk?: string | undefined } & Lost,
  /** Whether owners' replies are read (row ZL-6), as `readConversation` asks. */
  replies?: Parameters<typeof readConversation>[3],
): Promise<AskView | NotOwner | "forbidden" | "not-found"> {
  if (!hasToday(await rolesOf(client))) return "not-found";
  const state = await readInboxState(client);
  if (!state) return "forbidden";
  const units = await readKeptUnits(client);
  const unit = units.find((of) => of.listingId === listingId);
  if (!unit)
    return (await keepsListing(client, listingId))
      ? { refused: "not-owner", owners: [] }
      : "not-found";
  const owners = (await readContactBriefs(client, unit.ownerContactIds))
    .filter(({ phones }) => phones > 0)
    .map(({ id, name }) => ({ contactId: id, name }))
    .sort((a, b) => a.name.localeCompare(b.name, "vi") || a.contactId.localeCompare(b.contactId));
  const chosen = owner ? owners.find((of) => of.contactId === owner) : owners[0];
  if (!chosen)
    return {
      refused: owner && unit.ownerContactIds.includes(owner) ? "no-number" : "not-owner",
      owners,
    };
  const { contactId } = chosen;

  const found = shown
    ? await talkShown(client, contactId, shown, replies)
    : await talkWith(client, contactId, state, replies);
  if (found === "forbidden") return found;
  const { channel } = state;
  // The conversation on the screen is not this owner's any more: it is closed, and nobody else is put in its place.
  const none: SendBlock = shown ? "locked" : "never-wrote";
  const { block, opens } =
    found === "not-found"
      ? { block: channel.state === "connected" ? none : channel.state, opens: false }
      : await maySend(client, found.id, listingId, channel);
  if (block === "not-allowed") return "forbidden";
  const away = block === "lost" || block === "expired";
  const talk: AskView["talk"] =
    found === "not-found"
      ? { conversationId: null, entries: [], block }
      : {
          conversationId: found.id,
          entries: found.entries.slice(-SHOWN),
          block,
          replies: { keptUnits: found.keptUnits, recorded: found.recorded, unkept: found.unkept },
          ...(away && opens && !found.closed && { waits: true }),
          ...(found.lock && { lock: found.lock }),
          ...(found.lateNumber && { lateNumber: true }),
          ...(found.closed && { closed: found.closed }),
          ...(found.wroteElsewhere && { wroteElsewhere: true }),
          ...(found.find && { find: found.find }),
        };

  const rounds = await readRounds(client, units);
  const asked = (listing: string) =>
    (rounds.get(listing)?.asks ?? []).filter((ask) => ask.contactId === contactId);
  const last = asked(listingId).at(-1);
  const failed =
    last && (last.delivery === "not-sent" || last.delivery === "unclear")
      ? { delivery: last.delivery, ...(last.why && { why: last.why }) }
      : null;
  const text = failed && (await textOf(client, last!.id));
  return {
    owners,
    contactId,
    channel,
    talk,
    shared: units.some(
      (of) =>
        of.listingId !== listingId &&
        asked(of.listingId).some((ask) => ask.delivery !== "not-sent"),
    ),
    ...(failed && text && { last: { text, ...failed } }),
    zalo: await zaloPeopleOf(client, state, [contactId]),
    ...(await storedOf(client, { press })),
  };
}

const textOf = async (client: DbClient, id: string) =>
  (
    (await client.query("select text from conversation_entries where id = $1", [id])).rows[0] as
      { text: string | null } | undefined
  )?.text ?? null;

/**
 * The answer to a press was lost, and the drawer has gone to another conversation of this owner since: the message that is stored, when
 * it is this very question, with the same words about the same unit. The same id for anything else is a mistake of the caller.
 */
async function askedBefore(
  client: DbClient,
  listingId: string,
  { requestId, contactId, text }: Written & { contactId: string },
): Promise<AskSent | null> {
  const [stored] = await readStored(client, [requestId]);
  if (!stored?.entry) return null;
  const { rows } = await client.query(
    `select 1 as same from conversation_entries e join conversations v on v.id = e.conversation_id
      where e.id = $1 and e.listing_id = $2 and e.text = $3 and v.contact_id = $4`,
    [stored.entry.id, listingId, text, contactId],
  );
  return rows.length > 0 ? { entry: stored.entry, taskId: stored.taskId, elsewhere: true } : null;
}

/**
 * One press, one message, one owner, in the conversation the person had before them: somebody else behind another number of the owner
 * may have written since, and nothing is chosen here. Whether it may go is the database's to say, in the same lock as the unit is
 * asked. It looks for the press before it looks for a reason, so it is asked even when the conversation cannot be read any more: a
 * message that was stored before the unit went to somebody else must not be called one that never went.
 */
export async function sendAsk(
  client: DbClient,
  listingId: string,
  {
    contactId,
    conversationId,
    ...written
  }: Written & { contactId: string; conversationId: string },
): Promise<
  AskSent | "forbidden" | "not-found" | "conflict" | { refused: PlaceRefusal | "not-owner" }
> {
  if (!hasToday(await rolesOf(client))) return "not-found";
  const state = await readInboxState(client);
  const talk = state ? await talkShown(client, contactId, conversationId) : "forbidden";
  if (talk === "forbidden") return talk;
  const readable = talk !== "not-found";
  const placed = await placeMessage(client, readable ? talk.id : null, { ...written, listingId });
  if (placed === "conflict")
    return (await askedBefore(client, listingId, { contactId, ...written })) ?? placed;
  const refused = typeof placed === "object" && "refused" in placed ? placed.refused : null;
  if (typeof placed === "object" && refused === null) return placed;
  if (readable && refused !== "unit-moved") return placed;
  // The database says one word for a unit that went and for an owner who left it.
  if (!(await keepsListing(client, listingId))) return { refused: "unit-moved" };
  if (!(await readOwnerIds(client, listingId)).includes(contactId)) return { refused: "not-owner" };
  return readable ? placed : { refused: "never-wrote" };
}

/** The tasks of Today by owner; none for whoever has no Today. Today's own rule says them: there is no second one. */
export async function readNextTasks(
  client: DbClient,
  userId: string,
  now: Date,
): Promise<TasksView> {
  if (!hasToday(await rolesOf(client))) return { tasks: {}, keeps: false };
  const { queue } = await readToday(client, userId, now);
  const units = new Map((await readKeptUnits(client)).map((unit) => [unit.listingId, unit]));
  const due = [
    ...queue.items.map(({ listing }) => ({ id: listing.id, task: "price" as const })),
    ...(queue.reminders?.items ?? []).map(({ listing }) => ({
      id: listing.id,
      task: "waiting" as const,
    })),
  ];
  const tasks: NextTasks = {};
  for (const { id, task } of due) {
    const unit = units.get(id);
    for (const owner of unit?.ownerContactIds ?? [])
      tasks[owner] = [...(tasks[owner] ?? []), { listingId: id, unitCode: unit!.unitCode, task }];
  }
  return { tasks, keeps: units.size > 0 };
}

/**
 * The conversations a record opens: with the owners of a unit, or with one contact. For whoever keeps a unit of the owner, and
 * for a team lead; a company admin and somebody a conversation was given to go through the inbox. Nothing for anybody else.
 */
export async function readTalks(
  client: DbClient,
  of: { listing: string } | { contact: string },
): Promise<{ talks: Talk[] }> {
  const roles = await rolesOf(client);
  const lead = roles.includes("TeamLead");
  if (!lead && !hasToday(roles)) return { talks: [] };
  const state = await readInboxState(client);
  if (!state || state.channel.state === "not-connected") return { talks: [] };
  const named = "contact" in of ? [of.contact] : await readOwnerIds(client, of.listing);
  const mine = lead
    ? null
    : new Set(
        (await readKeptUnits(client))
          .filter((unit) => "contact" in of || unit.listingId === of.listing)
          .flatMap((unit) => unit.ownerContactIds),
      );
  const contacts = named.filter((id) => mine === null || mine.has(id));
  if (contacts.length === 0) return { talks: [] };
  const found = await readTalksOf(client, contacts);
  return {
    talks: Object.entries(found).map(([contactId, conversationId]) => ({
      contactId,
      conversationId,
    })),
  };
}
