// Reads units of the shared catalog by UPI (row 10): what a listing of a company shows of the unit it offers — the
// tower, its project and complex, area, bedrooms, floor, direction and kind. Runs on a client the caller opened (the
// listings module's read, inside withCompany), so the catalog keeps no session code of its own; the API role reads
// the shared catalog with readCatalog.
import type { Unit } from "../../generated/ontology";

/**
 * The fields of a unit's kind beyond the first ones (row DT-7): stack and the kind's group, the low-rise fields (NT-G) and
 * the lot and road fields (DT-4). Each is read from its catalog column; an empty column is an absent field.
 */
const KIND_COLUMNS = {
  stack: ["stack", "text"],
  propertyType: ["property_type", "text"],
  stories: ["stories", "number"],
  finishLevel: ["finish_level", "text"],
  lotPosition: ["lot_position", "text"],
  lowRiseType: ["low_rise_type", "text"],
  lotSizeArea: ["lot_size_area", "number"],
  buildingAreaTotal: ["building_area_total", "number"],
  lotWidth: ["lot_width", "number"],
  lotDepth: ["lot_depth", "number"],
  lotShape: ["lot_shape", "text"],
  streetName: ["street_name", "text"],
  roadFrontageType: ["road_frontage_type", "text"],
  roadWidth: ["road_width", "number"],
  openSides: ["open_sides", "number"],
  streetNumber: ["street_number", "text"],
} as const satisfies Partial<Record<keyof Unit, readonly [string, "text" | "number"]>>;
type KindField = keyof typeof KIND_COLUMNS;

/** A catalog unit with the names of its project and complex, as a listing of it shows them. */
export interface CatalogUnitRead
  extends
    Partial<Pick<Unit, KindField>>,
    Pick<
      Unit,
      | "upi"
      | "unitNumber"
      | "buildingName"
      | "floor"
      | "livingArea"
      | "bedroomsTotal"
      | "directionFaces"
      | "propertySubType"
    > {
  subdivisionName: string;
  /** Row DT-11: the project's key. Two projects may have one name, so whoever puts units together goes by this. */
  subdivisionKey?: string;
  complexName?: string;
  /** Row BH-2: the active codes the reading company gave the unit, newest first; absent when it has none. */
  companyCodes?: string[];
  /** Row BH-2: the unit's active original codes without the project prefix, earliest seen first; absent when none. */
  catalogCodes?: string[];
  /**
   * Row DT-8 (AC-5): the road of the unit's row (catalog_buildings, migration 055), which a unit with no road of its own
   * shows; absent when the row has none.
   */
  rowRoad?: RowRoadRead;
}

/** The road of a row of units, as the catalog holds it. */
export interface RowRoadRead {
  roadFrontageType?: string;
  roadWidth?: number;
}

/** The smallest client this needs: one query with values. */
export interface QueryClient {
  query(text: string, values?: unknown[]): Promise<{ rows: unknown[] }>;
}

interface Row {
  upi: string;
  unit_number: string;
  building_name: string | null;
  floor: string | null;
  living_area: string | null;
  bedrooms_total: number | null;
  direction_faces: string | null;
  property_sub_type: Unit["propertySubType"];
  subdivision_name: string;
  subdivision_key?: string;
  complex_name: string | null;
  company_codes?: string[] | null;
  catalog_codes?: string[] | null;
  row_road_frontage_type?: string | null;
  row_road_width?: string | null;
  [column: string]: unknown;
}

const READ_UNITS = `
  select u.upi, u.unit_number, u.building_name, u.floor, u.living_area, u.bedrooms_total, u.direction_faces,
         u.property_sub_type, p.name as subdivision_name, u.subdivision_key, c.name as complex_name,
         ${Object.values(KIND_COLUMNS)
           .map(([column]) => `u.${column}`)
           .join(", ")},
         -- Row DT-8: the road of the unit's row, read with the unit (one query, no loop).
         b.road_frontage_type as row_road_frontage_type, b.road_width as row_road_width,
         -- Row BH-2: the unit's active codes. Company codes are read under the caller's withCompany, so row level
         -- security keeps them to the reading company.
         array(select ca.value from company_catalog_aliases ca
                where ca.unit_key = u.unit_key and ca.kind = 'ma' and ca.retired_at is null
                order by ca.created_at desc, ca.id desc) as company_codes,
         array(select regexp_replace(a.value, '^[^/]*/', '') from catalog_aliases a
                where a.object_key = u.unit_key and a.kind = 'ma_goc' and a.retired_at is null
                order by a.first_seen, a.id) as catalog_codes
    from catalog_units u
    join catalog_nodes p on p.slug = u.subdivision_key
    left join catalog_nodes c on c.slug = u.complex_key
    left join catalog_buildings b on b.building_key = u.building_key
   where u.upi = any($1::text[])`;

/** The units with these UPIs; a UPI the catalog does not have is simply absent. */
export async function readCatalogUnits(
  client: QueryClient,
  upis: readonly string[],
): Promise<CatalogUnitRead[]> {
  if (upis.length === 0) return [];
  const { rows } = await client.query(READ_UNITS, [[...new Set(upis)]]);
  return (rows as Row[]).map(toRead);
}

/**
 * The units with these unit keys, each with its key (row 3h): a company's pending unit, once matched, names the catalog
 * unit by its key, and its listing shows that unit's attributes where it has no own value.
 */
export async function readCatalogUnitsByKey(
  client: QueryClient,
  unitKeys: readonly string[],
): Promise<(CatalogUnitRead & { unitKey: string })[]> {
  if (unitKeys.length === 0) return [];
  const { rows } = await client.query(
    READ_UNITS.replace(
      "where u.upi = any($1::text[])",
      "where u.unit_key = any($1::text[])",
    ).replace("select u.upi,", "select u.unit_key, u.upi,"),
    [[...new Set(unitKeys)]],
  );
  return (rows as (Row & { unit_key: string })[]).map((r) => ({
    ...toRead(r),
    unitKey: r.unit_key,
  }));
}

function toRead(r: Row): CatalogUnitRead {
  return {
    upi: r.upi,
    unitNumber: r.unit_number,
    ...(r.building_name !== null ? { buildingName: r.building_name } : {}),
    subdivisionName: r.subdivision_name,
    ...(r.subdivision_key ? { subdivisionKey: r.subdivision_key } : {}),
    ...(r.complex_name ? { complexName: r.complex_name } : {}),
    ...(r.floor !== null ? { floor: r.floor } : {}),
    ...(r.living_area !== null ? { livingArea: Number(r.living_area) } : {}),
    ...(r.bedrooms_total !== null ? { bedroomsTotal: r.bedrooms_total } : {}),
    ...(r.direction_faces !== null ? { directionFaces: r.direction_faces } : {}),
    propertySubType: r.property_sub_type,
    ...kindFields(r),
    ...(r.company_codes?.length ? { companyCodes: r.company_codes } : {}),
    ...(r.catalog_codes?.length ? { catalogCodes: r.catalog_codes } : {}),
    ...rowRoadOf(r),
  };
}

/** The row's road when it has one (numeric columns come back as text from Postgres). */
function rowRoadOf(r: Row): { rowRoad?: RowRoadRead } {
  const road: RowRoadRead = {
    ...(r.row_road_frontage_type ? { roadFrontageType: r.row_road_frontage_type } : {}),
    ...(r.row_road_width !== null && r.row_road_width !== undefined
      ? { roadWidth: Number(r.row_road_width) }
      : {}),
  };
  return Object.keys(road).length > 0 ? { rowRoad: road } : {};
}

/** The kind fields of a row that have a value (numeric columns come back as text from Postgres). */
function kindFields(r: Row): Partial<Pick<Unit, KindField>> {
  const out: Record<string, string | number> = {};
  for (const [field, [column, kind]] of Object.entries(KIND_COLUMNS)) {
    const value = r[column];
    if (value === null || value === undefined) continue;
    out[field] = kind === "number" ? Number(value) : String(value);
  }
  return out as Partial<Pick<Unit, KindField>>;
}

/** A catalog unit as the subtype guess reads it: its project, its building and its subtype. */
export interface UnitAround {
  subdivisionKey: string;
  /** Absent for a unit in no row (row DT-9). */
  buildingName?: string;
  propertySubType: string | null;
}

/**
 * Row DT-7 (rule unit-subtype-guess, Hỏi-4 a): every catalog unit of these projects, read once, so the guess for a unit
 * that waits for the catalog can look at its building and its project.
 */
export async function readUnitsAround(
  client: QueryClient,
  projects: readonly string[],
): Promise<UnitAround[]> {
  if (projects.length === 0) return [];
  const { rows } = await client.query(
    `select subdivision_key, building_name, property_sub_type
       from catalog_units where subdivision_key = any($1::text[])`,
    [[...new Set(projects)]],
  );
  return (
    rows as {
      subdivision_key: string;
      building_name: string | null;
      property_sub_type: string | null;
    }[]
  ).map((r) => ({
    subdivisionKey: r.subdivision_key,
    ...(r.building_name !== null ? { buildingName: r.building_name } : {}),
    propertySubType: r.property_sub_type,
  }));
}
