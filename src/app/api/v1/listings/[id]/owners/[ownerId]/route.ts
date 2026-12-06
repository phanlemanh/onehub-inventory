import { ownersHandlers } from "@/modules/contacts/server";

/** Remove an owner recorded by mistake from one listing; the contact stays (row 13). */
export async function DELETE(
  req: Request,
  ctx: { params: Promise<{ id: string; ownerId: string }> },
): Promise<Response> {
  const { id, ownerId } = await ctx.params;
  return ownersHandlers().remove(req, id, ownerId);
}
