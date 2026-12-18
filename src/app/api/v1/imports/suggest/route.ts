import { importsHandlers } from "@/modules/imports/server";

/**
 * The machine's guess for the columns the three tiers leave open; empty when the guess fails. It writes one thing, the
 * company's count of calls of the day, and answers 429 when that day is spent.
 */
export async function POST(req: Request): Promise<Response> {
  return importsHandlers().suggest(req);
}
