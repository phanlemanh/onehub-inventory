// The doors of a person on the inbox (row ZL-2). Each opens the shared action door before it reads the body; the row rules and
// the functions of migration 072 ask again. A body names one conversation or one number, never a receiver.
import { z } from "zod";

import type { ActionName } from "@/modules/identity";
import type { DbClient, DbPool, DoorError, OpenedDoor } from "@/modules/identity/server";
import type { PublicWords } from "@/modules/sharing";

import { readCard, sendPressed } from "./card-store";
import {
  addNote,
  findForConversation,
  findOwner,
  markConversation,
  readConversation,
  readInbox,
  setEntrySide,
} from "./conversation-store";
import type { OpenDeps } from "./reply/store";
import { errorCode } from "./service-http";
import { LIMITS } from "./service-protocol";
import { ANOTHER_OWNER, TAB_OWNER, tabOwner } from "./tab-owner";
import { readOutcome } from "./tasks";

export interface InboxDeps {
  door(req: Request, action: ActionName): Promise<OpenedDoor | DoorError>;
  withCompany<T>(
    pool: DbPool,
    ctx: { userId: string; companyId: string },
    fn: (client: DbClient) => Promise<T>,
  ): Promise<T>;
}

export type OfOne = (req: Request, id: string) => Promise<Response>;
export type InboxHandlers = {
  list(req: Request): Promise<Response>;
  open: OfOne;
  /** By its own id: the only address of a conversation with somebody unknown. */
  read: OfOne;
  /** `words`: how a card names things; without them a message with a card fails (row ZL-7). */
  send(req: Request, id: string, words?: PublicWords): Promise<Response>;
  /** The card of one unit, to look at before it goes (row ZL-7). */
  card(req: Request, id: string, listing: string, words: PublicWords): Promise<Response>;
  note: OfOne;
  mark: OfOne;
  /** Which side of a deal one line of a conversation belongs to (row ZL-8a). */
  tag(req: Request, id: string, entry: string): Promise<Response>;
  find(req: Request): Promise<Response>;
  task: OfOne;
};

const STATUS = {
  unauthenticated: 401,
  forbidden: 403,
  "bad-request": 400,
  "not-found": 404,
  "assignment-paused": 404,
  conflict: 409,
  "server-error": 500,
} as const;
type Problem = keyof typeof STATUS;
const problem = (code: Problem, why?: Problem) =>
  Response.json({ error: code, ...(why && { why }) }, { status: STATUS[code] });
/** An assignment that stands still is no conversation to read, with the reason beside it (row ZL-8a). */
const plain = (code: Problem) =>
  code === "assignment-paused" ? problem("not-found", code) : problem(code);

const refused = (why: unknown, more: object = {}) =>
  Response.json({ error: "conflict", why, ...more }, { status: 409 });

export const Id = z.uuid();
const Seq = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
/** Half of a pair of characters cannot be stored. */
export const storable = (text: string) => text.replace(/\p{Surrogate}/gu, "\uFFFD");
export const Written = z.strictObject({
  requestId: Id,
  text: z
    .string()
    .max(LIMITS.sendChars)
    .refine((text) => text.trim() !== "" && !text.includes("\u0000"))
    .transform(storable),
});
/**
 * Sent again, a message names the one it repeats: the unit it asks about is copied from there (row ZL-5). With the card of a
 * unit it says which text was looked at, never the text, and needs no words of its own (row ZL-7).
 */
const Sent = z.union([
  Written.extend({ again: Id.optional() }),
  z.strictObject({
    requestId: Id,
    text: z
      .string()
      .max(LIMITS.sendChars)
      .refine((text) => !text.includes("\u0000"))
      .transform(storable),
    card: z.strictObject({ listingId: Id, digest: z.string().regex(/^[0-9a-f]{64}$/) }),
  }),
]);
const Marked = z.strictObject({ status: z.enum(["open", "done"]), seenSeq: Seq });
const Side = z.strictObject({ side: z.enum(["list", "buyer"]) });
const Find = z.union([
  z.strictObject({ requestId: Id, contactId: Id, phone: z.number().int().min(0) }),
  z.strictObject({ requestId: Id, conversationId: Id }),
]);
const Page = z.object({
  conversation: z.string().optional(),
  before: z.coerce.number().pipe(Seq).optional(),
});
/** Whom a search goes over; any other word asks for nothing more. */
const Listed = z.object({ owners: z.literal("all").optional().catch(undefined) });
export const Nothing = z.unknown();

export const json = (req: Request) => req.json().catch(() => undefined);
export const query = async (req: Request) => Object.fromEntries(new URL(req.url).searchParams);
export const nothing = async () => undefined;

/** Runs in one transaction of the person's brokerage, under the row rules. */
export type Within = <T>(fn: (client: DbClient) => Promise<T>) => Promise<T>;

/** Who asks, and from a tab of their own; or the answer that refuses them. */
export async function entered(
  deps: InboxDeps,
  req: Request,
  action: ActionName,
  id: string | null,
): Promise<OpenedDoor | Response> {
  const door = await deps.door(req, action);
  if (typeof door === "string") return plain(door);
  const drawnFor = req.headers.get(TAB_OWNER);
  if (drawnFor !== null && drawnFor !== tabOwner(door.ctx.userId, door.ctx.companyId))
    return refused(ANOTHER_OWNER);
  return id !== null && !Id.safeParse(id).success ? plain("not-found") : door;
}

/** One door of a person: who, then the body, then one transaction; `what` names it in the log. */
export function personDoor(deps: InboxDeps, what: string) {
  const apart = personDoorApart(deps, what);
  return <Body>(
    action: ActionName,
    read: (req: Request) => Promise<unknown>,
    body: z.ZodType<Body>,
    run: (
      client: DbClient,
      id: string,
      body: Body,
      who: OpenedDoor["ctx"],
    ) => Promise<object | Problem>,
  ) =>
    apart(action, read, body, (within, id, parsed, who) =>
      within((client) => run(client, id, parsed, who)),
    );
}

/** The same door for a call that waits for something outside between two transactions (row ZL-6). */
export function personDoorApart(deps: InboxDeps, what: string) {
  // The screens take a reason for «nothing is stored», also of a press before this one whose answer was lost. A body refused
  // unread does not say that, so it goes without one. The screen of a photo counts each add by itself, and has to know that this
  // one is not in (row ZL-7).
  const error = (code: Problem) =>
    what === "photo" && code === "bad-request" ? problem(code, code) : plain(code);
  const handler =
    <Body>(
      action: ActionName,
      read: (req: Request) => Promise<unknown>,
      body: z.ZodType<Body>,
      run: (
        within: Within,
        id: string,
        body: Body,
        who: OpenedDoor["ctx"],
      ) => Promise<object | Problem>,
    ) =>
    async (req: Request, id: string | null): Promise<Response> => {
      try {
        const door = await entered(deps, req, action, id);
        if (door instanceof Response) return door;
        const parsed = body.safeParse(await read(req));
        if (!parsed.success) return error("bad-request");
        const within: Within = (fn) => deps.withCompany(door.pool, door.ctx, fn);
        const result = await run(within, id ?? "", parsed.data, door.ctx);
        if (typeof result === "string") return error(result);
        // Refused by a rule of the conversation or of the day: the screen says which one.
        if ("refused" in result) {
          const { refused: why, ...more } = result;
          return refused(why, more);
        }
        return Response.json(result, { headers: { "cache-control": "no-store" } });
      } catch (err) {
        console.error(`[messaging] ${what} call failed:`, errorCode(err));
        return error("server-error");
      }
    };
  return handler;
}

/** With `replies`, what row ZL-6 shows beside a conversation; without it nothing is read of the switch. */
export type ConversationDeps = InboxDeps & {
  replies?: () => Pick<OpenDeps, "limits" | "now">;
};

export function createInboxHandlers(deps: ConversationDeps): InboxHandlers {
  const handler = personDoor(deps, "inbox");
  const list = handler("viewConversations", query, Listed, (client, _id, of) =>
    readInbox(client, of),
  );
  const find = handler("findOwnerOnZalo", json, Find, (client, _id, body) =>
    "conversationId" in body ? findForConversation(client, body) : findOwner(client, body),
  );
  const open = handler("viewConversations", query, Page, (client, contactId, page) =>
    readConversation(client, contactId, page, deps.replies?.()),
  );
  return {
    list: (req) => list(req, null),
    open: (req, id) => {
      // The other half of the address, and like the first one: cut short in a pasted link, it is no conversation.
      const named = new URL(req.url).searchParams.get("conversation");
      return open(req, named === null || Id.safeParse(named).success ? id : named);
    },
    read: handler("viewConversations", query, Page.omit({ conversation: true }), (client, id, of) =>
      readConversation(client, null, { ...of, conversation: id }, deps.replies?.()),
    ),
    send: (req, id, words) =>
      handler("sendMessage", json, Sent, (client, talk, body, who) =>
        sendPressed(client, who, talk, body, words),
      )(req, id),
    card: (req, id, listing, words) =>
      handler("attachUnitCard", nothing, Nothing, async (client, talk, _body, who) =>
        Id.safeParse(listing).success ? readCard(client, who, talk, listing, words) : "not-found",
      )(req, id),
    note: handler("addInternalNote", json, Written, (client, id, body, who) =>
      addNote(client, who, id, body),
    ),
    mark: handler("changeConversationStatus", json, Marked, markConversation),
    tag: (req, id, entry) =>
      Id.safeParse(entry).success
        ? handler("setEntrySide", json, Side, (client, of, { side }) =>
            setEntrySide(client, of, entry, side),
          )(req, id)
        : Promise.resolve(plain("not-found")),
    find: (req) => find(req, null),
    task: handler(
      "findOwnerOnZalo",
      nothing,
      Nothing,
      async (client, id) => (await readOutcome(client, id)) ?? "not-found",
    ),
  };
}
