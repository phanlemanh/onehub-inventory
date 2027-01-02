import "server-only";

// Server API of the messaging module (row ZL-1, decision 0093): the doors of a company admin on the brokerage's channel and
// the door of the messaging service; the inbox of a list agent and the tasks it places (row ZL-2, decision 0101).
import {
  actionDoor,
  actionDoorForAnyTab,
  serverPool,
  sessionDoor,
  withCompany,
  type DbClient,
} from "@/modules/identity/server";
import { photoStore } from "@/modules/listings/server";

import type { AsksView } from "./ask";
import { createAskHandlers, type AskHandlers } from "./ask-http";
import { readAsks } from "./ask-store";
import { createAssignHandlers, type AssignHandlers } from "./assign-http";
import { createChannelHandlers, type ChannelHandlers } from "./channel-http";
import { createInboxHandlers, type ConversationDeps, type InboxHandlers } from "./inbox-http";
import { createPhotosHandlers, type PhotosHandlers } from "./photos-http";
import { createPeopleHandlers, type PeopleHandlers } from "./people-http";
import type { ZaloPeople } from "./relation";
import { readZaloPeople } from "./relation-store";
import {
  createReplyHandlers,
  readingLimits,
  replyDefaults,
  type ReplyHandlers,
} from "./reply-http";
import { readReading } from "./reply/switch";
import type { ReadingView } from "./reply/view";
import { createSenderHandlers, type SenderHandlers } from "./sender-http";
import { createSendUnitsHandlers, type SendUnitsHandlers } from "./send-units-http";
import type { SentRow } from "./sent";
import { readSent } from "./sent-store";
import { createServiceHandler, errorCode } from "./service-http";
import { createUnlockHandlers, type UnlockHandlers } from "./unlock-http";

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

/** For every door that opens a conversation: one that forgets it would never tell of a unit nobody keeps (row ZL-6). */
const conversationDeps = (): ConversationDeps => ({
  door: actionDoorForAnyTab,
  withCompany,
  replies: () => ({ limits: readingLimits(), now: () => new Date() }),
});

let inbox: InboxHandlers | undefined;

/** The handlers behind /api/v1/messaging/inbox, conversations, find and tasks. */
export function inboxHandlers(): InboxHandlers {
  inbox ??= createInboxHandlers(conversationDeps());
  return inbox;
}

let asks: AskHandlers | undefined;

/** The handlers behind /api/v1/messaging/asks, next-tasks and talks (row ZL-5). */
export function askHandlers(): AskHandlers {
  asks ??= createAskHandlers(conversationDeps());
  return asks;
}

/** What came of the questions of this person, for the page of Today; null when it could not be read: the page asks again. */
export async function myAsks(): Promise<AsksView | null> {
  try {
    const door = await sessionDoor("viewConversations");
    if (typeof door === "string") return null;
    const asks = await withCompany(door.pool, door.ctx, readAsks);
    return typeof asks === "string" ? null : asks;
  } catch (err) {
    console.error("[messaging] reading the questions of Today failed:", errorCode(err));
    return null;
  }
}

let replies: ReplyHandlers | undefined;

/** The handlers behind /api/v1/messaging/conversations/[id]/reply and /reading (row ZL-6). */
export function replyHandlers(): ReplyHandlers {
  replies ??= createReplyHandlers({ door: actionDoorForAnyTab, withCompany, ...replyDefaults() });
  return replies;
}

/** The switch of the brokerage as its page first shows it, by the same query as GET /api/v1/messaging/reading. */
export const readReplyReading = (client: DbClient): Promise<ReadingView> =>
  readReading(client, readingLimits(), new Date());

let people: PeopleHandlers | undefined;

/** The handlers behind /api/v1/messaging/lookups, invitations and relations (row ZL-4). */
export function peopleHandlers(): PeopleHandlers {
  people ??= createPeopleHandlers({ door: actionDoorForAnyTab, withCompany });
  return people;
}

let photos: PhotosHandlers | undefined;

/** The handlers behind /api/v1/messaging/photos (row ZL-7). */
export function photosHandlers(): PhotosHandlers {
  photos ??= createPhotosHandlers({ door: actionDoorForAnyTab, withCompany, store: photoStore });
  return photos;
}

let assigning: AssignHandlers | undefined;

/** The handlers behind /api/v1/messaging/conversations/assignees and conversations/[id]/{assignment,here} (row ZL-3). */
export function assignHandlers(): AssignHandlers {
  assigning ??= createAssignHandlers({ door: actionDoorForAnyTab, withCompany });
  return assigning;
}

let unlocking: UnlockHandlers | undefined;

/** The handlers behind /api/v1/messaging/conversations/[id]/unlock (row ZL-3). */
export function unlockHandlers(): UnlockHandlers {
  unlocking ??= createUnlockHandlers({ door: actionDoorForAnyTab, withCompany });
  return unlocking;
}

let senders: SenderHandlers | undefined;

/** The handlers behind /api/v1/messaging/conversations/[id]/contact (row ZL-3). */
export function senderHandlers(): SenderHandlers {
  senders ??= createSenderHandlers({ door: actionDoorForAnyTab, withCompany });
  return senders;
}

/**
 * The owners of the units this person keeps, for a page that reads no contacts (the inventory, row ZL-4). Null for a role that
 * may not look anybody up, and when it could not be read: the page opens as if there were nothing of it.
 */
export async function myZaloPeople(): Promise<ZaloPeople | null> {
  try {
    const door = await sessionDoor("findOwnerOnZalo");
    if (typeof door === "string") return null;
    return await withCompany(door.pool, door.ctx, readZaloPeople);
  } catch (err) {
    console.error("[messaging] reading the owners of a page failed:", errorCode(err));
    return null;
  }
}

let units: SendUnitsHandlers | undefined;

/** The handlers behind /api/v1/messaging/conversations/[id]/listings, buyers and sent (row ZL-8). */
export function sendUnitsHandlers(): SendUnitsHandlers {
  units ??= createSendUnitsHandlers({ door: actionDoorForAnyTab, withCompany });
  return units;
}

/** What this person may read of what went to buyers, for the page «Sent». Null: it could not be read, which is not an empty list. */
export async function mySentUnits(): Promise<"denied" | SentRow[] | null> {
  try {
    const door = await sessionDoor("listSentListings");
    if (door === "server-error") return null;
    if (typeof door === "string") return "denied";
    return (await withCompany(door.pool, door.ctx, readSent)).sent;
  } catch (err) {
    console.error("[messaging] reading what was sent failed:", errorCode(err));
    return null;
  }
}

let service: ReturnType<typeof createServiceHandler> | undefined;

/** The handler behind POST /api/v1/messaging/service, made at its first call: the pages read this module too (row ZL-4). */
export const serviceHandler: ReturnType<typeof createServiceHandler> = (req) => {
  service ??= createServiceHandler({
    key: () => process.env.MESSAGING_SERVICE_KEY,
    pool: serverPool,
    withCompany,
  });
  return service(req);
};
