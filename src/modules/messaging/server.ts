import "server-only";

// Server API of the messaging module (row ZL-1, decision 0093): the doors of a company admin on the brokerage's channel and
// the door of the messaging service; the inbox of a list agent and the tasks it places (row ZL-2, decision 0101).
import { actionDoor, serverPool, withCompany } from "@/modules/identity/server";

import { createChannelHandlers, type ChannelHandlers } from "./channel-http";
import { createInboxHandlers, type InboxHandlers } from "./inbox-http";
import { createPeopleHandlers, type PeopleHandlers } from "./people-http";
import { createServiceHandler } from "./service-http";

export { readChannel } from "./channel-store";
export type { RelationView, ZaloOffer, ZaloPeople } from "./relation";
export { readRelations, readZaloOffer, readZaloPeople } from "./relation-store";
export {
  channelState,
  dayHasRoom,
  linkFound,
  placeTask,
  readOutcome,
  readTask,
  type OutcomeView,
  type PlaceRefusal,
  type PlaceTask,
  type TaskView,
} from "./tasks";

let channel: ChannelHandlers | undefined;

/** The handlers behind /api/v1/messaging/channel. */
export function channelHandlers(): ChannelHandlers {
  channel ??= createChannelHandlers({ door: actionDoor, withCompany });
  return channel;
}

let inbox: InboxHandlers | undefined;

/** The handlers behind /api/v1/messaging/inbox, conversations, find and tasks. */
export function inboxHandlers(): InboxHandlers {
  inbox ??= createInboxHandlers({ door: actionDoor, withCompany });
  return inbox;
}

let people: PeopleHandlers | undefined;

/** The handlers behind /api/v1/messaging/lookups, invitations and relations (row ZL-4). */
export function peopleHandlers(): PeopleHandlers {
  people ??= createPeopleHandlers({ door: actionDoor, withCompany });
  return people;
}

/** The handler behind POST /api/v1/messaging/service. */
export const serviceHandler = createServiceHandler({
  key: () => process.env.MESSAGING_SERVICE_KEY,
  pool: serverPool,
  withCompany,
});
