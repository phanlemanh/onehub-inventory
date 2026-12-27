import { inboxHandlers } from "@/modules/messaging/server";

/** Write a note only the brokerage reads (row ZL-2). */
export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  return inboxHandlers().note(req, (await ctx.params).id);
}
