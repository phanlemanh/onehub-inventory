import { photosHandlers } from "@/modules/listings/server";

type Ctx = { params: Promise<{ id: string }> };

/** The photos of the listing's unit, cover first, with what the viewer may see and change (row 15). */
export async function GET(req: Request, ctx: Ctx): Promise<Response> {
  return photosHandlers().list(req, (await ctx.params).id);
}

/** Upload one photo (its original and thumbnail, already shrunk by the browser) into one drawer (row 15). */
export async function POST(req: Request, ctx: Ctx): Promise<Response> {
  return photosHandlers().upload(req, (await ctx.params).id);
}
