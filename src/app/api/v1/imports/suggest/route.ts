import { importsHandlers } from "@/modules/imports/server";

/** The machine's guess for the columns the three tiers leave open; writes nothing, empty when the guess fails. */
export async function POST(req: Request): Promise<Response> {
  return importsHandlers().suggest(req);
}
