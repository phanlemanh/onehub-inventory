import { photoHandlers } from "@/modules/listings/server";

/** The bytes of one rendition (`full` or `thumb`) of a photo the caller may see, never cached outside the page (row 15). */
export async function GET(
  req: Request,
  ctx: { params: Promise<{ photoId: string; variant: string }> },
): Promise<Response> {
  const { photoId, variant } = await ctx.params;
  return photoHandlers().bytes(req, photoId, variant);
}
