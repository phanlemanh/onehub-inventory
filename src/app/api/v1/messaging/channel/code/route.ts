import { channelHandlers } from "@/modules/messaging/server";

/** Join the scan in progress, or ask for a new code with `{fresh: true}` (row ZL-1). */
export function POST(req: Request): Promise<Response> {
  return channelHandlers().code(req);
}
