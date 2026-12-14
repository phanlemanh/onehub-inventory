import { handoverHandlers } from "@/modules/identity/server";

/** The locked members to hand over and the members who can receive — team leads only (row 18a). */
export async function GET(req: Request): Promise<Response> {
  return handoverHandlers().list(req);
}

/** Hand over every unit and contact one locked member keeps — team leads only (row 18a). */
export async function POST(req: Request): Promise<Response> {
  return handoverHandlers().create(req);
}
