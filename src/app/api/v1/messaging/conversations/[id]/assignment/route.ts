import { assignHandlers } from "@/modules/messaging/server";

/** Give a conversation to one person, or take it back (row ZL-3). */
export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  return assignHandlers().assign(req, (await ctx.params).id);
}
