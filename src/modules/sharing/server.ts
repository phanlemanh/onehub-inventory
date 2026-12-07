import "server-only";

// Server API of the sharing module (roadmap row 16, _acceptance/gui-link). The write door of share links goes through
// the identity module's shared action door and its query door, withCompany; which listings may be sent is the listings
// module's answer (decision 0072). Nothing here reads a session or another module's table by itself.
import { actionDoor, withCompany } from "@/modules/identity/server";
import { checkSendable } from "@/modules/listings/server";

import { newShareCode } from "./code";
import { createShareLinksHandlers, type ShareLinksHandlers } from "./create-share-link";

export {
  createShareLinksHandlers,
  type ShareLinksDeps,
  type ShareLinksHandlers,
} from "./create-share-link";

let handlers: ShareLinksHandlers | undefined;

/** The handlers behind /api/v1/share-links. */
export function shareLinkHandlers(): ShareLinksHandlers {
  handlers ??= createShareLinksHandlers({
    door: actionDoor,
    withCompany,
    checkSendable,
    newCode: () => newShareCode(),
  });
  return handlers;
}
