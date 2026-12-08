import { contactsHandlers } from "@/modules/contacts/server";

/** The company's contacts not removed: name, types, last three digits, who is in charge (row 13a). */
export async function GET(req: Request): Promise<Response> {
  return contactsHandlers().list(req);
}

/** Add a contact of the company (row 13a). */
export async function POST(req: Request): Promise<Response> {
  return contactsHandlers().create(req);
}
