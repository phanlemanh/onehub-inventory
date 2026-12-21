// The sample company's listings loaded into one test company of the database (row 10): the shared catalog once, a member
// for each sample keeper («[Tên] 0x»), then every listing with its unit link. A listing's id in the company is worked out
// from the company and the sample id, so two companies never share one, and a test finds a sample row's id with `idOf`.
// Test data only.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { sampleInventoryData } from "@/app/(app)/inventory-sample-data";
import {
  mintKey,
  readCatalogFile,
  sampleCatalog,
  SAMPLE_ALIAS_SOURCE,
  SAMPLE_EPOCH_MS,
  SAMPLE_UPI_PREFIX,
  type KeyPrefix,
  type SampleCatalog,
} from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { listingLoadStatements } from "@/modules/listings/load-sql";

import { writeCatalog, type CatalogWrite, type Queryable } from "../../db/scripts/nap-danh-muc";

interface Owner {
  query(text: string, values?: unknown[]): Promise<unknown>;
}

/** A listing's id in `companyId` for the sample listing `sampleId`: a name-based uuid (version 5 shape). */
export function companyListingId(companyId: string, sampleId: string): string {
  const h = createHash("sha1").update(`${companyId}:${sampleId}`).digest("hex");
  const variant = ((parseInt(h[16]!, 16) & 0x3) | 0x8).toString(16);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${variant}${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/**
 * The sample's own keepers («[Tên] 0x») as people of `companyId`: one per name, with an address and an id worked out
 * from the company, so two companies never share one and a second load finds the same person.
 */
export function sampleKeepers(companyId: string): { id: string; email: string; name: string }[] {
  const names = new Set<string>();
  for (const k of Object.values(sampleInventoryData().keepers))
    if (k?.kind === "other") names.add(k.name);
  return [...names].map((name, i) => {
    const email = `giu-${i + 1}-${companyId}@example.test`;
    const h = createHash("sha1").update(email).digest("hex");
    const id = `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
    return { id, email, name };
  });
}

/**
 * Loads the sample inventory into `companyId`. `viewer` keeps the listings the sample gives «the person viewing»
 * (row 3e); without one they stay unkept. Returns how to find a sample listing's id in this company.
 */
export async function seedSampleInventory(
  owner: Owner,
  companyId: string,
  viewer?: { id: string; name: string },
): Promise<{ idOf: (sampleId: string) => string; count: number }> {
  for (const s of catalogLoadStatements(sampleCatalog())) await owner.query(s.text, s.values);
  const data = sampleInventoryData();
  const others = new Map<string, string>();
  for (const k of sampleKeepers(companyId)) {
    await owner.query(
      "insert into identity.users (id, email, name) values ($1, $2, $3) on conflict do nothing",
      [k.id, k.email, k.name],
    );
    await owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, '{ListAgent}') on conflict do nothing",
      [companyId, k.id, k.name],
    );
    others.set(k.name, k.id);
  }
  const idOf = (sampleId: string) => companyListingId(companyId, sampleId);
  const statements = listingLoadStatements(data, companyId, idOf, (l) => {
    const k = data.keepers[l.id];
    if (!k) return null;
    if (k.kind === "viewer") return viewer ? { userId: viewer.id, name: viewer.name } : null;
    return { userId: others.get(k.name)!, name: k.name };
  });
  for (const s of statements) await owner.query(s.text, s.values);
  return { idOf, count: data.current.length };
}

/** The MAU low-rise project (row NT-G, AC-3): outside db/danh-muc/, so the deploy's catalog load never reads it. */
export const LOW_RISE_SAMPLE_FILE = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "fixtures",
  "danh-muc",
  "mau-thap-tang.json",
);

/**
 * The MAU low-rise sample read like a public catalog file, with the sample's own rules: keys minted at the sample clock
 * from a counter (letters only, as the apartment sample), every UPI under the sample prefix, original codes of source
 * MAU. Deterministic: the same catalog on every call.
 */
export function lowRiseSampleCatalog(): SampleCatalog {
  let n = 0;
  const mint = (prefix: KeyPrefix) => {
    let left = ++n;
    // Crockford letters only (10–31), the counter in base 22, after a fixed first letter that tells this sample apart.
    const random = [31];
    for (let i = 0; i < 15; i++) {
      random.push(10 + (left % 22));
      left = Math.floor(left / 22);
    }
    return mintKey(prefix, SAMPLE_EPOCH_MS, random);
  };
  const read = readCatalogFile(withoutLand(lowRiseSampleFile()), SAMPLE_ALIAS_SOURCE, {
    mint,
    firstSeen: new Date(SAMPLE_EPOCH_MS).toISOString(),
  });
  if (!read.ok) throw new Error(`MAU low-rise sample refused: ${JSON.stringify(read.errors)}`);
  const upi = (u: string) => u.replace(/^urn:onehub:upi:/, SAMPLE_UPI_PREFIX);
  return {
    ...read.catalog,
    buildings: read.catalog.buildings.map((b) => ({ ...b, upi: upi(b.upi) })),
    units: read.catalog.units.map((u) => ({ ...u, upi: upi(u.upi) })),
  };
}

/**
 * Loads the MAU low-rise project into the shared catalog as the owner, in the caller's transaction; a second call adds
 * nothing. Called by the dev and test sample loaders only, never by seedSampleInventory.
 */
export async function seedLowRiseSample(owner: Queryable): Promise<CatalogWrite> {
  const catalog = lowRiseSampleCatalog();
  const written = await writeCatalog(owner, catalog);
  for (const s of landStatements(catalog)) await owner.query(s.text, s.values);
  return written;
}

/**
 * The lot and road values of the MAU low-rise sample (row DT-8). The public catalog file has no such keys, so the
 * sample keeps them under a unit's `land`: taken off before the catalog reader sees the file, and written to the
 * catalog's own columns (migration 055) after the catalog. Sample numbers only; a key outside these eight is refused.
 */
const LAND_COLUMNS = {
  lotSizeArea: "lot_size_area",
  buildingAreaTotal: "building_area_total",
  lotWidth: "lot_width",
  lotDepth: "lot_depth",
  lotShape: "lot_shape",
  roadFrontageType: "road_frontage_type",
  roadWidth: "road_width",
  openSides: "open_sides",
} as const;
type LandKey = keyof typeof LAND_COLUMNS;
export type SampleLand = Readonly<Partial<Record<LandKey, number | string>>>;

interface LowRiseFileJson {
  readonly rows: readonly {
    readonly code: string;
    readonly units: readonly ({ readonly number: string; readonly land?: SampleLand } & Record<
      string,
      unknown
    >)[];
  }[];
}

function lowRiseSampleFile(): LowRiseFileJson {
  return JSON.parse(readFileSync(LOW_RISE_SAMPLE_FILE, "utf8")) as LowRiseFileJson;
}

/** The file as the catalog reader accepts it: every unit without its `land`. */
function withoutLand(file: LowRiseFileJson): LowRiseFileJson {
  return {
    ...file,
    rows: file.rows.map((row) => ({
      ...row,
      units: row.units.map(({ land: _land, ...unit }) => unit),
    })),
  };
}

/** The lot and road values of the sample, by unit code («LK01-02»); a unit without `land` is absent. */
export function lowRiseSampleLand(): ReadonlyMap<string, SampleLand> {
  const out = new Map<string, SampleLand>();
  for (const row of lowRiseSampleFile().rows)
    for (const unit of row.units) {
      if (!unit.land) continue;
      const odd = Object.keys(unit.land).filter((k) => !Object.hasOwn(LAND_COLUMNS, k));
      if (odd.length)
        throw new Error(`MAU low-rise sample ${row.code}-${unit.number}: unknown land keys ${odd}`);
      out.set(`${row.code}-${unit.number}`, unit.land);
    }
  return out;
}

/** One update of the catalog unit per sample unit with land values, matched by its upi. */
function landStatements(catalog: SampleCatalog): { text: string; values: unknown[] }[] {
  const land = lowRiseSampleLand();
  return catalog.units.flatMap((unit) => {
    const values = land.get(`${unit.buildingName}-${unit.unitNumber}`);
    if (!values) return [];
    const keys = Object.keys(values) as LandKey[];
    const sets = keys.map((k, i) => `${LAND_COLUMNS[k]} = $${i + 2}`).join(", ");
    return [
      {
        text: `update catalog_units set ${sets} where upi = $1`,
        values: [unit.upi, ...keys.map((k) => values[k])],
      },
    ];
  });
}

const DEV_ROLES = ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"];

interface OwnerClient {
  query<R = Record<string, unknown>>(text: string, values?: unknown[]): Promise<{ rows: R[] }>;
}

/**
 * Fills a developer's own database (one already migrated, e.g. after `make db-up`) with the sample inventory, in one
 * transaction: the company named `companyName` and the person `email` are made when missing — the person holding all
 * four roles there — then every sample listing, the person keeping the ones the sample gives «the person viewing», and
 * the MAU low-rise project of the catalog (row NT-G).
 * Refuses when the company already has listings, so running it twice never doubles the rows. Test data only.
 */
export async function loadDevSample(
  owner: OwnerClient,
  opts: { companyName: string; email: string; personName: string },
): Promise<{ companyId: string; count: number }> {
  await owner.query("begin");
  try {
    const companyId =
      (
        await owner.query<{ id: string }>("select id from companies where name = $1", [
          opts.companyName,
        ])
      ).rows[0]?.id ??
      (
        await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
          opts.companyName,
        ])
      ).rows[0]!.id;
    const existing = Number(
      (
        await owner.query<{ n: string }>(
          "select count(*) as n from listings where company_id = $1",
          [companyId],
        )
      ).rows[0]!.n,
    );
    if (existing > 0)
      throw new Error(
        `${opts.companyName} already has ${existing} listings — not loading the sample twice`,
      );
    const user = (
      await owner.query<{ id: string; name: string }>(
        "insert into identity.users (email, name) values ($1, $2) on conflict (email) do update set email = excluded.email returning id, name",
        [opts.email, opts.personName],
      )
    ).rows[0]!;
    await owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4) on conflict do nothing",
      [companyId, user.id, user.name, DEV_ROLES],
    );
    const { count } = await seedSampleInventory(owner, companyId, user);
    await seedLowRiseSample(owner);
    await owner.query("commit");
    return { companyId, count };
  } catch (err) {
    await owner.query("rollback");
    throw err;
  }
}
