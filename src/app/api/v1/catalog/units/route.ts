import { unitSearchHandlers } from "@/modules/listings/server";

/** The units of a typed code for adding a unit (row 12): catalog units or a pending unit, or the near codes. */
export async function GET(req: Request): Promise<Response> {
  return unitSearchHandlers().search(req);
}
