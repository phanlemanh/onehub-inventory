import { photosHandlers } from "@/modules/messaging/server";

/** The bytes of a photo an owner sent, small or large, passed on and kept nowhere (row ZL-7). */
export async function GET(
  req: Request,
  ctx: { params: Promise<{ entry: string; size: string }> },
): Promise<Response> {
  const { entry, size } = await ctx.params;
  return photosHandlers().picture(req, entry, size);
}
