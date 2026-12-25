import { contactsHandlers } from "@/modules/contacts/server";
import { photoHandlers } from "@/modules/listings/server";

/** Erase a contact's name and number at that person's request, with every contact merged into it (row 18b). */
export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  const answer = await contactsHandlers().erase(req, id);
  // The photos that person sent went with them (row ZL-7): their bytes go now. What is left goes with a later purge.
  if (answer.ok) await photoHandlers().purgeDue(req);
  return answer;
}

/** Whether the contact was erased: read-only, for a screen whose erase answer was lost (row 18f). */
export async function GET(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  return contactsHandlers().erased(req, id);
}
