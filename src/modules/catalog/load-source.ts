// Row NT-G: load one catalog-source v1 file into the shared catalog, as the table owner (the API role only reads the
// catalog — accepted by name at the scope gate, Hỏi-5, SP-1). The whole file goes in one transaction: a refusal or a
// failing statement leaves every table as it was. Only the five shared catalog tables are written, never a company table.
// db/scripts/nap-danh-muc.ts runs this outside Next, so it imports this file, not ./server.
import {
  checkBatch,
  conflictsWithExisting,
  parseCatalogSource,
  toCatalogLoad,
  type CatalogSourceBatch,
  type ExistingRows,
  type KnownCatalog,
} from "./catalog-source";
import { catalogLoadStatements } from "./load-sql";

export interface OwnerClient {
  query(
    text: string,
    values?: unknown[],
  ): Promise<{ rows: Record<string, unknown>[]; rowCount: number | null }>;
}

/** Rows added by one load: projects and complexes, rows (buildings), units, original codes. */
export interface LoadCounts {
  nodes: number;
  buildings: number;
  units: number;
  aliases: number;
}

export type LoadResult = { ok: true; counts: LoadCounts } | { ok: false; errors: string[] };

const TABLE_OF: readonly [string, keyof LoadCounts][] = [
  ["insert into catalog_nodes", "nodes"],
  ["insert into catalog_buildings", "buildings"],
  ["insert into catalog_units", "units"],
  ["insert into catalog_aliases", "aliases"],
];

export async function loadCatalogSource(owner: OwnerClient, json: unknown): Promise<LoadResult> {
  const parsed = parseCatalogSource(json);
  if (!parsed.ok) return parsed;
  const { known, existing } = await readStored(owner, parsed.batch);
  const errors = checkBatch(parsed.batch, known);
  if (errors.length) return { ok: false, errors };
  const load = toCatalogLoad(parsed.batch, known);
  const conflicts = conflictsWithExisting(load, existing);
  if (conflicts.length) return { ok: false, errors: conflicts };

  const counts: LoadCounts = { nodes: 0, buildings: 0, units: 0, aliases: 0 };
  await owner.query("begin");
  try {
    for (const s of catalogLoadStatements(load)) {
      const r = await owner.query(s.text, s.values);
      const table = TABLE_OF.find(([prefix]) => s.text.startsWith(prefix));
      if (table) counts[table[1]] += r.rowCount ?? 0;
    }
    await owner.query("commit");
  } catch (err) {
    await owner.query("rollback");
    return { ok: false, errors: [err instanceof Error ? err.message : String(err)] };
  }
  return { ok: true, counts };
}

/** Every slug and key the file names or points at, read once from the catalog. */
async function readStored(
  owner: OwnerClient,
  batch: CatalogSourceBatch,
): Promise<{ known: KnownCatalog; existing: ExistingRows }> {
  const slugs = new Set<string>();
  const keys = new Set<string>();
  const codes = new Set<string>();
  const add = (set: Set<string>, ...values: (string | undefined)[]) => {
    for (const v of values) if (v) set.add(v);
  };
  for (const x of batch.items) {
    if (x.kind === "node") add(slugs, x.slug, x.parentSlug);
    if (x.kind === "building") add(slugs, x.nodeSlug);
    if (x.kind === "building") add(keys, x.buildingKey);
    if (x.kind === "stack") add(keys, x.stackKey, x.buildingKey);
    if (x.kind === "unit") add(keys, x.unitKey, x.buildingKey, x.stackKey);
    if (x.kind === "alias") add(keys, x.objectKey);
    if (x.kind === "alias" && x.aliasKind === "ma_goc") add(codes, x.value);
  }
  const s = [...slugs];
  const k = [...keys];
  // One client runs one query at a time (pg 9 refuses queued queries), so these run in turn.
  const nodes = await owner.query(
    "select slug, node_type, name, subdivision_slug from catalog_nodes where slug = any($1)",
    [s],
  );
  const buildings = await owner.query(
    "select building_key, subdivision_key, complex_key, building_name, upi from catalog_buildings " +
      "where building_key = any($1)",
    [k],
  );
  const stacks = await owner.query(
    "select stack_key, building_key, stack_code from catalog_stacks where stack_key = any($1)",
    [k],
  );
  const units = await owner.query(
    "select unit_key, upi, building_key, stack_key, unit_number, floor, living_area::text as living_area, " +
      "bedrooms_total, direction_faces, property_type, property_sub_type from catalog_units where unit_key = any($1)",
    [k],
  );
  const aliases = await owner.query(
    "select value, object_key from catalog_aliases where source = 'NAP' and kind = 'ma_goc' " +
      "and retired_at is null and value = any($1)",
    [[...codes]],
  );
  const byKey = (rows: Record<string, unknown>[], col: string) =>
    new Map(rows.map((r) => [String(r[col]), r]));
  const existing: ExistingRows = {
    nodes: byKey(nodes.rows, "slug"),
    buildings: byKey(buildings.rows, "building_key"),
    stacks: byKey(stacks.rows, "stack_key"),
    units: byKey(units.rows, "unit_key"),
    codes: new Map(aliases.rows.map((r) => [String(r["value"]), String(r["object_key"])])),
  };
  const text = (v: unknown) => (v === null || v === undefined ? null : String(v));
  const known: KnownCatalog = {
    nodes: new Map(
      nodes.rows.map((r) => [
        String(r["slug"]),
        {
          nodeType: r["node_type"] as "project" | "complex",
          subdivisionSlug: text(r["subdivision_slug"]),
        },
      ]),
    ),
    buildings: new Map(
      buildings.rows.map((r) => [
        String(r["building_key"]),
        {
          subdivisionKey: String(r["subdivision_key"]),
          complexKey: text(r["complex_key"]),
          buildingName: String(r["building_name"]),
          upi: String(r["upi"]),
        },
      ]),
    ),
    stacks: new Map(
      stacks.rows.map((r) => [
        String(r["stack_key"]),
        { buildingKey: String(r["building_key"]), stackCode: String(r["stack_code"]) },
      ]),
    ),
    units: new Set(units.rows.map((r) => String(r["unit_key"]))),
  };
  return { known, existing };
}
