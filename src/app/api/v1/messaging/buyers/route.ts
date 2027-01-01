import { sendUnitsHandlers } from "@/modules/messaging/server";

/** The buyers units can be sent to (row ZL-8). A question, asked by POST: what was typed never stands in an address. */
export function POST(req: Request): Promise<Response> {
  return sendUnitsHandlers().buyers(req);
}
