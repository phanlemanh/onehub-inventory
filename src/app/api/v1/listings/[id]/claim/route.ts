import { claimListingHandler } from "@/modules/listings/server";

/** Take a unit nobody keeps, for oneself (row 18d): no body; the door checks claimListing. */
export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  return claimListingHandler()(req, id);
}
