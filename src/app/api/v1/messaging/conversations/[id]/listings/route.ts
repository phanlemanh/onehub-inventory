import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import { sendUnitsHandlers } from "@/modules/messaging/server";

/** Send up to ten units to one buyer in one message, by pressing send (row ZL-8). */
export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  return sendUnitsHandlers().send(req, (await ctx.params).id, PUBLIC_UNIT_WORDS);
}
