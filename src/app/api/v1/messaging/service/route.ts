import { serviceHandler } from "@/modules/messaging/server";

/** The messaging service reports its connections and asks for work (row ZL-1): opened by a key, never by a person. */
export function POST(req: Request): Promise<Response> {
  return serviceHandler(req);
}
