import { contactsHandlers } from "@/modules/contacts/server";

/** The contact that keeps one full number, by id only; a POST so the number reaches no address or log (row 13a). */
export async function POST(req: Request): Promise<Response> {
  return contactsHandlers().lookup(req);
}
