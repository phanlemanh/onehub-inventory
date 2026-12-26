import { contactsHandlers } from "@/modules/contacts/server";
import { readZaloPeople } from "@/modules/messaging/server";

/**
 * The company's contacts not removed: name, types, last three digits, who is in charge (row 13a);
 * beside them, what is known of the viewer's owners on the network (row ZL-4).
 */
export async function GET(req: Request): Promise<Response> {
  return contactsHandlers().list(req, readZaloPeople);
}

/** Add a contact of the company (row 13a). */
export async function POST(req: Request): Promise<Response> {
  return contactsHandlers().create(req);
}
