import { unlockHandlers } from "@/modules/messaging/server";

type Ctx = { params: Promise<{ id: string }> };

/** Whom to call, and on which number, before a locked conversation may be opened (row ZL-3). */
export async function GET(req: Request, ctx: Ctx): Promise<Response> {
  return unlockHandlers().card(req, (await ctx.params).id);
}

/** They were called and said that it was them. */
export async function POST(req: Request, ctx: Ctx): Promise<Response> {
  return unlockHandlers().confirm(req, (await ctx.params).id);
}
