import { replyHandlers } from "@/modules/messaging/server";

/** Set a suggestion aside, for oneself alone (row ZL-6). */
export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  return replyHandlers().dismiss(req, (await ctx.params).id);
}
