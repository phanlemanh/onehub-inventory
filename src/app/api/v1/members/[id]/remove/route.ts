import { membersHandlers } from "@/modules/identity/server";

/** Remove one locked member of the session's company who holds nothing any more — company admins only (row 18c). */
export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  return membersHandlers().remove(req, id);
}
