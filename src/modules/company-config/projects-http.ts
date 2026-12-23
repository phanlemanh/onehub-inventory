// GET /api/v1/catalog/projects?name= (row DT-5): the projects a typed name finds, the shared catalog's first, then the ones
// the company made. One door (readCatalog), one transaction of withCompany: another company's projects never come.
import { z } from "zod";

import type { ActionName } from "@/modules/identity";
import type { DbClient, DbPool, DoorError, OpenedDoor } from "@/modules/identity/server";

import { PROJECT_NAME_LIMIT } from "./project-names";
import { searchProjects } from "./projects";

export type ProjectSearchErrorCode = DoorError | "bad-request";

const STATUS: Record<ProjectSearchErrorCode, number> = {
  unauthenticated: 401,
  forbidden: 403,
  "bad-request": 400,
  "server-error": 500,
};

const Query = z.string().max(PROJECT_NAME_LIMIT);

/** What the handler needs from the identity module: its shared door and its query door. */
export interface ProjectsDeps {
  door(req: Request, action: ActionName): Promise<OpenedDoor | DoorError>;
  withCompany<T>(
    pool: DbPool,
    ctx: { userId: string; companyId: string },
    fn: (client: DbClient) => Promise<T>,
  ): Promise<T>;
}

export interface ProjectsHandlers {
  search(req: Request): Promise<Response>;
}

export function createProjectsHandlers(deps: ProjectsDeps): ProjectsHandlers {
  const error = (code: ProjectSearchErrorCode) =>
    Response.json({ error: code }, { status: STATUS[code] });
  return {
    async search(req) {
      try {
        const door = await deps.door(req, "readCatalog");
        if (typeof door === "string") return error(door);
        const name = Query.safeParse(new URL(req.url).searchParams.get("name") ?? "");
        if (!name.success) return error("bad-request");
        const found = await searchProjects(
          (fn) => deps.withCompany(door.pool, door.ctx, fn),
          name.data,
        );
        return Response.json(found);
      } catch (err) {
        console.error("[du-an] lỗi máy chủ:", err instanceof Error ? err.message : "không rõ");
        return error("server-error");
      }
    },
  };
}
