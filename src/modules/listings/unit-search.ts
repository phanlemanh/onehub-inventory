// Searching a unit by its code for adding a unit (roadmap row 12, AC-2, AC-3, AC-11): GET /api/v1/catalog/units?code=.
// The lookup is company-config's (lookupInCompany: the company's own code → the catalog's original code → the shared
// reader → the company's pending units), the same rule the file import uses, so the search and the import never
// disagree. Listings adds what only it knows: whether a unit already has an open listing in the company. When nothing
// matches, the codes one keystroke away (nearInCompany) come back as a warning. One door (readCatalog), one
// transaction of withCompany (decision 0068): another company's codes and pending units never come.
import { z } from "zod";

import type { ActionName } from "@/modules/identity";
import type { DbClient, DbPool, DoorError, OpenedDoor } from "@/modules/identity/server";
import { readCatalogUnitsByKey, type CatalogUnitRead } from "@/modules/catalog/server";
import { lookupInCompany, nearInCompany, type RunAs } from "@/modules/company-config/server";

import { latestClosedListing } from "./create";
import type { PreviousListing } from "./reuse";

/** One unit the search found: a catalog unit, or a pending unit of the company not yet matched to one. */
export type FoundUnit =
  | ({
      kind: "unit";
      unitKey: string;
      /** The pending unit of the company this catalog unit was matched from, when it came that way. */
      pendingId?: string;
      openListingId?: string;
      /** The unit's latest closed listing in the company, for «Lấy lại thông tin lần chào trước» (AC-12). */
      previous?: PreviousListing;
    } & CatalogUnitRead)
  | {
      kind: "pending";
      pendingId: string;
      rawCode: string;
      buildingText?: string;
      unitText?: string;
      openListingId?: string;
      previous?: PreviousListing;
    };

/** A near code (AC-11) with the unit it names. */
export type NearUnit = FoundUnit & { code: string };

/** What the search answers: the units of the code, none chosen; the near codes only when no unit was found. */
export interface UnitSearch {
  code: string;
  units: FoundUnit[];
  near: NearUnit[];
}

/** The longest code the search takes: the length of a pending unit's code (migration 010). */
export const SEARCH_CODE_LIMIT = 80;

interface PendingRow {
  id: string;
  raw_code: string;
  building_text: string | null;
  unit_text: string | null;
}

/** The catalog units of these keys, in the keys' order, each with the company's open listing on it if any. */
async function catalogUnits(c: DbClient, keys: readonly string[]) {
  const read = await readCatalogUnitsByKey(c, keys);
  const byKey = new Map(read.map((u) => [u.unitKey, u]));
  return keys.flatMap((k) => byKey.get(k) ?? []);
}

async function pendingUnits(c: DbClient, ids: readonly string[]): Promise<PendingRow[]> {
  if (ids.length === 0) return [];
  const { rows } = await c.query(
    `select id::text, raw_code, building_text, unit_text from company_pending_units
      where retired_at is null and id = any($1::uuid[])`,
    [[...new Set(ids)]],
  );
  const byId = new Map((rows as PendingRow[]).map((r) => [r.id, r]));
  return ids.flatMap((id) => byId.get(id) ?? []);
}

/** The open listing of the company on each of these catalog units and pending units (AC-3). */
async function openListings(c: DbClient, upis: readonly string[], pendingIds: readonly string[]) {
  const onUnit = new Map<string, string>();
  const onPending = new Map<string, string>();
  if (upis.length > 0) {
    const { rows } = await c.query(
      `select upi, listing_id::text from listing_units where open and upi = any($1::text[])`,
      [[...new Set(upis)]],
    );
    for (const r of rows as { upi: string; listing_id: string }[]) onUnit.set(r.upi, r.listing_id);
  }
  if (pendingIds.length > 0) {
    const { rows } = await c.query(
      `select pending_unit_id::text as id, listing_id::text from listing_pending_units
        where open and pending_unit_id = any($1::uuid[])`,
      [[...new Set(pendingIds)]],
    );
    for (const r of rows as { id: string; listing_id: string }[]) onPending.set(r.id, r.listing_id);
  }
  return { onUnit, onPending };
}

const pendingItem = (p: PendingRow, open?: string): FoundUnit => ({
  kind: "pending",
  pendingId: p.id,
  rawCode: p.raw_code,
  ...(p.building_text ? { buildingText: p.building_text } : {}),
  ...(p.unit_text ? { unitText: p.unit_text } : {}),
  ...(open ? { openListingId: open } : {}),
});

/** Each found unit with its latest closed listing in the company; a matched pending unit's listings count too. */
async function withPrevious(c: DbClient, units: FoundUnit[]): Promise<FoundUnit[]> {
  const out: FoundUnit[] = [];
  for (const u of units) {
    const previous =
      (u.kind === "unit" ? await latestClosedListing(c, { upi: u.upi }) : null) ??
      (u.pendingId ? await latestClosedListing(c, { pendingUnitId: u.pendingId }) : null);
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
    const pending = pendingId && keys.length === 0 ? await pendingUnits(c, [pendingId]) : [];
    const open = await openListings(
      c,
      units.map((u) => u.upi),
      pendingId ? [pendingId] : [],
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
      ...pending.map((p) => pendingItem(p, fromPending)),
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
  const open = await openListings(
    c,
    units.map((u) => u.upi),
    pending.map((p) => p.id),
  );
  const unitOf = new Map(units.map((u) => [u.unitKey, u]));
  const pendingOf = new Map(pending.map((p) => [p.id, p]));
  return {
    code,
    units: [],
    near: near.flatMap((n): NearUnit[] => {
      if (n.kind === "pending") {
        const p = pendingOf.get(n.pendingId);
        return p ? [{ ...pendingItem(p, open.onPending.get(p.id)), code: n.code }] : [];
      }
      const u = unitOf.get(n.unitKey);
      if (!u) return [];
      const listing = open.onUnit.get(u.upi);
      return [{ kind: "unit", ...u, ...(listing ? { openListingId: listing } : {}), code: n.code }];
    }),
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
