import { photoHandlers } from "@/modules/listings/server";

/** The photos of one listing: Public ones, and Private ones for those who may see them (row 15). */
export async function GET(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  return photoHandlers().list(req, id);
}

/** Add one photo to a listing: multipart parts `full` and `thumb`, field `tab` (row 15). */
export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  return photoHandlers().add(req, id);
}
