import { eventsHandlers } from "@/modules/listings/server";

/** The history of the unit that holds one listing of the company (row 3c): events of all its listings, newest first. */
export async function GET(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  return eventsHandlers().read(req, id);
}
