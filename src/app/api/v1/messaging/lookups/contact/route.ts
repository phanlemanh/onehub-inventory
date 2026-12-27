import { peopleHandlers } from "@/modules/messaging/server";

/** Look the first number of one owner up (row ZL-4). */
export function POST(req: Request): Promise<Response> {
  return peopleHandlers().lookContact(req);
}
