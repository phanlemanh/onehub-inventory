import { changeListAgentHandler, readListAgentHandler } from "@/modules/listings/server";

/** Who keeps a unit now (row 18d), read as the change box opens; behind the changeListAgent door. */
export async function GET(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  return readListAgentHandler()(req, id);
}

/** Change who keeps a unit (row 18d): `{ from, to }`, the keeper the person saw and the one chosen (null: nobody). */
export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  return changeListAgentHandler()(req, id);
}
