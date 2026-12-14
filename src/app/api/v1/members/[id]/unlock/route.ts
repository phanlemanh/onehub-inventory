import { membersHandlers } from "@/modules/identity/server";

/** Unlock one member of the session's company — company admins only (row 18a). */
export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  return membersHandlers().unlock(req, id);
}
