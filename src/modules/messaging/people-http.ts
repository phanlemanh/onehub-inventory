// The doors that look an owner up and invite them (row ZL-4, decision 0102), for a list agent and one owner of a unit they
// keep. A body names one contact, one typed number or one conversation; the functions of the database ask again and decide.
import { z } from "zod";

import { readPhone } from "@/modules/contacts";
import { readContactPhones } from "@/modules/contacts/server";
import type { DbClient } from "@/modules/identity/server";
import { keepsListing } from "@/modules/listings/server";

import { greetingProblem } from "./greeting";
import { Id, json, nothing, Nothing, personDoor, storable, type InboxDeps } from "./inbox-http";
import { NAME_MS, type LookupView } from "./relation";
import { lookupScope, readRelation } from "./relation-store";
import {
  linkFound,
  lookupPlaced,
  placeTask,
  readInboxState,
  readTask,
  type LookupPlaced,
  type PlaceRefusal,
  type PlaceTask,
} from "./tasks";

export type PeopleHandlers = {
  lookContact(req: Request): Promise<Response>;
  lookNumber(req: Request): Promise<Response>;
  result(req: Request, taskId: string): Promise<Response>;
  tie(req: Request, taskId: string): Promise<Response>;
  invite(req: Request): Promise<Response>;
  relation(req: Request, contactId: string): Promise<Response>;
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

type Placed = LookupPlaced | "forbidden" | { refused: PlaceRefusal | "not-connected" | "expired" };

/** A brokerage that is not connected gets no task. One that only lost its connection does: the task itself ends so. */
async function place(client: DbClient, task: PlaceTask): Promise<Placed> {
  const state = (await readInboxState(client))?.channel.state;
  if (!state) return "forbidden";
  if (state === "not-connected" || state === "expired") return { refused: state };
  const placed = await placeTask(client, task);
  if (placed.placed) return lookupPlaced(placed);
  return placed.why === "not-allowed" ? "forbidden" : { refused: placed.why };
}

async function readLookup(client: DbClient, taskId: string): Promise<LookupView> {
  const task = await readTask(client, taskId);
  if (!task) return { state: "missing" };
  if (task.state === "going") return { state: "going" };
  // An answer that came and could not be kept is no reason of the service, and not a silence of the chat app either.
  if (task.state === "unclear") return { state: "ended", ...(!task.why && { why: "unclear" }) };
  // The database gives no reason to whoever lost the person while the lookup waited: the network was never asked (row ZL-8a).
  if (task.state !== "done") return { state: "ended", why: task.why ?? "forbidden" };
  if (task.result?.kind !== "find-user") return { state: "missing" };
  if (!task.result.found) return { state: "ended", why: "not-found" };
  const { user, relation, name, avatarUrl } = task.result;
  // Somebody nobody knows yet: what the chat app says of them is nobody's to read (row ZL-3).
  if (task.why === "held") return { state: "ended", why: "held" };
  const attached = task.why === "attached";
  const conversationId = attached ? undefined : await conversationOf(client, user);
  return {
    state: "found",
    relation,
    ...(name && { name }),
    ...(avatarUrl && { avatarUrl }),
    ...((name || avatarUrl) &&
      task.at && { leftMs: Math.max(0, Date.parse(task.at) + NAME_MS - Date.now()) }),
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
    // The unit is where the number is typed, no more: the task has none, and whoever looks up for the brokerage needs none.
    if (!(await keepsListing(client, listingId)) && (await lookupScope(client)) !== "company")
      return "forbidden";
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
    relation: door(
      "findOwnerOnZalo",
      nothing,
      Nothing,
      async (client, contactId) => (await readRelation(client, contactId)) ?? "forbidden",
    ),
  };
}
