// The doors on who looks after a conversation (row ZL-3): give it to somebody, whom it can be given to, and who has it open.
import { z } from "zod";

import { assignConversation, beHere, readAssignees } from "./assign-store";
import { Id, json, nothing, personDoor, type InboxDeps, type OfOne } from "./inbox-http";

export type AssignHandlers = {
  assign: OfOne;
  assignees(req: Request): Promise<Response>;
  here: OfOne;
};

const Given = z.strictObject({ requestId: Id, to: Id.nullable(), seen: Id.nullable() });
const Here = z.strictObject({ leaving: z.literal(true).optional() });

export function createAssignHandlers(deps: InboxDeps): AssignHandlers {
  const handler = personDoor(deps, "assign");
  const assignees = handler("assignConversation", nothing, z.unknown(), readAssignees);
  return {
    assign: handler("assignConversation", json, Given, assignConversation),
    assignees: (req) => assignees(req, null),
    here: handler("viewConversations", json, Here, (client, id, { leaving }) =>
      beHere(client, id, leaving === true),
    ),
  };
}
