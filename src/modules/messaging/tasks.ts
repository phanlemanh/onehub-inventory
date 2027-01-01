// One thing for one person, placed by the one who pressed (rows ZL-2 and ZL-4, decision 0101). The database decides
// whether it may be placed, in the same lock as the day's count; here is only its shape and its answer.
import { sessionMemberName, type DbClient } from "@/modules/identity/server";

import type { ChannelState } from "./conversation";
import type { TaskResult } from "./service-protocol";

export type PlaceTask =
  | {
      kind: "send-text";
      /** Null: only to hear of a press that may have been stored; nothing new is placed. */
      conversationId: string | null;
      text: string;
      requestId: string;
      /** The unit it asks about (row ZL-5). */
      listingId?: string;
      /** A message of this conversation that is sent again: it asks about the same unit. */
      again?: string;
    }
  | { kind: "find-user"; phone: string; contactId?: string; card: boolean; requestId: string }
  /** The number that a conversation still has to be checked by: the database picks it (row ZL-3). */
  | { kind: "find-user"; conversationId: string; card: false; requestId: string }
  | { kind: "ask-friend"; conversationId: string; greeting: string; requestId: string };

/** `asked`, `look-first`, `friend` are of an invitation: one still holds, look the person up first, friends already. */
export type PlaceRefusal =
  | "day-full"
  /** The buyers' share of the day is used up (row ZL-8a); the owners still have theirs. */
  | "buyer-day-full"
  | "not-allowed"
  | "never-wrote"
  | "number-changed"
  | "old-account"
  | "asked"
  | "look-first"
  | "friend"
  /** It is not certain that this person is the owner (row ZL-3). */
  | "locked"
  | "nothing-to-look-up"
  /** Plain words in the place of a message with units, which goes again only through its own door (row ZL-8). */
  | "has-units"
  /** Whoever pressed does not keep the unit, or the receiver is not its owner (row ZL-5). */
  | "unit-moved";

export type OutcomeView = {
  state: "going" | "done" | "not-done" | "unclear";
  why?: string;
  at?: string;
  now?: string;
};

/** For the person who placed it. `result` is what the service found or did, until its time is up. */
export type TaskView = OutcomeView & { result?: Extract<TaskResult, { outcome: "done" }> };

const one = async <T>(client: DbClient, sql: string, values: unknown[] = []): Promise<T> =>
  ((await client.query(`select ${sql} as answer`, values)).rows[0] as { answer: T }).answer;

const time = (value: string) => new Date(value).toISOString();

export type LookupPlaced = {
  taskId: string;
  /** The last three digits of the number looked up at a contact, for whoever may open it (row ZL-8a). */
  tail?: string;
};
export const lookupPlaced = ({ taskId, tail }: LookupPlaced): LookupPlaced => ({
  taskId,
  ...(tail && { tail }),
});
/** The same `requestId` gives the same task, whatever comes with it. */
export async function placeTask(
  client: DbClient,
  task: PlaceTask,
): Promise<
  | { placed: true; taskId: string; entryId?: string; tail?: string }
  | { placed: false; why: PlaceRefusal }
> {
  const author = task.kind === "send-text" ? ((await sessionMemberName(client)) ?? "—") : undefined;
  const answer = await one<
    { taskId: string; entryId?: string; tail?: string } | { why: PlaceRefusal }
  >(client, "app.messaging_place_task($1::jsonb)", [JSON.stringify({ ...task, author })]);
  return "why" in answer ? { placed: false, why: answer.why } : { placed: true, ...answer };
}

/** Null for someone who neither placed the task nor may see the numbers of its contact. */
export async function readTask(client: DbClient, taskId: string): Promise<TaskView | null> {
  const task = await one<TaskView | null>(client, "app.messaging_read_task($1)", [taskId]);
  return task && { ...task, ...(task.at ? { at: time(task.at) } : {}) };
}

/** How a task ended, with nothing the service found. */
export async function readOutcome(client: DbClient, taskId: string): Promise<OutcomeView | null> {
  const task = await readTask(client, taskId);
  if (!task) return null;
  const { state, why, at, now } = task;
  return { state, ...(why && { why }), ...(at && { at }), ...(now && { now }) };
}

/** Ties what a lookup found to a contact saved after it. `missed`: nobody was found, and that is noted for the contact. */
export const linkFound = (
  client: DbClient,
  { taskId, contactId }: { taskId: string; contactId: string },
): Promise<"linked" | "missed" | "attached" | "not-found"> =>
  one(client, "app.messaging_link_found($1, $2)", [taskId, contactId]);

export type InboxState = {
  channel: ChannelState;
  /** The hash of the account connected now; it stays on the server. */
  account: string | null;
  gap?: { from: string; to: string };
  held: boolean;
  room: Record<"find-user" | "ask-friend", boolean>;
  /** The share of the buyers inside the brokerage's own room (row ZL-8a). */
  buyerRoom: Record<"find-user" | "ask-friend", boolean>;
};

/** Null for someone without an inbox. */
export async function readInboxState(client: DbClient): Promise<InboxState | null> {
  const row = await one<
    (ChannelState & Omit<InboxState, "channel" | "account"> & { account?: string }) | null
  >(client, "app.messaging_state()");
  if (!row) return null;
  return {
    channel: {
      state: row.state,
      ...(row.since && { since: time(row.since) }),
      ...(row.admins && { admins: row.admins }),
    },
    account: row.account ?? null,
    ...(row.gap && { gap: { from: time(row.gap.from), to: time(row.gap.to) } }),
    held: row.held,
    room: row.room,
    buyerRoom: row.buyerRoom,
  };
}

/** An early word for the screen; placing a task asks again. */
export async function dayHasRoom(
  client: DbClient,
  kind: "find-user" | "ask-friend",
): Promise<boolean> {
  return (await readInboxState(client))?.room[kind] ?? false;
}

export async function channelState(client: DbClient): Promise<ChannelState> {
  return (await readInboxState(client))?.channel ?? { state: "not-connected" };
}
