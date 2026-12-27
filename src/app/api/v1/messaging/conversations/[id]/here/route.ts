import { assignHandlers } from "@/modules/messaging/server";

/** Say that one has the conversation open, and read who else has (row ZL-3). */
export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  return assignHandlers().here(req, (await ctx.params).id);
}
