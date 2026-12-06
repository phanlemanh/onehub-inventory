import { ownersHandlers } from "@/modules/contacts/server";

/** The owners of one listing still recorded on it: name, role, last three digits of the number (row 13). */
export async function GET(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  return ownersHandlers().list(req, id);
}

/** Record an owner of one listing: the contact that has the number, or a new one (row 13). */
export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  return ownersHandlers().add(req, id);
}
