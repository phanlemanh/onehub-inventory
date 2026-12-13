import { contactsHandlers } from "@/modules/contacts/server";

/** Erase a contact's name and number at that person's request, with every contact merged into it (row 18b). */
export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  return contactsHandlers().erase(req, id);
}
