import { photosHandlers } from "@/modules/messaging/server";

/** Put a photo an owner sent into the Private photos of one unit one keeps (row ZL-7). */
export async function POST(
  req: Request,
  ctx: { params: Promise<{ entry: string }> },
): Promise<Response> {
  return photosHandlers().add(req, (await ctx.params).entry);
}
