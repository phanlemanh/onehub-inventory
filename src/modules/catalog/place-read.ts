// The shared catalog read by place (row DT-6, them-can-theo-vi-tri; decision 0095): its projects, the towers or rows of a
// project, and the units of those towers. Which words fit a tower, and which spellings are one tower, is the listings
// module's rule (unit-place.ts, unit-place-read.ts); here are only the reads, on the caller's client.
import { LOW_RISE_SUB_TYPES } from "./low-rise";
import type { QueryClient } from "./read-units";
import { readLowRiseCode, readUnitCode, tidyCode } from "./unit-code";

export interface PlaceProjectRow {
  subdivisionKey: string;
  name: string;
}

export interface PlaceBuildingRow {
  buildingKey: string;
  buildingName: string;
  complexName: string | null;
  subdivisionKey: string;
}

export interface PlaceUnitRow {
  unitKey: string;
  upi: string;
  buildingKey: string;
  unitNumber: string;
}

/** A unit that stands in no row (row DT-9), with the catalog's codes of it: they can say more than its number. */
export interface RowlessUnitRow {
  unitKey: string;
  upi: string;
  unitNumber: string;
  codes: string[];
}

/** Every project of the catalog. */
export async function readPlaceProjects(c: QueryClient): Promise<PlaceProjectRow[]> {
  const { rows } = await c.query(
    "select slug, name from catalog_nodes where node_type = 'project' order by slug",
  );
  return (rows as { slug: string; name: string }[]).map((r) => ({
    subdivisionKey: r.slug,
    name: r.name,
  }));
}

/** The towers and rows of the catalog, or of one project. */
export async function readPlaceBuildings(
  c: QueryClient,
  subdivisionKey?: string,
): Promise<PlaceBuildingRow[]> {
  const { rows } = await c.query(
    `select b.building_key, b.building_name, b.subdivision_key, x.name as complex_name
       from catalog_buildings b left join catalog_nodes x on x.slug = b.complex_key
      where $1::text is null or b.subdivision_key = $1::text`,
    [subdivisionKey ?? null],
  );
  return (
    rows as {
      building_key: string;
      building_name: string;
      subdivision_key: string;
      complex_name: string | null;
    }[]
  ).map((r) => ({
    buildingKey: r.building_key,
    buildingName: r.building_name,
    complexName: r.complex_name,
    subdivisionKey: r.subdivision_key,
  }));
}

/** The number in a unit's number first, then its text: 2 before 10, and 05 before 05A. */
const UNIT_ORDER = `nullif(regexp_replace(u.unit_number, '\\D', '', 'g'), '')::numeric nulls last,
           u.unit_number collate "C"`;

const toUnit = (r: unknown): PlaceUnitRow => {
  const row = r as { unit_key: string; upi: string; building_key: string; unit_number: string };
  return {
    unitKey: row.unit_key,
    upi: row.upi,
    buildingKey: row.building_key,
    unitNumber: row.unit_number,
  };
};

/**
 * The first units whose «tower-number» holds every word asked of their tower, in the order the towers are given. The
 * words are folded already; a tower asked with none gives all its units.
 */
export async function readUnitsLike(
  c: QueryClient,
  wanted: readonly { buildingKey: string; words: readonly string[] }[],
  limit: number,
): Promise<PlaceUnitRow[]> {
  if (wanted.length === 0) return [];
  const { rows } = await c.query(
    `select u.unit_key, u.upi, u.building_key, u.unit_number
       from unnest($1::text[], $2::text[]) with ordinality as w(building_key, words, at)
       join catalog_units u on u.building_key = w.building_key
      where not exists (
              select 1 from unnest(string_to_array(w.words, ' ')) as word
               where word <> '' and position(word in lower(u.building_name || '-' || u.unit_number)) = 0)
      order by w.at, ${UNIT_ORDER}
      limit $3`,
    [wanted.map((w) => w.buildingKey), wanted.map((w) => w.words.join(" ")), limit],
  );
  return rows.map(toUnit);
}

/** Every unit of these towers, in the same order inside each. */
export async function readUnitsIn(
  c: QueryClient,
  buildingKeys: readonly string[],
): Promise<PlaceUnitRow[]> {
  if (buildingKeys.length === 0) return [];
  const { rows } = await c.query(
    `select u.unit_key, u.upi, u.building_key, u.unit_number from catalog_units u
      where u.building_key = any($1::text[]) order by ${UNIT_ORDER}`,
    [[...new Set(buildingKeys)]],
  );
  return rows.map(toUnit);
}

const ROWLESS = `select u.unit_key, u.upi, u.unit_number,
         array(select split_part(a.value, '/', 2) from catalog_aliases a
                where a.object_key = u.unit_key and a.kind = 'ma_goc' and a.retired_at is null order by a.id) as codes`;

const toRowless = (r: unknown): RowlessUnitRow => {
  const row = r as { unit_key: string; upi: string; unit_number: string; codes: string[] };
  return { unitKey: row.unit_key, upi: row.upi, unitNumber: row.unit_number, codes: row.codes };
};

/** Every unit of a project that stands in no row, in the order of its number. */
export async function readRowlessUnits(
  c: QueryClient,
  subdivisionKey: string,
): Promise<RowlessUnitRow[]> {
  const { rows } = await c.query(
    `${ROWLESS} from catalog_units u
      where u.building_key is null and u.subdivision_key = $1 order by ${UNIT_ORDER}`,
    [subdivisionKey],
  );
  return rows.map(toRowless);
}

/** The projects that have units in no row, once for each complex those units are in. */
export async function readRowlessGroups(
  c: QueryClient,
): Promise<{ subdivisionKey: string; complexKey: string | null; complexName: string | null }[]> {
  const { rows } = await c.query(
    `select g.subdivision_key, g.complex_key, x.name as complex_name
       from (select distinct subdivision_key, complex_key from catalog_units where building_key is null) g
       left join catalog_nodes x on x.slug = g.complex_key`,
  );
  return (
    rows as { subdivision_key: string; complex_key: string | null; complex_name: string | null }[]
  ).map((r) => ({
    subdivisionKey: r.subdivision_key,
    complexKey: r.complex_key,
    complexName: r.complex_name,
  }));
}

/** The first units in no row whose number or code holds every word asked of their group; the words as in readUnitsLike. */
export async function readRowlessUnitsLike(
  c: QueryClient,
  wanted: readonly {
    subdivisionKey: string;
    complexKey: string | null;
    words: readonly string[];
    at: number;
  }[],
  limit: number,
): Promise<(RowlessUnitRow & { at: number })[]> {
  if (wanted.length === 0) return [];
  const { rows } = await c.query(
    `select * from (
       ${ROWLESS}, w.words, w.at
         from unnest($1::text[], $2::text[], $3::text[], $4::int[]) as w(subdivision_key, complex_key, words, at)
         join catalog_units u on u.building_key is null and u.subdivision_key = w.subdivision_key
                             and u.complex_key is not distinct from w.complex_key) u
      where not exists (
              select 1 from unnest(string_to_array(u.words, ' ')) as word
               where word <> ''
                 and position(word in lower(u.unit_number || ' ' || array_to_string(u.codes, ' '))) = 0)
      order by u.at, ${UNIT_ORDER}
      limit $5`,
    [
      wanted.map((w) => w.subdivisionKey),
      wanted.map((w) => w.complexKey),
      wanted.map((w) => w.words.join(" ")),
      wanted.map((w) => w.at),
      limit,
    ],
  );
  return rows.map((r) => ({ ...toRowless(r), at: (r as { at: number }).at }));
}

/**
 * Every unit a code names in some project, for a code that needs its project (resolve.ts): in each project the unit that
 * `resolveUnitCode` finds inside it, by the first of the three sources that knows the code there. One read for all the
 * projects; the company's own codes are those of the caller's withCompany.
 */
export async function readUnitKeysInEveryProject(c: QueryClient, code: string): Promise<string[]> {
  const typed = code.trim().toUpperCase();
  const tidy = tidyCode(code);
  if (typed === "") return [];
  const lowRise = readLowRiseCode(tidy);
  const read = readUnitCode(code);
  const [building, number, floor, stack] = lowRise
    ? [lowRise.row, lowRise.number, null, null]
    : "building" in read
      ? [read.building, null, read.floor, read.stack]
      : [null, null, null, null];
  const { rows } = await c.query(
    `with named as (
       select a.unit_key, 1 as source from company_catalog_aliases a
        where a.kind = 'ma' and a.retired_at is null and a.unit_key is not null and upper(btrim(a.value)) in ($1, $2)
       union all
       select a.object_key, 2 from catalog_aliases a
        where a.kind = 'ma_goc' and a.retired_at is null and a.object_key like 'unt\\_%'
          and upper(split_part(a.value, '/', 2)) in ($1, $2)
       union all
       select u.unit_key, 3 from catalog_units u
        where upper(u.building_name) = upper($3)
          and ((upper(u.unit_number) = $4 and u.property_sub_type = any($7::text[]))
            or (u.floor = $5 and upper(coalesce(u.stack, '')) = upper($6)))
     ), ranked as (
       select u.unit_key, u.subdivision_key, n.source, min(n.source) over (partition by u.subdivision_key) as first
         from named n join catalog_units u on u.unit_key = n.unit_key
     )
     select unit_key from ranked where source = first
      group by unit_key, subdivision_key order by subdivision_key, unit_key`,
    [typed, tidy, building, number, floor, stack, LOW_RISE_SUB_TYPES],
  );
  return (rows as { unit_key: string }[]).map((r) => r.unit_key);
}
