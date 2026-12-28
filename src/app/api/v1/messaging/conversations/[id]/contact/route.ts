import { senderHandlers } from "@/modules/messaging/server";

type Ctx = { params: Promise<{ id: string }> };

/** Keeps somebody unknown as a contact (row ZL-3). */
export async function POST(req: Request, ctx: Ctx): Promise<Response> {
  return senderHandlers().save(req, (await ctx.params).id);
}

/** Corrects the number they gave of themselves, at this conversation alone. */
export async function PATCH(req: Request, ctx: Ctx): Promise<Response> {
  return senderHandlers().correct(req, (await ctx.params).id);
}
