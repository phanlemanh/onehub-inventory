// The units of an answer of the unit search, as the wire says them (roadmap row 12; shared by row DT-6): a catalog unit, a
// waiting unit of the company, each with its open listing, its latest closed one, and who keeps the open one. The search by
// code (unit-search.ts) and the search by place (unit-place-read.ts) build their answers from these.
import type { DbClient } from "@/modules/identity/server";
import { readCatalogProjectNames, readCatalogUnitsByKey } from "@/modules/catalog/server";
import { readCompanyProjectNames } from "@/modules/company-config/server";

import { REUSABLE_STATUSES } from "./reuse";
import { guessPendingSubTypes } from "./subtype-guess-read";
import { latestClosedOnPlace } from "./unit-search-place";
import type { FoundUnit, UnitKeeper, UnitKeepers } from "./unit-search-types";

export interface PendingRow {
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
export async function catalogUnits(c: DbClient, keys: readonly string[]) {
  const read = await readCatalogUnitsByKey(c, keys);
  // The catalog read also carries the unit's codes and its project's key for the inventory (rows BH-2, DT-11); the search
  // answers its wire type only (FoundUnit), so nothing beyond it reaches the person.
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

export async function pendingUnits(c: DbClient, ids: readonly string[]): Promise<PendingRow[]> {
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

export const pendingItem = (p: PendingRow, open?: string): FoundUnit => ({
  kind: "pending",
  pendingId: p.id,
  rawCode: p.raw_code,
  ...(p.building_text ? { buildingText: p.building_text } : {}),
  ...(p.unit_text ? { unitText: p.unit_text } : {}),
  ...(p.project ? { project: p.project } : {}),
  ...(p.guess ? { propertySubType: p.guess } : {}),
  ...(open ? { openListingId: open } : {}),
});

/** Up to this many units are asked one by one; a whole tower first asks which of its units were ever closed. */
const FEW = 8;

/** Which of these places have a closed listing in the company, by UPI or pending id: one question for a whole tower. */
async function everClosed(c: DbClient, units: readonly FoundUnit[]): Promise<Set<string>> {
  const { rows } = await c.query(
    `with closed as (select id from listings where standard_status = any($3::text[]))
     select lu.upi as place from listing_units lu join closed on closed.id = lu.listing_id
      where lu.upi = any($1::text[])
     union
     select unnest(array[u.upi, p.id::text]) from listing_pending_units lp
       join closed on closed.id = lp.listing_id
       join company_pending_units p on p.id = lp.pending_unit_id
       left join catalog_units u on u.unit_key = p.unit_key
      where p.id = any($2::uuid[]) or u.upi = any($1::text[])`,
    [
      units.flatMap((u) => (u.kind === "unit" ? [u.upi] : [])),
      units.flatMap((u) => (u.kind === "pending" ? [u.pendingId] : [])),
      [...REUSABLE_STATUSES],
    ],
  );
  return new Set((rows as { place: string | null }[]).flatMap((r) => r.place ?? []));
}

/**
 * Each found unit with its latest closed listing in the company: the place's, so a pending unit matched to a catalog
 * unit and that catalog unit give back the same one, the one closed last (unit-search-place.ts).
 */
export async function withPrevious(c: DbClient, units: FoundUnit[]): Promise<FoundUnit[]> {
  const out: FoundUnit[] = [];
  const closed = units.length > FEW ? await everClosed(c, units) : null;
  for (const u of units) {
    if (closed && !closed.has(u.kind === "unit" ? u.upi : u.pendingId)) {
      out.push(u);
      continue;
    }
    const previous = await latestClosedOnPlace(
      c,
      u.kind === "unit" ? { upi: u.upi } : { pendingUnitId: u.pendingId },
    );
    out.push(previous ? { ...u, previous } : u);
  }
  return out;
}

/** Who keeps these open listings, by listing id, as their inventory rows say it to the person who asks. */
export async function keepersOf(
  c: DbClient,
  units: readonly Pick<FoundUnit, "openListingId">[],
  viewerId: string,
): Promise<UnitKeepers> {
  const ids = [...new Set(units.flatMap((u) => u.openListingId ?? []))];
  if (ids.length === 0) return {};
  const { rows } = await c.query(
    `select id::text, list_agent_user_id::text as keeper, list_agent_full_name as name
       from listings where id = any($1::uuid[]) and list_agent_user_id is not null`,
    [ids],
  );
  return Object.fromEntries(
    (rows as { id: string; keeper: string; name: string | null }[]).map(
      (r): [string, UnitKeeper] => [r.id, { name: r.name ?? "", self: r.keeper === viewerId }],
    ),
  );
}
