import "server-only";

// Server API of the contacts module (row 13 `so-chu-nha`): the owners of a listing over /api/v1, through the identity
// module's shared action door and its query door, withCompany; nothing here reads a session or a table by itself.
import { actionDoor, withCompany } from "@/modules/identity/server";

import { createOwnersHandlers, type OwnersHandlers } from "./owners-http";

export type { OwnersHandlers } from "./owners-http";

let handlers: OwnersHandlers | undefined;

/** The four owner commands of /api/v1/listings/[id]/owners, on the shared door. */
export function ownersHandlers(): OwnersHandlers {
  handlers ??= createOwnersHandlers({ door: actionDoor, withCompany });
  return handlers;
}
