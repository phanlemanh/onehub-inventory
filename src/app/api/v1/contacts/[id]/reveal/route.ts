import { contactsHandlers } from "@/modules/contacts/server";

/** The full numbers of one contact, for a viewer who may see them; the reveal is marked (row 13a). */
export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  return contactsHandlers().reveal(req, id);
}
