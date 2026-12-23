import { channelHandlers } from "@/modules/messaging/server";

/** Disconnect the brokerage's messaging channel (row ZL-1). */
export function POST(req: Request): Promise<Response> {
  return channelHandlers().disconnect(req);
}
