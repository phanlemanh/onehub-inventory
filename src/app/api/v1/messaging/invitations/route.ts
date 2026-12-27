import { peopleHandlers } from "@/modules/messaging/server";

/** Ask one owner to be friends, by pressing send (row ZL-4). */
export function POST(req: Request): Promise<Response> {
  return peopleHandlers().invite(req);
}
