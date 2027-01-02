import { sendUnitsHandlers } from "@/modules/messaging/server";

/** One message with units: its words, and the code of each unit by the number the buyer saw (row ZL-8). */
export async function GET(
  req: Request,
  ctx: { params: Promise<{ entry: string }> },
): Promise<Response> {
  return sendUnitsHandlers().one(req, (await ctx.params).entry);
}
