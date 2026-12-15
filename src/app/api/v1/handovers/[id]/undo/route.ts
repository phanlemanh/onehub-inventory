import { handoverHandlers } from "@/modules/identity/server";

/** Undo one handover: only the rows whose keeper is still the receiver go back — team leads only (row 18a). */
export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  return handoverHandlers().undo(req, id);
}
