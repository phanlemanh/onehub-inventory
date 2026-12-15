// What a company of a scratch database holds, read back by the table owner for the trial data tests
// (tests/db/du-lieu-thu.db.test.ts, tests/db/du-lieu-thu-buoc.db.test.ts). Every table with company_id is read from the
// catalog, never from a list by hand, so a new company table is measured the day it is added.
import type { ScratchDb } from "./helpers";

export interface SchemaTable {
  s: string;
  t: string;
  forced: boolean;
  company: boolean;
}

/** The tables of the migrated schema, outside identity: forced row level security, and whether they have company_id. */
export async function schemaTablesOf(db: ScratchDb): Promise<SchemaTable[]> {
  const { rows } = await db.owner.query<SchemaTable>(
    `select n.nspname as s, c.relname as t, c.relforcerowsecurity as forced,
            exists (select 1 from pg_attribute a
                     where a.attrelid = c.oid and a.attname = 'company_id' and not a.attisdropped) as company
       from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where c.relkind in ('r', 'p') and n.nspname not in ('pg_catalog', 'information_schema', 'identity')
      order by 2`,
  );
  return rows;
}

/** One table's rows of a company: how many, and a hash of every row's whole text, so an edited cell shows. */
export interface TableShot {
  n: number;
  h: string;
}

/**
 * What a company holds, read by the owner: its own row in companies, and every table of the schema that has
 * company_id (read from the catalog, not a list by hand), each as a count and a hash of the rows' contents.
 */
export async function snapshotOf(
  db: ScratchDb,
  companyId: string,
): Promise<Record<string, TableShot>> {
  const shot = async (from: string, where: string): Promise<TableShot> => {
    const r = await db.owner.query<{ n: string; h: string | null }>(
      `select count(*) as n, md5(string_agg(x::text, E'\\n' order by x::text)) as h from ${from} x where ${where}`,
      [companyId],
    );
    return { n: Number(r.rows[0]!.n), h: r.rows[0]!.h ?? "" };
  };
  const out: Record<string, TableShot> = { companies: await shot("public.companies", "x.id = $1") };
  for (const { s: schema, t } of (await schemaTablesOf(db)).filter((x) => x.company))
    out[`${schema}.${t}`] = await shot(`"${schema}"."${t}"`, "x.company_id = $1");
  return out;
}

/** The row counts of a snapshot, table by table. */
export const countsOf = (shot: Record<string, TableShot>): Record<string, number> =>
  Object.fromEntries(Object.entries(shot).map(([t, v]) => [t, v.n]));

/** A value of a column whose name says it holds a name, with where it sits. */
export interface NameCell {
  at: string;
  value: string;
}

// Name columns of company tables that hold no person's name, each with why. A new one not named here is read as a
// person's name, so the measure never skips a column without a reason.
export const NOT_A_PERSON: Readonly<Record<string, string>> = {};

/**
 * Everything the trial company holds as text, read back from every company table of the catalog: each row whole
 * (`row::text`, every column of every type), and apart, the value of every text column whose name says it holds a name.
 */
export async function writtenTextsOf(
  db: ScratchDb,
  companyId: string,
): Promise<{ tables: number; rows: string[]; names: NameCell[] }> {
  const tables = (await schemaTablesOf(db)).filter((x) => x.company);
  const rows: string[] = [];
  const names: NameCell[] = [];
  const nameCols = await db.owner.query<{ s: string; t: string; c: string }>(
    `select table_schema as s, table_name as t, column_name as c from information_schema.columns
      where column_name like '%name%' and data_type in ('text', 'character varying', 'character')
        and table_schema not in ('pg_catalog', 'information_schema', 'identity')`,
  );
  for (const { s, t } of tables) {
    const r = await db.owner.query<{ row: string }>(
      `select x::text as row from "${s}"."${t}" x where x.company_id = $1`,
      [companyId],
    );
    rows.push(...r.rows.map((x) => `${s}.${t}: ${x.row}`));
    for (const { c } of nameCols.rows.filter((n) => n.s === s && n.t === t)) {
      if (NOT_A_PERSON[`${s}.${t}.${c}`]) continue;
      const v = await db.owner.query<{ v: string }>(
        `select "${c}" as v from "${s}"."${t}" where company_id = $1 and "${c}" is not null`,
        [companyId],
      );
      names.push(...v.rows.map((x) => ({ at: `${s}.${t}.${c}`, value: x.v })));
    }
  }
  return { tables: tables.length, rows, names };
}
