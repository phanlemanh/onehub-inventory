import { shareLinkHandlers } from "@/modules/sharing/server";

/** The links the signed-in person may read: a team lead every link of the company, the others their own (row 16). */
export function GET(req: Request): Promise<Response> {
  return shareLinkHandlers().list(req);
}

/** One share link in the signed-in person's name, with 1 to 30 ready units in the order picked (row 16). */
export function POST(req: Request): Promise<Response> {
  return shareLinkHandlers().create(req);
}
