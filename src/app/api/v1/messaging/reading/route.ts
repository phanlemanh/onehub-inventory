import { replyHandlers } from "@/modules/messaging/server";

/** Whether the machine reads what the brokerage's owners reply, and why it cannot when it cannot (row ZL-6). */
export function GET(req: Request): Promise<Response> {
  return replyHandlers().reading(req);
}

/** Turn that reading on or off. */
export function PUT(req: Request): Promise<Response> {
  return replyHandlers().setReading(req);
}
