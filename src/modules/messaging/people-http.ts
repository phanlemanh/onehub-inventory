// The doors that look an owner up and invite them (row ZL-4, decision 0102), for a list agent and one owner of a unit they
// keep. A body names one contact, one typed number or one conversation; the functions of the database ask again and decide.
import { z } from "zod";

import { readPhone } from "@/modules/contacts";
import { readContactPhones } from "@/modules/contacts/server";
import type { DbClient } from "@/modules/identity/server";
import { keepsListing } from "@/modules/listings/server";

import { greetingProblem } from "./greeting";
import { Id, json, nothing, Nothing, personDoor, storable, type InboxDeps } from "./inbox-http";
import type { Relation } from "./service-protocol";
import {
  linkFound,
  placeTask,
  readInboxState,
  readTask,
  type PlaceRefusal,
  type PlaceTask,
} from "./tasks";

export type PeopleHandlers = {
  lookContact(req: Request): Promise<Response>;
  lookNumber(req: Request): Promise<Response>;
  result(req: Request, taskId: string): Promise<Response>;
  tie(req: Request, taskId: string): Promise<Response>;
  invite(req: Request): Promise<Response>;
};

/** What the person who pressed reads of a lookup. The id of the person it found never leaves the server. */
export type LookupView =
  | { state: "going" }
  | { state: "missing" }
  /** A reason of the service, `not-found`, or `unclear` when nobody answered. */
  | { state: "ended"; why: string }
  | {
      state: "found";
      relation: Relation;
      name?: string;
      avatarUrl?: string;
      /** Where an invitation would go; absent while the person is tied to no owner of a unit one keeps. */
      conversationId?: string;
      /** The person belongs to another contact of the brokerage. */
      attached?: true;
    };

const Contact = z.strictObject({ requestId: Id, contactId: Id });
const Typed = z.strictObject({
  requestId: Id,
  listingId: Id,
  phone: z.string().transform((typed, ctx) => {
    const read = readPhone(typed);
    if (read.ok) return read.digits;
    ctx.addIssue("not a number");
    return z.NEVER;
  }),
});
const Tie = z.strictObject({ contactId: Id });
const Invitation = z.strictObject({
  requestId: Id,
  conversationId: Id,
  // Never trimmed: it goes as the person wrote it.
  greeting: z
    .string()
    .refine((text) => greetingProblem(text) === null && !text.includes("\u0000"))
    .transform(storable),
});

type Placed =
  { taskId: string } | "forbidden" | { refused: PlaceRefusal | "not-connected" | "expired" };

/** A brokerage that is not connected gets no task. One that only lost its connection does: the task itself ends so. */
async function place(client: DbClient, task: PlaceTask): Promise<Placed> {
  const state = (await readInboxState(client))?.channel.state;
  if (!state) return "forbidden";
  if (state === "not-connected" || state === "expired") return { refused: state };
  const placed = await placeTask(client, task);
  if (placed.placed) return { taskId: placed.taskId };
  return placed.why === "not-allowed" ? "forbidden" : { refused: placed.why };
}

async function readLookup(client: DbClient, taskId: string): Promise<LookupView> {
  const task = await readTask(client, taskId);
  if (!task) return { state: "missing" };
  if (task.state === "going") return { state: "going" };
  if (task.state !== "done") return { state: "ended", why: task.why ?? "unclear" };
  if (task.result?.kind !== "find-user") return { state: "missing" };
  if (!task.result.found) return { state: "ended", why: "not-found" };
  const { user, relation, name, avatarUrl } = task.result;
  const attached = task.why === "attached";
  const conversationId = attached ? undefined : await conversationOf(client, user);
  return {
    state: "found",
    relation,
    ...(name && { name }),
    ...(avatarUrl && { avatarUrl }),
    ...(conversationId && { conversationId }),
    ...(attached && { attached }),
  };
}

/** The conversation with this person on the account connected now, when they are an owner of a unit one keeps. */
async function conversationOf(client: DbClient, user: string): Promise<string | undefined> {
  const { rows } = await client.query(
    `select id::text as id from conversations
      where zalo_user = $1 and account = $2 and phone_changed_at is null`,
    [user, (await readInboxState(client))?.account ?? null],
  );
  return (rows[0] as { id: string } | undefined)?.id;
}

export function createPeopleHandlers(deps: InboxDeps): PeopleHandlers {
  const door = personDoor(deps, "people");
  const lookContact = door("findOwnerOnZalo", json, Contact, async (client, _id, body) => {
    const [phone] = await readContactPhones(client, body.contactId);
    if (!phone) return "forbidden";
    return place(client, { kind: "find-user", phone, card: true, ...body });
  });
  const lookNumber = door("findOwnerOnZalo", json, Typed, async (client, _id, body) => {
    const { requestId, listingId, phone } = body;
    if (!(await keepsListing(client, listingId))) return "forbidden";
    return place(client, { kind: "find-user", phone, card: true, requestId });
  });
  const invite = door("sendFriendInvitation", json, Invitation, (client, _id, body) =>
    place(client, { kind: "ask-friend", ...body }),
  );
  return {
    lookContact: (req) => lookContact(req, null),
    lookNumber: (req) => lookNumber(req, null),
    result: door("findOwnerOnZalo", nothing, Nothing, readLookup),
    tie: door("findOwnerOnZalo", json, Tie, async (client, taskId, { contactId }) => {
      const linked = await linkFound(client, { taskId, contactId });
      return linked === "not-found" ? linked : { linked };
    }),
    invite: (req) => invite(req, null),
  };
}
