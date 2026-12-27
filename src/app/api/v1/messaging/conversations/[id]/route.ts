import { inboxHandlers } from "@/modules/messaging/server";

/** One conversation by its own id, also one with somebody unknown, who stands at no contact (row ZL-3). */
export async function GET(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  return inboxHandlers().read(req, (await ctx.params).id);
}

/** Mark a conversation done, or open it again (row ZL-2). */
export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  return inboxHandlers().mark(req, (await ctx.params).id);
}
