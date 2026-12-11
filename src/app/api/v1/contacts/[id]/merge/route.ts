import { contactsHandlers } from "@/modules/contacts/server";

/** Fold another contact into this one, the record of one person kept twice (row 13a). */
export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  return contactsHandlers().merge(req, id);
}
