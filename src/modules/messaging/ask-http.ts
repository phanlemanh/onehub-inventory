// The doors Today, the records and the inbox ask through (row ZL-5): each opens the shared action door before it reads the
// body; ask-store asks for the role and the unit, and the database asks again at the press. No answer holds a number.
import { z } from "zod";

import { readAsk, readAsks, readNextTasks, readTalks, sendAsk } from "./ask-store";
import {
  Id,
  json,
  nothing,
  Nothing,
  personDoor,
  query,
  Written,
  type InboxDeps,
  type OfOne,
} from "./inbox-http";

export type AskHandlers = {
  list(req: Request): Promise<Response>;
  open: OfOne;
  send: OfOne;
  tasks(req: Request): Promise<Response>;
  talks(req: Request): Promise<Response>;
};

const Owner = z.strictObject({ owner: Id.optional() });
/** One owner and one text: a second receiver or a second unit is an unknown field. */
const Asked = Written.extend({ contactId: Id });
const Beside = z.union([z.strictObject({ listing: Id }), z.strictObject({ contact: Id })]);

export function createAskHandlers(deps: InboxDeps): AskHandlers {
  const handler = personDoor(deps, "ask");
  const list = handler("viewConversations", nothing, Nothing, (client) => readAsks(client));
  const tasks = handler("viewConversations", nothing, Nothing, (client, _id, _body, who) =>
    readNextTasks(client, who.userId, new Date()),
  );
  const talks = handler("viewConversations", query, Beside, (client, _id, of) =>
    readTalks(client, of),
  );
  return {
    list: (req) => list(req, null),
    open: handler("viewConversations", query, Owner, readAsk),
    send: handler("sendMessage", json, Asked, sendAsk),
    tasks: (req) => tasks(req, null),
    talks: (req) => talks(req, null),
  };
}
