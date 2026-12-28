// The create door of listings (row 11, nhap-excel; owner's answer to Hỏi-1: row 11 owns creating listings on the
// server, row 12 adds the hand-made screen on top). Runs inside the caller's transaction opened through withCompany;
// the database's rules decide who may add (createListing) and who may remove (undoImport, only listings of an import
// nobody changed since). Nothing here reads a session.
import type { ListingPropertySubType, ListingStandardStatus } from "../../generated/ontology";

import { detailsLocked } from "./edit-rules";
import { LAND_COLUMN, LAND_ROAD_FIELDS, type LandRoadValues } from "./land-road";
import { createdEvent, type CreatedSource } from "./events";
import { recordListingEvents } from "./record-events";
import { REUSABLE_STATUSES } from "./reuse";
import { listingUnitCodes } from "./unit-codes";
import { attributeFits, UNIT_ATTRIBUTE_FIELDS, type UnitAttributeValues } from "./unit-attributes";

/** A query client of the caller's transaction (the identity module's DbClient). */
export interface Queryable {
  query(text: string, params?: unknown[]): Promise<{ rows: unknown[]; rowCount: number | null }>;
}

export interface NewListing {
  id: string;
  /** A catalog unit (upi) or a pending unit of the company. */
  unit: ListingUnitRef;
  listAgentUserId: string;
  listAgentFullName: string;
  standardStatus: ListingStandardStatus;
  listPrice: number | null;
  feeInclusion: "Included" | "Excluded" | null;
  furnished: "Furnished" | "Partially" | "Unfurnished" | null;
  occupantType: "Owner" | "Tenant" | "Vacant" | null;
  withdrawnReason: "sold_elsewhere" | "owner_changed_mind" | "unreachable" | null;
  /** Row NT-S: the status as the file wrote it, already past the import's redaction rule; only the history keeps it. */
  statusWritten?: string | null;
  legalStatus: string | null;
  financing: string | null;
  customFields: Record<string, unknown>;
  /** The owner confirmation date the file gave (YYYY-MM-DD), else null: an import is not a fresh confirmation. */
  lastConfirmedAt: string | null;
  /**
   * Row 12b (AC-10): the request carried a price, even an empty one. createListingFrom takes the earlier listing's price
   * only when no price was given; absent, as for the listings of an import, none was.
   */
  priceGiven?: boolean;
  /**
   * Row 3h: what the file said of the unit's five attributes, read; each becomes an own value from a file (source
   * «File»). A value outside the attribute's rule is left out, never written: the import keeps its cell as written.
   */
  fileValues?: Partial<UnitAttributeValues>;
  /**
   * Row NT-D: what the import settled beside the file's cells. The kind of unit is the machine's (Supplemented) or a
   * person's answer (Typed) and stands over the file's; the stories were read out of the file's words on a yes.
   */
  settled?: {
    propertySubType?: { value: ListingPropertySubType; source: "Supplemented" | "Typed" };
    stories?: { value: number; source: "File" };
  };
}

const OPEN = ["Incomplete", "Active", "Pending", "Hold"];

/** The five values of a file in the column order of the statements below; null where the file gave none that fits. */
function fileParams(values: Partial<UnitAttributeValues> | undefined): unknown[] {
  return UNIT_ATTRIBUTE_FIELDS.map((f) =>
    values?.[f] !== undefined && attributeFits(f, values[f]) ? values[f] : null,
  );
}

// Reading an older import again: an attribute that has no own value takes the file's; one that has keeps its own.
const FILL_FILE_VALUES = `
  update listings
     set living_area = coalesce(living_area, $2),
         living_area_source = case when living_area is null and $2::numeric is not null then 'File'
                                   else living_area_source end,
         floor = coalesce(floor, $3),
         floor_source = case when floor is null and $3::text is not null then 'File' else floor_source end,
         bedrooms_total = coalesce(bedrooms_total, $4),
         bedrooms_total_source = case when bedrooms_total is null and $4::integer is not null then 'File'
                                      else bedrooms_total_source end,
         direction_faces = coalesce(direction_faces, $5),
         direction_faces_source = case when direction_faces is null and $5::text is not null then 'File'
                                       else direction_faces_source end,
         property_sub_type = coalesce(property_sub_type, $6),
         property_sub_type_source = case when property_sub_type is null and $6::text is not null then 'File'
                                         else property_sub_type_source end
   where id = $1`;

/**
 * Add listings, each with its one unit link, in the caller's transaction: those of one import, or one listing a person
 * added by hand (row 12), which no import carries (`importRunId` null).
 */
export async function createListings(
  c: Queryable,
  companyId: string,
  importRunId: string | null,
  items: readonly NewListing[],
): Promise<{ created: string[] }> {
  const created: string[] = [];
  for (const l of items) {
    const kind = l.settled?.propertySubType;
    // Named one by one: the source is written into the statement, never taken from outside.
    const kindSource =
      kind === undefined ? "File" : kind.source === "Typed" ? "Typed" : "Supplemented";
    const stories = l.settled?.stories?.value;
    await c.query(
      `insert into listings (id, company_id, standard_status, list_price, fee_inclusion, furnished, occupant_type,
         legal_status, financing, custom_fields, list_agent_user_id, list_agent_full_name, last_confirmed_at,
         import_run_id, withdrawn_reason, living_area, living_area_source, floor, floor_source, bedrooms_total,
         bedrooms_total_source, direction_faces, direction_faces_source, property_sub_type, property_sub_type_source${
           stories === undefined ? "" : ", stories, stories_source"
         })
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11, $12, $13::date, $14, $15,
         $16, case when $16::numeric is null then null else 'File' end,
         $17, case when $17::text is null then null else 'File' end,
         $18, case when $18::integer is null then null else 'File' end,
         $19, case when $19::text is null then null else 'File' end,
         $20, case when $20::text is null then null else '${kindSource}' end${
           stories === undefined ? "" : ", $21, 'File'"
         })`,
      [
        l.id,
        companyId,
        l.standardStatus,
        l.listPrice,
        l.feeInclusion,
        l.furnished,
        l.occupantType,
        l.legalStatus,
        l.financing,
        JSON.stringify(l.customFields),
        l.listAgentUserId,
        l.listAgentFullName,
        l.lastConfirmedAt,
        importRunId,
        l.withdrawnReason,
        // Row 3h: each own value from the file with its source «File»; none, no source (migration 020).
        ...fileParams(kind ? { ...l.fileValues, propertySubType: kind.value } : l.fileValues),
        ...(stories === undefined ? [] : [stories]),
      ],
    );
    await linkUnit(c, companyId, l.id, l.unit, OPEN.includes(l.standardStatus));
    // Row 3c: each new listing's history starts with its one «Tạo lần chào», in the same transaction.
    // A listing added by hand (row 12) carries no import run, so its source is «Typed».
    const source: CreatedSource =
      importRunId === null
        ? { kind: "Typed" }
        : {
            kind: "File",
            importRunId,
            ...(l.statusWritten ? { statusWritten: l.statusWritten } : {}),
          };
    await recordListingEvents(c, l.id, [createdEvent(source)]);
    created.push(l.id);
  }
  return { created };
}

/**
 * Row DT-7 (AC-4, Hỏi-5 a): the unit values a person typed in the new-unit draft, on the listing just added in the same
 * transaction: each becomes an own value with its source «Typed», over whatever an earlier listing brought back. Row
 * DT-8: the land and road values typed with them too (setTypedLandRoad).
 */
export async function setTypedValues(
  c: Queryable,
  listingId: string,
  values: Partial<UnitAttributeValues & LandRoadValues>,
): Promise<void> {
  if (Object.keys(values).length === 0) return;
  await setTypedLandRoad(c, listingId, values);
  if (!UNIT_ATTRIBUTE_FIELDS.some((f) => values[f] !== undefined)) return;
  await c.query(
    `update listings set
       living_area = coalesce($2::numeric, living_area),
       living_area_source = case when $2::numeric is null then living_area_source else 'Typed' end,
       floor = coalesce($3::text, floor),
       floor_source = case when $3::text is null then floor_source else 'Typed' end,
       bedrooms_total = coalesce($4::integer, bedrooms_total),
       bedrooms_total_source = case when $4::integer is null then bedrooms_total_source else 'Typed' end,
       direction_faces = coalesce($5::text, direction_faces),
       direction_faces_source = case when $5::text is null then direction_faces_source else 'Typed' end,
       property_sub_type = coalesce($6::text, property_sub_type),
       property_sub_type_source = case when $6::text is null then property_sub_type_source else 'Typed' end
     where id = $1`,
    [listingId, ...fileParams(values)],
  );
}

/**
 * Row DT-8 (AC-2): the land and road values typed in the new-unit draft, on the listing just added in the same
 * transaction, each an own value with its source «Typed». Only the fields named are written; the others stay empty.
 */
export async function setTypedLandRoad(
  c: Queryable,
  listingId: string,
  values: Partial<LandRoadValues>,
): Promise<void> {
  const named = LAND_ROAD_FIELDS.filter((f) => values[f] !== undefined);
  if (named.length === 0) return;
  const sets = named.map(
    (f, i) => `${LAND_COLUMN[f]} = $${i + 2}, ${LAND_COLUMN[f]}_source = 'Typed'`,
  );
  await c.query(`update listings set ${sets.join(", ")} where id = $1`, [
    listingId,
    ...named.map((f) => values[f]),
  ]);
}

/** What setFileValues did to one listing. */
export type FileValuesOutcome = "set" | "typed-kept" | "locked" | "nothing-new" | "not-found";

/**
 * Row 3h, reading an import made before the row again (AC-7): the file's values become own values from a file where
 * the listing has no own value yet. A listing the company typed a value on is not touched at all, nor one whose
 * details are locked (sold or withdrawn), and an attribute that already has an own value keeps it. Not a person's
 * change: the version stays, so undoing the import still treats the listing as untouched. Run twice, the second run
 * sets nothing.
 */
export async function setFileValues(
  c: Queryable,
  listingId: string,
  values: Partial<UnitAttributeValues>,
): Promise<FileValuesOutcome> {
  const { rows } = await c.query(
    `select standard_status, living_area_source, floor_source, bedrooms_total_source, direction_faces_source,
            property_sub_type_source
       from listings where id = $1 for update`,
    [listingId],
  );
  const row = rows[0] as
    ({ standard_status: ListingStandardStatus } & Record<string, string | null>) | undefined;
  if (!row) return "not-found";
  const { standard_status: status, ...rest } = row;
  const sources = Object.values(rest);
  if (sources.includes("Typed")) return "typed-kept";
  if (detailsLocked(status)) return "locked";
  const file = fileParams(values);
  if (!file.some((v, i) => v !== null && sources[i] === null)) return "nothing-new";
  await c.query(FILL_FILE_VALUES, [listingId, ...file]);
  return "set";
}

/**
 * Deletes the listings of one import that nobody changed since (version 1), called the owner about, or left anything on that must
 * not go with them: a message, a photo, a sent link. Those belong to other modules, and the person who undoes may not read them
 * all, so the database is asked by trying: all at once, and one by one when a foreign key to `listings` refuses. Which keys those
 * are is read from the catalog, so a table added later needs no change here. Every other refusal stops the undo. It runs as whoever
 * undoes, under the same policies as a plain delete; it is one statement because an import has up to 5,000 rows. Every role
 * reads the company's calls (viewListings), so this sees them all. A `do` takes no parameter, and only the one query door sets a
 * session value: the listings come from the cursor UNTOUCHED, which does take the import as one.
 */
const UNTOUCHED = `declare undo_untouched no scroll cursor for
  select array_agg(l.id order by l.id) from listings l where l.import_run_id = $1 and l.version = 1`;
const REMOVE_UNTOUCHED = `do $undo$
declare
  v_untouched refcursor := 'undo_untouched';
  v_ids uuid[];
  v_id uuid;
  v_key text;
  v_table text;
  v_schema text;
begin
  fetch v_untouched into v_ids;
  close v_untouched;
  if v_ids is null then return; end if;
  begin
    delete from listings l where l.id = any (v_ids) and l.version = 1
       and not exists (select from owner_calls o where o.listing_id = l.id);
    return;
  exception when foreign_key_violation then
    get stacked diagnostics v_key = constraint_name, v_table = table_name, v_schema = schema_name;
    if not exists (select from pg_constraint k where k.contype = 'f' and k.conname = v_key
                    and k.conrelid = format('%I.%I', v_schema, v_table)::regclass
                    and k.confrelid = 'public.listings'::regclass) then raise; end if;
  end;
  foreach v_id in array v_ids loop
    begin
      delete from listings l where l.id = v_id and l.version = 1
        and not exists (select from owner_calls o where o.listing_id = l.id);
    exception when foreign_key_violation then
      get stacked diagnostics v_key = constraint_name, v_table = table_name, v_schema = schema_name;
      if not exists (select from pg_constraint k where k.contype = 'f' and k.conname = v_key
                      and k.conrelid = format('%I.%I', v_schema, v_table)::regclass
                      and k.confrelid = 'public.listings'::regclass) then raise; end if;
    end;
  end loop;
end $undo$`;

/**
 * Remove the listings of one import that nobody changed since (version 1) and nothing else stands on (REMOVE_UNTOUCHED); the others
 * stay whole and are named. The database lets the delete through only for an import not undone and only when undoImport
 * allows it.
 */
export async function removeImportListings(
  c: Queryable,
  importRunId: string,
): Promise<{ removed: string[]; kept: string[]; keptCodes: string[] }> {
  const { rows } = await c.query(
    `select id, version from listings where import_run_id = $1 order by original_entry_timestamp, id`,
    [importRunId],
  );
  const all = rows as { id: string; version: number }[];
  // A listing someone called the owner about is kept like one someone changed (row 14a, Hỏi-8): its calls stay. So is one
  // with a question to its owner, a photo or a sent link (row ZL-5).
  await c.query(UNTOUCHED, [importRunId]);
  await c.query(REMOVE_UNTOUCHED);
  const left = await c.query("select id from listings where import_run_id = $1", [importRunId]);
  const stays = new Set((left.rows as { id: string }[]).map((r) => r.id));
  const removed = all.filter((r) => !stays.has(r.id)).map((r) => r.id);
  const kept = all.filter((r) => stays.has(r.id)).map((r) => r.id);
  // The code a person knows each kept listing by (unit-codes.ts).
  const keptCodes = (await listingUnitCodes(c, kept)).map((r) => r.code);
  return { removed, kept, keptCodes };
}

/** A unit a listing goes on: a catalog unit (upi) or a pending unit of the company. */
export type ListingUnitRef = { upi: string } | { pendingUnitId: string };

/** Row DT-8: the eight land and road columns of a listing, each with its source (migration 059). */
const LAND_OWN_COLUMNS = LAND_ROAD_FIELDS.flatMap((f) => [
  LAND_COLUMN[f],
  `${LAND_COLUMN[f]}_source`,
]);

/**
 * Row 12 (AC-12): add one listing that takes an earlier closed listing's details — its price unless one is given, the
 * four details of row 3g, its custom values, its own unit values of row 3h and its land and road values of row DT-8,
 * each with its source. Written in one insert from the earlier row, so a list agent who may not change listings still
 * adds it; the earlier listing is read, never changed. Nothing of its status, fees, keeper, confirmation or import
 * comes along.
 */
export async function createListingFrom(
  c: Queryable,
  companyId: string,
  l: NewListing,
  previousId: string,
): Promise<void> {
  const r = await c.query(
    `insert into listings (id, company_id, standard_status, list_price, legal_status, furnished, financing,
       occupant_type, custom_fields, list_agent_user_id, list_agent_full_name, living_area, living_area_source,
       floor, floor_source, bedrooms_total, bedrooms_total_source, direction_faces, direction_faces_source,
       property_sub_type, property_sub_type_source, stories, stories_source, ${LAND_OWN_COLUMNS.join(", ")})
     select $1, $2, $3, coalesce($4, case when $9::boolean then null else o.list_price end), o.legal_status,
            o.furnished, o.financing, o.occupant_type, o.custom_fields, $5, $6, o.living_area, o.living_area_source,
            o.floor, o.floor_source, o.bedrooms_total, o.bedrooms_total_source, o.direction_faces,
            o.direction_faces_source, o.property_sub_type, o.property_sub_type_source,
            o.stories, o.stories_source,
            ${LAND_OWN_COLUMNS.map((c) => `o.${c}`).join(", ")}
       from listings o where o.id = $7 and o.standard_status = any($8::text[])`,
    [
      l.id,
      companyId,
      l.standardStatus,
      l.listPrice,
      l.listAgentUserId,
      l.listAgentFullName,
      previousId,
      [...REUSABLE_STATUSES],
      l.priceGiven === true,
    ],
  );
  if (r.rowCount !== 1) throw new Error(`createListingFrom: no closed listing ${previousId}`);
  await linkUnit(c, companyId, l.id, l.unit, OPEN.includes(l.standardStatus));
}

async function linkUnit(
  c: Queryable,
  companyId: string,
  listingId: string,
  unit: ListingUnitRef,
  open: boolean,
): Promise<void> {
  if ("upi" in unit)
    await c.query(
      `insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, $4)`,
      [listingId, companyId, unit.upi, open],
    );
  else
    await c.query(
      `insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, $4)`,
      [listingId, companyId, unit.pendingUnitId, open],
    );
}
