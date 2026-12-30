import { peopleHandlers } from "@/modules/messaging/server";

type Context = { params: Promise<{ task: string }> };

/** How a lookup ended, for the person who pressed (row ZL-4). */
export async function GET(req: Request, ctx: Context): Promise<Response> {
  return peopleHandlers().result(req, (await ctx.params).task);
}

/** Tie what a lookup found to the owner saved after it (row ZL-4). */
export async function POST(req: Request, ctx: Context): Promise<Response> {
  return peopleHandlers().tie(req, (await ctx.params).task);
}
