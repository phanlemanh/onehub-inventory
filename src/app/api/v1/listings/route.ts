import { addListingHandlers } from "@/modules/listings/server";

/** Add one listing by hand (row 12): on a catalog unit, or on a pending unit of the company. */
export async function POST(req: Request): Promise<Response> {
  return addListingHandlers().add(req);
}
