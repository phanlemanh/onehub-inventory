// Reading the owner's floor prices of a listing (row 14b, can-cu-tra-gia, AC-5): GET /api/v1/listings/{id}/floor-prices
// answers the newest floor and the two said before it, read through the viewOwnerPhone cell exactly as the owners of the
// listing are (owners-http.ts): the keeper and a team lead; anyone else gets 403 and no value. The table's row rule
// (migration 036) holds the same, so this door is the layer in front, not the limit. Every answer is no-store: a floor
// is never kept by a browser or a proxy. Logs carry the action, the person, the listing and the outcome, never an amount.
import { z } from "zod";

import type { ActionName } from "@/modules/identity";
import type { DbClient, DbPool, DoorError, OpenedDoor } from "@/modules/identity/server";

import { FLOOR_READ_LIMIT, readFloorPrices, type FloorPriceView } from "./floor-prices";

export interface FloorPricesBody {
  items: FloorPriceView[];
}

export interface FloorPricesDeps {
  door(req: Request, action: ActionName): Promise<OpenedDoor | DoorError>;
  withCompany<T>(
    pool: DbPool,
    ctx: { userId: string; companyId: string },
    fn: (client: DbClient) => Promise<T>,
  ): Promise<T>;
}

export interface FloorPricesHandlers {
  read(req: Request, listingId: string): Promise<Response>;
}

type Code = DoorError | "not-found";
const STATUS: Record<Code, number> = {
  unauthenticated: 401,
  forbidden: 403,
  "not-found": 404,
  "server-error": 500,
};
const NO_STORE = { "cache-control": "no-store" };
const error = (code: Code) =>
  Response.json({ error: code }, { status: STATUS[code], headers: NO_STORE });

const ACTION: ActionName = "viewOwnerPhone";

function usage(ctx: OpenedDoor["ctx"] | null, listingId: string, outcome: string): void {
  console.info(
    `[gia-day] ${ACTION} user=${ctx?.userId ?? "-"} listing=${listingId} result=${outcome}`,
  );
}

export function createFloorPricesHandlers(deps: FloorPricesDeps): FloorPricesHandlers {
  return {
    async read(req, listingId) {
      let ctx: OpenedDoor["ctx"] | null = null;
      try {
        const door = await deps.door(req, ACTION);
        if (typeof door === "string") {
          usage(null, listingId, door);
          return error(door);
        }
        ctx = door.ctx;
        if (!z.uuid().safeParse(listingId).success) return error("not-found");
        const out = await deps.withCompany(door.pool, door.ctx, async (c) => {
          const kept = (
            await c.query("select app.listing_kept_by_me(id) as mine from listings where id = $1", [
              listingId,
            ])
          ).rows[0] as { mine: boolean } | undefined;
          if (!kept) return "not-found" as const;
          // Scope `own`: only the keeper of the listing (owners-http.ts, keptListing).
          if (door.scope !== "company" && !kept.mine) return "forbidden" as const;
          return readFloorPrices(c, listingId, FLOOR_READ_LIMIT);
        });
        if (typeof out === "string") {
          usage(ctx, listingId, out);
          return error(out);
        }
        usage(ctx, listingId, "200");
        return Response.json({ items: out } satisfies FloorPricesBody, { headers: NO_STORE });
      } catch (err) {
        usage(ctx, listingId, "server-error");
        console.error("[gia-day] lỗi máy chủ:", (err as { code?: string }).code ?? "không rõ");
        return error("server-error");
      }
    },
  };
}
