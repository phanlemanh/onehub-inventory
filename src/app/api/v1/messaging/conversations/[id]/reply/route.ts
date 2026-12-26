import { replyHandlers } from "@/modules/messaging/server";

/** What the owner's last reply offers for the units this person keeps, read by the machine once (row ZL-6). */
export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  return replyHandlers().open(req, (await ctx.params).id);
}
