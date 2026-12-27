// The doors Today, the records and the inbox ask through (row ZL-5): each opens the shared action door before it reads the
// body; ask-store asks for the role and the unit, and the database asks again at the press. No answer holds a number.
import { z } from "zod";

import { PRESSES_ASKED } from "./ask";
import { readAsk, readAsks, readNextTasks, readTalks, sendAsk } from "./ask-store";
import {
  Id,
  json,
  nothing,
  Nothing,
  personDoor,
  query,
  Written,
  type ConversationDeps,
  type OfOne,
} from "./inbox-http";

export type AskHandlers = {
  list(req: Request): Promise<Response>;
  open: OfOne;
  send: OfOne;
  tasks(req: Request): Promise<Response>;
  talks(req: Request): Promise<Response>;
};

/** Presses of whoever asks whose answers were lost: only what became of them is read. */
const Lost = z.object({
  press: z
    .string()
    .transform((ids) => ids.split(","))
    .pipe(z.array(Id).max(PRESSES_ASKED))
    .optional(),
});
const Owner = Lost.extend({ owner: Id.optional(), talk: Id.optional() }).strict();
/** One owner, the conversation of theirs that is on the screen, and one text: a second receiver or a second unit is an unknown field. */
const Asked = Written.extend({ contactId: Id, conversationId: Id });
const Beside = z.union([z.strictObject({ listing: Id }), z.strictObject({ contact: Id })]);

/** With `replies`, what row ZL-6 shows beside a conversation, as in the inbox. */
export function createAskHandlers(deps: ConversationDeps): AskHandlers {
  const handler = personDoor(deps, "ask");
  const list = handler("viewConversations", query, Lost, (client, _id, lost) =>
    readAsks(client, lost),
  );
  const tasks = handler("viewConversations", nothing, Nothing, (client, _id, _body, who) =>
    readNextTasks(client, who.userId, new Date()),
  );
  const talks = handler("viewConversations", query, Beside, (client, _id, of) =>
    readTalks(client, of),
  );
  return {
    list: (req) => list(req, null),
    open: handler("viewConversations", query, Owner, (client, listingId, of) =>
      readAsk(client, listingId, of, deps.replies?.()),
    ),
    send: handler("sendMessage", json, Asked, sendAsk),
    tasks: (req) => tasks(req, null),
    talks: (req) => talks(req, null),
  };
}
