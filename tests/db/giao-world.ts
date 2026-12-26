// What the tests of row ZL-3 (hop-thu-giao-va-quyen, migration 074) add to the inbox scene of ZL-2: people who come and go through
// the real functions, a conversation given to somebody, a stranger saved, and who is in charge according to the database.
import { expect } from "vitest";

import { createContactsHandlers } from "@/modules/contacts/contacts-http";
import { createOwnersHandlers } from "@/modules/contacts/owners-http";
import { withCompany, type DbClient } from "@/modules/identity/with-company";

import type { Person, World } from "./bang-quyen-world";
import { as, bring, conversationOf, disown, message, one, pass, rows } from "./hop-thu-world";

/** One row of a function of the product, called by a person of company A. */
export const ask = async <T = Record<string, unknown>>(
  w: World,
  who: Person,
  sql: string,
  values: unknown[] = [],
): Promise<T> => (await as(w, who, (c: DbClient) => c.query(sql, values))).rows[0] as T;

/** The company admin does something about a member; the answer of the function. */
export const lock = async (w: World, who: Person) =>
  (await ask<{ s: string }>(w, "CA", "select app.member_lock($1) as s", [w.id[who]])).s;
export const unlockMember = async (w: World, who: Person) =>
  (await ask<{ s: string }>(w, "CA", "select app.member_unlock($1) as s", [w.id[who]])).s;
export const removeMember = async (w: World, who: Person) =>
  (await ask<{ s: string }>(w, "CA", "select app.member_remove($1) as s", [w.id[who]])).s;
export const setRoles = async (w: World, who: Person, ...roles: string[]) =>
  (
    await ask<{ s: string }>(w, "CA", "select app.member_set_roles($1, $2) as s", [
      w.id[who],
      roles,
    ])
  ).s;

/** Invites a person by their address: someone new is known by this name from then on, someone removed comes back. */
export async function invite(w: World, name: string, ...roles: string[]): Promise<Person> {
  const { status, user_id } = await ask<{ status: string; user_id: string }>(
    w,
    "CA",
    "select * from app.member_invite($1, $2, $3)",
    [`${name.toLowerCase()}@example.test`, `[Tên] ${name}`, roles],
  );
  if (status !== "ok") throw new Error(`invite ${name}: ${status}`);
  w.id[name as Person] = user_id;
  return name as Person;
}

/** The team lead gives a unit to somebody, or to nobody. */
export const changeKeeper = async (w: World, listing: string, to: Person | null) =>
  (
    await ask<{ code: string }>(
      w,
      "TL",
      "select code from app.change_list_agent($1, (select list_agent_user_id from listings where id = $1), $2)",
      [listing, to && w.id[to]],
    )
  ).code;
export const claimUnit = async (w: World, who: Person, listing: string) =>
  (await ask<{ code: string }>(w, who, "select code from app.claim_listing($1)", [listing])).code;

/** What the door of assigning writes (migration 075): the line and the columns together. `to` null takes it back. */
export async function assign(w: World, conversation: string, to: Person | null): Promise<string> {
  const { id } = await one<{ id: string }>(
    w,
    `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, about_user_id, about_name,
                                       request_id)
     values ($1, $2, 'assign', $3, (select name from company_members where company_id = $1 and user_id = $3), $4,
             case when $4::uuid is not null then coalesce((select name from company_members where company_id = $1 and user_id = $4), '[Tên]') end,
             gen_random_uuid()) returning id`,
    [w.A, conversation, w.id.TL, to && w.id[to]],
  );
  await w.db.owner.query(
    `update conversations set assigned_to = $2, assigned_by = $3, assigned_at = now(), assignment = $4, assignment_seen_at = null
      where id = $1`,
    [conversation, to && w.id[to], w.id.TL, id],
  );
  return id;
}

/** Somebody whose number Zalo does not show writes to the brokerage. */
export async function stranger(w: World, user = "u-la", text = "Chào sàn"): Promise<string> {
  await bring(w, await message(w, user, text));
  return (await conversationOf(w, user)).id;
}
/** What saving a stranger writes on the conversation (migration 076). */
export const saveAs = (w: World, conversation: string, contact: string, phone: string) =>
  w.db.owner.query(
    "update conversations set saved_contact = $2, claimed_phone = $3 where id = $1",
    [conversation, contact, phone],
  );

const nameOf = (w: World, id: string) =>
  Object.entries(w.id).find(([, value]) => value === id)?.[0] ?? id;
/** Who is in charge of a conversation, and why, as the one function says: «LA unit», «F assigned». */
export const inCharge = async (w: World, conversation: string, company = w.A) =>
  (
    await rows<{ user_id: string; how: string }>(
      w,
      "select user_id, how from app.messaging_in_charge($1, null, $2)",
      [company, conversation],
    )
  )
    .map((r) => `${nameOf(w, r.user_id)} ${r.how}`)
    .sort();

/** One statement as the messaging role, in the session of `who`, or in nobody's as when the Zalo service calls. */
export async function asService<T = Record<string, unknown>>(
  w: World,
  who: Person | null,
  sql: string,
  values: unknown[] = [],
): Promise<T[]> {
  await w.db.owner.query("begin");
  try {
    await w.db.owner.query(
      "select set_config('app.user_id', $1, true), set_config('app.company_id', $2, true)",
      [who ? w.id[who] : "", who ? w.A : ""],
    );
    await w.db.owner.query("set local role quy_hang_messaging");
    return (await w.db.owner.query(sql, values)).rows as T[];
  } finally {
    await w.db.owner.query("rollback");
  }
}

/** The team lead changes a contact, one version on. */
export const changeContact = (w: World, contact: string, set: string, value: string) =>
  as(w, "TL", (c) =>
    c.query(`update contacts set ${set}, version = version + 1 where id = $1`, [contact, value]),
  );
/** The team lead removes a contact, as the product has it: once it owns no unit. */
export async function removeContact(w: World, contact: string): Promise<void> {
  await disown(w, contact);
  await changeContact(w, contact, "removed_at = now(), removed_by = $2", w.id.TL);
}
/**
 * The rules that close the conversation of a removed contact, for `without`: to its readers, to whoever acts on it, and, for a
 * message that goes out, the two of migration 076 behind them: the number that left with the contact, and the lock.
 */
export const REMOVED: Record<
  "read" | "act" | "number" | "lock",
  readonly [string, string, string]
> = {
  read: ["app.conversations_of_removed_contacts()", "c.removed_at is not null", "false"],
  act: [
    "app.messaging_right_holds(uuid, uuid, uuid, text, uuid)",
    "c.removed_at is not null",
    "false",
  ],
  number: [
    "app.messaging_refusal(messaging_channels, uuid, text, uuid, text, uuid, uuid)",
    "v_talk.phone_changed_at is not null",
    "false",
  ],
  lock: [
    "app.messaging_refusal(messaging_channels, uuid, text, uuid, text, uuid, uuid)",
    "app.messaging_ground(v_talk.id) is null",
    "false",
  ],
};

/** Takes one condition out of a function of this world's own database, to see that a measure turns red without it. */
export async function without(w: World, signature: string, rule: string, instead = "") {
  const { d } = await one<{ d: string }>(w, "select pg_get_functiondef($1::regprocedure) as d", [
    signature,
  ]);
  if (d.split(rule).length !== 2) throw new Error(`${signature}: «${rule}» is not there once`);
  await w.db.owner.query(d.replace(rule, () => instead));
}

/** Everything of ZL-2 and of this row becomes `seconds` older, and with it the day people joined. */
export async function age(w: World, seconds: number): Promise<void> {
  await pass(w, seconds);
  const tables = {
    messaging_channels: "first_connected_at account_changed_at",
    conversations: "assigned_at assignment_seen_at",
    contact_numbers: "entered_at gone_at",
    number_lookups: "first_at last_at",
    conversation_viewers: "seen_at",
    company_members: "invited_at",
  };
  for (const [table, columns] of Object.entries(tables))
    await w.db.owner.query(
      `update ${table} set ${columns
        .split(" ")
        .map((c) => `${c} = ${c} - make_interval(secs => ${seconds})`)
        .join(", ")}`,
    );
}
export const DAY = 86_400;

/** The doors of Contacts and of the owners of a unit, as the product has them; only the sign-in is a stand-in. */
export function doors(w: World) {
  const deps = {
    withCompany,
    door: async (req: Request) => {
      const who = req.headers.get("x-who") as Person;
      const scope = who === "TL" ? ("company" as const) : ("own" as const);
      return { pool: w.pool, ctx: { userId: w.id[who], companyId: w.A }, scope };
    },
  };
  const contacts = createContactsHandlers(deps);
  const owners = createOwnersHandlers(deps);
  const request = (who: Person, method: string, body: unknown) =>
    new Request("http://127.0.0.1:3485/api/v1/x", {
      method,
      headers: { "content-type": "application/json", "x-who": who },
      body: JSON.stringify(body),
    });
  const read = async (res: Response) => {
    if (res.status >= 300) throw new Error(`${res.status} ${await res.text()}`);
    return (await res.json()) as Record<string, unknown>;
  };
  return {
    /** `from` is merged into `into`, which is kept. */
    merge: async (from: string, into: string) => {
      const { version } = await one<{ version: number }>(
        w,
        "select version from contacts where id = $1",
        [into],
      );
      await read(await contacts.merge(request("TL", "POST", { from, version }), into));
    },
    /** Records the owner of a unit by a number. */
    addOwner: async (listing: string, phone: string, who: Person = "TL") =>
      read(
        await owners.add(
          request(who, "POST", { fullName: "[Tên] Chủ", phone, contactType: "Seller" }),
          listing,
        ),
      ),
    /** Takes off whoever is recorded as the owner of a unit. */
    removeOwner: async (listing: string, who: Person = "TL") => {
      const { id } = await one<{ id: string }>(
        w,
        "select id from listing_owners where listing_id = $1 and removed_at is null",
        [listing],
      );
      const res = await owners.remove(request(who, "DELETE", undefined), listing, id);
      if (res.status !== 204) throw new Error(`${res.status} ${await res.text()}`);
    },
  };
}

/** The team lead erases a contact as the door does: whoever holds a conversation it once had is marked first, then it is emptied. */
export async function erase(w: World, id: string): Promise<void> {
  const { rows } = await as(w, "TL", async (c) => {
    await c.query("select app.mark_same_number_for_erase($1, null, current_date - 1)", [id]);
    return c.query(
      "select code from app.erase_contact($1, (select version from contacts where id = $1), current_date - 1)",
      [id],
    );
  });
  expect(rows).toEqual([{ code: "ok" }]);
}
