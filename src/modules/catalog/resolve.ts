// Code lookup against the database (row 7e, rule code-lookup-order of row 7d): a typed code resolves by the
// company's own codes, then the catalog's original codes (of any project), then the shared reader's tower, floor and
// stack. Runs inside the caller's company transaction (the identity module's withCompany), so the company's own codes
// are only that company's. Reads only; the shared catalog never changes here.
// NT-G: a low-rise code `<ROW>-<NUMBER>` is looked up only inside a known project, by the same three sources narrowed
// to that project. Without a project the same code may still be a company's or the catalog's code of an apartment unit
// (`A1-01`), so the any-project path runs, but it never returns a low-rise unit (floor null); finding nothing there
// answers «needs project».
import { readLowRiseCode, readUnitCode, type LowRiseCodeReading } from "./unit-code";

/** What this module needs of a database connection: the query method of node-postgres. */
export interface Queryable {
  query(text: string, values?: unknown[]): Promise<{ rows: unknown[] }>;
}

export type UnitResolution =
  | { source: "company" | "catalog" | "reader"; unitKeys: string[] }
  | { source: null; unitKeys: [] }
  | { source: null; unitKeys: []; reason: "needs project" };

export interface ResolveOptions {
  /** The project (subdivision slug) the code belongs to; a low-rise code is looked up only inside it. */
  project?: string;
}

const fold = (s: string) => s.trim().toUpperCase();

/** The catalog units a typed code points to, by the first of the three sources that knows it. */
export async function resolveUnitCode(
  c: Queryable,
  code: string,
  opts: ResolveOptions = {},
): Promise<UnitResolution> {
  const lowRise = readLowRiseCode(code);
  if (lowRise) {
    const project = opts.project?.trim();
    if (project) return resolveInProject(c, project, lowRise);
    const apartment = await resolveAnyProject(c, code, true);
    return apartment.source ? apartment : { source: null, unitKeys: [], reason: "needs project" };
  }
  return resolveAnyProject(c, code, false);
}

/** Units that have a floor, i.e. not low-rise: the only ones a two-part code may reach without a project. */
const HAS_FLOOR = (key: string) =>
  `exists (select from catalog_units f where f.unit_key = ${key} and f.floor is not null)`;

/** The any-project path: the company's own codes, the catalog's original codes, then the reader's tower-floor-stack. */
async function resolveAnyProject(
  c: Queryable,
  code: string,
  apartmentsOnly: boolean,
): Promise<UnitResolution> {
  const want = fold(code);
  if (want) {
    const own = await c.query(
      `select distinct unit_key from company_catalog_aliases
        where kind = 'ma' and retired_at is null and unit_key is not null and upper(btrim(value)) = $1
          ${apartmentsOnly ? `and ${HAS_FLOOR("company_catalog_aliases.unit_key")}` : ""}
        order by unit_key`,
      [want],
    );
    if (own.rows.length) return { source: "company", unitKeys: keys(own.rows) };
    // The code after the project slug matches across projects, so it skips low-rise units (floor null).
    const original = await c.query(
      `select distinct object_key as unit_key from catalog_aliases
        where kind = 'ma_goc' and retired_at is null and object_key like 'unt\\_%'
          ${apartmentsOnly ? `and ${HAS_FLOOR("catalog_aliases.object_key")}` : ""}
          and (upper(value) = $1
            or (upper(split_part(value, '/', 2)) = $1
              and not exists (select from catalog_units u where u.unit_key = catalog_aliases.object_key and u.floor is null)))
        order by 1`,
      [want],
    );
    if (original.rows.length) return { source: "catalog", unitKeys: keys(original.rows) };
  }
  const reading = readUnitCode(code);
  if ("building" in reading) {
    const read = await c.query(
      `select unit_key from catalog_units
        where upper(building_name) = upper($1) and floor = $2 and upper(coalesce(stack, '')) = upper($3)
        order by unit_key`,
      [reading.building, reading.floor, reading.stack],
    );
    if (read.rows.length) return { source: "reader", unitKeys: keys(read.rows) };
  }
  return { source: null, unitKeys: [] };
}

/** A low-rise code inside one project: the company's own codes there, the project's original code, then row and number. */
async function resolveInProject(
  c: Queryable,
  project: string,
  { row, number }: LowRiseCodeReading,
): Promise<UnitResolution> {
  const code = `${row}-${number}`;
  const own = await c.query(
    `select distinct a.unit_key from company_catalog_aliases a
       join catalog_units u on u.unit_key = a.unit_key
      where a.kind = 'ma' and a.retired_at is null and upper(btrim(a.value)) = $1 and u.subdivision_key = $2
      order by 1`,
    [code, project],
  );
  if (own.rows.length) return { source: "company", unitKeys: keys(own.rows) };
  const original = await c.query(
    `select distinct object_key as unit_key from catalog_aliases
      where kind = 'ma_goc' and retired_at is null and object_key like 'unt\\_%' and upper(value) = $1
      order by 1`,
    [`${project}/${code}`.toUpperCase()],
  );
  if (original.rows.length) return { source: "catalog", unitKeys: keys(original.rows) };
  const read = await c.query(
    `select unit_key from catalog_units
      where subdivision_key = $1 and floor is null and upper(building_name) = $2 and upper(unit_number) = $3
      order by unit_key`,
    [project, row, number],
  );
  if (read.rows.length) return { source: "reader", unitKeys: keys(read.rows) };
  return { source: null, unitKeys: [] };
}

const keys = (rows: unknown[]) => (rows as { unit_key: string }[]).map((r) => r.unit_key);
