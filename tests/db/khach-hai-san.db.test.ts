// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E8), migrations 082 to 085 on this lane's Postgres: two brokerages, and people who
// work for both. Every function and rule these migrations write is asked from brokerage B with the ids of brokerage A, and
// again with ids that exist nowhere: the two answers are the same, and no list has anything of A in it.
//   «hoi tu san B» — a team lead of B alone, and K, D and T, who work for both with other roles in each.
//   «ma cuoc cua san kia» — three functions that go by the id of a conversation, for somebody with every role in both.
//   «viec bam o san A» — what somebody pressed in A goes on, whatever B does with the same person.
//   «bo ma san» — every condition on the brokerage is taken out, one at a time: an answer changes, or the condition is on the
//   list of those something else stands behind; of a function on that list, all of them together are missed.
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import type { DbClient } from "@/modules/identity/with-company";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { lock, removeContact } from "./giao-world";
import {
  ABLE,
  as,
  code,
  connect,
  HASH,
  mergeContacts,
  one,
  poll,
  rows,
  unit,
} from "./hop-thu-world";
import { buyerWorld, PERSON, PHONES, zaloOf, type BuyerWorld } from "./khach-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
const TB = "TB" as Person;
/** Who asks from B: a team lead of B who is nobody in A, then four people of A with roles of their own in B. */
const ASKING: readonly Person[] = [TB, PERSON.K, PERSON.D, PERSON.H, PERSON.T];

interface TwoWorlds extends BuyerWorld {
  /** Of B: a buyer K looks after, an owner whose unit D keeps, a buyer of the team lead; the last two were given to K once.
   *  «both» buys and owns the other unit of D; «left» is still with K2, who is no buyer's agent in B any more. */
  inB: Record<"buyer" | "owner" | "other" | "both" | "left", { talk: string; contact: string }>;
  /** Every id of A an answer in B could carry. */
  ofA: Set<string>;
  unclearA: string;
  /** Requests of A: the line that gave a conversation, and a task. */
  requestA: string;
  requestOfTask: string;
  /** What K pressed in A and waits. */
  pressed: string[];
}
async function make(suffix: string): Promise<TwoWorlds> {
  const w = await buyerWorld(`hai_san_${suffix}`);
  worlds.push(w);
  const { id: tb } = await one<{ id: string }>(
    w,
    "insert into identity.users (email, name) values ('tb@example.test', '[Tên] TB') returning id",
  );
  Object.assign(w.id, { [TB]: tb });
  for (const [who, roles] of [
    [TB, ["TeamLead"]],
    [PERSON.T, ["ListAgent"]],
    [PERSON.K, ["ListAgent", "BuyerAgent"]],
    [PERSON.D, ["BuyerAgent"]],
    [PERSON.K2, ["BuyerAgent"]],
    // Keeps a unit in A, was given a conversation there, and is a list agent in B too, with nothing of their own.
    [PERSON.H, ["ListAgent"]],
  ] as const)
    await rows(
      w,
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', $3)",
      [w.B, w.id[who], roles],
    );
  // In A: H is given the stranger, K and D invited, somebody of each looked up; K's buyers used up the day.
  await rows(
    w,
    `with line as (insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, about_user_id,
                                                      about_name, request_id)
                   select company_id, id, 'assign', $2, '[Tên]', $3, '[Tên]', gen_random_uuid() from conversations where id = $1 returning id)
     update conversations set assigned_to = $3, assigned_by = $2, assigned_at = now(), assignment = (select id from line) where id = $1`,
    [w.conversations.S, w.id.TL, w.id[PERSON.H]],
  );
  // D was given M as well, before M was known as a buyer: that assignment is set aside.
  await rows(
    w,
    "update conversations set assigned_to = $2, assigned_by = $3, assigned_at = now(), assignment = gen_random_uuid() where id = $1",
    [w.conversations.M, w.id[PERSON.D], w.id.TL],
  );
  for (const [of, by] of [
    ["M", PERSON.K],
    ["A", PERSON.D],
  ] as const)
    await rows(
      w,
      `insert into messaging_relations (company_id, conversation_id, invited_at, invited_by)
       values ($1, $2, now(), $3) on conflict (conversation_id) do update set invited_at = now(), invited_by = $3`,
      [w.A, w.conversations[of], w.id[by]],
    );
  await rows(
    w,
    `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, contact_id, state, ended_at)
     select v.company_id, v.channel_id, v.account, k.kind, $2, gen_random_uuid(), v.contact_id, 'done', now()
       from conversations v, unnest(array['find-user', 'ask-friend']) k (kind), generate_series(1, 40) where v.id = $1`,
    [w.conversations.M, w.id[PERSON.K]],
  );
  // Of A as well: an owner taken out of the book, and a buyer who became one with M.
  await removeContact(w, w.contacts.G);
  await mergeContacts(w, w.contacts.N, w.contacts.M);
  const pressed = await pressInA(w, PERSON.K);
  // B is on the same Zalo account, open, so that no press stops before it comes to the conversation.
  await connect(w, HASH, "B");
  await poll(w, ABLE);
  await poll(w, ABLE, "B");
  const { id: keptByK } = await one<{ id: string }>(
    w,
    "select id from contacts where company_id = $1",
    [w.B],
  );
  await as(
    w,
    TB,
    (c) =>
      c.query("update contacts set owner_member = $1, updated_by = $2, version = version + 1", [
        w.id[PERSON.K],
        w.id[TB],
      ]),
    "B",
  );
  const add = async (types: string[], phone: string, agent: Person = TB) =>
    (
      await one<{ id: string }>(
        w,
        `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, owner_member, lead_source)
         values ($1, '[Tên]', $2, $3, $3, $4, $5, 'Referral') returning id`,
        [w.B, types, phone, w.id[TB], w.id[agent]],
      )
    ).id;
  const open = async (contact: string, user: string) => {
    const { id: talk } = await one<{ id: string }>(
      w,
      `insert into conversations (company_id, channel_id, account, zalo_user, contact_id)
       select $1, id, account, $3, $2 from messaging_channels where company_id = $1 returning id`,
      [w.B, contact, user],
    );
    await rows(
      w,
      "insert into conversation_entries (company_id, conversation_id, kind, text, message_ref) values ($1, $2, 'in', '[lời ở sàn B]', $3)",
      [w.B, talk, `b-${user}`],
    );
    await rows(w, "update conversations set last_in_seq = 1 where id = $1", [talk]);
    return { talk, contact };
  };
  const owner = await add(["Seller"], "0900000091");
  await unit(w, PERSON.D, owner, "B");
  const both = await add(["Buyer", "Seller"], "0900000093");
  await unit(w, PERSON.D, both, "B");
  const inB = {
    buyer: await open(keptByK, zaloOf("M")),
    owner: await open(owner, "zalo-chu-b"),
    other: await open(await add(["Buyer"], "0900000092"), "zalo-khach-b"),
    both: await open(both, "zalo-ca-hai-b"),
    left: await open(await add(["Buyer"], "0900000094", PERSON.K2), "zalo-con-lai-b"),
  };
  await rows(
    w,
    "update company_members set roles = '{ListAgent}' where company_id = $1 and user_id = $2",
    [w.B, w.id[PERSON.K2]],
  );
  // K was given two of them, then left and was asked back: those no longer count.
  await rows(
    w,
    `update conversations set assigned_to = $2, assigned_by = $3, assigned_at = now() - interval '1 hour', assignment = gen_random_uuid()
      where id = any ($1)`,
    [[inB.owner.talk, inB.other.talk], w.id[PERSON.K], w.id[TB]],
  );
  await rows(
    w,
    "update company_members set invited_at = now() where company_id = $1 and user_id = $2",
    [w.B, w.id[PERSON.K]],
  );
  // The connection of B stays open however long the test takes. The two connections differ, and the row of A is the one a question without its brokerage comes to first.
  await rows(w, "update messaging_channels set state = 'dropped' where company_id = $1", [w.A]);
  await rows(
    w,
    "update messaging_channels set service_seen_at = now() + interval '1 day', lease_until = now() + interval '1 day' where company_id = $1",
    [w.B],
  );
  // So do the tasks: one that waits ends after a minute, and what it found goes after two.
  await rows(
    w,
    `update messaging_tasks set placed_at = placed_at + interval '1 day', granted_at = granted_at + interval '1 day',
                                ended_at = ended_at + interval '1 day'`,
  );
  const ids = await rows<{ id: string }>(
    w,
    `select id from conversations where company_id = $1 union all select id from conversation_entries where company_id = $1
     union all select id from contacts where company_id = $1 union all select id from listings where company_id = $1
     union all select id from messaging_tasks where company_id = $1`,
    [w.A],
  );
  const { id: unclearA } = await one<{ id: string }>(
    w,
    "select id from conversation_entries where company_id = $1 and transaction_side = 'unclear' limit 1",
    [w.A],
  );
  const { request_id: requestA } = await one<{ request_id: string }>(
    w,
    "select request_id from conversation_entries where conversation_id = $1 and kind = 'assign' and request_id is not null limit 1",
    [w.conversations.S],
  );
  const { request_id: requestOfTask } = await one<{ request_id: string }>(
    w,
    "select request_id from messaging_tasks where id = $1",
    [pressed[0]],
  );
  return Object.assign(w, {
    ...{ inB, ofA: new Set(ids.map((r) => r.id)) },
    ...{ unclearA, requestA, requestOfTask, pressed },
  });
}

/** The ids one question is asked with: those of A, or some that exist nowhere. */
interface Asked {
  talk: string;
  contact: string;
  entry: string;
  request: string;
  task: string;
  phone: string;
  user: string;
}
type Question = readonly [name: string, sql: string, values: (a: Asked, w: TwoWorlds) => unknown[]];

/** Asked by the API role, through its own doors. */
const API: readonly Question[] = [
  ["lock", "select app.conversation_lock($1)", (a) => [a.talk]],
  ["wrote", "select app.messaging_wrote($1)", (a) => [a.talk]],
  ["call card", "select app.messaging_call_card($1)", (a) => [a.talk]],
  [
    "who invited",
    "select invited_by from app.messaging_inviters(array[$1::uuid])",
    (a) => [a.talk],
  ],
  ["set aside", "select app.conversation_set_aside($1)", (a) => [a.talk]],
  ["all of them the owner's", "select app.reply_all_owners($1, 0, 1000000)", (a) => [a.talk]],
  ["merge notice", "select app.messaging_merge_notice($1)", (a) => [a.talk]],
  ["set side", "select app.messaging_set_entry_side($1, 'buyer')", (a) => [a.entry]],
  [
    "confirm",
    "select app.messaging_confirm($1, $2, gen_random_uuid())",
    (a) => [a.talk, a.request],
  ],
  ["take back", "select app.messaging_assign($1, null, null, gen_random_uuid())", (a) => [a.talk]],
  [
    "assign",
    "select app.messaging_assign($1, $2, null, gen_random_uuid())",
    (a, w) => [a.talk, w.id[PERSON.K]],
  ],
  [
    "assign in B under a request of A",
    "select (app.messaging_assign($1, $2, null, $3) ->> 'why')",
    (a, w) => [w.inB.buyer.talk, null, a.request],
  ],
  [
    "confirm in B under a request of A",
    "select app.messaging_confirm($1, gen_random_uuid(), $2)",
    (a, w) => [w.inB.buyer.talk, a.request],
  ],
  [
    "send in B under a request of A",
    "select app.messaging_place_task($1::jsonb) - 'taskId' - 'entryId'",
    (a, w) => [
      JSON.stringify({
        ...{ requestId: a.task, author: "[Tên]", kind: "find-user" },
        ...{ contactId: w.inB.buyer.contact, phone: PHONES.M },
      }),
    ],
  ],
  [
    "read a task",
    "select app.messaging_read_task($1)",
    (a, w) => [a.task === w.requestOfTask ? w.pressed[0] : a.task],
  ],
  [
    "find-user from the conversation",
    "select app.messaging_place_task($1::jsonb) - 'taskId'",
    (a) => [
      JSON.stringify({
        ...{ requestId: randomUUID(), author: "[Tên]", kind: "find-user" },
        ...{ conversationId: a.talk },
      }),
    ],
  ],
  ...(["send-text", "ask-friend"] as const).map((kind): Question => [
    kind,
    "select app.messaging_place_task($1::jsonb) - 'taskId' - 'entryId'",
    (a) => [
      JSON.stringify({
        ...{ requestId: randomUUID(), author: "[Tên]", kind, conversationId: a.talk },
        ...(kind === "send-text" ? { text: "Chào" } : { greeting: "Chào" }),
      }),
    ],
  ]),
  [
    "find-user",
    "select app.messaging_place_task($1::jsonb) - 'taskId'",
    (a) => [
      JSON.stringify({
        ...{ requestId: randomUUID(), author: "[Tên]", kind: "find-user" },
        ...{ contactId: a.contact, phone: PHONES.M },
      }),
    ],
  ],
];
/** Asked by the service and by the functions above, for whoever is in the session; the owner of the tables asks them here. */
const INSIDE: readonly Question[] = [
  ["told why", "select app.messaging_told_why($1)", (a) => [a.talk]],
  ["may go first", "select app.messaging_may_go_first($1, $2)", (a) => [a.talk, a.user]],
  [
    "keeps a unit",
    "select app.messaging_keeps_a_unit($1, $2, $3)",
    (a, w) => [w.B, a.user, a.contact],
  ],
  [
    "side of what they write",
    "select app.messaging_side_of('out', now(), $1, $2, $3)",
    (a, w) => [w.B, a.contact, a.user],
  ],
  ["may reach", "select app.messaging_may_reach($1, $2, $3)", (a, w) => [w.B, a.user, a.contact]],
  [
    "may reach in A",
    "select app.messaging_may_reach($1, $2, $3)",
    (a, w) => [w.A, a.user, a.contact],
  ],
  [
    "K2 looks after them",
    "select app.messaging_buyer_in_charge($1, $2, $3)",
    (a, w) => [w.B, w.id[PERSON.K2], a.contact],
  ],
  ["room left in A", "select app.messaging_buyer_has_room($1, 'find-user')", (_a, w) => [w.A]],
  ["person", "select app.messaging_person_now($1, $2)", (a, w) => [w.B, a.contact]],
  [
    "buyer full",
    "select app.messaging_buyer_full($1, $2, 'find-user')",
    (a, w) => [w.B, a.contact],
  ],
  [
    "buyer full in A",
    "select app.messaging_buyer_full($1, $2, 'find-user')",
    (a, w) => [w.A, a.contact],
  ],
  ["contact for phone", "select app.messaging_contact_for_phone($1, $2)", (a, w) => [w.B, a.phone]],
  [
    "contact for phone, chosen",
    "select app.messaging_contact_for_phone($1, $2, $3)",
    (a, w) => [w.B, a.phone, a.contact],
  ],
  [
    "stands",
    "select array_agg(s) from app.messaging_stands($1, $2, $3) s",
    (a, w) => [w.B, a.user, a.talk],
  ],
  [
    "in charge",
    "select array_agg(s) from app.messaging_in_charge($1, $2, $3) s",
    (a, w) => [w.B, a.user, a.talk],
  ],
  ...(["viewConversations", "sendMessage", "findOwnerOnZalo"] as const).flatMap(
    (action): Question[] => [
      [
        `right to ${action}, by conversation`,
        "select app.messaging_right_holds($1, $2, null, $3, $4)",
        (a, w) => [w.B, a.user, action, a.talk],
      ],
      [
        `right to ${action}, by contact`,
        "select app.messaging_right_holds($1, $2, $3, $4, null)",
        (a, w) => [w.B, a.user, a.contact, action],
      ],
    ],
  ),
  [
    "right to assign",
    "select app.messaging_still_allowed($1, $2, $3, 'assignConversation', $4)",
    (a, w) => [w.B, a.user, a.contact, a.talk],
  ],
];
/** Lists nobody gives an id to. */
const LISTS: Record<string, string> = {
  "my sides": "select to_jsonb(s) as r from app.my_conversation_sides() s",
  given: "select to_jsonb(s) as r from app.conversation_given() s",
  units: "select to_jsonb(s) as r from app.conversation_units() s",
  unclear: "select to_jsonb(s) as r from app.messaging_unclear() s",
  "my owners": "select to_jsonb(s) as r from app.my_owner_contacts() s",
  "my buyers": "select to_jsonb(s) as r from app.my_buyer_contacts() s",
  sides: "select to_jsonb(s) as r from conversation_sides s",
  lines:
    "select jsonb_build_object('id', id, 'talk', conversation_id) as r from conversation_entries",
  relations: "select jsonb_build_object('talk', conversation_id) as r from messaging_relations",
  state: "select app.messaging_state() as r",
  "sides I may change":
    "update conversation_sides set status = 'done' returning to_jsonb(conversation_id) as r",
};
/** Lists of the owner of the tables, for the whole of B. */
const INSIDE_LISTS: Record<string, string> = {
  "stands of B": "select to_jsonb(s) as r from app.messaging_stands(app.current_company_id()) s",
  "a number typed in B":
    "select app.messaging_still_allowed(app.current_company_id(), identity.session_user_id(), null, 'findOwnerOnZalo', null, '0900000998') as r",
};

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g;
/** What `who` gets for a question, or the code of the error, with the rest of the transaction as it was. */
async function answer(c: DbClient, sql: string, values: unknown[]): Promise<string> {
  await c.query("savepoint question");
  try {
    // A set has no order of its own: Postgres may plan the same question another way while the functions are taken apart.
    return JSON.stringify(
      (await c.query(sql, values)).rows.map((row) => JSON.stringify(row)).sort(),
    );
  } catch (e) {
    return `error ${String(code(e))}`;
  } finally {
    await c.query("rollback to savepoint question");
  }
}
type Told = Record<string, string>;
/** The lines and the sides of the stranger of A, on this connection. */
const standing = async (w: TwoWorlds) =>
  JSON.stringify(
    (
      await w.db.owner.query(
        `select (select jsonb_agg(jsonb_build_array(e.seq, e.transaction_side) order by e.seq)
                   from conversation_entries e where e.conversation_id = $1 and e.company_id = $2) as lines,
                (select jsonb_agg(to_jsonb(s) order by s.transaction_side) from conversation_sides s where s.conversation_id = $1) as sides`,
        [w.conversations.S, w.A],
      )
    ).rows[0],
  );
/** Whether anything of the stranger of A moved. The stranger was tied to a buyer without anybody telling the product. */
async function firstSide(w: TwoWorlds, company: "A" | "B"): Promise<string> {
  const c = w.db.owner;
  await c.query("begin");
  try {
    await c.query("set local session_replication_role = replica");
    await c.query("update conversations set contact_id = $2 where id = $1", [
      w.conversations.S,
      w.contacts.M,
    ]);
    await c.query("set local session_replication_role = origin");
    const before = await standing(w);
    await c.query("select app.messaging_first_side($1, $2)", [w[company], w.conversations.S]);
    return (await standing(w)) === before ? "nothing moved" : "moved";
  } finally {
    await c.query("rollback");
  }
}
/** The same for a line of B that names the conversation of A, once the keys of the table no longer refuse it. */
async function foreignLine(w: TwoWorlds): Promise<string> {
  const c = w.db.owner;
  await c.query("begin");
  try {
    const { rows: keys } = await c.query(
      `select format('alter table %s drop constraint %I', conrelid::regclass, conname) as q from pg_constraint
        where contype = 'f' and confrelid = 'conversations'::regclass
          and conrelid in ('conversation_entries'::regclass, 'conversation_sides'::regclass)`,
    );
    for (const { q } of keys as { q: string }[]) await c.query(q);
    const before = await standing(w);
    await c.query(
      `insert into conversation_entries (company_id, conversation_id, kind, text, message_ref)
       values ($1, $2, 'in', '[lời của sàn B]', 'b-vao-cuoc-cua-a')`,
      [w.B, w.conversations.S],
    );
    return (await standing(w)) === before ? "nothing moved" : "moved";
  } finally {
    await c.query("rollback");
  }
}
/** Everything the four are told in B: about each thing of A, of B and of nobody. It ends early once `enough` says so. */
async function told(w: TwoWorlds, enough: (key: string, got: string) => boolean = () => false) {
  const got: Told = {};
  const said = (key: string, text: string) => {
    got[key] = text;
    return enough(key, text);
  };
  const base = { entry: w.unclearA, request: w.requestA, task: w.requestOfTask };
  for (const who of ASKING) {
    const user = w.id[who];
    const about: Record<string, Asked> = {
      nowhere: {
        ...{
          talk: randomUUID(),
          contact: randomUUID(),
          entry: randomUUID(),
          request: randomUUID(),
        },
        ...{ task: randomUUID(), phone: "0900000999", user },
      },
    };
    for (const of of ["M", "P", "A", "G", "R"] as const)
      about[`${of} of A`] = {
        ...base,
        // The number of M is known in B as well: there it finds the buyer of B, which is right.
        ...{ talk: w.conversations[of], contact: w.contacts[of], user },
        phone: PHONES[of === "M" ? "Q" : of],
      };
    about["the stranger of A"] = { ...about["M of A"]!, talk: w.conversations.S };
    for (const [of, its] of Object.entries(w.inB))
      about[`${of} of B`] = { ...about["nowhere"]!, ...its };
    const ask = async (c: DbClient, all: readonly Question[], lists: Record<string, string>) => {
      for (const [name, sql, values] of all)
        for (const [of, asked] of Object.entries(about))
          if (said(`${who}: ${name} / ${of}`, await answer(c, sql, values(asked, w)))) return true;
      for (const [name, sql] of Object.entries(lists))
        if (said(`${who}: ${name}`, await answer(c, sql, []))) return true;
      return false;
    };
    if (await as(w, who, (c) => ask(c, API, LISTS), "B")) return got;
    const c = w.db.owner as unknown as DbClient;
    await c.query("begin");
    try {
      await c.query(
        "select set_config('app.user_id', $1, true), set_config('app.company_id', $2, true)",
        [user, w.B],
      );
      if (await ask(c, INSIDE, INSIDE_LISTS)) return got;
    } finally {
      await c.query("rollback");
    }
  }
  // A number somebody typed: refused to whoever is a buyer's agent and nothing else. K is that in A and a list agent as well in B.
  const c = w.db.owner as unknown as DbClient;
  await c.query("begin");
  try {
    const { rows: typed } = await c.query(
      `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, phone, state)
       select company_id, channel_id, account, 'find-user', $2, gen_random_uuid(), '0900000998', 'waiting'
         from conversations where id = $1 returning id`,
      [w.conversations.M, w.id[PERSON.K]],
    );
    const done = said(
      "K: a number typed in A",
      await answer(c, "select app.messaging_task_still_stands($1) as r", [
        (typed[0] as { id: string }).id,
      ]),
    );
    if (done) return got;
  } finally {
    await c.query("rollback");
  }
  // The two functions that write the side of a line, called for B with a conversation of A: no line and no side of A moves.
  said("sides of A, written from B: a first side", await firstSide(w, "B"));
  if (said("sides of A, written from B: a line", await foreignLine(w))) return got;
  // B locks K and gives their buyer away: what K pressed in A.
  await c.query("begin");
  try {
    await c.query(
      "update company_members set locked_at = now(), locked_by = $3 where company_id = $1 and user_id = $2",
      [...[w.B, w.id[PERSON.K], w.id[TB]]],
    );
    await c.query("set constraints all immediate");
    said(
      "K: what K pressed in A, once B locked K",
      await answer(c, "select app.messaging_task_still_stands(t) as r from unnest($1::uuid[]) t", [
        w.pressed,
      ]),
    );
  } finally {
    await c.query("rollback");
  }
  // H may write to owners in A and only looks after buyers in B: a buyer of B given to them by hand is no work set aside there.
  await c.query("begin");
  try {
    await c.query(
      "update company_members set roles = '{BuyerAgent}' where company_id = $1 and user_id = $2",
      [w.B, w.id[PERSON.H]],
    );
    await c.query(
      `update conversations set assigned_to = $2, assigned_by = $3, assigned_at = now(), assignment = gen_random_uuid()
        where id = $1`,
      [w.inB.left.talk, w.id[PERSON.H], w.id[TB]],
    );
    await c.query(
      "select set_config('app.user_id', $1, true), set_config('app.company_id', $2, true)",
      [w.id[PERSON.H], w.B],
    );
    said(
      "H: a buyer of B given to them, where they are a buyer's agent",
      await answer(c, "select app.conversation_set_aside($1) as r", [w.inB.left.talk]),
    );
  } finally {
    await c.query("rollback");
  }
  return got;
}
/** The answers in B that tell something of A. Empty is what the contract wants. */
const leaks = (w: TwoWorlds, all: Told) =>
  Object.entries(all).flatMap(([key, text]) => {
    const [question, of] = key.split(" / ");
    if (of?.endsWith(" of A"))
      return text === all[`${question} / nowhere`] ? [] : [`${key}: ${text}`];
    return !of && (text.startsWith("error") || (text.match(UUID) ?? []).some((id) => w.ofA.has(id)))
      ? [`${key}: ${text}`]
      : [];
  });

describe("hoi tu san B", () => {
  it("an id of brokerage A is answered as one that exists nowhere, and no list has anything of A", async () => {
    const w = await make("hoi");
    const all = await told(w);
    expect(leaks(w, all)).toEqual([]);
    // In B each has the rights of B, not those of A: K looks after one buyer, D keeps a unit with the role of a buyer's agent, H and T
    // are list agents without a unit, and what K was given before they were asked back counts no more.
    const reads = (who: Person) =>
      Object.entries(w.inB)
        .filter(([, { talk }]) => all[`${who}: sides`]!.includes(talk))
        .map(([of]) => of);
    expect(Object.fromEntries(ASKING.map((who) => [who, reads(who)]))).toEqual({
      ...{ [TB]: ["buyer", "owner", "other", "both", "left"], [PERSON.K]: ["buyer"] },
      ...{ [PERSON.D]: [], [PERSON.H]: [], [PERSON.T]: [] },
    });
    // A typed number is for whoever is more than a buyer's agent in that very brokerage: D is a list agent only in A, K only in B.
    const typed = (who: Person) => all[`${who}: a number typed in B`];
    expect([typed(PERSON.D), typed(PERSON.K)], "a number typed in B").toEqual([
      JSON.stringify(['{"r":false}']),
      JSON.stringify(['{"r":true}']),
    ]);
    expect(all["K: a number typed in A"], "a number typed in A").toBe(
      JSON.stringify(['{"r":false}']),
    );
    expect(
      all["H: a buyer of B given to them, where they are a buyer's agent"],
      "what H may do in A sets work aside in B",
    ).toBe(JSON.stringify(['{"r":false}']));
    // The measure is not blind: in A the same people get answers.
    for (const who of [PERSON.K, PERSON.D, PERSON.H, PERSON.T]) {
      const { rowCount } = await as(w, who, (c) => c.query("select 1 from conversation_sides"));
      expect(rowCount, `${who} in A`).toBeGreaterThan(0);
    }
    // Nor is the question that only says yes or no, which says no over nothing too: over the same lines D is told yes in A, no in B.
    const [name, sql, values] = API.find(([of]) => of === "all of them the owner's")!;
    const asked = { talk: w.conversations.A } as Asked;
    const inA = await as(w, PERSON.D, (c) => answer(c, sql, values(asked, w)));
    expect([inA, all[`${PERSON.D}: ${name} / A of A`]], "the owner's lines of A").toEqual(
      [true, false].map((yes) => JSON.stringify([JSON.stringify({ reply_all_owners: yes })])),
    );
  });
});

/** A lookup, an invitation and a message of `who` for a buyer of A, waiting; put there by the owner of the tables. */
async function pressInA(w: BuyerWorld, who: Person): Promise<string[]> {
  await rows(w, "update conversations set last_in_seq = 1 where id = $1", [w.conversations.M]);
  return (
    await rows<{ id: string }>(
      w,
      `with said as (insert into conversation_entries (company_id, conversation_id, kind, text, author_user_id, author_name, delivery, request_id)
                     select company_id, id, 'out', '[lời chờ]', $2, '[Tên]', 'sending', gen_random_uuid() from conversations where id = $1
                     returning id)
       insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, contact_id, entry_id, state)
       select v.company_id, v.channel_id, v.account, k.kind, $2, gen_random_uuid(), v.contact_id,
              case when k.kind = 'send-text' then (select id from said) end, 'waiting'
         from conversations v, unnest(array['find-user', 'ask-friend', 'send-text']) k (kind) where v.id = $1 returning id`,
      [w.conversations.M, w.id[who]],
    )
  ).map((r) => r.id);
}
const going = async (w: World, tasks: string[]) =>
  (
    await one<{ n: number }>(
      w,
      "select count(*) filter (where app.messaging_task_still_stands(t))::int as n from unnest($1::uuid[]) t",
      [tasks],
    )
  ).n;
/** What B does with K and with K's buyer there. */
const IN_B: Record<string, (w: TwoWorlds) => Promise<unknown>> = {
  "B takes K's role away": (w) =>
    rows(
      w,
      "update company_members set roles = '{ListAgent}' where company_id = $1 and user_id = $2",
      [w.B, w.id[PERSON.K]],
    ),
  "B locks K": (w) =>
    rows(
      w,
      "update company_members set locked_at = now(), locked_by = $3 where company_id = $1 and user_id = $2",
      [w.B, w.id[PERSON.K], w.id[TB]],
    ),
  "B gives K's buyer to somebody else": (w) =>
    as(
      w,
      TB,
      (c) =>
        c.query("update contacts set owner_member = $1, updated_by = $1, version = version + 1", [
          w.id[TB],
        ]),
      "B",
    ),
};

describe("ma cuoc cua san kia", () => {
  it("somebody with every role in both brokerages: a conversation of the other one is as one that exists nowhere", async () => {
    const w = await make("du_vai");
    await rows(
      w,
      "update company_members set roles = '{CompanyAdmin,TeamLead,ListAgent,BuyerAgent}' where user_id = $1",
      [w.id[PERSON.T]],
    );
    const why = async (company: "A" | "B", talk: string) => {
      const c = w.db.owner;
      await c.query("begin");
      try {
        await c.query(
          "select set_config('app.user_id', $1, true), set_config('app.company_id', $2, true)",
          [w.id[PERSON.T], w[company]],
        );
        await c.query("set local role quy_hang_messaging");
        return (await c.query("select app.messaging_told_why($1) as r", [talk])).rows[0].r;
      } finally {
        await c.query("rollback");
      }
    };
    const [ofA, ofB] = [w.conversations.M, w.inB.buyer.talk];
    expect([await why("A", ofA), await why("B", ofB)], "their own brokerage").toEqual([true, true]);
    expect(
      [await why("A", ofB), await why("B", ofA), await why("A", randomUUID())],
      "why a conversation of the other brokerage is locked",
    ).toEqual([false, false, false]);
  });

  it("a side is written only for the brokerage the call names, and never by a line of another one", async () => {
    const w = await make("ghi_phia");
    expect(await firstSide(w, "A"), "the measure sees no side at all").toBe("moved");
    expect(await firstSide(w, "B"), "a first side given to another brokerage").toBe(
      "nothing moved",
    );
    expect(await foreignLine(w), "a line of B counted in a conversation of A").toBe(
      "nothing moved",
    );
  });
});

describe("viec bam o san A", () => {
  it.each(Object.keys(IN_B))("%s: what K pressed in A still goes", async (how) => {
    const w = await make("bam");
    const { pressed } = w;
    expect(await going(w, pressed)).toBe(3);
    await IN_B[how]!(w);
    expect(await going(w, pressed), "stopped by the other brokerage").toBe(3);
  });

  it("A locks K, who keeps every right in B: what K pressed in A does not go", async () => {
    const w = await make("khoa_o_A");
    const { pressed } = w;
    expect(await lock(w, PERSON.K)).toBe("ok");
    expect(await going(w, pressed), "K goes on in A by the right of B").toBe(0);
  });
});

/** A condition on the brokerage, as the functions write it. */
const CONDITION =
  /\b(?:\w+\.company_id|p_company) = (?:\w+\.company_id|p_company|v_company|app\.current_company_id\(\)|p_channel\.company_id)/g;
const WRITTEN = [
  "messaging_person_now",
  "messaging_stamp_side",
  "messaging_keep_sides",
  "messaging_first_side",
  "messaging_become_a_side",
  "messaging_buyer_full",
  "messaging_stands",
  "conversation_given",
  "conversation_units",
  "messaging_told_why",
  "conversation_lock",
  "messaging_set_entry_side",
  "my_owner_contacts",
  "messaging_right_holds",
  "messaging_still_allowed",
  "messaging_task_still_stands",
  "messaging_read_task",
  "messaging_hand_over",
  "conversation_set_aside",
  "messaging_inviters",
  "messaging_assign",
  "messaging_confirm",
  "messaging_contact_for_phone",
  "messaging_state",
  "messaging_place_task",
  "messaging_merge_notice",
  "messaging_may_go_first",
  "messaging_may_reach",
  "messaging_keeps_a_unit",
  "messaging_buyer_in_charge",
  "my_buyer_contacts",
  "messaging_buyer_has_room",
  "messaging_side_of",
  "messaging_refusal",
  "messaging_judge",
  "messaging_call_card",
  "reply_all_owners",
] as const;
/** Functions without a condition on the brokerage of their own, and which one they leave it to. */
const ASKS: Record<string, string> = {
  messaging_buyer_limit: "a number, the same for every brokerage",
  messaging_in_charge: "app.messaging_stands, with the brokerage it is given",
  messaging_mark_buyer_task: "app.messaging_person_now, with the brokerage of the task",
  messaging_callable: "app.messaging_judge, about the same conversation",
  messaging_is_friend: "app.messaging_may_open, which asks app.messaging_may_go_first as well",
  messaging_may_open: "app.messaging_may_go_first",
  messaging_unclear: "app.messaging_stands and app.current_company_id(), given to it",
  messaging_wrote: "app.readable_conversations",
  my_conversation_sides: "app.messaging_stands, with the brokerage of the session",
};
/** Every function the migrations of this row, and the one of 079 they build on, create or replace. */
const functionsOfThisRow = () => {
  const dir = join(process.cwd(), "db/migrations");
  const files = readdirSync(dir).filter((f) =>
    /^(079_nhan_chu_nha_dau_tien|08[2-4]_|085_ly_do_khoa_cho_nguoi_duoc_biet|085_the_goi_noi_gio_dau|086_cong_tac_doc_dung_nguoi|086_moi_dong_deu_cua_chu_nha)/.test(
      f,
    ),
  );
  expect(files).toHaveLength(9);
  const sql = files.map((f) => readFileSync(join(dir, f), "utf8")).join("\n");
  const made = [...sql.matchAll(/^create (?:or replace )?function app\.(\w+)\(/gm)];
  return [...new Set(made.map((m) => m[1]!))].sort();
};

/**
 * Conditions whose absence no answer shows, and what stands behind each.
 *   row   it joins two rows a composite foreign key keeps in one brokerage, or finds one row by its own id.
 *   lock  it only says which channel is held for the moment.
 *   next  another condition of the same function says no as well: without all of them the function is missed.
 *   rule  the function asks a second one, or the rows of the table, that say no by themselves; those are missed in their own turn.
 */
const BEHIND: Record<string, "row" | "lock" | "next" | "rule"> = {
  "messaging_person_now 2: l.company_id = o.company_id": "row",
  "messaging_person_now 4: c.company_id = p_company": "next",
  "messaging_person_now 5: c.company_id = p_company": "row",
  "messaging_person_now 6: o.company_id = p_company": "next",
  "messaging_stamp_side 1: v.company_id = new.company_id": "row",
  "messaging_stamp_side 2: v.company_id = new.company_id": "row",
  "messaging_keep_sides 2: s.company_id = v_talk.company_id": "next",
  "messaging_keep_sides 3: t.company_id = v_talk.company_id": "next",
  "messaging_keep_sides 4: e.company_id = v_talk.company_id": "next",
  "messaging_keep_sides 5: s.company_id = v_talk.company_id": "next",
  "messaging_first_side 1: c.company_id = p_company": "lock",
  "messaging_first_side 2: v.company_id = p_company": "lock",
  "messaging_first_side 3: v.company_id = p_company": "next",
  "messaging_first_side 4: n.company_id = p_company": "next",
  "messaging_first_side 5: e.company_id = p_company": "row",
  "messaging_become_a_side 1: c.company_id = new.company_id": "lock",
  "messaging_become_a_side 2: v.company_id = new.company_id": "rule",
  "messaging_stands 2: l.company_id = p_company": "next",
  "messaging_stands 3: o.company_id = p_company": "next",
  "messaging_stands 4: v.company_id = p_company": "next",
  "messaging_stands 6: c.company_id = p_company": "row",
  "messaging_stands 7: v.company_id = c.company_id": "row",
  "messaging_stands 8: c.company_id = p_company": "rule",
  "conversation_given 1: c.company_id = v.company_id": "row",
  "conversation_units 1: o.company_id = v.company_id": "row",
  "conversation_units 2: l.company_id = o.company_id": "row",
  "conversation_units 3: m.company_id = v.company_id": "rule",
  "messaging_set_entry_side 1: e.company_id = v_company": "rule",
  "messaging_set_entry_side 2: c.company_id = v_company": "lock",
  "my_owner_contacts 1: o.company_id = app.current_company_id()": "row",
  "my_owner_contacts 2: l.company_id = app.current_company_id()": "rule",
  "messaging_right_holds 2: v.company_id = p_company": "next",
  "messaging_right_holds 3: l.company_id = o.company_id": "row",
  "messaging_task_still_stands 2: m.company_id = t.company_id": "rule",
  "messaging_hand_over 1: c.company_id = new.company_id": "lock",
  "messaging_inviters 1: v.company_id = r.company_id": "row",
  "messaging_assign 3: e.company_id = v_company": "row",
  "messaging_confirm 1: c.company_id = v_company": "lock",
  "messaging_confirm 4: j.company_id = v_company": "row",
  "messaging_contact_for_phone 2: o.company_id = p_company": "row",
  "messaging_state 2: v.company_id = v_company": "row",
  "messaging_place_task 4: v.company_id = v_company": "rule",
  "messaging_place_task 5: e.company_id = v_company": "row",
  "messaging_merge_notice 1: c.company_id = v.company_id": "row",
  "messaging_merge_notice 2: m.company_id = v.company_id": "rule",
  "messaging_merge_notice 3: v.company_id = app.current_company_id()": "rule",
  "messaging_may_go_first 1: v.company_id = app.current_company_id()": "rule",
  "messaging_may_go_first 2: t.company_id = v.company_id": "row",
  "messaging_may_reach 3: c.company_id = p_company": "rule",
  "messaging_keeps_a_unit 2: o.company_id = l.company_id": "row",
  "messaging_buyer_in_charge 3: l.company_id = o.company_id": "row",
  "messaging_buyer_in_charge 4: o.company_id = p_company": "row",
  "my_buyer_contacts 1: c.company_id = v_company": "rule",
  "messaging_refusal 1: v.company_id = p_channel.company_id": "rule",
  "messaging_judge 1: j.company_id = v_talk.company_id": "row",
  "reply_all_owners 1: c.company_id = v_company": "rule",
  "reply_all_owners 2: e.company_id = v_company": "row",
  "reply_all_owners 3: e.company_id = v_company": "row",
  "reply_all_owners 4: e.company_id = v_company": "row",
  "reply_all_owners 5: b.company_id = v_company": "row",
  "reply_all_owners 6: e.company_id = v_company": "row",
  "reply_all_owners 7: b.company_id = v_company": "row",
  "reply_all_owners 8: a.company_id = v_company": "row",
  "reply_all_owners 9: b.company_id = v_company": "row",
  "reply_all_owners 10: e.company_id = v_company": "row",
  "reply_all_owners 11: e.company_id = v_company": "row",
};

describe("bo ma san", () => {
  it("every function of the row is taken apart below, or is said to leave the brokerage to another one", () => {
    expect([...new Set([...WRITTEN, ...Object.keys(ASKS)])].sort()).toEqual(functionsOfThisRow());
  });

  it(
    "a condition on the brokerage is missed, or something else stands behind it",
    { timeout: 1_800_000 },
    async () => {
      const w = await make("bo");
      const right = await told(w);
      const missed = async () => {
        let seen = false;
        await told(w, (key, text) => (seen ||= right[key] !== text));
        return seen;
      };
      const moved = async () => {
        const now = await told(w);
        return Object.keys(right).filter((key) => now[key] !== right[key]);
      };
      expect(await moved(), "the answers are not the same twice").toEqual([]);
      const quiet: string[] = [];
      const blind: string[] = [];
      const bare: string[] = [];
      for (const name of WRITTEN) {
        const { d } = await one<{ d: string }>(
          w,
          "select pg_get_functiondef(('app.' || $1)::regproc) as d",
          [name],
        );
        const conditions = [...d.matchAll(CONDITION)];
        // Nothing to take out: the loop would go by without a word.
        if (!conditions.length) bare.push(name);
        let next = false;
        for (const [i, m] of conditions.entries()) {
          await w.db.owner.query(`${d.slice(0, m.index)}true${d.slice(m.index + m[0].length)}`);
          if (await missed()) continue;
          const key = `${name} ${i + 1}: ${m[0]}`;
          quiet.push(key);
          next ||= BEHIND[key] === "next";
        }
        if (next) {
          await w.db.owner.query(d.replace(CONDITION, "true"));
          if (!(await missed())) blind.push(name);
        }
        await w.db.owner.query(d);
      }
      expect(await moved(), "the answers moved by themselves").toEqual([]);
      expect(blind, "all conditions of the function taken out, and nobody notices").toEqual([]);
      expect(bare, "no condition was found, so none was taken out").toEqual([]);
      expect(quiet).toEqual(Object.keys(BEHIND));
    },
  );
});
