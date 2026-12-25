// The inventory of the signed-in company from the database (row 10): every listing and unit link the company holds,
// then the catalog units they offer, in one transaction through the identity module's door (withCompany). Row level
// security of migration 013 keeps it to the company's rows and to roles that may view listings; the statements add no
// company filter of their own, so nothing here can widen what the database allows.
import type { Listing } from "../../generated/ontology";
import {
  SOURCE_OF,
  UNIT_ATTRIBUTE_FIELDS,
  type AttributeSource,
  type ValueSource,
} from "./unit-attributes";
import {
  LAND_COLUMN,
  LAND_NUMERIC_FIELDS,
  LAND_ROAD_FIELDS,
  LAND_SOURCE_OF,
  type LandColumn,
} from "./land-road";
import {
  readCatalogProjectNames,
  readCatalogUnits,
  readCatalogUnitsByKey,
} from "../catalog/server";
import { catalogOptions, readOwnProjects } from "../company-config/server";
import type { DbClient } from "../identity/server";
import { guessPendingSubTypes } from "./subtype-guess-read";

import {
  keeperOf,
  kindFieldsOf,
  pendingCodeOf,
  splitCurrent,
  unitCodeOf,
  type InventoryData,
  type InventoryUnitRead,
  type UnitCodes,
  type WaitingUnitRead,
} from "./inventory-data";

/** Row DT-8: the eight land and road values of migration 059 and their sources; numeric ones arrive as text. */
type LandRoadColumns = Record<LandColumn, string | number | null> &
  Record<`${LandColumn}_source`, AttributeSource | null>;

interface Row extends LandRoadColumns {
  id: string;
  company_id: string;
  standard_status: Listing["standardStatus"];
  list_price: string | null;
  close_price: string | null;
  close_date: string | null;
  withdrawn_reason: Listing["withdrawnReason"] | null;
  fee_inclusion: Listing["feeInclusion"] | null;
  /** Row 19b: when the list price or fee inclusion last changed (migration 024's trigger). */
  price_set_at: Date | null;
  furnished: Listing["furnished"] | null;
  occupant_type: Listing["occupantType"] | null;
  legal_status: string | null;
  financing: string | null;
  custom_fields: Record<string, unknown>;
  list_agent_user_id: string | null;
  list_agent_full_name: string | null;
  original_entry_timestamp: Date;
  last_confirmed_at: Date | null;
  version: number;
  // Row 3h: the listing's own unit values and their sources (migration 020); null = the catalog's value shows.
  living_area: string | null;
  living_area_source: AttributeSource | null;
  floor: string | null;
  floor_source: AttributeSource | null;
  bedrooms_total: number | null;
  bedrooms_total_source: AttributeSource | null;
  direction_faces: string | null;
  direction_faces_source: AttributeSource | null;
  property_sub_type: Listing["propertySubType"] | null;
  property_sub_type_source: ValueSource | null;
  /** Row NT-D: the number of stories an import read out of the file's words (migration 066). */
  stories?: number | null;
  stories_source?: "Typed" | "File" | null;
  /** The catalog unit's UPI, or `pending:<id>` for a listing on a pending unit (row 11). */
  upi: string;
  pending_code: string | null;
  pending_building: string | null;
  /** Row 3h: the catalog unit a pending unit was matched to (matchPendingUnits), by its key; null while it waits. */
  pending_unit_key: string | null;
  /**
   * Row DT-5a: the catalog project the company gave the pending unit, by its slug; null when it gave none. Row DT-7 also
   * guesses a waiting unit's subtype from it (Hỏi-4 a). Read lists only.
   */
  pending_subdivision_key?: string | null;
  /** Row DT-5: the project the company made that it gave the pending unit; null when it gave none. */
  pending_subdivision_id?: string | null;
  /** Row DT-11: the company's project whose link led the pending unit to its catalog project. */
  pending_via?: string | null;
  /** Row NT-D (migration 066): who gave the pending unit its project, and its phân khu with who said it. */
  pending_project_source?: ValueSource | null;
  pending_complex?: string | null;
  pending_complex_source?: ValueSource | null;
  /** Row DT-5: whether Settings stopped using the pending unit. */
  pending_retired?: boolean | null;
}

/** Prefix of the unit key of a listing on a pending unit (row 11): it has no UPI until the catalog matches it. */
export const PENDING_UNIT = "pending:";

/** The listing's own columns, without its unit link. */
const OWN_COLUMNS = `
  l.id, l.company_id, l.standard_status, l.list_price, l.close_price, to_char(l.close_date, 'YYYY-MM-DD') as close_date,
  l.withdrawn_reason, l.fee_inclusion, l.furnished, l.occupant_type, l.legal_status, l.financing, l.custom_fields,
  l.list_agent_user_id, l.list_agent_full_name, l.original_entry_timestamp, l.last_confirmed_at, l.version, l.price_set_at,
  l.living_area, l.living_area_source, l.floor, l.floor_source, l.bedrooms_total, l.bedrooms_total_source,
  l.direction_faces, l.direction_faces_source, l.property_sub_type, l.property_sub_type_source, l.stories, l.stories_source,
  ${LAND_ROAD_FIELDS.map((f) => `l.${LAND_COLUMN[f]}, l.${LAND_COLUMN[f]}_source`).join(", ")}`;

/** The columns of a listing, with its unit link; also what the write path returns. */
export const LISTING_COLUMNS = `${OWN_COLUMNS},
  coalesce(u.upi, '${PENDING_UNIT}' || lp.pending_unit_id) as upi, cpu.raw_code as pending_code,
  cpu.building_text as pending_building, cpu.unit_key as pending_unit_key`;

/** A listing with its unit link: a catalog unit, or a pending unit of the company (row 11), never neither. */
export const LISTING_FROM = `
  listings l
  left join listing_units u on u.listing_id = l.id
  left join listing_pending_units lp on lp.listing_id = l.id and lp.moved_at is null
  left join company_pending_units cpu on cpu.id = lp.pending_unit_id`;

/**
 * Every listing of the company: those on a catalog unit, then those on a pending unit (row 11), each read with an inner
 * join. Not one query over LISTING_FROM with «on a catalog unit or on a pending unit»: under outer joins the planner
 * keeps the row rules' app.allowed() on every row instead of checking it once, and 5,000 listings took 0.7 s against
 * 6 ms on the inner join of row 10 (tests/db/bang-hang-that.db.test.ts, nam-nghin-can). The company's pending unit is
 * still an outer join, so a role that does not read the company layer keeps the listing, without its code.
 */
const readListings = (which = "") => `
  select r.* from (
    select ${OWN_COLUMNS}, u.upi, null::text as pending_code, null::text as pending_building,
           null::text as pending_unit_key, null::text as pending_subdivision_key,
           null::text as pending_subdivision_id, null::text as pending_via, null::boolean as pending_retired,
           null::text as pending_project_source, null::text as pending_complex, null::text as pending_complex_source
      from listings l join listing_units u on u.listing_id = l.id ${which}
    union all
    select ${OWN_COLUMNS}, '${PENDING_UNIT}' || lp.pending_unit_id, cpu.raw_code, cpu.building_text, cpu.unit_key,
           cpu.subdivision_key, cpu.pending_subdivision_id::text, cpu.via_pending_subdivision_id::text,
           cpu.retired_at is not null,
           cpu.project_source, cpu.complex_name, cpu.complex_source
      from listings l join listing_pending_units lp on lp.listing_id = l.id and lp.moved_at is null
      left join company_pending_units cpu on cpu.id = lp.pending_unit_id ${which}
  ) r
   order by r.original_entry_timestamp desc, r.id`;

/**
 * A database row as a Listing of the generated model; names of the unit come from the catalog unit — its project and,
 * when it stands in one, its complex (row NT-G), whether the listing is on that unit or on a pending unit matched to it.
 */
export function toListing(
  r: Row,
  unit:
    | { unitNumber?: string; buildingName?: string; subdivisionName?: string; complexName?: string }
    | undefined,
): Listing {
  const out: Listing = {
    id: r.id,
    companyId: r.company_id,
    buildingName: unit?.buildingName ?? "",
    standardStatus: r.standard_status,
    version: r.version,
    customFields: r.custom_fields ?? {},
    originalEntryTimestamp: r.original_entry_timestamp.toISOString(),
  };
  if (unit?.unitNumber) out.unitNumber = unit.unitNumber;
  if (unit?.subdivisionName) out.subdivisionName = unit.subdivisionName;
  if (unit?.complexName) out.complexName = unit.complexName;
  if (r.list_price !== null) out.listPrice = Number(r.list_price);
  if (r.close_price !== null) out.closePrice = Number(r.close_price);
  if (r.close_date !== null) out.closeDate = r.close_date;
  if (r.withdrawn_reason) out.withdrawnReason = r.withdrawn_reason;
  if (r.fee_inclusion) out.feeInclusion = r.fee_inclusion;
  if (r.price_set_at) out.priceSetAt = r.price_set_at.toISOString();
  if (r.furnished) out.furnished = r.furnished;
  if (r.occupant_type) out.occupantType = r.occupant_type;
  if (r.legal_status !== null) out.legalStatus = r.legal_status;
  if (r.financing !== null) out.financing = r.financing;
  if (r.list_agent_user_id) out.listAgentKey = r.list_agent_user_id;
  if (r.list_agent_full_name) out.listAgentFullName = r.list_agent_full_name;
  if (r.last_confirmed_at) out.lastConfirmedAt = r.last_confirmed_at.toISOString();
  if (r.stories && r.stories_source)
    Object.assign(out, { stories: r.stories, storiesSource: r.stories_source });
  const own = ownColumnsOf(r);
  const sourceOf: Readonly<Record<string, string>> = { ...SOURCE_OF, ...LAND_SOURCE_OF };
  for (const f of [...UNIT_ATTRIBUTE_FIELDS, ...LAND_ROAD_FIELDS]) {
    const sourceKey = sourceOf[f]!;
    const value = own[f];
    const source = own[sourceKey];
    if (value !== null && source !== null) Object.assign(out, { [f]: value, [sourceKey]: source });
  }
  return out;
}

/** The own values of a row by their model names (numeric arrives as text and is read as a number). */
function ownColumnsOf(r: Row): Record<string, unknown> {
  return {
    livingArea: r.living_area === null ? null : Number(r.living_area),
    livingAreaSource: r.living_area_source,
    floor: r.floor,
    floorSource: r.floor_source,
    bedroomsTotal: r.bedrooms_total,
    bedroomsTotalSource: r.bedrooms_total_source,
    directionFaces: r.direction_faces,
    directionFacesSource: r.direction_faces_source,
    propertySubType: r.property_sub_type,
    propertySubTypeSource: r.property_sub_type_source,
    ...landRoadOf(r),
  };
}

/** Row DT-8: the eight land and road values of a row and their sources, by their model names. */
function landRoadOf(r: Row): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of LAND_ROAD_FIELDS) {
    const raw = r[LAND_COLUMN[f]];
    out[f] =
      raw === null || raw === undefined
        ? null
        : LAND_NUMERIC_FIELDS.includes(f)
          ? Number(raw)
          : raw;
    out[LAND_SOURCE_OF[f]] = r[`${LAND_COLUMN[f]}_source`] ?? null;
  }
  return out;
}

export type ListingRow = Row;

/** A catalog unit with the code it shows, the active codes it is found by and its bare number (row BH-2). */
function withCode<
  U extends Omit<InventoryUnitRead, "projectKey"> &
    Partial<UnitCodes> & { subdivisionKey?: string },
>(u: U): InventoryUnitRead {
  const { companyCodes, catalogCodes, subdivisionKey, ...unit } = u;
  const code = unitCodeOf(u.unitNumber, {
    ...(companyCodes ? { companyCodes } : {}),
    ...(catalogCodes ? { catalogCodes } : {}),
  });
  return {
    ...unit,
    ...(subdivisionKey ? { projectKey: subdivisionKey } : {}),
    unitNumber: code.shown,
    bareNumber: code.bare,
    ...(code.codes.length > 0 ? { unitCodes: code.codes } : {}),
  };
}

/**
 * The company's inventory, read on a client already inside withCompany for `viewerId`. With `only`, the same read of
 * those listings alone (row ZL-7, as-shown.ts); which of them is the current one of its unit is then said among them.
 */
export async function readInventory(
  client: DbClient,
  viewerId: string,
  only?: readonly string[],
): Promise<InventoryData> {
  const { rows } = await (only
    ? client.query(readListings("where l.id = any($1::uuid[])"), [[...only]])
    : client.query(readListings()));
  const listingRows = rows as Row[];
  // Row BH-2: each catalog unit shows its stored code (unitCodeOf); the codes come from the catalog read once it gives
  // them (#351), and until then the unit shows its stored number as before.
  const units: InventoryUnitRead[] = (
    await readCatalogUnits(
      client,
      listingRows.map((r) => r.upi).filter((upi) => !upi.startsWith(PENDING_UNIT)),
    )
  ).map((u) => withCode(u));
  // Row 3h (AC-9): a pending unit the catalog matched lends that unit's five attributes; the listing's own values
  // still win, and only then can a value differ from the catalog's. One that waits has no catalog values at all.
  const matched = new Map(
    (
      await readCatalogUnitsByKey(
        client,
        listingRows.flatMap((r) => (r.pending_unit_key ? [r.pending_unit_key] : [])),
      )
    ).map((u) => [u.unitKey, u]),
  );
  // Row DT-5a: a pending unit the catalog has not matched shows the catalog project the company gave it.
  const projectNames = await readCatalogProjectNames(
    client,
    listingRows.flatMap((r) =>
      !r.pending_unit_key && r.pending_subdivision_key ? [r.pending_subdivision_key] : [],
    ),
  );
  // Row DT-5: or the project the company made, by the name the company typed. A unit has one or the other, never both.
  // Row DT-11: it stands where that project leads, so its row of the tree is the catalog's row of the same building.
  const companyProjects = listingRows.some((r) => !r.pending_unit_key && r.pending_subdivision_id)
    ? await readOwnProjects(client, await catalogOptions(client))
    : undefined;
  const waiting: Record<string, WaitingUnitRead> = {};
  // Row DT-7 (Hỏi-4 a): a pending unit that waits takes the subtype its building, else its project, shares.
  const guesses = await guessPendingSubTypes(
    client,
    listingRows.flatMap((r) =>
      r.upi.startsWith(PENDING_UNIT) && !r.pending_unit_key
        ? [{ id: r.upi, project: r.pending_subdivision_key ?? null, building: r.pending_building }]
        : [],
    ),
  );
  // A waiting pending unit is shown by the company's own code (matched, by its catalog unit's code: row BH-2 below) and
  // the tower text of its file. Matched, it also borrows the
  // catalog unit's project and complex, and its tower when the file gave none (row can-cho-khop-muon-du-an, Hỏi-1 a).
  // Matched units come first: the tree takes a tower's complex from the first unit on it, and the catalog's stands over the
  // one an import gave a waiting unit (row NT-D).
  const placed = new Set(units.map((u) => u.upi));
  for (const r of [...listingRows].sort(
    (a, b) => Number(!a.pending_unit_key) - Number(!b.pending_unit_key),
  ))
    if (r.upi.startsWith(PENDING_UNIT) && r.pending_code !== null && !placed.has(r.upi)) {
      placed.add(r.upi);
      const m = r.pending_unit_key ? matched.get(r.pending_unit_key) : undefined;
      // Row BH-2 (AC-1, AC-2): matched, it shows the catalog unit's code, as a listing on that unit does, and is still
      // found by the code the company typed; waiting, it shows that typed code.
      const own = pendingCodeOf(r.pending_code);
      const code = m
        ? (() => {
            const c = unitCodeOf(m.unitNumber, {
              ...(m.companyCodes ? { companyCodes: m.companyCodes } : {}),
              ...(m.catalogCodes ? { catalogCodes: m.catalogCodes } : {}),
            });
            return { ...c, codes: [...new Set([...c.codes, r.pending_code])] };
          })()
        : own;
      const project = m
        ? m.subdivisionName
        : (projectNames.get(r.pending_subdivision_key ?? "") ??
          companyProjects?.get(r.pending_subdivision_id ?? "")?.name);
      const projectKey = m
        ? m.subdivisionKey
        : (r.pending_subdivision_key ??
          companyProjects?.get(r.pending_subdivision_id ?? "")?.leadsTo?.subdivisionKey ??
          r.pending_subdivision_id ??
          undefined);
      const complex = m ? m.complexName : r.pending_complex;
      if (!r.pending_unit_key)
        waiting[r.upi] = {
          ...(r.pending_subdivision_key
            ? { project: { subdivisionKey: r.pending_subdivision_key } }
            : r.pending_subdivision_id
              ? { project: { pendingSubdivisionId: r.pending_subdivision_id } }
              : {}),
          ...(r.pending_via ? { via: r.pending_via } : {}),
          ...(r.pending_project_source ? { projectSource: r.pending_project_source } : {}),
          ...(r.pending_complex ? { complexName: r.pending_complex } : {}),
          ...(r.pending_complex_source ? { complexSource: r.pending_complex_source } : {}),
          ...(r.pending_retired ? { retired: true } : {}),
        };
      units.push({
        upi: r.upi,
        unitNumber: code.shown,
        ...(code.bare ? { bareNumber: code.bare } : {}),
        ...(code.codes.length > 0 ? { unitCodes: code.codes } : {}),
        buildingName: r.pending_building ?? m?.buildingName ?? "",
        ...(project ? { subdivisionName: project } : {}),
        ...(project && projectKey ? { projectKey } : {}),
        ...(complex ? { complexName: complex } : {}),
        // Row DT-7 (AC-2): the matched catalog unit's kind fields (stack, low-rise, lot, road), as a unit read by UPI has.
        ...(m ? kindFieldsOf(m as InventoryUnitRead) : {}),
        // Row DT-8 (AC-5): the road of the matched unit's row, as a unit read by UPI has.
        ...(m?.rowRoad ? { rowRoad: (m as InventoryUnitRead).rowRoad! } : {}),
        ...(m?.livingArea !== undefined ? { livingArea: m.livingArea } : {}),
        ...(m?.floor !== undefined ? { floor: m.floor } : {}),
        ...(m?.bedroomsTotal !== undefined ? { bedroomsTotal: m.bedroomsTotal } : {}),
        ...(m?.directionFaces !== undefined ? { directionFaces: m.directionFaces } : {}),
        ...(m?.propertySubType ? { propertySubType: m.propertySubType } : {}),
        ...(!m && guesses.has(r.upi) ? { propertySubType: guesses.get(r.upi)! } : {}),
      });
    }
  const unitByUpi = new Map(units.map((u) => [u.upi, u]));
  // The grid's first order: by project, then by unit (as the sample company is ordered).
  listingRows.sort(
    (a, b) =>
      (unitByUpi.get(a.upi)?.subdivisionName ?? "").localeCompare(
        unitByUpi.get(b.upi)?.subdivisionName ?? "",
      ) || a.upi.localeCompare(b.upi),
  );
  const listings = listingRows.map((r) => toListing(r, unitByUpi.get(r.upi)));
  const listingUnits = listingRows.map((r) => ({ listingId: r.id, upi: r.upi }));
  const { current, earlier } = splitCurrent(listings, listingUnits);
  // Every listing, the earlier ones too: a record turns to them, and each has its own holder (row 18b, AC-9).
  const keepers = Object.fromEntries(listings.map((l) => [l.id, keeperOf(l, viewerId)]));
  return { current, earlier, listingUnits, units, waiting, keepers };
}
