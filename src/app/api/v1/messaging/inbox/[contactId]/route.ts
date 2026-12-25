import { inboxHandlers } from "@/modules/messaging/server";

/** One conversation of an owner, its newest messages first asked for (row ZL-2). */
export async function GET(
  req: Request,
  ctx: { params: Promise<{ contactId: string }> },
): Promise<Response> {
  return inboxHandlers().open(req, (await ctx.params).contactId);
}
