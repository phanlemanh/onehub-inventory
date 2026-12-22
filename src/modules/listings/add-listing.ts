// Adding one listing by hand (roadmap row 12, AC-1, AC-3, AC-4, AC-6): POST /api/v1/listings. The listing goes on a
// unit of the shared catalog, on a pending unit the company already has, or on a pending unit made from the code the
// person typed when the catalog has no such unit. Everything is written in one withCompany transaction: the pending
// unit through company-config's door (addPendingUnit, decision 0068), the listing through the create door of row 11
// (createListings), with no import. The shared catalog is never written. A unit that already has an open listing in
// the company is refused with 409, and the database's one-open-listing indexes refuse a second one that arrives at the
// same moment, so two people pressing at once get one listing and one refusal.
// Row DT-5: a pending unit may come with its project. The project is settled before the unit is looked for, so a project of
// the catalog that has the code puts the listing on the catalog unit. Whatever is refused rolls the whole add back: no unit
// and no project is left behind by an add that did not happen.
// Row DT-6: a place typed by hand (project, tower, number) is looked up before a unit is made for it, in the catalog and
// among the company's waiting units, whatever code it was typed with: one place is one unit (decision 0095).
import type { ActionName } from "@/modules/identity";
import type { DbClient, DbPool, DoorError, OpenedDoor } from "@/modules/identity/server";
import { resolveUnitCode } from "@/modules/catalog";
import { readCatalogUnits } from "@/modules/catalog/server";
import {
  addPendingUnit,
  holdMatches,
  MatchesBusyError,
  pressAgain,
  lookupInCompany,
  resolveProject,
  setUnitProject,
  type LayerProblem,
  type ProjectChoice,
  type ProjectOption,
  type ProjectProblem,
  type ResolvedProject,
  type RunAs,
} from "@/modules/company-config/server";
import { label, projectNameKey } from "@/modules/company-config";

import { typedAttributesFit, typedAttributesFor } from "./add-listing-attributes";
import {
  createListingFrom,
  createListings,
  setTypedValues,
  type ListingUnitRef,
  type NewListing,
} from "./create";
import { readPrice } from "./edit-rules";
import { openListingRefusal, projectOtherRefusal } from "./messages";
import { AddListingBodySchema as Body, type AddListingBody } from "./add-listing-body";
import { guessPendingSubType } from "./subtype-guess-read";
import { keepersOf } from "./unit-found";
import { placeOfPending, samePlace } from "./unit-place";
import { unitsAtPlace } from "./unit-place-read";
import { latestClosedOnPlace, openListingOnPlace } from "./unit-search-place";
import type { UnitKeeper } from "./unit-search-types";

export { TYPED_LIMIT, type AddListingBody } from "./add-listing-body";

export type AddListingErrorCode =
  DoorError | "bad-request" | "invalid" | "not-found" | "conflict" | "matches-busy";

const STATUS: Record<AddListingErrorCode, number> = {
  unauthenticated: 401,
  forbidden: 403,
  "bad-request": 400,
  invalid: 400,
  "not-found": 404,
  conflict: 409,
  "server-error": 500,
  "matches-busy": 503,
};

/** Why an add was refused as invalid. */
export type AddInvalid =
  | "price"
  | "keeper"
  | "unit-in-catalog"
  | "unit-attribute"
  | LayerProblem
  | ProjectProblem
  | "project-other"
  | "place-several";

type Outcome =
  | { kind: "added"; id: string; code: string }
  | { kind: "conflict"; code: string; listingId?: string; keeper?: UnitKeeper }
  | { kind: "invalid"; why: AddInvalid; message?: string; options?: ProjectOption[] }
  | { kind: "not-found" }
  | { kind: "forbidden" };

/** The unit the listing goes on, found inside the transaction. */
type Target = { upi: string; code: string } | { pendingUnitId: string; code: string };

const ONE_OPEN = new Set(["listing_units_one_open", "listing_pending_units_one_open"]);

/** A second open listing refused by the database at the same moment (the race of AC-3). */
class OpenRace extends Error {}

/** An add refused after the door opened: thrown so that the transaction rolls back, then answered. */
class Refused extends Error {
  constructor(readonly outcome: Exclude<Outcome, { kind: "added" }>) {
    super(outcome.kind);
  }
}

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

/** A live pending unit with the project it has now; a matched one has its catalog unit's. */
interface LivePending {
  id: string;
  raw_code: string;
  upi: string | null;
  subdivision_key: string | null;
  pending_subdivision_id: string | null;
  project_name: string | null;
  building_text: string | null;
  unit_text: string | null;
}

async function livePending(
  c: DbClient,
  by: { id: string } | { code: string },
): Promise<LivePending | null> {
  const [where, value] =
    "id" in by ? ["p.id = $1::uuid", by.id] : ["upper(p.raw_code) = upper(btrim($1))", by.code];
  const { rows } = await c.query(
    `select p.id::text, p.raw_code, u.upi, coalesce(u.subdivision_key, p.subdivision_key) as subdivision_key,
            p.pending_subdivision_id::text, coalesce(n.name, s.name) as project_name,
            p.building_text, p.unit_text
       from company_pending_units p
       left join catalog_units u on u.unit_key = p.unit_key
       left join catalog_nodes n on n.slug = coalesce(u.subdivision_key, p.subdivision_key)
       left join company_pending_subdivisions s on s.id = p.pending_subdivision_id
      where p.retired_at is null and ${where}`,
    [value],
  );
  return (rows[0] as LivePending | undefined) ?? null;
}

const hasProject = (p: LivePending) =>
  p.subdivision_key !== null || p.pending_subdivision_id !== null;

/**
 * Whether the unit is in this project already. A project the company made counts as the catalog's of the same name: the
 * catalog got it later, and the unit stays where it is until somebody assigns it (AC-7).
 */
async function inProject(c: DbClient, p: LivePending, project: ResolvedProject): Promise<boolean> {
  if (!("subdivisionKey" in project))
    return p.pending_subdivision_id === project.pendingSubdivisionId;
  if (p.subdivision_key === project.subdivisionKey) return true;
  if (p.pending_subdivision_id === null) return false;
  const { rows } = await c.query("select name from catalog_nodes where slug = $1", [
    project.subdivisionKey,
  ]);
  const name = (rows[0] as { name: string } | undefined)?.name ?? "";
  return projectNameKey(name) === projectNameKey(p.project_name ?? "");
}

/** Whether the unit was written down at another place than the one typed now; one without a place says nothing. */
function standsElsewhere(p: LivePending, typed: { buildingText?: string; unitText?: string }) {
  if (!typed.unitText || !(p.building_text || p.unit_text)) return false;
  const own = placeOfPending({
    rawCode: p.raw_code,
    buildingText: p.building_text,
    unitText: p.unit_text,
  });
  return !samePlace(own, { building: typed.buildingText, unit: typed.unitText });
}

type Placed = Target | Exclude<Outcome, { kind: "added" | "conflict" }>;

/**
 * The target of a live pending unit that comes with a project: a unit without one takes it, a unit of another project
 * is refused with the name of its own. Once the project is the catalog's and has the code, the listing goes on the
 * catalog unit. The unit is read again after the write, so what somebody else wrote a moment before is what counts.
 */
async function onPending(c: DbClient, id: string, project: ResolvedProject): Promise<Placed> {
  await setUnitProject(c, [id], project, { onlyWithout: true });
  const unit = await livePending(c, { id });
  if (!unit) return { kind: "not-found" };
  if (!(await inProject(c, unit, project)))
    return {
      kind: "invalid",
      why: "project-other",
      message: projectOtherRefusal(unit.raw_code, label("Subdivision"), unit.project_name ?? ""),
    };
  return unit.upi
    ? { upi: unit.upi, code: unit.raw_code }
    : { pendingUnitId: unit.id, code: unit.raw_code };
}

/**
 * Where a listing goes when the person says the project (row DT-5, AC-2). A waiting unit with the typed code that has no
 * project, or this one, is the unit meant. Otherwise a project of the catalog with exactly one unit of that code gives
 * the catalog unit. Otherwise the waiting unit belongs to another project, or a new one is made. Before all of these, a
 * place typed with its number is the unit that stands there (row DT-6, AC-5); two units there are the person's to choose.
 */
async function withProject(
  c: DbClient,
  unit: { pendingUnitId: string } | { code: string; buildingText?: string; unitText?: string },
  choice: ProjectChoice,
): Promise<Placed> {
  const project = await resolveProject(c, choice);
  if ("problem" in project)
    return {
      kind: "invalid",
      why: project.problem,
      ...(project.options ? { options: project.options } : {}),
    };
  if ("pendingUnitId" in unit) return onPending(c, unit.pendingUnitId, project);
  if (unit.unitText) {
    const there = await unitsAtPlace(c, project, {
      building: unit.buildingText ?? null,
      unit: unit.unitText,
    });
    if (there.length > 1) return { kind: "invalid", why: "place-several" };
    const [one] = there;
    if (one)
      return "upi" in one
        ? { upi: one.upi, code: unit.code }
        : onPending(c, one.pendingUnitId, project);
  }
  const waiting = await livePending(c, { code: unit.code });
  if (waiting && (!hasProject(waiting) || (await inProject(c, waiting, project))))
    // One code is one unit: a listing for the place on the screen never lands on a unit that stands somewhere else.
    return standsElsewhere(waiting, unit)
      ? { kind: "invalid", why: "taken" }
      : onPending(c, waiting.id, project);
  if ("subdivisionKey" in project) {
    const found = await resolveUnitCode(c, unit.code, { project: project.subdivisionKey });
    if (found.unitKeys.length === 1) {
      const { rows } = await c.query("select upi from catalog_units where unit_key = $1", [
        found.unitKeys[0],
      ]);
      return { upi: (rows[0] as { upi: string }).upi, code: unit.code };
    }
  }
  if (waiting) return onPending(c, waiting.id, project);
  const made = await pendingOf(c, unit);
  if ("invalid" in made) return { kind: "invalid", why: made.invalid };
  return "upi" in made ? made : onPending(c, made.pendingUnitId, project);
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
  // Row DT-7, S4 round 4: a wrong typed value is refused before anything is written; a code typed by hand makes its
  // pending unit below, and a refusal after it would leave that unit behind (withCompany commits a returned outcome).
  if (!typedAttributesFit(body.unitAttributes)) return { kind: "invalid", why: "unit-attribute" };
  // First of all, so a press that has to come again has done nothing yet, and before the project and the unit this
  // writes: a pass that matches many units (an import) takes them in this order, and an open listing it makes at this
  // moment is then seen below (row NT-D, company-config match-hold.ts).
  await holdMatches(c, "press");
  const name = await keeperName(c, keeper, who.userId);
  if (!name) return { kind: "invalid", why: "keeper" };

  let target: Target;
  // Row DT-7: the catalog unit's subtype, the kind the typed values follow when the draft chose none.
  let catalogSubType: string | null = null;
  const u = body.unit;
  if ("upi" in u) {
    const [unit] = await readCatalogUnits(c, [u.upi]);
    if (!unit) return { kind: "not-found" };
    target = { upi: unit.upi, code: u.code ?? unit.unitNumber };
    catalogSubType = unit.propertySubType ?? null;
  } else if (u.project) {
    const { project, ...unit } = u;
    const placed = await withProject(c, unit, project);
    if ("kind" in placed) return placed;
    target = placed;
    // The code was a catalog unit's, or the waiting unit just became one: the typed values follow that unit's kind.
    if ("upi" in placed) {
      const [unit] = await readCatalogUnits(c, [placed.upi]);
      catalogSubType = unit?.propertySubType ?? null;
    }
  } else if ("pendingUnitId" in u) {
    const code = await pendingCode(c, u.pendingUnitId);
    if (!code) return { kind: "not-found" };
    target = { pendingUnitId: u.pendingUnitId, code };
  } else {
    const found = await pendingOf(c, u);
    if ("invalid" in found) return { kind: "invalid", why: found.invalid };
    target = found;
  }

  // A pending unit matched to the catalog since names the same place as its catalog unit: an open listing on either
  // one refuses the add (Listing rule one-open-listing-per-unit, unit-search-place.ts).
  // A pending unit has no catalog value: the kind the draft showed is the one the machine guessed (Hỏi-4 a).
  if (!("upi" in target)) catalogSubType = await guessPendingSubType(c, target.pendingUnitId);
  const typed = typedAttributesFor(body.unitAttributes, catalogSubType);
  if (!typed.ok) return { kind: "invalid", why: "unit-attribute" };

  const ref: ListingUnitRef =
    "upi" in target ? { upi: target.upi } : { pendingUnitId: target.pendingUnitId };
  const open = await openListingOnPlace(c, ref);
  if (open) {
    const keepers = await keepersOf(c, [{ openListingId: open }], who.userId);
    return {
      kind: "conflict",
      code: target.code,
      listingId: open,
      ...(keepers[open] ? { keeper: keepers[open] } : {}),
    };
  }

  const listing: NewListing = {
    id: newId(),
    unit: ref,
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
    // Row 12b (AC-10): a price sent, even empty, is the person's; only an absent one takes the earlier listing's.
    priceGiven: body.listPrice !== undefined,
  };
  const previous = body.reuse ? await latestClosedOnPlace(c, ref) : null;
  try {
    await c.query("savepoint add_listing");
    if (previous) await createListingFrom(c, who.companyId, listing, previous.id);
    else await createListings(c, who.companyId, null, [listing]);
    await setTypedValues(c, listing.id, typed.values);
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
        // Row DT-5: the project is the company layer's, so an add that carries one needs that right as well, as the
        // record's change does.
        if (!("upi" in body.unit) && body.unit.project) {
          const assign = await deps.door(req, "assignPendingUnitProject");
          if (typeof assign === "string") return error(assign);
        }
        let outcome: Outcome;
        try {
          const add = async (c: DbClient) => {
            const done = await addListing(c, { ...door.ctx, scope: door.scope }, body, newId);
            if (done.kind !== "added") throw new Refused(done);
            return done;
          };
          outcome = await pressAgain(() => deps.withCompany(door.pool, door.ctx, add));
        } catch (err) {
          if (err instanceof Refused) outcome = err.outcome;
          else if (err instanceof OpenRace) outcome = { kind: "conflict", code: err.message };
          else throw err;
        }
        switch (outcome.kind) {
          case "added":
            return Response.json({ id: outcome.id, code: outcome.code }, { status: 201 });
          case "conflict":
            return error("conflict", {
              message: openListingRefusal(outcome.code),
              ...(outcome.listingId ? { listingId: outcome.listingId } : {}),
              // A listing named without its keeper is one nobody keeps (row DT-6, AC-7).
              ...(outcome.keeper ? { keeper: outcome.keeper } : {}),
            });
          case "invalid":
            return error("invalid", {
              why: outcome.why,
              ...(outcome.message ? { message: outcome.message } : {}),
              ...(outcome.options ? { options: outcome.options } : {}),
            });
          case "not-found":
            return error("not-found");
          case "forbidden":
            return error("forbidden");
        }
      } catch (err) {
        return error(err instanceof MatchesBusyError ? "matches-busy" : "server-error");
      }
    },
  };
}
