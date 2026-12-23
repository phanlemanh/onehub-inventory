// Searching a unit by its code for adding a unit (roadmap row 12, AC-2, AC-3, AC-11): GET /api/v1/catalog/units?code=.
// The lookup is company-config's (lookupInCompany: the company's own code → the catalog's original code → the shared
// reader → the company's pending units), the same rule the file import uses, so the search and the import never
// disagree. Listings adds what only it knows: whether a unit already has an open listing in the company. When nothing
// matches, the codes one keystroke away (nearInCompany) come back as a warning. One door (readCatalog), one
// transaction of withCompany (decision 0068): another company's codes and pending units never come.
// Row DT-6 asks the same door three more ways, one at a time: ?text= by words of the place, ?project= for the towers of a
// project, ?project=&building= for the units of a tower (unit-place-read.ts).
import { z } from "zod";

import { resolveUnitCode } from "@/modules/catalog";
import { readUnitKeysInEveryProject } from "@/modules/catalog/server";
import type { ActionName } from "@/modules/identity";
import type { DbClient, DbPool, DoorError, OpenedDoor } from "@/modules/identity/server";
import { lookupInCompany, nearInCompany, type RunAs } from "@/modules/company-config/server";

import { catalogUnits, keepersOf, pendingItem, pendingUnits, withPrevious } from "./unit-found";
import { placeParts } from "./unit-place";
import {
  buildingsOfProject,
  byText,
  foundUnits,
  searchPlaces,
  unitsOfBuilding,
  type ProjectRef,
} from "./unit-place-read";
import { openListingsOf } from "./unit-search-place";
import {
  SEARCH_CODE_LIMIT,
  type FoundUnit,
  type NearUnit,
  type PlaceBuildings,
  type PlaceSearch,
  type PlaceUnits,
  type UnitSearch,
} from "./unit-search-types";

// The wire shape lives in a pure file the browser reads (unit-search-types.ts); the server's names stay these. A
// catalog unit (CatalogUnitRead) is spread into FoundUnit below, so a field the wire shape lacks fails the type check.
export { SEARCH_CODE_LIMIT, type FoundUnit, type NearUnit, type UnitSearch };

/**
 * The company's waiting unit of this code that has a project, beside the catalog units the code found: the catalog can
 * have the code in another project, and the company's own unit, with its open listing, is the one a person may mean.
 */
async function waitingInProject(c: DbClient, code: string): Promise<string[]> {
  const { rows } = await c.query(
    `select id::text from company_pending_units
      where retired_at is null and unit_key is null and upper(raw_code) = upper(btrim($1))
        and (subdivision_key is not null or pending_subdivision_id is not null)`,
    [code],
  );
  return (rows as { id: string }[]).map((r) => r.id);
}

/**
 * Row DT-6 (AC-2): every unit a code that needs its project names, of the catalog in each project and of the company's
 * waiting ones, for the person to choose from. Which code needs one is the catalog's rule (resolve.ts, row DT-9): a
 * low-rise code, or the code of a unit in no row; the company's own code of a low-rise unit is found here too. Null for
 * any other code. A waiting unit matched to the catalog is its catalog unit.
 */
async function unitsInEveryProject(c: DbClient, code: string): Promise<FoundUnit[] | null> {
  const asked = await resolveUnitCode(c, code);
  if (asked.source) return null;
  const keys = new Set(await readUnitKeysInEveryProject(c, code));
  // The company's own code of a low-rise unit may have any form, so nothing in it says that a project is needed.
  if (!("reason" in asked) && keys.size === 0) return null;
  const { rows } = await c.query(
    `select id::text, unit_key from company_pending_units
      where retired_at is null and upper(raw_code) = upper(btrim($1)) order by created_at, id`,
    [code],
  );
  const waiting = rows as { id: string; unit_key: string | null }[];
  for (const w of waiting) if (w.unit_key) keys.add(w.unit_key);
  const units = await foundUnits(c, [
    ...[...keys].map((unitKey) => ({ unitKey })),
    ...waiting.flatMap((w) => (w.unit_key ? [] : [{ pendingId: w.id }])),
  ]);
  const project = (u: FoundUnit) => placeParts(u).project ?? "";
  return units.sort((a, b) => byText(project(a), project(b)));
}

/** The search itself, inside the caller's withCompany transaction. */
export async function searchUnits(c: DbClient, typed: string): Promise<UnitSearch> {
  const code = typed.trim();
  const result = await searchByCode(c, code);
  // A catalog unit found by the code itself: the code did not need its project.
  if (result.units.some((u) => u.kind === "unit" && !u.pendingId)) return result;
  const lowRise = await unitsInEveryProject(c, code);
  // The near codes are for a code no unit has.
  return lowRise?.length ? { ...result, near: [], lowRise } : result;
}

async function searchByCode(c: DbClient, code: string): Promise<UnitSearch> {
  const run: RunAs = (fn) => fn(c);
  const found = await lookupInCompany(run, code);
  if (found) {
    const keys =
      found.source === "pending" ? (found.unitKey ? [found.unitKey] : []) : found.unitKeys;
    const pendingId = found.source === "pending" ? found.pendingId : undefined;
    const units = await catalogUnits(c, keys);
    const waiting = pendingId
      ? keys.length === 0
        ? [pendingId]
        : []
      : await waitingInProject(c, code);
    const pending = await pendingUnits(c, waiting);
    const open = await openListingsOf(
      c,
      units.map((u) => u.upi),
      pendingId ? [pendingId] : waiting,
    );
    const fromPending = pendingId ? open.onPending.get(pendingId) : undefined;
    const all: FoundUnit[] = [
      ...units.map((u): FoundUnit => {
        const listing = open.onUnit.get(u.upi) ?? fromPending;
        return {
          kind: "unit",
          ...u,
          ...(pendingId ? { pendingId } : {}),
          ...(listing ? { openListingId: listing } : {}),
        };
      }),
      ...pending.map((p) => pendingItem(p, open.onPending.get(p.id))),
    ];
    return { code, units: await withPrevious(c, all), near: [] };
  }
  const near = await nearInCompany(run, code);
  const units = await catalogUnits(
    c,
    near.flatMap((n) => (n.kind === "unit" ? [n.unitKey] : [])),
  );
  const pending = await pendingUnits(
    c,
    near.flatMap((n) => (n.kind === "pending" ? [n.pendingId] : [])),
  );
  // Row DT-7 (AC-2): a pending unit matched to the catalog reads as its catalog unit, as the exact lookup gives it, so the
  // draft shows the catalog's values and the fields of its kind.
  const matchedUnits = await catalogUnits(
    c,
    pending.flatMap((p) => (p.unit_key ? [p.unit_key] : [])),
  );
  const open = await openListingsOf(
    c,
    [...units, ...matchedUnits].map((u) => u.upi),
    pending.map((p) => p.id),
  );
  const unitOf = new Map(units.map((u) => [u.unitKey, u]));
  const matchedOf = new Map(matchedUnits.map((u) => [u.unitKey, u]));
  const pendingOf = new Map(pending.map((p) => [p.id, p]));
  const nearItem = (n: (typeof near)[number]): NearUnit[] => {
    if (n.kind === "pending") {
      const p = pendingOf.get(n.pendingId);
      if (!p) return [];
      const m = p.unit_key ? matchedOf.get(p.unit_key) : undefined;
      if (m) {
        const listing = open.onUnit.get(m.upi) ?? open.onPending.get(p.id);
        return [
          {
            kind: "unit",
            ...m,
            pendingId: p.id,
            ...(listing ? { openListingId: listing } : {}),
            code: n.code,
          },
        ];
      }
      return [{ ...pendingItem(p, open.onPending.get(p.id)), code: n.code }];
    }
    const u = unitOf.get(n.unitKey);
    if (!u) return [];
    const listing = open.onUnit.get(u.upi);
    return [{ kind: "unit", ...u, ...(listing ? { openListingId: listing } : {}), code: n.code }];
  };
  // Row DT-7, S4 round 4: a matched pending unit names its catalog unit's place; when that unit is near too, the place
  // is given once, at the first of the two, so the draft's list has one row (one key) for it.
  const seen = new Set<string>();
  const once = (item: NearUnit): NearUnit[] => {
    const place = item.kind === "unit" ? `unit:${item.upi}` : `pending:${item.pendingId}`;
    if (seen.has(place)) return [];
    seen.add(place);
    return [item];
  };
  return {
    code,
    units: [],
    near: near.flatMap((n): NearUnit[] => nearItem(n).flatMap(once)),
  };
}

export type UnitSearchErrorCode = DoorError | "bad-request";

const STATUS: Record<UnitSearchErrorCode, number> = {
  unauthenticated: 401,
  forbidden: 403,
  "bad-request": 400,
  "server-error": 500,
};

const typed = z.string().trim().min(1).max(SEARCH_CODE_LIMIT);

/** `catalog:<subdivision key>` or `company:<id>`: a key and an id can look alike, so the question says which it is. */
const project = z.string().transform((sent, ctx): ProjectRef => {
  const [, source, id] = /^(catalog|company):(.+)$/.exec(sent) ?? [];
  if (source === "catalog" && id && id.length <= 200) return { subdivisionKey: id };
  if (source === "company" && z.uuid().safeParse(id).success) return { pendingSubdivisionId: id! };
  ctx.addIssue("not a project");
  return z.NEVER;
});

/**
 * One question at a time, in one of four forms. An empty `building` asks for the units of the project without a tower: it
 * is a step the person left blank, not a missing answer.
 */
const Query = z.union([
  z.strictObject({ code: typed }),
  z.strictObject({ text: typed }),
  z.strictObject({ project }),
  z.strictObject({ project, building: z.string().trim().max(SEARCH_CODE_LIMIT) }),
]);
const ASKED = ["code", "text", "project", "building"];

async function answer(
  c: DbClient,
  q: z.infer<typeof Query>,
  viewerId: string,
): Promise<UnitSearch | PlaceSearch | PlaceBuildings | PlaceUnits> {
  if ("text" in q) return searchPlaces(c, q.text, viewerId);
  if ("building" in q) return unitsOfBuilding(c, q.project, q.building || null, viewerId);
  if ("project" in q) return buildingsOfProject(c, q.project);
  const result = await searchUnits(c, q.code);
  const keepers = await keepersOf(
    c,
    [...result.units, ...result.near, ...(result.lowRise ?? [])],
    viewerId,
  );
  return Object.keys(keepers).length > 0 ? { ...result, keepers } : result;
}

/** What the handler needs from the identity module: its shared door and its query door. */
export interface UnitSearchDeps {
  door(req: Request, action: ActionName): Promise<OpenedDoor | DoorError>;
  withCompany<T>(
    pool: DbPool,
    ctx: { userId: string; companyId: string },
    fn: (client: DbClient) => Promise<T>,
  ): Promise<T>;
}

export interface UnitSearchHandlers {
  /** GET /api/v1/catalog/units?code= · ?text= · ?project= · ?project=&building= */
  search(req: Request): Promise<Response>;
}

export function createUnitSearchHandlers(deps: UnitSearchDeps): UnitSearchHandlers {
  const error = (code: UnitSearchErrorCode) =>
    Response.json({ error: code }, { status: STATUS[code] });
  return {
    async search(req) {
      try {
        const door = await deps.door(req, "readCatalog");
        if (typeof door === "string") return error(door);
        const params = new URL(req.url).searchParams;
        const parsed = Query.safeParse(
          Object.fromEntries(ASKED.flatMap((k) => (params.has(k) ? [[k, params.get(k)]] : []))),
        );
        if (!parsed.success) return error("bad-request");
        const result = await deps.withCompany(door.pool, door.ctx, (c) =>
          answer(c, parsed.data, door.ctx.userId),
        );
        return Response.json(result);
      } catch {
        return error("server-error");
      }
    },
  };
}
