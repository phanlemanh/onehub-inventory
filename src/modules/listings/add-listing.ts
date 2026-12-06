// Adding one listing by hand (roadmap row 12, AC-1, AC-3, AC-4, AC-6): POST /api/v1/listings. The listing goes on a
// unit of the shared catalog, on a pending unit the company already has, or on a pending unit made from the code the
// person typed when the catalog has no such unit. Everything is written in one withCompany transaction: the pending
// unit through company-config's door (addPendingUnit, decision 0068), the listing through the create door of row 11
// (createListings), with no import. The shared catalog is never written. A unit that already has an open listing in
// the company is refused with 409, and the database's one-open-listing indexes refuse a second one that arrives at the
// same moment, so two people pressing at once get one listing and one refusal.
import { z } from "zod";

import type { ActionName } from "@/modules/identity";
import type { DbClient, DbPool, DoorError, OpenedDoor } from "@/modules/identity/server";
import { readCatalogUnits } from "@/modules/catalog/server";
import {
  addPendingUnit,
  lookupInCompany,
  type LayerProblem,
  type RunAs,
} from "@/modules/company-config/server";

import { createListingFrom, createListings, latestClosedListing, type NewListing } from "./create";
import { readPrice } from "./edit-rules";
import { openListingRefusal } from "./messages";

/** The longest code, tower or unit a person may type: the limits of a pending unit (migration 010). */
export const TYPED_LIMIT = 80;

const typed = z.string().trim().min(1).max(TYPED_LIMIT);
const Body = z
  .object({
    unit: z.union([
      z.object({ upi: z.string().min(1).max(64), code: typed.optional() }).strict(),
      z.object({ pendingUnitId: z.uuid() }).strict(),
      z
        .object({ code: typed, buildingText: typed.optional(), unitText: typed.optional() })
        .strict(),
    ]),
    /** The person who keeps the unit; absent, the person adding it. */
    listAgentUserId: z.uuid().optional(),
    /** The list price as typed («4,65 tỷ»), read by the price rule of row 4; absent or empty, no price. */
    listPrice: z.string().max(40).optional(),
    /**
     * Take back the latest closed listing's details of this unit in the company (AC-12): its price unless one is
     * typed, the four details, custom values and own unit values. Absent or false, nothing of it comes along.
     */
    reuse: z.boolean().optional(),
  })
  .strict();
export type AddListingBody = z.infer<typeof Body>;

export type AddListingErrorCode = DoorError | "bad-request" | "invalid" | "not-found" | "conflict";

const STATUS: Record<AddListingErrorCode, number> = {
  unauthenticated: 401,
  forbidden: 403,
  "bad-request": 400,
  invalid: 400,
  "not-found": 404,
  conflict: 409,
  "server-error": 500,
};

/** Why an add was refused as invalid. */
export type AddInvalid = "price" | "keeper" | "unit-in-catalog" | LayerProblem;

type Outcome =
  | { kind: "added"; id: string; code: string }
  | { kind: "conflict"; code: string; listingId?: string }
  | { kind: "invalid"; why: AddInvalid }
  | { kind: "not-found" }
  | { kind: "forbidden" };

/** The unit the listing goes on, found inside the transaction. */
type Target = { upi: string; code: string } | { pendingUnitId: string; code: string };

const ONE_OPEN = new Set(["listing_units_one_open", "listing_pending_units_one_open"]);

/** A second open listing refused by the database at the same moment (the race of AC-3). */
class OpenRace extends Error {}

async function pendingCode(c: DbClient, id: string): Promise<string | null> {
  const { rows } = await c.query(
    `select raw_code from company_pending_units where retired_at is null and id = $1::uuid`,
    [id],
  );
  return (rows[0] as { raw_code: string } | undefined)?.raw_code ?? null;
}

/**
 * The pending unit of a typed code: the company's own one in use, or a new one with the tower and unit typed (AC-4).
 * Two people adding the same new code at once: the second one's insert waits for the first, is refused as taken,
 * and takes the first one's pending unit; a savepoint keeps the transaction usable after that refusal.
 */
async function pendingOf(
  c: DbClient,
  unit: { code: string; buildingText?: string; unitText?: string },
): Promise<Target | { invalid: AddInvalid }> {
  const run: RunAs = (fn) => fn(c);
  const found = await lookupInCompany(run, unit.code);
  if (found?.source === "pending") return { pendingUnitId: found.pendingId, code: unit.code };
  if (found) return { invalid: "unit-in-catalog" };
  await c.query("savepoint add_pending_unit");
  const added = await addPendingUnit(run, {
    rawCode: unit.code,
    ...(unit.buildingText ? { buildingText: unit.buildingText } : {}),
    ...(unit.unitText ? { unitText: unit.unitText } : {}),
  });
  if (added.ok) {
    await c.query("release savepoint add_pending_unit");
    return { pendingUnitId: added.id, code: unit.code };
  }
  await c.query("rollback to savepoint add_pending_unit");
  if (added.problem === "taken") {
    const again = await lookupInCompany(run, unit.code);
    if (again?.source === "pending") return { pendingUnitId: again.pendingId, code: unit.code };
  }
  return { invalid: added.problem };
}

/** The open listing of the company on the target, if any. */
async function openListingOn(c: DbClient, t: Target): Promise<string | undefined> {
  const { rows } =
    "upi" in t
      ? await c.query(`select listing_id::text as id from listing_units where open and upi = $1`, [
          t.upi,
        ])
      : await c.query(
          `select listing_id::text as id from listing_pending_units where open and pending_unit_id = $1::uuid`,
          [t.pendingUnitId],
        );
  return (rows[0] as { id: string } | undefined)?.id;
}

/**
 * The keeper's name as the company calls them. The person adding it reads their own member row; another keeper must be
 * a list agent the caller may choose, read through app.import_list_agents() — names only, every list agent of the
 * company for a company-wide role, none for another (migration 019). Its scope is importListings', which grants
 * exactly what createListing grants today (ListAgent own, TeamLead company); no new migration for row 12.
 */
async function keeperName(c: DbClient, keeper: string, self: string): Promise<string | null> {
  const { rows } =
    keeper === self
      ? await c.query(`select name from company_members where user_id = $1::uuid`, [self])
      : await c.query(`select name from app.import_list_agents() where user_id = $1::uuid`, [
          keeper,
        ]);
  return (rows[0] as { name: string } | undefined)?.name ?? null;
}

/** The add itself, inside the caller's withCompany transaction. */
export async function addListing(
  c: DbClient,
  who: { userId: string; companyId: string; scope: "own" | "team" | "company" },
  body: AddListingBody,
  newId: () => string,
): Promise<Outcome> {
  const keeper = body.listAgentUserId ?? who.userId;
  if (who.scope === "own" && keeper !== who.userId) return { kind: "forbidden" };
  const price = body.listPrice?.trim() ? readPrice(body.listPrice) : null;
  if (price && !price.ok) return { kind: "invalid", why: "price" };
  const name = await keeperName(c, keeper, who.userId);
  if (!name) return { kind: "invalid", why: "keeper" };

  let target: Target;
  const u = body.unit;
  if ("upi" in u) {
    const [unit] = await readCatalogUnits(c, [u.upi]);
    if (!unit) return { kind: "not-found" };
    target = { upi: unit.upi, code: u.code ?? unit.unitNumber };
  } else if ("pendingUnitId" in u) {
    const code = await pendingCode(c, u.pendingUnitId);
    if (!code) return { kind: "not-found" };
    target = { pendingUnitId: u.pendingUnitId, code };
  } else {
    const found = await pendingOf(c, u);
    if ("invalid" in found) return { kind: "invalid", why: found.invalid };
    target = found;
  }

  const open = await openListingOn(c, target);
  if (open) return { kind: "conflict", code: target.code, listingId: open };

  const listing: NewListing = {
    id: newId(),
    unit: "upi" in target ? { upi: target.upi } : { pendingUnitId: target.pendingUnitId },
    listAgentUserId: keeper,
    listAgentFullName: name,
    standardStatus: "Incomplete",
    listPrice: price?.ok ? price.value : null,
    feeInclusion: null,
    furnished: null,
    occupantType: null,
    withdrawnReason: null,
    legalStatus: null,
    financing: null,
    customFields: {},
    lastConfirmedAt: null,
  };
  const previous = body.reuse ? await latestClosedListing(c, listing.unit) : null;
  try {
    await c.query("savepoint add_listing");
    if (previous) await createListingFrom(c, who.companyId, listing, previous.id);
    else await createListings(c, who.companyId, null, [listing]);
    await c.query("release savepoint add_listing");
  } catch (err) {
    const e = err as { code?: string; constraint?: string };
    if (e.code === "23505" && e.constraint && ONE_OPEN.has(e.constraint)) {
      await c.query("rollback to savepoint add_listing");
      throw new OpenRace(target.code);
    }
    throw err;
  }
  return { kind: "added", id: listing.id, code: target.code };
}

/** What the handler needs from the identity module: its shared door and its query door. */
export interface AddListingDeps {
  door(req: Request, action: ActionName): Promise<OpenedDoor | DoorError>;
  withCompany<T>(
    pool: DbPool,
    ctx: { userId: string; companyId: string },
    fn: (client: DbClient) => Promise<T>,
  ): Promise<T>;
  newId?: () => string;
}

export interface AddListingHandlers {
  /** POST /api/v1/listings */
  add(req: Request): Promise<Response>;
}

export function createAddListingHandlers(deps: AddListingDeps): AddListingHandlers {
  const error = (code: AddListingErrorCode, extra: Record<string, unknown> = {}) =>
    Response.json({ error: code, ...extra }, { status: STATUS[code] });
  const newId = deps.newId ?? (() => crypto.randomUUID());
  return {
    async add(req) {
      try {
        const door = await deps.door(req, "createListing");
        if (typeof door === "string") return error(door);
        let body: AddListingBody;
        try {
          const parsed = Body.safeParse(await req.json());
          if (!parsed.success) return error("bad-request");
          body = parsed.data;
        } catch {
          return error("bad-request");
        }
        let outcome: Outcome;
        try {
          outcome = await deps.withCompany(door.pool, door.ctx, (c) =>
            addListing(c, { ...door.ctx, scope: door.scope }, body, newId),
          );
        } catch (err) {
          if (!(err instanceof OpenRace)) throw err;
          outcome = { kind: "conflict", code: err.message };
        }
        switch (outcome.kind) {
          case "added":
            return Response.json({ id: outcome.id, code: outcome.code }, { status: 201 });
          case "conflict":
            return error("conflict", {
              message: openListingRefusal(outcome.code),
              ...(outcome.listingId ? { listingId: outcome.listingId } : {}),
            });
          case "invalid":
            return error("invalid", { why: outcome.why });
          case "not-found":
            return error("not-found");
          case "forbidden":
            return error("forbidden");
        }
      } catch {
        return error("server-error");
      }
    },
  };
}
