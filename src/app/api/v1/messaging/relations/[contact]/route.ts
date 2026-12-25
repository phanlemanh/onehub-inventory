import { peopleHandlers } from "@/modules/messaging/server";

type Context = { params: Promise<{ contact: string }> };

/** What is known of one owner in the messaging app, read again after a press (row ZL-4). Nobody is looked up. */
export async function GET(req: Request, ctx: Context): Promise<Response> {
  return peopleHandlers().relation(req, (await ctx.params).contact);
}
