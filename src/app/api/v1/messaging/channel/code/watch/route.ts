import { channelHandlers } from "@/modules/messaging/server";

/** Keep a scan alive while someone looks at it, and learn how it goes (row ZL-1). */
export function POST(req: Request): Promise<Response> {
  return channelHandlers().watch(req);
}
