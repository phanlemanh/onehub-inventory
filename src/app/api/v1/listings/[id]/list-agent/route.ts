import { changeListAgentHandler } from "@/modules/listings/server";

/** Change who keeps a unit (row 18d): `{ from, to }`, the keeper the person saw and the one chosen (null: nobody). */
export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  return changeListAgentHandler()(req, id);
}
