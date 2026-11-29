import { photosHandlers } from "@/modules/listings/server";

type Ctx = { params: Promise<{ id: string; photoId: string }> };

/** Set the cover, or move the photo between drawers (into Sendable only with the confirm) (row 15). */
export async function PATCH(req: Request, ctx: Ctx): Promise<Response> {
  const { id, photoId } = await ctx.params;
  return photosHandlers().change(req, id, photoId);
}

/** Remove the photo: both copies of its bytes are deleted; who removed it and when is kept (row 15, Hỏi-7). */
export async function DELETE(req: Request, ctx: Ctx): Promise<Response> {
  const { id, photoId } = await ctx.params;
  return photosHandlers().remove(req, id, photoId);
}
