import { askHandlers } from "@/modules/messaging/server";

/** The conversations with the owners of a unit, or with one contact, that a record can open (row ZL-5). */
export async function GET(req: Request): Promise<Response> {
  return askHandlers().talks(req);
}
