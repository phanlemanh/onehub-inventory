import { inboxHandlers } from "@/modules/messaging/server";

/** Look one number of an owner up (row ZL-2). */
export function POST(req: Request): Promise<Response> {
  return inboxHandlers().find(req);
}
