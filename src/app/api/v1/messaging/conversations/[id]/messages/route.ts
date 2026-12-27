import { inboxHandlers } from "@/modules/messaging/server";

/** Send one message to one owner, by pressing send (row ZL-2). */
export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  return inboxHandlers().send(req, (await ctx.params).id);
}
