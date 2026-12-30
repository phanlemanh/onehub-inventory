import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import { inboxHandlers } from "@/modules/messaging/server";

/** The card of one unit as it would go to its owner now, to look at before pressing send (row ZL-7). */
export async function GET(
  req: Request,
  ctx: { params: Promise<{ id: string; listing: string }> },
): Promise<Response> {
  const { id, listing } = await ctx.params;
  return inboxHandlers().card(req, id, listing, PUBLIC_UNIT_WORDS);
}
