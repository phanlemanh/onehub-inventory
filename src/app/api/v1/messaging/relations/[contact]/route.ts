import { peopleHandlers } from "@/modules/messaging/server";

type Context = { params: Promise<{ contact: string }> };

/** What is known of one owner on Zalo, read again after a press (row ZL-4). Zalo is not asked. */
export async function GET(req: Request, ctx: Context): Promise<Response> {
  return peopleHandlers().relation(req, (await ctx.params).contact);
}
