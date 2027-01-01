import { inboxHandlers } from "@/modules/messaging/server";

/** Say which side of a deal a line belongs to, when the machine could not tell (row ZL-8a). */
export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string; entry: string }> },
): Promise<Response> {
  const { id, entry } = await ctx.params;
  return inboxHandlers().tag(req, id, entry);
}
