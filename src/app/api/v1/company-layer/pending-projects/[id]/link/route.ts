import { companyLayerHandlers } from "@/modules/company-config/server";

interface Context {
  params: Promise<{ id: string }>;
}

/** Join a project the company made to one of the shared catalog; every live unit of it moves. */
export async function POST(req: Request, ctx: Context): Promise<Response> {
  return companyLayerHandlers().link(req, (await ctx.params).id);
}

/** Take that link back; every unit that came through it returns. */
export async function DELETE(req: Request, ctx: Context): Promise<Response> {
  return companyLayerHandlers().unlink(req, (await ctx.params).id);
}
