import {
  actionDoor,
  createAdminLogHandlers,
  withCompany,
  type AdminLogHandlers,
} from "@/modules/identity/server";
import { listingUnitCodes } from "@/modules/listings/server";

let handlers: AdminLogHandlers | undefined;

/** The company's admin log, newest first, one page at a time (row 19a): `?kind=` filters, `?after=` is the next page. */
export async function GET(req: Request): Promise<Response> {
  handlers ??= createAdminLogHandlers({
    door: actionDoor,
    withCompany,
    unitCodes: listingUnitCodes,
  });
  return handlers.read(req);
}
