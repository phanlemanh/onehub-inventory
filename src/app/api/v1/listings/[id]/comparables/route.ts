import { comparablesHandlers } from "@/modules/listings/server";

/** The company's own units of the same building to compare one listing with (row 14b, can-cu-tra-gia). */
export async function GET(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  return comparablesHandlers().read(req, id);
}
