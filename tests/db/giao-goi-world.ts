// Row ZL-3 (hop-thu-giao-va-quyen): what the tests of the call to an owner share. An owner in the book, a number looked up on Zalo, what a
// stranger says of themselves, the card for the call, the press, and what comes of a message sent after it.
import { randomUUID } from "node:crypto";

import { expect } from "vitest";

import type { Person, World } from "./bang-quyen-world";
import { age, ask, DAY } from "./giao-world";
import {
  carryOut,
  contact,
  lookUp,
  nobody,
  one,
  poll,
  rows,
  saw,
  send,
  unit,
} from "./hop-thu-world";

/** The door records whose the unit is; the helper of the inbox does not, and then every side of a merge would own it. */
export async function ownSide(w: World) {
  await w.db.owner.query("alter table listing_owners disable trigger user");
  await w.db.owner.query("update listing_owners set side = contact_id");
  await w.db.owner.query("alter table listing_owners enable trigger user");
}
/** An owner of a unit LA keeps, in the book since ten days. */
export async function owner(w: World, ...numbers: string[]) {
  const A = await contact(w, numbers);
  const listing = await unit(w, "LA", A);
  await ownSide(w);
  await age(w, 10 * DAY);
  return { A, listing };
}
export async function find(w: World, contactId: string, phone: string, user: string | null) {
  // The service speaks up first: a world made older has not heard from it for days, and would say «offline».
  await poll(w);
  const { taskId, why } = await lookUp(w, "TL", phone, { contactId });
  expect(why, `lookup of ${phone}`).toBeUndefined();
  await carryOut(w, taskId, user ? saw(user, "none") : nobody);
}
export const claim = async (w: World, who: Person, talk: string, phone: string, saved?: string) =>
  (
    await ask<{ r: string }>(w, who, "select app.messaging_claim($1, $2, $3) as r", [
      talk,
      phone,
      saved,
    ])
  ).r;
export type Card = {
  why?: string;
  contact?: string;
  tail?: string;
  number: string;
  wroteAt?: string;
};
export const card = async (w: World, who: Person, talk: string) =>
  (await ask<{ r: Card }>(w, who, "select app.messaging_call_card($1) as r", [talk])).r;
export const confirm = async (
  w: World,
  who: Person,
  talk: string,
  number: string,
  request: string = randomUUID(),
) =>
  (
    await ask<{ r: { confirmed?: true; why?: string } }>(
      w,
      who,
      "select app.messaging_confirm($1, $2, $3) as r",
      [talk, number, request],
    )
  ).r;
/** The code the unit is known by, as an import writes it. */
export const codeIt = async (w: World, listing: string, code: string) => {
  const { id } = await one<{ id: string }>(
    w,
    "insert into company_pending_units (company_id, raw_code) values ($1, $2) returning id",
    [w.A, code],
  );
  await rows(
    w,
    "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, false)",
    [listing, w.A, id],
  );
};
export const lock = async (w: World, who: Person, talk: string) =>
  (
    await ask<{ r: { why?: string; find?: boolean; call?: string | null } | null }>(
      w,
      who,
      "select app.conversation_lock($1) as r",
      [talk],
    )
  ).r;
export const calls = (w: World) =>
  rows<{ id: string; author: string; contact: string; number: string }>(
    w,
    `select id, author_user_id as author, owner_contact_id as contact, number_id as number
       from conversation_entries where kind = 'confirm' order by seq`,
  );
export const tasks = async (w: World) =>
  (await one<{ n: number }>(w, "select count(*)::int as n from messaging_tasks")).n;
export const numberId = async (w: World, contactId: string, phone: string) =>
  (
    await one<{ id: string }>(
      w,
      "select id from contact_numbers where contact_id = $1 and phone = $2",
      [contactId, phone],
    )
  ).id;
/** How many messages Zalo is given when somebody presses send now, or why the door refuses; whatever is given is sent. */
export async function reaches(w: World, who: Person, talk: string): Promise<number | string> {
  await poll(w);
  const { taskId, why } = await send(w, who, talk, "Chào anh/chị");
  if (!taskId) return why ?? "no reason";
  const { granted } = await poll(w, { claims: [taskId] });
  const { granted: again } = await poll(w, { claims: [taskId] });
  await poll(w, {
    results: [{ taskId, kind: "send-text", outcome: "done", messageRef: `da-${taskId}` }],
  });
  return new Set([...(granted ?? []), ...(again ?? [])].map((g) => g.taskId)).size;
}
/** Every message Zalo was ever given for a conversation. */
export const given = async (w: World, talk: string) =>
  (
    await one<{ n: number }>(
      w,
      `select count(*)::int as n from messaging_tasks t join conversation_entries e on e.id = t.entry_id
        where e.conversation_id = $1 and t.kind = 'send-text' and t.granted_at is not null`,
      [talk],
    )
  ).n;
export const sent = async (w: World, who: Person, talk: string) => {
  await poll(w);
  const { taskId, why } = await send(w, who, talk, "Chào anh/chị");
  return taskId ? "sent" : why;
};
