// The shared scene of the inbox tests (row ZL-2, migration 072): company A of the permission-table world has its Zalo
// connected by one run of the messaging service. LA and X are its list agents, TL its team lead. A person acts through the
// door, withCompany; the service through the same door with no person and no company, by its two functions only. Time is moved
// by the owner, who makes what is stored older.
import { randomUUID } from "node:crypto";

import { expect } from "vitest";

import type {
  InboundMessage,
  ServiceAnswer,
  ServiceRequest,
  TaskKind,
  TaskResult,
} from "@/modules/messaging/service-protocol";
import { withCompany, type DbClient } from "@/modules/identity/with-company";

import { world, type Person, type World } from "./bang-quyen-world";

export const SERVICE = "11111111-1111-4111-8111-111111111111";
export const RUN = "aaaaaaaa-1111-4111-8111-111111111111";
export const RUN_2 = "aaaaaaaa-2222-4222-8222-222222222222";
export const HASH = "tai-khoan-1";
export const HASH_2 = "tai-khoan-2";
export const CAN: TaskKind[] = ["send-text", "find-user", "read-profile"];
export type Company = "A" | "B";

/** One call of the service, in one transaction as the door makes it. Without `run` it is a call of row ZL-1. */
export async function call(
  w: World,
  request: Partial<ServiceRequest> = {},
): Promise<ServiceAnswer> {
  const { instance = SERVICE, holds = [], channels = [], attempts = [], claims } = request;
  const { run, can, accounts, results, messages } = request;
  return withCompany(w.pool, { userId: "", companyId: null }, async (c) => {
    const ask = async (name: string, body: unknown) =>
      (
        (
          await c.query(`select app.messaging_service_${name}($1, $2::jsonb) as r`, [
            instance,
            JSON.stringify(body),
          ])
        ).rows[0] as { r: ServiceAnswer }
      ).r;
    const report = await ask("report", {
      channels,
      attempts,
      run,
      can,
      accounts,
      results,
      messages,
    });
    const work = await ask("work", run ? { holds, run, can, claims } : holds);
    return {
      ...report,
      ...work,
      settled: [...(report.settled ?? []), ...(work.settled ?? [])],
    };
  });
}

export type Channel = Record<string, unknown> & { id: string; generation: number; state: string };
export const channel = async (w: World, company: Company = "A"): Promise<Channel> =>
  (
    await w.db.owner.query<Channel>("select * from messaging_channels where company_id = $1", [
      w[company],
    ])
  ).rows[0]!;

/** The admin of a company scans and the service signs in as `account`, then says so. */
export async function connect(
  w: World,
  account = HASH,
  company: Company = "A",
  { run = RUN, confirm = true } = {},
): Promise<void> {
  const userId = w.id[company === "A" ? "CA" : "Y"];
  const attemptId = await withCompany(w.pool, { userId, companyId: w[company] }, async (c) => {
    await c.query(
      "insert into messaging_channels (company_id) values ($1) on conflict (company_id) do nothing",
      [w[company]],
    );
    const { rows } = await c.query(
      `insert into messaging_channel_codes (company_id, channel_id, requested_by)
       select company_id, id, $1 from messaging_channels
       on conflict (channel_id) do update set id = gen_random_uuid(), step = 'asking', image = null, name = null,
         expires_at = null, requested_by = excluded.requested_by, requested_at = now(), watched_at = now()
       returning id`,
      [userId],
    );
    return (rows[0] as { id: string }).id;
  });
  await call(w, { run, can: CAN });
  const { accepted } = await call(w, {
    run,
    can: CAN,
    attempts: [{ attemptId, step: "connected", name: "[Tên] Zalo" }],
  });
  expect(accepted).toHaveLength(1);
  if (confirm) await poll(w, { run, accounts: [await accountOf(w, account, company)] });
}

export const accountOf = async (w: World, account = HASH, company: Company = "A") => {
  const { id, generation } = await channel(w, company);
  return { channelId: id, generation, account };
};

/** The usual call of the service: the connection is open and this is what it can do. */
export async function poll(
  w: World,
  more: Partial<ServiceRequest> = {},
  company: Company = "A",
): Promise<ServiceAnswer> {
  const { id, generation } = await channel(w, company);
  return call(w, {
    run: RUN,
    can: CAN,
    holds: [{ companyId: w[company], generation }],
    channels: [{ channelId: id, generation, state: "open", sinceMs: 0 }],
    ...more,
  });
}

export const disconnect = (w: World) =>
  withCompany(w.pool, { userId: w.id.CA, companyId: w.A }, (c) =>
    c.query(
      `update messaging_channels set state = 'disconnected', state_at = now(), expired_reason = null,
              account_name = null, disconnected_by = $1, disconnected_at = now()`,
      [w.id.CA],
    ),
  );

/** Every time stored in the messaging tables becomes `seconds` older, `held_until` with them. */
export async function pass(w: World, seconds: number): Promise<void> {
  const tables = {
    messaging_channels:
      "state_at connected_at disconnected_at last_message_at service_seen_at lease_until account_since out_since gap_from gap_to erased_at held_until asked_at",
    conversations: "started_at last_entry_at phone_changed_at",
    conversation_entries: "wrote_at arrived_at",
    messaging_tasks: "placed_at granted_at ended_at",
    messaging_relations: "found_at looked_at invited_at confirmed_at",
  };
  for (const [table, columns] of Object.entries(tables))
    await w.db.owner.query(
      `update ${table} set ${columns
        .split(" ")
        .map((c) => `${c} = ${c} - make_interval(secs => ${seconds})`)
        .join(", ")}`,
    );
}

export async function rows<T = Record<string, unknown>>(
  w: World,
  sql: string,
  values: unknown[] = [],
): Promise<T[]> {
  return (await w.db.owner.query(sql, values)).rows as T[];
}
export const one = async <T = Record<string, unknown>>(
  w: World,
  sql: string,
  values: unknown[] = [],
): Promise<T> => (await rows<T>(w, sql, values))[0]!;

/** An owner's contact with these numbers, in company A unless said. */
export async function contact(
  w: World,
  phones: string[],
  company: Company = "A",
  by: Person = company === "A" ? "TL" : "Y",
): Promise<string> {
  return (
    await one<{ id: string }>(
      w,
      `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, lead_source)
       values ($1, '[Tên] Chủ', '{Seller}', $2, $3, $4, 'Referral') returning id`,
      [w[company], phones.join(", "), phones[0], w.id[by]],
    )
  ).id;
}

/** The team lead changes the numbers of a contact. */
export const phones = (w: World, id: string, some: string[]) =>
  as(w, "TL", (c) =>
    c.query(
      "update contacts set phones = $2, phone_key = $3, updated_by = $4, version = version + 1 where id = $1",
      [id, some.join(", "), some[0], w.id.TL],
    ),
  );

/** The team lead merges one contact into another. */
export const mergeContacts = (w: World, from: string, into: string, who: Person = "TL") =>
  as(w, who, (c) =>
    c.query(
      "update contacts set merged_into = $2, removed_at = now(), removed_by = $3, updated_by = $3, version = version + 1 where id = $1",
      [from, into, w.id[who]],
    ),
  );

/**
 * What a unit of the scene is asked for (`unit`), as the drawer writes it since row ZL-6: this very price in this very field. It
 * has nine digits in a row, as a phone number has; any other number, in this field too, is still searched for.
 */
export const SCENE_PRICE = /"listPrice":3000000000(?=[,}])/g;
/** A unit `keeper` keeps, owned by `owner`. */
export async function unit(
  w: World,
  keeper: Person,
  owner: string,
  company: Company = "A",
): Promise<string> {
  const { id } = await one<{ id: string }>(
    w,
    `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
     values (gen_random_uuid(), $1, 'Incomplete', 3000000000, $2, '[Tên]') returning id`,
    [w[company], w.id[keeper]],
  );
  await own(w, owner, id, company);
  return id;
}
export const own = (w: World, owner: string, listing: string, company: Company = "A") =>
  w.db.owner.query(
    `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by)
     values ($1, $2, $3, 'Seller', $4)`,
    [w[company], owner, listing, w.id.TL],
  );
export const disown = (w: World, owner: string) =>
  w.db.owner.query(
    "update listing_owners set removed_at = now(), removed_by = $2 where contact_id = $1",
    [owner, w.id.TL],
  );
export const handOver = (w: World, listing: string, to: Person) =>
  w.db.owner.query("update listings set list_agent_user_id = $2 where id = $1", [
    listing,
    w.id[to],
  ]);

let refs = 0;
export async function message(
  w: World,
  from: string,
  text: string,
  more: Partial<InboundMessage> = {},
  company: Company = "A",
): Promise<InboundMessage> {
  return {
    ...(await accountOf(w, HASH, company)),
    messageRef: `tin-${(refs += 1)}`,
    from,
    agoMs: 0,
    body: { kind: "text", text },
    ...more,
  };
}
/** The service brings messages, in a call of their own. */
export const bring = (w: World, ...messages: InboundMessage[]) => call(w, { run: RUN, messages });

/** What this person is called in this company. */
export const nameOf = async (w: World, who: Person, company: Company = "A") =>
  (
    await one<{ name: string }>(
      w,
      "select name from company_members where company_id = $1 and user_id = $2",
      [w[company], w.id[who]],
    )
  ).name;

/** Runs as a person of a company, committed. */
export const as = <T>(
  w: World,
  who: Person,
  fn: (c: DbClient) => Promise<T>,
  company: Company = "A",
): Promise<T> => withCompany(w.pool, { userId: w.id[who], companyId: w[company] }, fn);

type Placed = { taskId: string; entryId?: string; why?: string };
export const place = async (
  w: World,
  who: Person,
  task: Record<string, unknown>,
  company: Company = "A",
): Promise<Placed> => {
  const author = await nameOf(w, who, company);
  return as(
    w,
    who,
    async (c) =>
      (
        (
          await c.query("select app.messaging_place_task($1::jsonb) as r", [
            JSON.stringify({ requestId: randomUUID(), author, ...task }),
          ])
        ).rows[0] as { r: Placed }
      ).r,
    company,
  );
};
export const lookUp = (
  w: World,
  who: Person,
  phone: string,
  more: object = {},
  company: Company = "A",
) => place(w, who, { kind: "find-user", phone, ...more }, company);
export const send = (w: World, who: Person, conversationId: string, text: string, more = {}) =>
  place(w, who, { kind: "send-text", conversationId, text, ...more });

export const readTask = (w: World, who: Person, taskId: string, company: Company = "A") =>
  as(
    w,
    who,
    async (c) =>
      (
        (await c.query("select app.messaging_read_task($1) as r", [taskId])).rows[0] as {
          r: Record<string, unknown> | null;
        }
      ).r,
    company,
  );
export const state = (w: World, who: Person, company: Company = "A") =>
  as(
    w,
    who,
    async (c) =>
      (
        (await c.query("select app.messaging_state() as r")).rows[0] as {
          r: Record<string, unknown> | null;
        }
      ).r,
    company,
  );

export type Task = Record<string, unknown> & { id: string; state: string; why: string | null };
export const task = (w: World, id: string) =>
  one<Task>(w, "select * from messaging_tasks where id = $1", [id]);
export const entry = (w: World, id: string) =>
  one(w, "select * from conversation_entries where id = $1", [id]);

/** The service takes a task, is allowed to do it, and says how it went. */
export async function carryOut(
  w: World,
  taskId: string,
  result: TaskResult extends infer R ? (R extends unknown ? Omit<R, "taskId"> : never) : never,
  company: Company = "A",
): Promise<void> {
  const { granted } = await poll(w, { claims: [taskId] }, company);
  expect(granted?.map((g) => g.taskId)).toEqual([taskId]);
  const { settled } = await poll(w, { results: [{ taskId, ...result } as TaskResult] }, company);
  expect(settled).toContain(taskId);
}

/** A looks up the number and it is `user`: the way an owner is recognised. */
export async function recognise(
  w: World,
  who: Person,
  contactId: string,
  phone: string,
  user: string,
  company: Company = "A",
): Promise<string> {
  const { taskId } = await lookUp(w, who, phone, { contactId }, company);
  await carryOut(
    w,
    taskId,
    { outcome: "done", kind: "find-user", found: true, user, relation: "none" },
    company,
  );
  return (await conversationOf(w, user)).id;
}

export type Conversation = Record<string, unknown> & { id: string; contact_id: string | null };
export const conversationOf = (w: World, user: string) =>
  one<Conversation>(w, "select * from conversations where zalo_user = $1", [user]);

/** Its database carries the process: two measures of the record run the same file at the same time, on one server. */
export const inboxWorld = (suffix: string): Promise<World> =>
  world(`hop_thu_${suffix}_${process.pid}`);
export async function inbox(suffix: string): Promise<World> {
  const w = await inboxWorld(suffix);
  await connect(w);
  return w;
}
export const PHONE = "0900000001";

/** An owner of a unit LA keeps, recognised, who has written once. */
export async function talk(w: World, user = "u1", phone = PHONE) {
  const owner = await contact(w, [phone]);
  const listing = await unit(w, "LA", owner);
  const conversation = await recognise(w, "LA", owner, phone, user);
  await bring(w, await message(w, user, "Căn này còn không?"));
  return { owner, listing, conversation };
}

export const code = (err: unknown) => (err as { code?: string }).code;
/** The database's code when it refuses, else the number of rows. */
export async function outcome(run: Promise<{ rowCount: number | null }>): Promise<unknown> {
  try {
    return (await run).rowCount;
  } catch (err) {
    return code(err);
  }
}

// Row ZL-4 (migration 073): what is known of an owner on Zalo, and who invited them.
export const ABLE = { can: [...CAN, "ask-friend" as const] };
export const GREETING = "Chào anh/chị, em bên [Sàn A].";
export const invite = (
  w: World,
  who: Person,
  conversationId: string,
  more: object = {},
  company: Company = "A",
) => place(w, who, { kind: "ask-friend", conversationId, greeting: GREETING, ...more }, company);

/** The service does a task, and still knows how to invite afterwards. */
export async function settle(
  w: World,
  taskId: string,
  result: Parameters<typeof carryOut>[2],
): Promise<void> {
  await carryOut(w, taskId, result);
  await poll(w, ABLE);
}
export const nobody = { outcome: "done", kind: "find-user", found: false } as const;
export const saw = (user: string, relation: "friend" | "asked" | "asked-us" | "none" | "unknown") =>
  ({ outcome: "done", kind: "find-user", found: true, user, relation }) as const;

/** Someone looks an owner up as the block of a person does, and reads how it ended unless said. */
export async function look(
  w: World,
  who: Person,
  contactId: string | undefined,
  phone: string,
  result: typeof nobody | ReturnType<typeof saw>,
  { read = true } = {},
): Promise<string> {
  const { taskId } = await lookUp(w, who, phone, { contactId, card: true });
  await settle(w, taskId, result);
  if (read) await readTask(w, who, taskId);
  return taskId;
}

export type Relation = Record<string, unknown> & { conversation_id: string | null };
/** What is known of the person of a conversation, or of a contact nobody was tied to. */
export const relationOf = (w: World, id: string) =>
  one<Relation | undefined>(
    w,
    "select * from messaging_relations where conversation_id = $1 or contact_id = $1",
    [id],
  );

const versionOf = async (w: World, id: string) =>
  (await one<{ version: number }>(w, "select version from contacts where id = $1", [id])).version;
/** The team lead empties a contact. */
export async function eraseContact(w: World, id: string): Promise<void> {
  const version = await versionOf(w, id);
  const done = await as(w, "TL", async (c) => {
    // As the door does: whoever holds a conversation of this person is marked first, in the same transaction.
    await c.query("select app.mark_same_number_for_erase($1, null, current_date - 1)", [id]);
    return c.query("select code from app.erase_contact($1, $2, current_date - 1)", [id, version]);
  });
  expect(done.rows).toEqual([{ code: "ok" }]);
}
/** The team lead removes a contact from the brokerage. That it owns no unit is a rule of the contacts door, not asked here. */
export const removeContact = (w: World, id: string) =>
  as(w, "TL", (c) =>
    c.query(
      "update contacts set removed_at = now(), removed_by = $2, updated_by = $2, version = version + 1 where id = $1",
      [id, w.id.TL],
    ),
  );
export const linkFound = (
  w: World,
  who: Person,
  taskId: string,
  contactId: string,
  company: Company = "A",
) =>
  as(
    w,
    who,
    async (c) =>
      (
        (await c.query("select app.messaging_link_found($1, $2) as r", [taskId, contactId]))
          .rows[0] as { r: string }
      ).r,
    company,
  );
export const DAY = 86_400;

/** Rewrites a function in this world's own database, to see a measure go red. The edit must change it. */
export async function rewrite(w: World, name: string, edit: (body: string) => string) {
  const { d } = await one<{ d: string }>(w, "select pg_get_functiondef($1::regproc) as d", [name]);
  const after = edit(d);
  expect(after, name).not.toBe(d);
  await w.db.owner.query(after);
}
