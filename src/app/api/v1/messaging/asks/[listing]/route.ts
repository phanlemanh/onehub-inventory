import { askHandlers } from "@/modules/messaging/server";

type Context = { params: Promise<{ listing: string }> };

/** What the drawer of one unit opens on, for one of its owners (row ZL-5). */
export async function GET(req: Request, ctx: Context): Promise<Response> {
  return askHandlers().open(req, (await ctx.params).listing);
}

/** Send one message about one unit to one of its owners, by pressing send. */
export async function POST(req: Request, ctx: Context): Promise<Response> {
  return askHandlers().send(req, (await ctx.params).listing);
}
