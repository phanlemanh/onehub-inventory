import { peopleHandlers } from "@/modules/messaging/server";

/** Look up the number being typed for a unit one keeps (row ZL-4). */
export function POST(req: Request): Promise<Response> {
  return peopleHandlers().lookNumber(req);
}
