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
// among the company's waiting units, whatever code it was typed with: one place is one unit (decision 0095). standingAt is
// the one look-up; a unit picked by itself is the only one that does not need it.
import type { ActionName } from "@/modules/identity";
import type { DbClient, DbPool, DoorError, OpenedDoor } from "@/modules/identity/server";
import { resolveUnitCode, type UnitResolution } from "@/modules/catalog";
import {
  readCatalogProjectNames,
  readCatalogUnits,
  readCatalogUnitsByKey,
  type CatalogUnitRead,
} from "@/modules/catalog/server";
import {
  addPendingUnit,
  holdMatches,
  MatchesBusyError,
  pressAgain,
  lookupInCompany,
  readCompanyProjectNames,
  resolveProject,
  keepUnitProject,
  setUnitProject,
  type LayerProblem,
  type ProjectChoice,
  type ProjectOption,
  type ProjectProblem,
  type ResolvedProject,
  type RunAs,
} from "@/modules/company-config/server";
import { label } from "@/modules/company-config";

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
import { PLACE_COPY } from "./ui/place-copy";
import { keepersOf } from "./unit-found";
import {
  codeAtPlace,
  placeOfPending,
  placeOfTyped,
  samePlace,
  standsAt,
  type Place,
} from "./unit-place";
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
  | "place-several"
  | "place-standing";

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

/** The company's live waiting unit of a code; the catalog is not asked. */
async function pendingIdOf(c: DbClient, code: string): Promise<string | null> {
  const { rows } = await c.query(
    `select id::text from company_pending_units
      where retired_at is null and upper(raw_code) = upper(btrim($1))`,
    [code],
  );
  return (rows[0] as { id: string } | undefined)?.id ?? null;
}

/** The company's waiting unit of a typed code, unless the fields say another place than its own. */
async function waitingAs(
  c: DbClient,
  id: string,
  unit: TypedUnit,
): Promise<Target | { invalid: AddInvalid }> {
  const waiting = inFields(unit) ? await livePending(c, { id }) : null;
  if (waiting && (await standsElsewhere(c, waiting, unit))) return { invalid: "taken" };
  return { pendingUnitId: id, code: unit.code };
}

/**
 * The pending unit of a code typed without a project (AC-4): the company's own one in use, or a new one. The code is all
 * there is, so a unit of the catalog that has it in any project refuses the add: the person has to say which is meant.
 */
async function pendingOf(c: DbClient, unit: TypedUnit): Promise<Target | { invalid: AddInvalid }> {
  const found = await lookupInCompany((fn) => fn(c), unit.code);
  if (found?.source === "pending") return waitingAs(c, found.pendingId, unit);
  if (found) return { invalid: "unit-in-catalog" };
  return newPending(c, unit);
}

/**
 * A new pending unit with the tower and unit typed. It never asks the catalog: with a project, that was done inside the
 * project, and a unit of another one that has the same code is another unit (row DT-6, AC-5).
 * Two people adding the same new code at once: the second one's insert waits for the first, is refused as taken,
 * and takes the first one's pending unit; a savepoint keeps the transaction usable after that refusal.
 */
async function newPending(c: DbClient, unit: TypedUnit): Promise<Target | { invalid: AddInvalid }> {
  const run: RunAs = (fn) => fn(c);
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
    const again = await pendingIdOf(c, unit.code);
    if (again) return waitingAs(c, again, unit);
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
            p.pending_subdivision_id::text, p.building_text, p.unit_text
       from company_pending_units p
       left join catalog_units u on u.unit_key = p.unit_key
      where p.retired_at is null and ${where}`,
    [value],
  );
  return (rows[0] as LivePending | undefined) ?? null;
}

const hasProject = (p: LivePending) =>
  p.subdivision_key !== null || p.pending_subdivision_id !== null;

/** The name of the project a unit is in, from the module that keeps it. */
async function projectNameOf(c: DbClient, p: LivePending): Promise<string> {
  if (p.subdivision_key !== null)
    return (await readCatalogProjectNames(c, [p.subdivision_key])).get(p.subdivision_key) ?? "";
  if (p.pending_subdivision_id === null) return "";
  const own = p.pending_subdivision_id;
  return (await readCompanyProjectNames(c, [own])).get(own) ?? "";
}

/**
 * Whether the unit is in this project already. A project the company made counts as the catalog's one it leads to, and
 * the unit stays where it is until somebody assigns it (AC-7): the catalog got one of that name later, or the company
 * linked the two. One whose link was taken back leads to itself, so an equal name is another project (row DT-11).
 */
async function inProject(c: DbClient, p: LivePending, project: ResolvedProject): Promise<boolean> {
  if (!("subdivisionKey" in project))
    return p.pending_subdivision_id === project.pendingSubdivisionId;
  if (p.subdivision_key === project.subdivisionKey) return true;
  if (p.pending_subdivision_id === null) return false;
  const leads = await resolveProject(c, { pendingSubdivisionId: p.pending_subdivision_id });
  return "subdivisionKey" in leads && leads.subdivisionKey === project.subdivisionKey;
}

/** A unit typed by hand: its code, and its place when the person said one. */
interface TypedUnit {
  code: string;
  buildingText?: string;
  unitText?: string;
}

/** The place of a typed unit, as the waiting unit made of it would have it: what was said, else what its code says. */
const placeOf = (unit: TypedUnit): Place =>
  placeOfPending({
    rawCode: unit.code,
    buildingText: unit.buildingText,
    unitText: unit.unitText,
  });

const inFields = (unit: TypedUnit): boolean => Boolean(unit.buildingText || unit.unitText);

/** Whether the screen says a place for it: in the fields, or read from the code while they are empty. */
const saysPlace = (unit: TypedUnit): boolean => inFields(unit) || placeOfTyped(unit.code) !== null;

/** Whether a catalog unit stands at the place the person said. */
const catalogStandsAt = (u: CatalogUnitRead, place: Place): boolean =>
  standsAt({ ...u, codes: u.catalogCodes ?? [] }, place);

/**
 * Whether a waiting unit with the typed code stands at another place than the one the person said (decision 0095): a
 * matched one where its catalog unit does. One whose code says no place, and that was written down with none, says nothing.
 */
async function standsElsewhere(c: DbClient, p: LivePending, unit: TypedUnit): Promise<boolean> {
  if (p.upi) {
    const [matched] = await readCatalogUnits(c, [p.upi]);
    return matched !== undefined && !catalogStandsAt(matched, placeOf(unit));
  }
  const own = { rawCode: p.raw_code, buildingText: p.building_text, unitText: p.unit_text };
  const known = p.building_text || p.unit_text || placeOfTyped(p.raw_code);
  return Boolean(known) && !samePlace(placeOfPending(own), placeOf(unit));
}

/** Whether the typed code means this waiting unit: neither its project nor its place says it is another one. */
const meantByCode = async (
  c: DbClient,
  p: LivePending,
  unit: TypedUnit,
  project: ResolvedProject,
): Promise<boolean> =>
  (!hasProject(p) || (await inProject(c, p, project))) && !(await standsElsewhere(c, p, unit));

type Placed = Target | Exclude<Outcome, { kind: "added" | "conflict" }>;

const several: Placed = { kind: "invalid", why: "place-several" };
const elsewhere: Placed = { kind: "invalid", why: "taken" };

/**
 * The refusal that names the unit standing at a place (decision 0095): the person chose another one, so the change of unit
 * is theirs to make, never the door's.
 */
async function standingThere(
  c: DbClient,
  one: { upi: string } | { pendingUnitId: string },
): Promise<Placed> {
  const [unit] = "upi" in one ? await readCatalogUnits(c, [one.upi]) : [];
  const code = unit
    ? unit.buildingName
      ? codeAtPlace({ kind: "unit", ...unit })
      : (unit.catalogCodes?.[0] ?? unit.unitNumber)
    : "pendingUnitId" in one
      ? await pendingCode(c, one.pendingUnitId)
      : null;
  if (!code) return { kind: "not-found" };
  return { kind: "invalid", why: "place-standing", message: PLACE_COPY.standsThere(code) };
}

/** The project's units that a code names in the catalog; none for a project the company made. */
const inCatalog = async (
  c: DbClient,
  code: string,
  project: ResolvedProject,
): Promise<UnitResolution> =>
  "subdivisionKey" in project
    ? resolveUnitCode(c, code, { project: project.subdivisionKey })
    : { source: null, unitKeys: [] };

/**
 * The one look-up of a place (decision 0095): the unit that stands there, whatever its code; two are the person's to
 * choose; null when nobody has one. Every way of adding a unit that is not picked by itself comes through here.
 * A unit that waits under that code without a project stands nowhere yet, so the look-up does not see it. When its code is
 * the catalog unit's, it is that unit: it takes the project and is matched. Otherwise the unit that stands there is taken,
 * but an open listing on the unit the code means refuses the add, whoever stands there, as it does when nobody does
 * (withProject): one unit never gets a second one (AC-7).
 */
async function standingAt(
  c: DbClient,
  project: ResolvedProject,
  unit: TypedUnit,
): Promise<Placed | null> {
  const { code } = unit;
  const there = await unitsAtPlace(c, project, placeOf(unit));
  if (there.length > 1) return several;
  const [one] = there;
  if (!one) return null;
  const waiting = await livePending(c, { code });
  if (waiting && !hasProject(waiting) && "upi" in one) {
    const { unitKeys } = await inCatalog(c, waiting.raw_code, project);
    const [named] = unitKeys.length === 1 ? await readCatalogUnitsByKey(c, unitKeys) : [];
    if (named?.upi === one.upi) return onPending(c, waiting.id, project);
  }
  if (
    waiting &&
    (await meantByCode(c, waiting, unit, project)) &&
    (await openListingOnPlace(c, { pendingUnitId: waiting.id }))
  )
    return onPending(c, waiting.id, project);
  return "upi" in one ? { upi: one.upi, code } : onPending(c, one.pendingUnitId, project);
}

/**
 * The target of a live pending unit that comes with a project: a unit without one takes it, a unit of another project
 * is refused with the name of its own. Once the project is the catalog's and has the code, the listing goes on the
 * catalog unit. The unit is read again after the write, so what somebody else wrote a moment before is what counts.
 * A unit that takes its project now gets a place in it: when another unit stands there already, the refusal names it, so
 * one place never becomes two units and the listing never goes to a unit the person did not choose. Not when the catalog
 * has its very code, nor when it is on offer itself.
 * A project only an import had said is the person's word from here on.
 */
async function onPending(c: DbClient, id: string, project: ResolvedProject): Promise<Placed> {
  const before = await livePending(c, { id });
  if (
    before &&
    !hasProject(before) &&
    (await inCatalog(c, before.raw_code, project)).unitKeys.length !== 1 &&
    !(await openListingOnPlace(c, { pendingUnitId: id }))
  ) {
    const own = {
      rawCode: before.raw_code,
      buildingText: before.building_text,
      unitText: before.unit_text,
    };
    const [one, second] = await unitsAtPlace(c, project, placeOfPending(own));
    if (one) return second ? several : standingThere(c, one);
  }
  await setUnitProject(c, [id], project, { onlyWithout: true });
  const unit = await livePending(c, { id });
  if (!unit) return { kind: "not-found" };
  if (!(await inProject(c, unit, project)))
    return {
      kind: "invalid",
      why: "project-other",
      message: projectOtherRefusal(
        unit.raw_code,
        label("Subdivision"),
        await projectNameOf(c, unit),
      ),
    };
  await keepUnitProject(c, unit.id);
  return unit.upi
    ? { upi: unit.upi, code: unit.raw_code }
    : { pendingUnitId: unit.id, code: unit.raw_code };
}

/**
 * The waiting units matched to a catalog unit the person named with its project: the listing goes on the catalog unit, and
 * the project an import had said of them is the person's word as well, so undoing that import leaves it (row NT-D).
 * Only while both are in one project, the one the person said. A match is made inside a project and a catalog load moves no
 * unit, so today they always are; the condition holds the day one can move.
 */
async function keepMatched(c: DbClient, upi: string): Promise<void> {
  const { rows } = await c.query(
    `select p.id::text from company_pending_units p join catalog_units u on u.unit_key = p.unit_key
      where u.upi = $1 and p.retired_at is null and p.subdivision_key = u.subdivision_key`,
    [upi],
  );
  for (const { id } of rows as { id: string }[]) await keepUnitProject(c, id);
}

/**
 * Where a listing goes when the person says the project (row DT-5, AC-2; row DT-6, AC-5). The place the person said comes
 * first: the unit that stands there is the unit meant, whatever code was typed. Then the code: a waiting unit that has no
 * project, or this one, and then the catalog's unit in this project; found somewhere else than the place said, it is
 * refused, so a listing never lands on a unit that is not where the screen says. A code that says no place (a nickname) is
 * only a code. What is left is a unit waiting in another project, or a new one.
 */
async function withProject(
  c: DbClient,
  unit: { pendingUnitId: string } | TypedUnit,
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
  const said = saysPlace(unit);
  const there = said ? await standingAt(c, project, unit) : null;
  if (there) return there;
  const waiting = await livePending(c, { code: unit.code });
  if (waiting && (!hasProject(waiting) || (await inProject(c, waiting, project))))
    return said && (await standsElsewhere(c, waiting, unit))
      ? elsewhere
      : onPending(c, waiting.id, project);
  const found = await inCatalog(c, unit.code, project);
  if (found.unitKeys.length > 1) return said ? elsewhere : several;
  if (found.unitKeys.length === 1) {
    const [one] = await readCatalogUnitsByKey(c, found.unitKeys);
    // The reader finds a unit by the tower, floor and stack in its code: a code that says this place found it here.
    const here =
      !said ||
      catalogStandsAt(one!, placeOf(unit)) ||
      (found.source === "reader" && samePlace(placeOf({ code: unit.code }), placeOf(unit)));
    return here ? { upi: one!.upi, code: unit.code } : elsewhere;
  }
  if (waiting) return onPending(c, waiting.id, project);
  const made = await newPending(c, unit);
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
      await keepMatched(c, placed.upi);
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
