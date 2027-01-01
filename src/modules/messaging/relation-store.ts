// What the block of a person needs beside what is known of them (row ZL-4): the brokerage's connection as this person may see
// it, whether the day still has room, and the greeting the box opens with; and what is known of whoever this person may look
// up (row ZL-8a: owners, and the buyers they look after), for a page of them at once. Row ZL-5 reads the same functions
// through server.ts.
import { sessionCompanyName, type DbClient } from "@/modules/identity/server";

import { buyerGreeting } from "./buyer-greeting";
import { buyerReach } from "./buyer-reach";
import { byCertainty } from "./certainty";
import { openingGreeting } from "./greeting";
import type { RelationView, ZaloOffer, ZaloPeople } from "./relation";
import { errorCode } from "./service-http";
import { readInboxState, type InboxState } from "./tasks";

/** Null: the person may neither look up nor invite, or the brokerage never connected, or disconnected. Then the pages show nothing of it. */
export async function readZaloOffer(client: DbClient): Promise<ZaloOffer | null> {
  return offerOf(client, await readInboxState(client));
}

/** How far the person of the session looks people up: owners of the units they keep and buyers they look after, or everybody. */
export async function lookupScope(client: DbClient): Promise<"own" | "company" | null> {
  const { rows } = await client.query("select app.allowed('findOwnerOnZalo') as scope");
  return (rows as { scope: "own" | "company" | null }[])[0]?.scope ?? null;
}

/** Reading the inbox is not enough: a company admin reads every conversation and looks nobody up (row ZL-3). */
async function offerOf(client: DbClient, inbox: InboxState | null): Promise<ZaloOffer | null> {
  if (!inbox || inbox.channel.state === "not-connected") return null;
  const { acts, finds } = await buyerReach(client);
  if (!acts) return null;
  const { state, admins } = inbox.channel;
  const company = (await sessionCompanyName(client)) ?? "";
  return {
    state,
    ...(state === "expired" && admins && { admins }),
    lookRoom: inbox.room["find-user"],
    inviteRoom: inbox.room["ask-friend"],
    greeting: openingGreeting(company),
    ...(finds && {
      buyers: {
        lookRoom: inbox.buyerRoom["find-user"],
        inviteRoom: inbox.buyerRoom["ask-friend"],
        greeting: buyerGreeting(company),
      },
    }),
  };
}

/** The contacts a call once was about: asked once for a page, whatever the number of its owners. */
const CALLED = `
  select unnest(array[x.contact_id, c.owner_contact_id]) from conversation_entries c join conversations x on x.id = c.conversation_id
   where c.kind = 'confirm'`;

/** The contacts of a conversation that stood in a merge which was undone. */
const LEFT_A_MERGE = `select x.contact_id from app.conversation_given() g join conversations x on x.id = g.conversation_id where g.left_merge`;

/**
 * The newest conversation with a message, by contact, of those the person may read (row ZL-5). One where the owner is not certain
 * comes after the others, and one with somebody a call set aside last of all. That question is dear and a page asks for hundreds of
 * owners: it is put only where the answer may differ between two conversations of an owner, that is where a second person stands at
 * them on the same account, one was tied by the number its writer gave, a number was corrected, a merge was undone (the database
 * says it, to whoever is told why a conversation is locked), a call once named an owner, or two contacts were merged.
 * nhan-chu-nha-che-khoa.db.test.ts asks everywhere and compares. Whoever looks after a buyer is told no reason, only «locked», and
 * that counts as in doubt; that a merge was undone they are not told at all, so for them such a conversation stays in front when it
 * is the newest. The row rules let
 * somebody a conversation was given to read it as well: whom a record may ask about is the caller's to say, in `whose`. A message
 * counts when it stands on a side the person reads, or when they wrote it and nobody has placed it yet. Whoever is only told that a
 * line waits to be placed gets the way in as well, after those as certain as it with something to read (row ZL-8a).
 */
export const newestTalks = (whose: string) => `
  select distinct on (v.contact_id) v.contact_id, v.id
    from (select c.contact_id, c.id, n.at, count(*) over (partition by c.contact_id) > 1 as several,
                 count(*) over (partition by c.contact_id, c.account) > 1 as crowded,
                 bool_or(c.claimed_phone is not null or c.phone_changed_at is not null)
                   over (partition by c.contact_id) as turned
            from conversations c
           cross join lateral (
                   select max(l.at)
                     from (select s.last_entry_at from conversation_sides s where s.conversation_id = c.id
                           union all
                           select e.wrote_at from conversation_entries e
                            where e.conversation_id = c.id and e.kind = 'out' and e.transaction_side = 'unclear'
                              and e.author_user_id::text = current_setting('app.user_id', true)) l (at)) n (at)
           where c.contact_id = any (${whose})) v
    left join lateral (
      select coalesce(k.told ->> 'unsure', case when k.told ->> 'why' = 'locked' then 'locked' end) as unsure
        from (select app.conversation_lock(v.id) as told offset 0) k
       where v.several and (v.crowded or v.turned or v.contact_id in (${CALLED}) or v.contact_id in (${LEFT_A_MERGE})
          or exists (select from contacts m where m.merged_into = v.contact_id))
      offset 0) l on true
   where v.at is not null or v.id in (select app.messaging_unclear())
   order by v.contact_id, ${byCertainty("l.unsure")}, v.at desc nulls last, v.id`;

/**
 * One row an owner or a buyer. Of the people behind one owner on the account connected now, the one with an invitation in force comes
 * first, else the one looked at last; then what a lookup that tied nobody left; then a conversation locked since a number
 * changed; and last of all somebody who is not surely the owner, whom the door lets nobody invite (row ZL-3). The rules of what counts are
 * those of app.messaging_invite_refusal, which decides again at the press. The lock is dear and a page asks for hundreds of
 * owners: it is asked only where an owner has more than one row. Who invited is asked of app.messaging_inviters: whoever looks after a
 * buyer reads that name only of an invitation of their own.
 * Whoever looks up for the whole brokerage (row ZL-3) has everybody in the book.
 * `said` is materialized so that the days are worked out once a row, and not again at every place that reads them.
 */
const READ = `
with owners as (
  select o.id
    from (select app.my_owner_contacts() union select app.my_buyer_contacts()
          union select c.id from contacts c
                 where (select app.allowed('findOwnerOnZalo')) = 'company' and c.removed_at is null) o (id)
   where $2::uuid[] is null or o.id = any ($2::uuid[])
), kinds as materialized (
  select o.id, coalesce(c.contact_types && '{Buyer,Tenant}', false) as buys, m.id is not null as merged
    from owners o
    left join contacts c on c.id = o.id
    left join (select distinct merged_into as id from contacts where merged_into is not null) m on m.id = o.id
), people as materialized (
  select k.id, k.merged,
         k.buys and k.id not in (select n.contact_id from listing_owners n join listings l on l.id = n.listing_id and l.company_id = n.company_id
                                  where n.contact_id = any (array(select b.id from kinds b where b.buys))
                                    and n.removed_at is null and l.removed_at is null) as buyer
    from kinds k
), invited as (
  select i.conversation_id, i.invited_by
    from app.messaging_inviters(array(select v.id from conversations v where v.account = $1 and v.contact_id in (select id from owners))) i
), known as (
  select v.contact_id, v.id as conversation_id, v.phone_changed_at is not null as locked,
         v.id in (select s.conversation_id from conversation_sides s where s.last_entry_at is not null) as talked, null::text as result, r.relation, r.found_at, r.looked_at,
         r.invited_at, i.invited_by, r.confirmed_at, app.messaging_read_task(r.invite_task) as task
    from conversations v left join messaging_relations r on r.conversation_id = v.id
    left join invited i on i.conversation_id = v.id
   where v.account = $1 and v.contact_id in (select id from owners)
  union all
  select r.contact_id, null, false, false, r.result, r.relation, r.found_at, r.looked_at, null, null, null, null
    from messaging_relations r where r.account = $1 and r.contact_id in (select id from owners)
), said as materialized (
  select k.*, (k.task ->> 'at')::timestamptz as ended_at,
         case when k.invited_at is null or (k.task ->> 'state' = 'not-done' and k.confirmed_at is null) then null
              when k.confirmed_at is not null or k.task is null or k.task ->> 'state' = 'done' then 'asked'
              when k.task ->> 'state' = 'unclear' then 'unclear' else 'going' end as invited,
         app.messaging_days_since(k.invited_at) as days,
         app.messaging_days_since(k.invited_at) - app.messaging_days_since(k.looked_at) > 30 as looked_past,
         count(*) over (partition by k.contact_id) > 1 as crowded
    from known k
), spoken as (
  select distinct on (s.contact_id) s.*, coalesce(s.invited = 'asked' and s.days <= 30, false) as held
    from said s
   cross join lateral (select coalesce(s.invited = 'going' or (s.invited = 'asked' and s.days <= 30), false) as in_force) i
    left join lateral (
      select app.conversation_lock(s.conversation_id) ? 'aside' as aside
       where s.crowded and s.conversation_id is not null and not i.in_force
      offset 0) l on true
   order by s.contact_id, coalesce(l.aside, false), s.locked, s.conversation_id is null, i.in_force desc,
            s.looked_at desc nulls last, s.conversation_id
), newest as (${newestTalks("select id from owners")}
)
select o.id::text as contact_id, o.buyer, o.merged, s.conversation_id::text, s.locked, s.talked, s.result, s.invited, s.invited_at, s.held,
       case when s.task ->> 'now' is not null and (s.found_at is null or s.ended_at > s.found_at) then s.task ->> 'now'
            else s.relation end as relation,
       coalesce(s.relation = 'asked' and s.found_at >= s.looked_at, false) as asked_now,
       coalesce(case s.invited when 'unclear' then s.looked_at > s.ended_at when 'asked' then s.looked_past end, false) as looked_since,
       coalesce(s.looked_at > coalesce(s.found_at, '-infinity') and s.looked_at > coalesce(s.ended_at, '-infinity'), false) as missed,
       s.invited_by::text = current_setting('app.user_id', true) as mine, n.name as by,
       t.id::text as talk
  from people o
  left join spoken s on s.contact_id = o.id
  left join newest t on t.contact_id = o.id
  left join app.messaging_member_names((select array_agg(distinct w.invited_by) from spoken w)) n on n.user_id = s.invited_by`;

type Row = {
  contact_id: string;
  /** Buys or rents, and owns no unit now, as far as this person reads the owners: app.messaging_buyer_full counts the same. */
  buyer: boolean;
  merged: boolean;
  conversation_id: string | null;
  /** Null, with every other column of what is known: nobody looked. */
  locked: boolean | null;
  talked: boolean;
  result: "not-found" | "attached" | null;
  invited: "going" | "asked" | "unclear" | null;
  invited_at: Date;
  held: boolean;
  relation: RelationView["relation"] | null;
  asked_now: boolean;
  looked_since: boolean;
  missed: boolean;
  mine: boolean | null;
  by: string | null;
  /** The conversation a record opens, on whatever account it was. */
  talk: string | null;
};

const viewOf = (row: Row): RelationView => ({
  ...known(row),
  ...(row.buyer && { buyer: true, ...(row.merged && { merged: true }) }),
});
function known(row: Row): RelationView {
  const nothing = { relation: "unknown", missed: false, talked: false } as const;
  if (row.locked === null) return { known: "never", ...nothing };
  if (row.locked) return { known: "number-changed", ...nothing };
  const relation = row.relation ?? "unknown";
  if (!row.conversation_id) return { ...nothing, known: row.result!, relation };
  // An «asked» of our own invitation, past day 30 and not said again by a later lookup: the door no longer counts it.
  const old = row.invited === "asked" && !row.held && row.looked_since && !row.asked_now;
  return {
    known: "person",
    conversationId: row.conversation_id,
    relation: relation === "asked" && old ? "unknown" : relation,
    missed: row.missed,
    talked: row.talked,
    ...(row.invited && {
      invitation: {
        state: row.invited,
        at: row.invited_at.toISOString(),
        ...(row.by !== null && { by: row.by }),
        mine: row.mine === true,
        held: row.held,
        lookedSince: row.looked_since,
      },
    }),
  };
}

type Owners = { relations: Record<string, RelationView>; talks: Record<string, string> };

/** `account` null: no account is connected, so nobody was looked up on it. */
async function ownersOn(
  client: DbClient,
  account: string | null,
  contactIds?: readonly string[],
): Promise<Owners> {
  const { rows } = await client.query(READ, [account, contactIds ?? null]);
  const owners = rows as Row[];
  return {
    relations: Object.fromEntries(owners.map((row) => [row.contact_id, viewOf(row)])),
    talks: Object.fromEntries(
      owners.flatMap(({ contact_id, talk }) => (talk ? [[contact_id, talk]] : [])),
    ),
  };
}

/**
 * What is known of whoever this person may look up, by contact: the owners of the units they keep and the buyers they look
 * after, or for a team lead everybody; of those named, when a list is given. A contact missing from the answer is one they may
 * not look up. Empty while the brokerage is not connected: `readZaloOffer` tells.
 */
export async function readRelations(
  client: DbClient,
  contactIds?: readonly string[],
): Promise<Record<string, RelationView>> {
  if (contactIds?.length === 0) return {};
  const inbox = await readInboxState(client);
  if (!inbox || inbox.channel.state === "not-connected") return {};
  return (await ownersOn(client, inbox.account, contactIds)).relations;
}

/** The conversation a record opens, for each of these contacts that has one. */
export async function readTalksOf(
  client: DbClient,
  contactIds: readonly string[],
): Promise<Record<string, string>> {
  if (contactIds.length === 0) return {};
  const { rows } = await client.query(newestTalks("$1::uuid[]"), [contactIds]);
  return Object.fromEntries(
    (rows as { contact_id: string; id: string }[]).map((row) => [row.contact_id, row.id]),
  );
}

/** One owner, with the connection; null for anybody the person may not look up. */
export async function readRelation(
  client: DbClient,
  contactId: string,
): Promise<{ offer: ZaloOffer | null; relation: RelationView; talk?: string } | null> {
  const inbox = await readInboxState(client);
  if (!inbox) return null;
  // The state still names the account of before after a disconnection: nothing of it is anybody's to read then.
  const account = inbox.channel.state === "not-connected" ? null : inbox.account;
  const owners = await ownersOn(client, account, [contactId]);
  const relation = owners.relations[contactId];
  if (!relation) return null;
  const talk = account === null ? undefined : owners.talks[contactId];
  return { offer: await offerOf(client, inbox), relation, ...(talk && { talk }) };
}

/** What failed leaves the transaction as it was, and one code in the log. */
async function apart<T>(client: DbClient, read: () => Promise<T>): Promise<T | "failed"> {
  await client.query("savepoint zalo_people");
  try {
    const answer = await read();
    await client.query("release savepoint zalo_people");
    return answer;
  } catch (err) {
    await client.query("rollback to savepoint zalo_people");
    console.error("[messaging] reading the owners of a page failed:", errorCode(err));
    return "failed";
  }
}

/** What a page of contacts reads beside its list, in the page's own transaction: a failure here never closes the page. */
export async function readZaloPeople(client: DbClient): Promise<ZaloPeople | null> {
  const inbox = await apart(client, () => readInboxState(client));
  return inbox === "failed" ? null : pageOf(client, inbox);
}

/** The same, for whoever has read the state of the inbox already; of the owners named, when a list is given. */
export async function zaloPeopleOf(
  client: DbClient,
  inbox: InboxState | null,
  contactIds?: readonly string[],
): Promise<Omit<ZaloPeople, "talks"> | null> {
  const people = await pageOf(client, inbox, contactIds);
  return people && { offer: people.offer, relations: people.relations };
}

async function pageOf(
  client: DbClient,
  inbox: InboxState | null,
  contactIds?: readonly string[],
): Promise<ZaloPeople | null> {
  const known = await apart(client, async () => {
    const offer = await offerOf(client, inbox);
    return offer && { offer, account: inbox!.account };
  });
  if (!known || known === "failed") return null;
  const owners = await apart(client, () => ownersOn(client, known.account, contactIds));
  return { offer: known.offer, ...(owners === "failed" ? { relations: null } : owners) };
}
