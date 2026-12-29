import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import { inboxHandlers } from "@/modules/messaging/server";

/** Send one message to one owner, by pressing send (row ZL-2), with the card of a unit when one was attached (row ZL-7). */
export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  return inboxHandlers().send(req, (await ctx.params).id, PUBLIC_UNIT_WORDS);
}
