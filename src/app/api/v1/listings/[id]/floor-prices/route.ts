import { floorPricesHandlers } from "@/modules/contacts/server";

/** The owner's floor prices of one listing (row 14b, can-cu-tra-gia): newest first, at most three; no-store. */
export async function GET(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  return floorPricesHandlers().read(req, id);
}
