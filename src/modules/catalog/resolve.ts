// Code lookup against the database (row 7e, rule code-lookup-order of row 7d): a typed code resolves by the
// company's own codes, then the catalog's original codes (of any project), then the shared reader's tower, floor and
// stack. Runs inside the caller's company transaction (the identity module's withCompany), so the company's own codes
// are only that company's. Reads only; the shared catalog never changes here.
// NT-G: with a known project every source is narrowed to it, so a code never reaches a unit of another project. Without
// one a low-rise unit is never found, by any source: every low-rise project has a LK01-01, so a code `<ROW>-<NUMBER>`
// then answers «needs project». Low-rise is read from the unit's PropertySubType, which is required; a missing floor says
// nothing, because the catalog may hold an apartment whose floor is not known.
// DT-9: a unit in no row has a code of any form, and it may be written like an apartment's of another project. Whether it
// is one is read from the catalog (it has no building), never from the code: without a project such a code answers
// «needs project», also when an apartment has the same code.
import { LOW_RISE_SUB_TYPES } from "./low-rise";
import { readLowRiseCode, readUnitCode, tidyCode, type LowRiseCodeReading } from "./unit-code";

/** What this module needs of a database connection: the query method of node-postgres. */
export interface Queryable {
  query(text: string, values?: unknown[]): Promise<{ rows: unknown[] }>;
}

export type UnitResolution =
  | { source: "company" | "catalog" | "reader"; unitKeys: string[] }
  | { source: null; unitKeys: [] }
  | { source: null; unitKeys: []; reason: "needs project" };

export interface ResolveOptions {
  /** The project (subdivision slug) the code belongs to: only its units are found, and low-rise units only so. */
  project?: string;
}

const fold = (s: string) => s.trim().toUpperCase();
const needsProject = (): UnitResolution => ({
  source: null,
  unitKeys: [],
  reason: "needs project",
});

/** The catalog units a typed code points to, by the first of the three sources that knows it. */
export async function resolveUnitCode(
  c: Queryable,
  code: string,
  opts: ResolveOptions = {},
): Promise<UnitResolution> {
  const lowRise = readLowRiseCode(tidyCode(code));
  const project = opts.project?.trim();
  if (lowRise && project) return resolveInProject(c, project, lowRise, fold(code));
  const found = await resolveInOrder(c, code, project);
  if (lowRise && !found.source) return needsProject();
  return found;
}

/** The three sources in order, for a code of any form: inside `project`, or without one among units not low-rise. */
async function resolveInOrder(
  c: Queryable,
  code: string,
  project: string | undefined,
): Promise<UnitResolution> {
  // One read of the unit by its key for each code that fits, never a join: an import asks this once for every code.
  const within = (key: string) =>
    project
      ? `(select f.subdivision_key from catalog_units f where f.unit_key = ${key}) = $2`
      : `(select f.property_sub_type <> all($2::text[]) from catalog_units f where f.unit_key = ${key})`;
  const want = fold(code);
  // A code is stored as someone wrote it, so it is asked as typed and with its dashes and spaces tidied.
  const is = (stored: string) => `${stored} in ($1, $3)`;
  if (want) {
    const args = [want, project ?? LOW_RISE_SUB_TYPES, tidyCode(code)];
    const own = await c.query(
      `select distinct unit_key from company_catalog_aliases
        where kind = 'ma' and retired_at is null and unit_key is not null and ${is("upper(btrim(value))")}
          and ${within("company_catalog_aliases.unit_key")}
        order by unit_key`,
      args,
    );
    if (own.rows.length) return { source: "company", unitKeys: keys(own.rows) };
    const inNoRow =
      "(select f.building_key is null from catalog_units f where f.unit_key = catalog_aliases.object_key)";
    const original = await c.query(
      `select distinct object_key as unit_key, ${inNoRow} as in_no_row from catalog_aliases
        where kind = 'ma_goc' and retired_at is null and object_key like 'unt\\_%'
          and (${is("upper(value)")} or ${is("upper(split_part(value, '/', 2))")})
          and (${within("catalog_aliases.object_key")}${project ? "" : ` or ${inNoRow}`})
        order by 1`,
      args,
    );
    if (!project && (original.rows as { in_no_row?: boolean }[]).some((r) => r.in_no_row))
      return needsProject();
    if (original.rows.length) return { source: "catalog", unitKeys: keys(original.rows) };
  }
  const reading = readUnitCode(code);
  if ("building" in reading) {
    const read = await c.query(
      `select unit_key from catalog_units
        where upper(building_name) = upper($1) and floor = $2 and upper(coalesce(stack, '')) = upper($3)
          ${project ? "and subdivision_key = $4" : ""}
        order by unit_key`,
      [reading.building, reading.floor, reading.stack, ...(project ? [project] : [])],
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
  typed: string,
): Promise<UnitResolution> {
  const code = `${row}-${number}`;
  // Asked as typed too: a company or a file may have stored the code with a long dash.
  const ask = async (sql: string, values: (code: string) => unknown[]): Promise<string[]> => {
    const found = new Set<string>();
    for (const each of new Set([code, typed]))
      for (const key of keys((await c.query(sql, values(each))).rows)) found.add(key);
    return [...found].sort();
  };
  const own = await ask(
    `select distinct a.unit_key from company_catalog_aliases a
       join catalog_units u on u.unit_key = a.unit_key
      where a.kind = 'ma' and a.retired_at is null and upper(btrim(a.value)) = $1 and u.subdivision_key = $2
      order by 1`,
    (each) => [each, project],
  );
  if (own.length) return { source: "company", unitKeys: own };
  const original = await ask(
    `select distinct object_key as unit_key from catalog_aliases
      where kind = 'ma_goc' and retired_at is null and object_key like 'unt\\_%' and upper(value) = $1
      order by 1`,
    (each) => [`${project}/${each}`.toUpperCase()],
  );
  if (original.length) return { source: "catalog", unitKeys: original };
  const read = await c.query(
    `select unit_key from catalog_units
      where subdivision_key = $1 and upper(building_name) = $2 and upper(unit_number) = $3
        and property_sub_type = any($4::text[])
      order by unit_key`,
    [project, row, number, LOW_RISE_SUB_TYPES],
  );
  if (read.rows.length) return { source: "reader", unitKeys: keys(read.rows) };
  return { source: null, unitKeys: [] };
}

const keys = (rows: unknown[]) => (rows as { unit_key: string }[]).map((r) => r.unit_key);
