import { ownersHandlers } from "@/modules/contacts/server";

/** The full number of one owner, leaving a reveal mark in the same transaction (row 13). */
export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string; ownerId: string }> },
): Promise<Response> {
  const { id, ownerId } = await ctx.params;
  return ownersHandlers().reveal(req, id, ownerId);
}
