import { photosHandlers } from "@/modules/messaging/server";

/** The photos this person sent that erasing them takes, and the ones it leaves (row ZL-7). */
export async function GET(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  return photosHandlers().ofContact(req, id);
}
