import { contactsHandlers } from "@/modules/contacts/server";

/** Edit one contact from the version the viewer started from (row 13a). */
export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  return contactsHandlers().update(req, id);
}

/** Remove one contact that owns no listing; the row stays, marked removed (row 13a). */
export async function DELETE(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  return contactsHandlers().remove(req, id);
}
