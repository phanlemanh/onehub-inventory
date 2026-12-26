import { askHandlers } from "@/modules/messaging/server";

/** What came of the messages sent about the units one keeps (row ZL-5). Nothing is sent and nobody is looked up. */
export async function GET(req: Request): Promise<Response> {
  return askHandlers().list(req);
}
