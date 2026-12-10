// Row NT-G (thap-tang-danh-muc-bang-hang): read one catalog-source v1 file (docs/contracts/catalog-source/v1.schema.json,
// decision 0065) and turn it into the input of catalogLoadStatements. Pure: the caller passes what the catalog already
// holds, so the same checks run in a unit test and in the loader. The loader only adds rows: an item whose key is
// already stored with other values, or whose status is not active, refuses the whole file and names the key.
import { z } from "zod";

import type {
  Building,
  CatalogAlias,
  Complex,
  Stack,
  Subdivision,
  Unit,
  UnitPropertySubType,
} from "../../generated/ontology";

/** What catalogLoadStatements writes. The sample catalog satisfies it as is. */
export interface CatalogLoad {
  subdivisions: Subdivision[];
  complexes: Complex[];
  buildings: Building[];
  stacks: Stack[];
  units: Unit[];
  aliases: Omit<CatalogAlias, "id">[];
}

/** Source written on the original codes this loader adds: v1 carries no source of its own. */
export const CATALOG_FILE_ALIAS_SOURCE = "NAP";

const KEY_BODY = "[0-9A-HJKMNP-TV-Z]{26}";
const slug = z
  .string()
  .regex(/^[a-z0-9][a-z0-9-]*$/)
  .max(80);
const key = (prefix: string) => z.string().regex(new RegExp(`^${prefix}_${KEY_BODY}$`));
const status = z.enum(["active", "merged", "split", "retired"]);
const evidence = {
  evidenceTier: z.enum(["fact", "observed"]),
  observedAt: z.iso.datetime({ offset: true }),
  commercialUse: z.literal(true),
};
const attr = <T extends z.ZodType>(value: T) => z.strictObject({ value, ...evidence });

const nodeItem = z.strictObject({
  kind: z.literal("node"),
  slug,
  nodeType: z.enum(["project", "complex"]),
  name: z.string().min(1).max(200),
  parentSlug: slug.optional(),
});
const buildingItem = z.strictObject({
  kind: z.literal("building"),
  buildingKey: key("bld"),
  upi: z.string().regex(/^urn:onehub:upi:1:[A-Z]{2}:[A-Z0-9-]+:.+$/),
  nodeSlug: slug,
  buildingName: z.string().min(1).max(200),
  status,
  mergedInto: key("bld").optional(),
});
const stackItem = z.strictObject({
  kind: z.literal("stack"),
  stackKey: key("stk"),
  buildingKey: key("bld"),
  stackCode: z.string().min(1).max(40),
  status,
  mergedInto: key("stk").optional(),
});
const unitItem = z.strictObject({
  kind: z.literal("unit"),
  unitKey: key("unt"),
  buildingKey: key("bld"),
  stackKey: key("stk").optional(),
  floor: z
    .string()
    .regex(/^(0|[1-9][0-9]*)[A-Z]?$/)
    .optional(),
  unitNumber: z.string().min(1).max(40),
  subId: z.string().min(1).max(80),
  status,
  mergedInto: key("unt").optional(),
  attributes: z
    .strictObject({
      livingArea: attr(z.number().positive()).optional(),
      bedroomsTotal: attr(z.number().int().min(0)).optional(),
      bathroomsTotalInteger: attr(z.number().int().min(0)).optional(),
      directionFaces: attr(
        z.enum([
          "North",
          "Northeast",
          "East",
          "Southeast",
          "South",
          "Southwest",
          "West",
          "Northwest",
        ]),
      ).optional(),
      propertySubType: attr(
        z.enum(["Condominium", "Townhouse", "Single Family Residence", "Unimproved Land"]),
      ).optional(),
    })
    .optional(),
});
const aliasItem = z.strictObject({
  kind: z.literal("alias"),
  objectKey: z.string().regex(new RegExp(`^(bld|stk|unt)_${KEY_BODY}$`)),
  aliasKind: z.enum(["ma_goc", "ten"]),
  value: z.string().min(1).max(200),
  retired: z.boolean().optional(),
});
const item = z.discriminatedUnion("kind", [nodeItem, buildingItem, stackItem, unitItem, aliasItem]);
const batchSchema = z.strictObject({
  schema: z.literal("onehub.catalog-source"),
  version: z.literal(1),
  batchId: z.string().regex(new RegExp(`^${KEY_BODY}$`)),
  producedAt: z.iso.datetime({ offset: true }),
  items: z.array(item).min(1).max(1000),
});

export type CatalogSourceBatch = z.infer<typeof batchSchema>;
type Item = CatalogSourceBatch["items"][number];
type NodeItem = z.infer<typeof nodeItem>;
type BuildingItem = z.infer<typeof buildingItem>;
type StackItem = z.infer<typeof stackItem>;
type UnitItem = z.infer<typeof unitItem>;

export type ParseResult = { ok: true; batch: CatalogSourceBatch } | { ok: false; errors: string[] };

/** Checks the file against the v1 contract. Each error names the item and the field, e.g. «items[4].floor: …». */
export function parseCatalogSource(json: unknown): ParseResult {
  const r = batchSchema.safeParse(json);
  if (r.success) return { ok: true, batch: r.data };
  return {
    ok: false,
    errors: r.error.issues.map((i) => `${pathText(i.path) || "tệp"}: ${i.message}`),
  };
}

function pathText(path: readonly PropertyKey[]): string {
  return path
    .map((p, i) => (typeof p === "number" ? `[${p}]` : `${i ? "." : ""}${String(p)}`))
    .join("");
}

/** What the catalog already stores, for the keys and slugs a file points at. */
export interface KnownCatalog {
  nodes: ReadonlyMap<string, { nodeType: "project" | "complex"; subdivisionSlug: string | null }>;
  buildings: ReadonlyMap<
    string,
    { subdivisionKey: string; complexKey: string | null; buildingName: string; upi: string }
  >;
  stacks: ReadonlyMap<string, { buildingKey: string; stackCode: string }>;
  units: ReadonlySet<string>;
}

export const EMPTY_CATALOG: KnownCatalog = {
  nodes: new Map(),
  buildings: new Map(),
  stacks: new Map(),
  units: new Set(),
};

const identity = (x: Item): string =>
  x.kind === "node"
    ? x.slug
    : x.kind === "building"
      ? x.buildingKey
      : x.kind === "stack"
        ? x.stackKey
        : x.kind === "unit"
          ? x.unitKey
          : `${x.objectKey}|${x.aliasKind}|${x.value}`;

/** Rules the contract cannot state alone: references, one value per key, active only, a unit's type. */
export function checkBatch(batch: CatalogSourceBatch, known: KnownCatalog): string[] {
  const errors: string[] = [];
  const seen = new Map<string, string>();
  batch.items.forEach((x, i) => {
    const id = identity(x);
    const body = JSON.stringify(x);
    const before = seen.get(id);
    if (before !== undefined && before !== body)
      errors.push(`items[${i}]: khoá ${id} có hai giá trị khác nhau trong tệp`);
    seen.set(id, body);
  });
  const nodes = new Map<string, NodeItem>();
  const buildings = new Set<string>();
  const stacks = new Map<string, string>();
  const objects = new Set<string>();
  for (const x of batch.items) {
    if (x.kind === "node") nodes.set(x.slug, x);
    if (x.kind === "building") buildings.add(x.buildingKey);
    if (x.kind === "stack") stacks.set(x.stackKey, x.buildingKey);
    if (x.kind === "building" || x.kind === "stack" || x.kind === "unit") objects.add(identity(x));
  }
  const nodeType = (s: string) => nodes.get(s)?.nodeType ?? known.nodes.get(s)?.nodeType;
  const hasBuilding = (k: string) => buildings.has(k) || known.buildings.has(k);
  const stackBuilding = (k: string) => stacks.get(k) ?? known.stacks.get(k)?.buildingKey;
  const hasObject = (k: string) =>
    objects.has(k) || known.buildings.has(k) || known.stacks.has(k) || known.units.has(k);

  batch.items.forEach((x, i) => {
    const at = `items[${i}]`;
    if (x.kind !== "node" && x.kind !== "alias" && x.status !== "active")
      errors.push(`${at}.status: lệnh nạp chỉ thêm mục active, ${identity(x)} mang «${x.status}»`);
    if (x.kind === "node") {
      if (x.nodeType === "complex" && nodeType(x.parentSlug ?? "") !== "project")
        errors.push(
          `${at}.parentSlug: phân khu ${x.slug} trỏ tới dự án không có (${x.parentSlug ?? "trống"})`,
        );
      if (x.nodeType === "project" && x.parentSlug)
        errors.push(`${at}.parentSlug: danh mục chưa lưu được dự án con (${x.slug})`);
    }
    if (x.kind === "building" && !nodeType(x.nodeSlug))
      errors.push(`${at}.nodeSlug: toà ${x.buildingKey} trỏ tới nút không có (${x.nodeSlug})`);
    if (x.kind === "stack" && !hasBuilding(x.buildingKey))
      errors.push(`${at}.buildingKey: trục ${x.stackKey} trỏ tới toà không có (${x.buildingKey})`);
    if (x.kind === "unit") {
      if (!hasBuilding(x.buildingKey))
        errors.push(`${at}.buildingKey: căn ${x.unitKey} trỏ tới toà không có (${x.buildingKey})`);
      if (x.stackKey && stackBuilding(x.stackKey) !== x.buildingKey)
        errors.push(
          `${at}.stackKey: căn ${x.unitKey} trỏ tới trục không có trong toà của nó (${x.stackKey})`,
        );
      if (!x.attributes?.propertySubType)
        errors.push(`${at}.attributes.propertySubType: căn ${x.unitKey} thiếu loại căn`);
    }
    if (x.kind === "alias" && !hasObject(x.objectKey))
      errors.push(`${at}.objectKey: mã gốc trỏ tới đối tượng không có (${x.objectKey})`);
  });
  return errors;
}

/** The rows a checked file adds. Values the file does not carry are derived (design.md, «Suy các giá trị»). */
export function toCatalogLoad(batch: CatalogSourceBatch, known: KnownCatalog): CatalogLoad {
  const of = <K extends Item["kind"]>(kind: K) =>
    batch.items.filter((x): x is Extract<Item, { kind: K }> => x.kind === kind);
  const nodes = new Map(of("node").map((n) => [n.slug, n]));
  const placeOf = (nodeSlug: string): { subdivisionKey: string; complexKey?: string } => {
    const n = nodes.get(nodeSlug);
    const type = n?.nodeType ?? known.nodes.get(nodeSlug)?.nodeType;
    if (type === "project") return { subdivisionKey: nodeSlug };
    const parent = n?.parentSlug ?? known.nodes.get(nodeSlug)?.subdivisionSlug ?? "";
    return { subdivisionKey: parent, complexKey: nodeSlug };
  };
  const buildings = new Map<string, Building>();
  for (const b of of("building"))
    buildings.set(b.buildingKey, {
      buildingKey: b.buildingKey,
      ...placeOf(b.nodeSlug),
      buildingName: b.buildingName,
      upi: b.upi,
    });
  const buildingOf = (k: string): Building => {
    const b = buildings.get(k) ?? known.buildings.get(k);
    if (!b) throw new Error(`toà không có: ${k}`);
    return "buildingKey" in b
      ? b
      : {
          buildingKey: k,
          subdivisionKey: b.subdivisionKey,
          ...(b.complexKey ? { complexKey: b.complexKey } : {}),
          buildingName: b.buildingName,
          upi: b.upi,
        };
  };
  const stackCodes = new Map(of("stack").map((s) => [s.stackKey, s.stackCode]));
  const stackCode = (k: string) => stackCodes.get(k) ?? known.stacks.get(k)?.stackCode;

  return {
    subdivisions: of("node")
      .filter((n) => n.nodeType === "project")
      .map((n) => ({ slug: n.slug, name: n.name })),
    complexes: of("node")
      .filter((n) => n.nodeType === "complex")
      .map((n) => ({ slug: n.slug, name: n.name, subdivisionSlug: n.parentSlug ?? "" })),
    buildings: [...buildings.values()],
    stacks: of("stack").map((s: StackItem) => ({
      stackKey: s.stackKey,
      buildingKey: s.buildingKey,
      stackCode: s.stackCode,
    })),
    units: of("unit").map((u) =>
      unitRow(u, buildingOf(u.buildingKey), u.stackKey ? stackCode(u.stackKey) : undefined),
    ),
    aliases: of("alias")
      .filter((a) => !a.retired)
      .map((a) => ({
        objectKey: a.objectKey,
        kind: a.aliasKind,
        value: a.value,
        source: CATALOG_FILE_ALIAS_SOURCE,
        firstSeen: batch.producedAt,
      })),
  };
}

function unitRow(u: UnitItem, b: Building, stack: string | undefined): Unit {
  const subType = u.attributes?.propertySubType?.value as UnitPropertySubType;
  const a = u.attributes;
  return {
    unitKey: u.unitKey,
    upi: `${b.upi}:${u.subId}`,
    subdivisionKey: b.subdivisionKey,
    ...(b.complexKey ? { complexKey: b.complexKey } : {}),
    buildingKey: b.buildingKey,
    buildingName: b.buildingName,
    ...(u.stackKey && stack ? { stackKey: u.stackKey, stack } : {}),
    unitNumber: u.unitNumber,
    ...(u.floor ? { floor: u.floor } : {}),
    ...(a?.livingArea ? { livingArea: a.livingArea.value } : {}),
    ...(a?.bedroomsTotal ? { bedroomsTotal: a.bedroomsTotal.value } : {}),
    ...(a?.directionFaces ? { directionFaces: a.directionFaces.value } : {}),
    propertyType: subType === "Unimproved Land" ? "Land" : "Residential",
    propertySubType: subType,
  };
}

/** Rows already stored under a key the load would add, as the database returns them (column → value). */
export interface ExistingRows {
  nodes: ReadonlyMap<string, Record<string, unknown>>;
  buildings: ReadonlyMap<string, Record<string, unknown>>;
  stacks: ReadonlyMap<string, Record<string, unknown>>;
  units: ReadonlyMap<string, Record<string, unknown>>;
  /** Original codes of source NAP already pointing at an object: value → objectKey. */
  codes: ReadonlyMap<string, string>;
}

const norm = (v: unknown) =>
  v === undefined || v === null ? null : typeof v === "number" ? String(v) : v;

/** An item whose key is already stored with another value: the load refuses rather than skip or overwrite. */
export function conflictsWithExisting(load: CatalogLoad, existing: ExistingRows): string[] {
  const out: string[] = [];
  const diff = (
    what: string,
    id: string,
    row: Record<string, unknown> | undefined,
    want: Record<string, unknown>,
  ) => {
    if (!row) return;
    for (const [col, v] of Object.entries(want))
      if (String(norm(row[col])) !== String(norm(v)))
        out.push(
          `${what} ${id} đã có trong danh mục với ${col} khác (${String(norm(row[col]))} ≠ ${String(norm(v))})`,
        );
  };
  for (const s of load.subdivisions)
    diff("dự án", s.slug, existing.nodes.get(s.slug), {
      node_type: "project",
      name: s.name,
      subdivision_slug: null,
    });
  for (const c of load.complexes)
    diff("phân khu", c.slug, existing.nodes.get(c.slug), {
      node_type: "complex",
      name: c.name,
      subdivision_slug: c.subdivisionSlug,
    });
  for (const b of load.buildings)
    diff("toà", b.buildingKey, existing.buildings.get(b.buildingKey), {
      subdivision_key: b.subdivisionKey,
      complex_key: b.complexKey,
      building_name: b.buildingName,
      upi: b.upi,
    });
  for (const s of load.stacks)
    diff("trục", s.stackKey, existing.stacks.get(s.stackKey), {
      building_key: s.buildingKey,
      stack_code: s.stackCode,
    });
  for (const u of load.units)
    diff("căn", u.unitKey, existing.units.get(u.unitKey), {
      upi: u.upi,
      building_key: u.buildingKey,
      stack_key: u.stackKey,
      unit_number: u.unitNumber,
      floor: u.floor,
      living_area: u.livingArea,
      bedrooms_total: u.bedroomsTotal,
      direction_faces: u.directionFaces,
      property_type: u.propertyType,
      property_sub_type: u.propertySubType,
    });
  for (const a of load.aliases) {
    const owner = a.kind === "ma_goc" ? existing.codes.get(a.value) : undefined;
    if (owner && owner !== a.objectKey)
      out.push(`mã gốc ${a.value} đã thuộc ${owner}, tệp gán cho ${a.objectKey}`);
  }
  return out;
}

export type { BuildingItem, UnitItem };
