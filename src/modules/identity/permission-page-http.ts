// The permission table through the API (row 19a, AC-1, AC-3): GET /api/v1/permissions answers the same table the page
// shows — the four roles in order and every live action, grouped by entity, each cell the scope of allowedScope — to a
// person with viewPermissionTable. Built from the generated actions, never from a hand-written list.
import type { DoorError, OpenedDoor } from "./action-door";
import { permissionGroups, ROLE_ORDER, type PermissionGroup } from "./permission-page";
import type { ActionName } from "./permissions";

export interface PermissionsBody {
  roles: readonly string[];
  groups: PermissionGroup[];
}

export interface PermissionsDeps {
  door(req: Request, action: ActionName): Promise<OpenedDoor | DoorError>;
}

export interface PermissionsHandlers {
  read(req: Request): Promise<Response>;
}

const STATUS: Record<DoorError, number> = {
  unauthenticated: 401,
  forbidden: 403,
  "server-error": 500,
};

export function createPermissionsHandlers(deps: PermissionsDeps): PermissionsHandlers {
  return {
    async read(req) {
      try {
        const door = await deps.door(req, "viewPermissionTable");
        if (typeof door === "string")
          return Response.json({ error: door }, { status: STATUS[door] });
        const body: PermissionsBody = { roles: ROLE_ORDER, groups: permissionGroups() };
        return Response.json(body);
      } catch {
        return Response.json({ error: "server-error" }, { status: 500 });
      }
    },
  };
}
