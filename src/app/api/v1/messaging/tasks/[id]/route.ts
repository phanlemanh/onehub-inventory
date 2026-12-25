import { inboxHandlers } from "@/modules/messaging/server";

/** How a lookup ended (row ZL-2). */
export async function GET(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  return inboxHandlers().task(req, (await ctx.params).id);
}
