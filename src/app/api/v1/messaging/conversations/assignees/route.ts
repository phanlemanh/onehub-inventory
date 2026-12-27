import { assignHandlers } from "@/modules/messaging/server";

/** The people a conversation can be given to (row ZL-3). */
export async function GET(req: Request): Promise<Response> {
  return assignHandlers().assignees(req);
}
