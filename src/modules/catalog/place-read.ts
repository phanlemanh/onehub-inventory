// The shared catalog read by place (row DT-6, them-can-theo-vi-tri; decision 0095): its projects, the towers or rows of a
// project, and the units of those towers. Which words fit a tower, and which spellings are one tower, is the listings
// module's rule (unit-place.ts, unit-place-read.ts); here are only the reads, on the caller's client.
import type { QueryClient } from "./read-units";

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
