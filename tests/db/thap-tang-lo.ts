// Row NT-G: the one low-rise catalog-source v1 batch the unit test, the DB tests (E1–E3) and the browser test (E4) load.
// 1 project · 2 complexes · 3 rows (dãy) · 9 units: Townhouse ×4, Single Family Residence ×4, Unimproved Land ×1.
// Every name is a placeholder; keys are minted once from a fixed clock and a counter, never from content.
import { mintKey, type KeyPrefix } from "../../src/modules/catalog/keys";

export const LO_EPOCH_MS = Date.UTC(2026, 11, 10);
const OBSERVED = "2026-12-10T00:00:00Z";

/** A fixed key per (prefix, n): the same batch on every call, so a reload adds nothing. */
export function loKey(prefix: KeyPrefix, n: number, salt = 0): string {
  return mintKey(
    prefix,
    LO_EPOCH_MS + salt,
    Array.from({ length: 16 }, (_, i) => (n * 7 + i * 13 + salt) % 32),
  );
}

export interface LoRow {
  code: string;
  name: string;
  complex: "p1" | "p2";
  units: { no: string; subType: "Townhouse" | "Single Family Residence" | "Unimproved Land" }[];
}

export const LO_ROWS: readonly LoRow[] = [
  {
    code: "LK1",
    name: "Dãy LK1",
    complex: "p1",
    units: [
      { no: "01", subType: "Townhouse" },
      { no: "03", subType: "Townhouse" },
      { no: "05", subType: "Townhouse" },
      { no: "07", subType: "Townhouse" },
    ],
  },
  {
    code: "BT1",
    name: "Dãy BT1",
    complex: "p2",
    units: [
      { no: "01", subType: "Single Family Residence" },
      { no: "02", subType: "Single Family Residence" },
      { no: "03", subType: "Single Family Residence" },
      { no: "04", subType: "Single Family Residence" },
    ],
  },
  {
    code: "LD1",
    name: "Dãy LD1",
    complex: "p1",
    units: [{ no: "01", subType: "Unimproved Land" }],
  },
];

export interface LoOptions {
  /** Project slug and name; a second project gets other keys through salt. */
  project?: { slug: string; name: string };
  rows?: readonly LoRow[];
  salt?: number;
}

export interface LoBatch {
  schema: "onehub.catalog-source";
  version: 1;
  batchId: string;
  producedAt: string;
  items: Record<string, unknown>[];
}

export const LO_PROJECT = { slug: "thu-thap-tang", name: "[Dự án thấp tầng thử]" };

/** The batch, built fresh on every call: callers may break a copy for a refusal case. */
export function thapTangBatch(opts: LoOptions = {}): LoBatch {
  const project = opts.project ?? LO_PROJECT;
  const salt = opts.salt ?? 0;
  const complexSlug = (c: string) => `${project.slug}-${c}`;
  const items: Record<string, unknown>[] = [
    { kind: "node", slug: project.slug, nodeType: "project", name: project.name },
    {
      kind: "node",
      slug: complexSlug("p1"),
      nodeType: "complex",
      name: "[Phân khu 1]",
      parentSlug: project.slug,
    },
    {
      kind: "node",
      slug: complexSlug("p2"),
      nodeType: "complex",
      name: "[Phân khu 2]",
      parentSlug: project.slug,
    },
  ];
  let n = 0;
  for (const row of opts.rows ?? LO_ROWS) {
    const buildingKey = loKey("bld", ++n, salt);
    items.push({
      kind: "building",
      buildingKey,
      upi: `urn:onehub:upi:1:VN:THU:${buildingKey}`,
      nodeSlug: complexSlug(row.complex),
      buildingName: row.name,
      status: "active",
    });
    for (const u of row.units) {
      const unitKey = loKey("unt", ++n, salt);
      items.push({
        kind: "unit",
        unitKey,
        buildingKey,
        unitNumber: u.no,
        subId: u.no,
        status: "active",
        attributes: {
          propertySubType: {
            value: u.subType,
            evidenceTier: "fact",
            observedAt: OBSERVED,
            commercialUse: true,
          },
          ...(u.subType === "Unimproved Land"
            ? {}
            : {
                livingArea: {
                  value: 90,
                  evidenceTier: "observed",
                  observedAt: OBSERVED,
                  commercialUse: true,
                },
              }),
        },
      });
      items.push({
        kind: "alias",
        objectKey: unitKey,
        aliasKind: "ma_goc",
        value: `${project.slug}/${row.code}-${u.no}`,
      });
    }
  }
  return {
    schema: "onehub.catalog-source",
    version: 1,
    batchId: loKey("unt", 999, salt).slice(4),
    producedAt: OBSERVED,
    items,
  };
}

/** Index of the first item of a kind in a batch, for a refusal case that breaks exactly one item. */
export function firstOf(batch: LoBatch, kind: string): number {
  return batch.items.findIndex((x) => x["kind"] === kind);
}
