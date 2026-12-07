import { shareLinkHandlers } from "@/modules/sharing/server";

/** One share link in the signed-in person's name, with 1 to 30 ready units in the order picked (row 16). */
export function POST(req: Request): Promise<Response> {
  return shareLinkHandlers().create(req);
}
