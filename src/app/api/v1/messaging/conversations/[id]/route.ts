import { inboxHandlers } from "@/modules/messaging/server";

/** Mark a conversation done, or open it again (row ZL-2). */
export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  return inboxHandlers().mark(req, (await ctx.params).id);
}
