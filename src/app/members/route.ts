import { MEMBERS_HREF } from "../(app)/settings/routes";
import { movedTo } from "../(app)/settings/moved";

/**
 * The members screen moved into the settings entry (row IA-1): a link sent before keeps working. A route handler, not a
 * page: the first answer is the 308 itself, and the old address is no screen of the register.
 */
export function GET(): Response {
  return movedTo(MEMBERS_HREF);
}
