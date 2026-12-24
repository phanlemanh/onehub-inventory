import { channelHandlers } from "@/modules/messaging/server";

/** The state of the brokerage's messaging channel (row ZL-1). */
export function GET(req: Request): Promise<Response> {
  return channelHandlers().read(req);
}
