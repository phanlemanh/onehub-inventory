import { sendUnitsHandlers } from "@/modules/messaging/server";

/** What went to buyers from the brokerage's own account (row ZL-8). */
export function GET(req: Request): Promise<Response> {
  return sendUnitsHandlers().sent(req);
}
