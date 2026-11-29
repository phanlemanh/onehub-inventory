import { photosHandlers } from "@/modules/listings/server";

type Ctx = { params: Promise<{ id: string; photoId: string }> };

/** One file of the photo (?size=thumb|original): its bytes, or a link signed for 60 seconds (row 15). */
export async function GET(req: Request, ctx: Ctx): Promise<Response> {
  const { id, photoId } = await ctx.params;
  return photosHandlers().file(req, id, photoId);
}
