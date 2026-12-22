import "server-only";

// Server API of the messaging module (row ZL-1, decision 0093): the doors of a company admin on the brokerage's channel and
// the door of the messaging service.
import { actionDoor, serverPool, withCompany } from "@/modules/identity/server";

import { createChannelHandlers, type ChannelHandlers } from "./channel-http";
import { createServiceHandler } from "./service-http";

export { readChannel } from "./channel-store";
export { errorCode } from "./service-http";

let channel: ChannelHandlers | undefined;

/** The handlers behind /api/v1/messaging/channel. */
export function channelHandlers(): ChannelHandlers {
  channel ??= createChannelHandlers({ door: actionDoor, withCompany });
  return channel;
}

/** The handler behind POST /api/v1/messaging/service. */
export const serviceHandler = createServiceHandler({
  key: () => process.env.MESSAGING_SERVICE_KEY,
  pool: serverPool,
  withCompany,
});
