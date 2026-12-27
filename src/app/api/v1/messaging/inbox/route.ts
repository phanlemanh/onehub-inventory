import { inboxHandlers } from "@/modules/messaging/server";

/** The conversations with the owners of the units one keeps (row ZL-2). */
export function GET(req: Request): Promise<Response> {
  return inboxHandlers().list(req);
}
