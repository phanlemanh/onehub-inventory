import { replyHandlers } from "@/modules/messaging/server";

/** Record what the owner wrote as the result of a call, for one unit (row ZL-6). */
export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  return replyHandlers().record(req, (await ctx.params).id);
}
