import { askHandlers } from "@/modules/messaging/server";

/** The tasks of one's own Today, by owner, for the inbox (row ZL-5). */
export async function GET(req: Request): Promise<Response> {
  return askHandlers().tasks(req);
}
