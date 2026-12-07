import { photoHandlers } from "@/modules/listings/server";

/** Set a photo as the cover, move it to the other tab, remove it or undo the removal (row 15). */
export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ photoId: string }> },
): Promise<Response> {
  const { photoId } = await ctx.params;
  return photoHandlers().change(req, photoId);
}
