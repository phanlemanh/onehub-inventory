// Searching a unit by its code for adding a unit (roadmap row 12, AC-2, AC-3, AC-11): GET /api/v1/catalog/units?code=.
// The lookup is company-config's (lookupInCompany: the company's own code → the catalog's original code → the shared
// reader → the company's pending units), the same rule the file import uses, so the search and the import never
// disagree. Listings adds what only it knows: whether a unit already has an open listing in the company. When nothing
// matches, the codes one keystroke away (nearInCompany) come back as a warning. One door (readCatalog), one
// transaction of withCompany (decision 0068): another company's codes and pending units never come.
import { z } from "zod";

import type { ActionName } from "@/modules/identity";
import type { DbClient, DbPool, DoorError, OpenedDoor } from "@/modules/identity/server";
import { readCatalogProjectNames, readCatalogUnitsByKey } from "@/modules/catalog/server";
import {
  lookupInCompany,
  nearInCompany,
  readCompanyProjectNames,
  type RunAs,
} from "@/modules/company-config/server";

import { guessPendingSubTypes } from "./subtype-guess-read";
import { latestClosedOnPlace, openListingsOf } from "./unit-search-place";
import {
  SEARCH_CODE_LIMIT,
  type FoundUnit,
  type NearUnit,
  type UnitSearch,
} from "./unit-search-types";

// The wire shape lives in a pure file the browser reads (unit-search-types.ts); the server's names stay these. A
// catalog unit (CatalogUnitRead) is spread into FoundUnit below, so a field the wire shape lacks fails the type check.
export { SEARCH_CODE_LIMIT, type FoundUnit, type NearUnit, type UnitSearch };

interface PendingRow {
  id: string;
  raw_code: string;
  building_text: string | null;
  unit_text: string | null;
  subdivision_key: string | null;
  pending_subdivision_id: string | null;
  /** The project it is in, by name and by who keeps that name. */
  project?: { name: string; source: "catalog" | "company" };
  /** The catalog unit the pending unit was matched to, if any. */
  unit_key: string | null;
  /** Row DT-7: the subtype the machine fills for it (Hỏi-4 a), when its project or building tells one. */
  guess?: string;
}

/** The catalog units of these keys, in the keys' order, each with the company's open listing on it if any. */
async function catalogUnits(c: DbClient, keys: readonly string[]) {
  const read = await readCatalogUnitsByKey(c, keys);
  // The catalog read also carries the unit's codes and its project's key for the inventory (rows BH-2, DT-11); the search answers its wire type only
  // (FoundUnit), so nothing beyond it reaches the person.
  const byKey = new Map(
    read.map(
      ({ companyCodes: _company, catalogCodes: _catalog, subdivisionKey: _project, ...wire }) => [
        wire.unitKey,
        wire,
      ],
    ),
  );
  return keys.flatMap((k) => byKey.get(k) ?? []);
}

async function pendingUnits(c: DbClient, ids: readonly string[]): Promise<PendingRow[]> {
  if (ids.length === 0) return [];
  const { rows } = await c.query(
    `select id::text, raw_code, building_text, unit_text, subdivision_key, pending_subdivision_id::text, unit_key
       from company_pending_units
      where retired_at is null and id = any($1::uuid[])`,
    [[...new Set(ids)]],
  );
  const read = rows as PendingRow[];
  const guesses = await guessPendingSubTypes(
    c,
    read.map((r) => ({
      id: r.id,
      project: r.subdivision_key,
      building: r.building_text,
      unitKey: r.unit_key,
    })),
  );
  const inCatalog = await readCatalogProjectNames(
    c,
    read.flatMap((r) => r.subdivision_key ?? []),
  );
  const ofCompany = await readCompanyProjectNames(
    c,
    read.flatMap((r) => r.pending_subdivision_id ?? []),
  );
  const projectOf = (r: PendingRow): Pick<PendingRow, "project"> => {
    const catalog = inCatalog.get(r.subdivision_key ?? "");
    if (catalog !== undefined) return { project: { name: catalog, source: "catalog" } };
    const company = ofCompany.get(r.pending_subdivision_id ?? "");
    return company !== undefined ? { project: { name: company, source: "company" } } : {};
  };
  const byId = new Map(
    read.map((r) => [
      r.id,
      { ...r, ...projectOf(r), ...(guesses.has(r.id) ? { guess: guesses.get(r.id)! } : {}) },
    ]),
  );
  return ids.flatMap((id) => byId.get(id) ?? []);
}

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

const pendingItem = (p: PendingRow, open?: string): FoundUnit => ({
  kind: "pending",
  pendingId: p.id,
  rawCode: p.raw_code,
  ...(p.building_text ? { buildingText: p.building_text } : {}),
  ...(p.unit_text ? { unitText: p.unit_text } : {}),
  ...(p.project ? { project: p.project } : {}),
  ...(p.guess ? { propertySubType: p.guess } : {}),
  ...(open ? { openListingId: open } : {}),
});

/**
 * Each found unit with its latest closed listing in the company: the place's, so a pending unit matched to a catalog
 * unit and that catalog unit give back the same one, the one closed last (unit-search-place.ts).
 */
async function withPrevious(c: DbClient, units: FoundUnit[]): Promise<FoundUnit[]> {
  const out: FoundUnit[] = [];
  for (const u of units) {
    const previous = await latestClosedOnPlace(
      c,
      u.kind === "unit" ? { upi: u.upi } : { pendingUnitId: u.pendingId },
    );
    out.push(previous ? { ...u, previous } : u);
  }
  return out;
}

/** The search itself, inside the caller's withCompany transaction. */
export async function searchUnits(c: DbClient, typed: string): Promise<UnitSearch> {
  const code = typed.trim();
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

const Query = z.string().trim().min(1).max(SEARCH_CODE_LIMIT);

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
  /** GET /api/v1/catalog/units?code= */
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
        const parsed = Query.safeParse(new URL(req.url).searchParams.get("code") ?? "");
        if (!parsed.success) return error("bad-request");
        const result = await deps.withCompany(door.pool, door.ctx, (c) =>
          searchUnits(c, parsed.data),
        );
        return Response.json(result);
      } catch {
        return error("server-error");
      }
    },
  };
}
