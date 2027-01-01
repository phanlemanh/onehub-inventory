// Row ZL-5 (nhan-chu-nha-tu-hom-nay): what the tests of its doors share. A door as one person, a press, and the message carried to Zalo.
import { randomUUID } from "node:crypto";

import { expect } from "vitest";

import type { AskSent, AskView } from "@/modules/messaging/ask";

import type { Person, World } from "./bang-quyen-world";
import { openDoors } from "./giao-cua-world";
import { one, poll, rows, type Company } from "./hop-thu-world";

export const ASK = "Căn này anh chị còn bán không?";
type Answer = { status: number; body: unknown };
/** One door as one person, with the permission table asked for real. */
export async function knock(
  w: World,
  who: Person,
  door: "list" | "open" | "send" | "tasks" | "talks",
  {
    id,
    body,
    query,
    company,
  }: { id?: string; body?: object; query?: string; company?: Company } = {},
): Promise<Answer> {
  const said: [string, number, string][] = [];
  const { call } = openDoors(w, who, said, { tableAsks: true, ...(company && { company }) });
  const answer = await call(`ask.${door}`, id, body, query);
  return { status: said[0]![1], body: answer };
}
/** What an open door says. */
async function hear<T>(...asked: Parameters<typeof knock>): Promise<T> {
  const { status, body } = await knock(...asked);
  expect(status, JSON.stringify(body)).toBe(200);
  return body as T;
}
export const open = (w: World, listing: string, owner?: string, who: Person = "LA") =>
  hear<AskView>(w, who, "open", { id: listing, ...(owner && { query: `?owner=${owner}` }) });
/**
 * A press names the conversation the drawer shows; here it is the one a drawer opened now would show. Whom the drawer is closed to has the
 * last one of this owner, as the database holds it: whoever is refused is refused with the right id in hand, not for a wrong one. An
 * owner without any has none to name, and a test says itself which one it presses with.
 */
export async function press(
  w: World,
  who: Person,
  listing: string,
  contactId: string,
  more: { conversationId?: string } = {},
) {
  const { body } = await knock(w, who, "open", { id: listing, query: `?owner=${contactId}` });
  const [last] = await rows<{ id: string }>(
    w,
    "select id from conversations where contact_id = $1 order by last_entry_at desc nulls last, id limit 1",
    [contactId],
  );
  const shown = (body as Partial<AskView>).talk?.conversationId;
  const conversationId = more.conversationId ?? shown ?? last?.id;
  if (!conversationId) throw new Error("no conversation of this owner: the test has to name one");
  return knock(w, who, "send", {
    id: listing,
    body: { requestId: randomUUID(), contactId, conversationId, text: ASK },
  });
}
/** LA asks, and the service carries the message to Zalo. */
export async function ask(w: World, listing: string, owner: string, who: Person = "LA") {
  const { status, body } = await press(w, who, listing, owner);
  expect(status, JSON.stringify(body)).toBe(200);
  const { id } = (body as AskSent).entry!;
  await carried(w, id);
  return id;
}
async function carried(w: World, entryId: string) {
  const { id: taskId } = await one<{ id: string }>(
    w,
    "select id from messaging_tasks where entry_id = $1",
    [entryId],
  );
  await poll(w, { claims: [taskId] });
  await poll(w, {
    results: [{ taskId, outcome: "done", kind: "send-text", messageRef: `gui-${entryId}` }],
  });
}
export const written = (w: World) =>
  one<{ entries: number; tasks: number }>(
    w,
    "select (select count(*)::int from conversation_entries) as entries, (select count(*)::int from messaging_tasks) as tasks",
  );
