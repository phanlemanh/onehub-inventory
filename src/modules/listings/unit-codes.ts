// The code a person knows a listing's unit by: the catalog unit's building and number, or the pending unit's code as
// the import file wrote it. A unit in no row (row DT-9) has no building to name: it goes by its original code, as the
// catalog wrote it, or by its number alone when no such code is active. One rule, read by the import's summary (create.ts) and the admin log's reveal lines (row 19a).

interface Queryable {
  query(text: string, values?: unknown[]): Promise<{ rows: unknown[] }>;
}

/** The unit code of each listing, oldest listing first; '' when the listing has no unit. */
export async function listingUnitCodes(
  client: Queryable,
  ids: readonly string[],
): Promise<{ id: string; code: string }[]> {
  if (ids.length === 0) return [];
  const { rows } = await client.query(
    `select l.id::text as id, coalesce(cu.building_name || ' ' || cu.unit_number,
              (select split_part(a.value, '/', 2) from catalog_aliases a
                where a.object_key = cu.unit_key and a.kind = 'ma_goc' and a.retired_at is null
                order by a.first_seen, a.id limit 1),
              cu.unit_number, cpu.raw_code, '') as code
       from listings l
       left join listing_units lu on lu.listing_id = l.id
       left join catalog_units cu on cu.upi = lu.upi
       left join listing_pending_units lp on lp.listing_id = l.id and lp.moved_at is null
       left join company_pending_units cpu on cpu.id = lp.pending_unit_id
      where l.id = any($1::uuid[])
      order by l.original_entry_timestamp, l.id`,
    [ids],
  );
  return rows as { id: string; code: string }[];
}
