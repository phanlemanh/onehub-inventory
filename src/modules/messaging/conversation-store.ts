// The conversations of the person of the session (row ZL-2), read and changed under the row rules: who keeps a unit of the
// owner. A message that goes out is written by placeTask alone; here a person adds notes and marks a conversation done.
import { readContactBriefs, readContactPhones } from "@/modules/contacts/server";
import { sessionMemberName, type DbClient } from "@/modules/identity/server";
import { readKeptUnits, type KeptUnit } from "@/modules/listings/server";

import {
  closedFor,
  isWaiting,
  sendBlock,
  type ConversationView,
  type EntryView,
  type InboxView,
  type NotSentReason,
} from "./conversation";
import { zaloPeopleOf } from "./relation-store";
import { type OpenDeps, readRecorded, readUnkept } from "./reply/store";
import { placeTask, readInboxState, type PlaceRefusal } from "./tasks";

const PAGE = 50;

type EntryRow = {
  id: string;
  seq: string;
  kind: EntryView["kind"];
  body: Extract<EntryView, { kind: "in" }>["body"];
  text: string | null;
  cut: boolean;
  author: string | null;
  at: Date;
  delivery: Extract<EntryView, { kind: "out" }>["delivery"];
  why: NotSentReason | null;
};
const ENTRY = `e.id::text as id, e.seq::text as seq, e.kind, e.body, e.text, e.cut, e.author_name as author,
               e.wrote_at as at, e.delivery, e.why`;

function entryView(row: EntryRow): EntryView {
  const base = { id: row.id, seq: Number(row.seq) };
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
  const written = { ...base, text: row.text!, author: row.author!, at };
  if (row.kind === "note") return { ...written, kind: "note" };
  return { ...written, kind: "out", delivery: row.delivery, ...(row.why && { why: row.why }) };
}

type ConversationState = {
  id: string;
  contactId: string;
  status: "open" | "done";
  account: string;
  lastInSeq: string | null;
  lastDeliveredSeq: string | null;
  lastAt: Date | null;
  numberChanged: boolean;
};
const CONVERSATION = `v.id::text as id, v.contact_id::text as "contactId", v.status, v.account, v.last_in_seq::text as "lastInSeq",
                      v.last_delivered_seq::text as "lastDeliveredSeq", v.last_entry_at as "lastAt",
                      v.phone_changed_at is not null as "numberChanged"`;
const place = (seq: string | null) => (seq === null ? null : Number(seq));
const waiting = (row: ConversationState) =>
  isWaiting({
    status: row.status,
    lastInSeq: place(row.lastInSeq),
    lastDeliveredSeq: place(row.lastDeliveredSeq),
  });

export async function readInbox(client: DbClient): Promise<InboxView | "forbidden"> {
  const state = await readInboxState(client);
  if (!state) return "forbidden";
  const units = new Map<string, string[]>();
  for (const unit of await readKeptUnits(client))
    for (const id of unit.ownerContactIds)
      units.set(id, [...(units.get(id) ?? []), unit.unitCode].filter(Boolean));
  const owners = await readContactBriefs(client, [...units.keys()]);
  const names = new Map(owners.map((owner) => [owner.id, owner.name]));

  const talks = (await client.query(`select ${CONVERSATION} from conversations v`))
    .rows as ConversationState[];
  const last = new Map(
    (
      (
        await client.query(
          `select v.id::text as talk, last.* from conversations v
             cross join lateral (select ${ENTRY} from conversation_entries e
                                  where e.conversation_id = v.id and e.kind <> 'note' order by e.seq desc limit 1) last`,
        )
      ).rows as (EntryRow & { talk: string })[]
    ).map((row) => [row.talk, entryView(row)]),
  );
  const found = new Set(
    talks.filter((t) => t.account === state.account && !t.numberChanged).map((t) => t.contactId),
  );
  // Who has written, or was written to, is answered in their conversation: an invitation is for the others.
  const spokenWith = new Set(talks.filter((t) => t.lastAt).map((t) => t.contactId));
  const silent = owners.map((owner) => owner.id).filter((id) => !spokenWith.has(id));
  const people = await zaloPeopleOf(client, state, silent);
  return {
    channel: state.channel,
    ...(state.gap && { gap: state.gap }),
    held: state.held,
    dayHasRoom: state.room["find-user"],
    ...(people && { offer: people.offer }),
    conversations: talks
      .flatMap((talk) => {
        const entry = last.get(talk.id);
        const name = names.get(talk.contactId);
        if (!entry || !talk.lastAt || name === undefined) return [];
        return {
          id: talk.id,
          contactId: talk.contactId,
          name,
          units: units.get(talk.contactId) ?? [],
          status: talk.status,
          waiting: waiting(talk),
          last: entry,
          lastAt: talk.lastAt.toISOString(),
        };
      })
      .sort((a, b) => b.lastAt.localeCompare(a.lastAt) || a.id.localeCompare(b.id)),
    owners: owners
      .map(({ id, name, phones }) => ({
        contactId: id,
        name,
        units: units.get(id) ?? [],
        phones,
        found: found.has(id),
        ...(people?.relations?.[id] && { relation: people.relations[id] }),
      }))
      .sort((a, b) => a.name.localeCompare(b.name, "vi") || a.contactId.localeCompare(b.contactId)),
  };
}

/**
 * One conversation: the newest of the contact, or the one that is named; of an owner no message was exchanged with, the one
 * of the person their relation speaks of, so that the sentence and the receiver are the same person (row ZL-4). A named one
 * is found by its own id under whatever contact it stands now, so that it stays open through a merge; `contactId` does not
 * have to be that contact. Who may read it is the row rule's to say, not the address's: unknown and unreadable are answered
 * alike.
 */
export async function readConversation(
  client: DbClient,
  contactId: string,
  of: { conversation?: string; before?: number },
  replies: Pick<OpenDeps, "limits" | "now">,
): Promise<ConversationView | "forbidden" | "not-found"> {
  const state = await readInboxState(client);
  if (!state) return "forbidden";
  const talks = (
    await client.query(
      `select ${CONVERSATION} from conversations v where v.contact_id = $1 order by v.last_entry_at desc nulls last, v.id`,
      [contactId],
    )
  ).rows as ConversationState[];
  const silent = talks.length > 0 && !talks.some((t) => t.lastAt);
  const relation = silent
    ? (await zaloPeopleOf(client, state, [contactId]))?.relations?.[contactId]
    : undefined;
  const named = (id: string | undefined) => talks.find((t) => t.id === id);
  const talk = of.conversation
    ? named(of.conversation)
    : (named(relation?.conversationId) ?? talks[0]);
  if (!talk && of.conversation) {
    const { rows } = await client.query(
      "select contact_id from conversations where id = $1 and contact_id <> $2",
      [of.conversation, contactId],
    );
    const kept = (rows as { contact_id: string }[])[0]?.contact_id;
    if (kept) return readConversation(client, kept, of, replies);
  }
  const [owner] = await readContactBriefs(client, [contactId]);
  if (!talk || !owner) return "not-found";
  const entries = (
    await client.query(
      `select ${ENTRY} from conversation_entries e
        where e.conversation_id = $1 and ($2::bigint is null or e.seq < $2) order by e.seq desc limit $3`,
      [talk.id, of.before ?? null, PAGE + 1],
    )
  ).rows as EntryRow[];
  const keptUnits: KeptUnit[] = (await readKeptUnits(client, [contactId])).map(
    ({ listingId, unitCode, status, listPrice, lastConfirmedAt }) => ({
      listingId,
      unitCode,
      status,
      listPrice,
      lastConfirmedAt,
    }),
  );
  const where = { numberChanged: talk.numberChanged, sameAccount: talk.account === state.account };
  const closed = closedFor(where);
  const usable = talks.filter((t) => t.account === state.account && !t.numberChanged);
  return {
    id: talk.id,
    contactId,
    name: owner.name,
    units: keptUnits.map((unit) => unit.unitCode).filter(Boolean),
    status: talk.status,
    waiting: waiting(talk),
    block: sendBlock({
      channel: state.channel.state,
      wrote: talk.lastInSeq !== null,
      ...where,
      foundOnAccount: usable.length > 0,
    }),
    ...(closed && { closed }),
    ...(closed && usable.some((t) => t.lastInSeq !== null) && { wroteElsewhere: true }),
    entries: entries.slice(0, PAGE).reverse().map(entryView),
    more: entries.length > PAGE,
    keptUnits,
    recorded: await readRecorded(client, talk.id),
    unkept: await readUnkept(client, { id: talk.id, contactId }, replies),
  };
}

async function readEntry(client: DbClient, where: string, values: unknown[]) {
  const { rows } = await client.query(
    `select ${ENTRY} from conversation_entries e where ${where}`,
    values,
  );
  return rows[0] ? entryView(rows[0] as EntryRow) : null;
}

export type Written = { requestId: string; text: string };

export async function sendMessage(
  client: DbClient,
  conversationId: string,
  { requestId, text }: Written,
): Promise<EntryView | "forbidden" | "conflict" | { refused: PlaceRefusal }> {
  const placed = await placeTask(client, { kind: "send-text", conversationId, text, requestId });
  if (!placed.placed) return placed.why === "not-allowed" ? "forbidden" : { refused: placed.why };
  // The same request id used for another conversation is a mistake of the caller, not a message of this one.
  return (
    (await readEntry(client, "e.id = $1 and e.conversation_id = $2", [
      placed.entryId,
      conversationId,
    ])) ?? "conflict"
  );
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

/** Done only covers what the person has seen: a message that came since keeps the conversation open. */
export async function markConversation(
  client: DbClient,
  conversationId: string,
  { status, seenSeq }: { status: "open" | "done"; seenSeq: number },
): Promise<{ status: "open" | "done" } | "conflict" | "not-found"> {
  const changed = await client.query(
    `update conversations set status = $2
      where id = $1 and ($2 = 'open' or coalesce(last_in_seq, 0) <= $3)`,
    [conversationId, status, seenSeq],
  );
  if (changed.rowCount) return { status };
  const { rows } = await client.query("select 1 from conversations where id = $1", [
    conversationId,
  ]);
  return rows.length ? "conflict" : "not-found";
}

/** Looks one number of an owner up, by its place among the owner's numbers: no number comes in or goes out. */
export async function findOwner(
  client: DbClient,
  { requestId, contactId, phone }: { requestId: string; contactId: string; phone: number },
): Promise<{ taskId: string } | { found: true } | { refused: PlaceRefusal } | "forbidden"> {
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
  if (placed.placed) return { taskId: placed.taskId };
  return placed.why === "not-allowed" ? "forbidden" : { refused: placed.why };
}
