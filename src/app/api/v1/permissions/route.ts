import {
  actionDoor,
  createPermissionsHandlers,
  type PermissionsHandlers,
} from "@/modules/identity/server";

let handlers: PermissionsHandlers | undefined;

/** The permission table, built from the generated actions (row 19a), for a person with viewPermissionTable. */
export async function GET(req: Request): Promise<Response> {
  handlers ??= createPermissionsHandlers({ door: actionDoor });
  return handlers.read(req);
}
