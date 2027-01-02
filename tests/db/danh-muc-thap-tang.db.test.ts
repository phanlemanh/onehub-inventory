// Row NT-G (thap-tang-danh-muc-bang-hang), evals E3, E4, E6, E7, E8 on this lane's Postgres. Filters of rang/chay.sh:
//   «nap danh muc» — E3 and Review Focus 3: the load command of db/scripts/nap-danh-muc.ts as the table owner;
//   «mau»          — E4: the MAU low-rise sample of the dev and test loaders, never on the deploy's path;
//   «gan du an»    — E6 and Review Focus 4: «Gán dự án» through /api/v1/company-layer under the API role;
//   «tu khop»      — E7 (a)–(e), Review Focus 1 and 2: a pending unit with a project matches by itself.
//   «isolation suite» — E8: db/tests/cach-ly.sql, case lop-rieng-theo-san, names the project column when its table loses
//                    the row rule.
// Fixtures are written as the owner; everything the product does runs through the door, withCompany, on the app's login
// role. Every red side has its pinned message. The isolation check of the new column is part of case
// lop-rieng-theo-san of db/tests/cach-ly.sql.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resolveUnitCode, sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { createCompanyLayerHandlers } from "@/modules/company-config/company-layer-http";
import * as layerStore from "@/modules/company-config/store";
import {
  lookupManyInCompany,
  matchPendingUnits,
  readLayer,
  type RunAs,
} from "@/modules/company-config/store";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { NO_CHOICES } from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { listingIdOf } from "@/modules/imports/server";
import { readInventory } from "@/modules/listings/inventory-read";

import type * as LoadCommand from "../../db/scripts/nap-danh-muc";
import type { CatalogRefused, Queryable } from "../../db/scripts/nap-danh-muc";
import { tempDir } from "../support/temp-dir";
import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";
import * as sample from "./can-mau";
import { loadDevSample, seedSampleInventory } from "./can-mau";
import { scratchDb, type ScratchDb } from "./helpers";
import { keepingAll } from "./cot-cho-cua";

// The match pass loads the company layer's server door; outside Next.js its "server-only" guard has nothing to guard.
vi.mock("server-only", () => ({}));

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const FIXTURES = join(ROOT, "tests", "fixtures", "danh-muc");

// ---- the red side: what exists only after the change --------------------------------------------------------------
// On the tree before the change the load command, the low-rise sample and the assign action do not exist. Every name of
// the change goes through these wrappers, which fail the running case with the pinned message of its eval (set by each
// describe), so the red side names the eval instead of stopping the file at its imports.
let pin = "low-rise columns empty";
const COMMAND_FILE = join(ROOT, "db", "scripts", "nap-danh-muc.ts");
let command: typeof LoadCommand | null | undefined;

async function loadCommand(): Promise<typeof LoadCommand> {
  if (command === undefined)
    command = await import(/* @vite-ignore */ COMMAND_FILE).then(
      (m: typeof LoadCommand) => m,
      () => null,
    );
  if (!command) throw new Error(pin);
  return command;
}

function present<T>(value: T | undefined): T {
  if (value === undefined) throw new Error(pin);
  return value;
}

const loadCatalogDir: typeof LoadCommand.loadCatalogDir = async (...a) =>
  (await loadCommand()).loadCatalogDir(...a);
const matchAfterCatalogLoad: typeof LoadCommand.matchAfterCatalogLoad = async (...a) =>
  (await loadCommand()).matchAfterCatalogLoad(...a);
const catalogRefused = async () => (await loadCommand()).CatalogRefused;
const defaultDir = async () => (await loadCommand()).DEFAULT_DIR;
const seedLowRiseSample: typeof sample.seedLowRiseSample = (...a) =>
  present(sample.seedLowRiseSample)(...a);
const lowRiseSampleFile = () => present(sample.LOW_RISE_SAMPLE_FILE);
const assignPendingUnitProject: typeof layerStore.assignPendingUnitProject = (...a) =>
  present(layerStore.assignPendingUnitProject)(...a);

const worlds: World[] = [];
const dbs: ScratchDb[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
  for (const d of dbs.splice(0)) await d.drop();
});

async function freshWorld(suffix: string): Promise<World> {
  const w = await world(`thap_tang_${suffix}`);
  worlds.push(w);
  return w;
}

// ---- catalog files, the command, and what the catalog holds --------------------------------------------------------

interface FileUnit {
  number: string;
  type: string;
  stories?: number;
  finish?: string;
  lot?: string;
  area?: number;
}

/** A catalog file of project `slug` whose rows stand in one complex of it. */
const projectFile = (slug: string, rows: Record<string, FileUnit[]>) => ({
  project: { slug, name: `[Khu thử] ${slug}` },
  complexes: [{ slug: `${slug}-pk`, name: `[Phân khu thử] ${slug}` }],
  rows: Object.entries(rows).map(([code, units]) => ({ code, complex: `${slug}-pk`, units })),
});

const unit = (number: string, type = "Attached", stories = 4): FileUnit => ({
  number,
  type,
  stories,
});

/** A new folder of catalog files: a value is written as it is when it is a string, else as JSON. */
function catalogDir(files: Record<string, unknown>): string {
  const dir = tempDir("danh-muc-");
  for (const [name, json] of Object.entries(files))
    writeFileSync(join(dir, name), typeof json === "string" ? json : JSON.stringify(json));
  return dir;
}

const fixture = (name: string): string => readFileSync(join(FIXTURES, `${name}.json`), "utf8");

/** The real load command on `db`, as `make nap-danh-muc` runs it: owner and login connections, never printed. */
function runCommand(db: ScratchDb, dir: string): { code: number | null; out: string } {
  if (!existsSync(COMMAND_FILE)) throw new Error(pin);
  // The owner only for the load (MIGRATE_), the login role for the match pass, as the other DB tests write it.
  const { url: ownerUrl, appUrl: loginUrl } = db;
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    MIGRATE_DATABASE_URL: ownerUrl,
    DATABASE_URL: loginUrl,
  };
  delete env["DB"];
  const r = spawnSync(
    join(ROOT, "node_modules", ".bin", "tsx"),
    [
      "--tsconfig",
      join(ROOT, "tsconfig.json"),
      "--conditions=react-server",
      join(ROOT, "db", "scripts", "nap-danh-muc.ts"),
      dir,
    ],
    { cwd: ROOT, env, encoding: "utf8" },
  );
  return { code: r.status, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

const CATALOG_TABLES = [
  "catalog_nodes",
  "catalog_buildings",
  "catalog_stacks",
  "catalog_units",
  "catalog_aliases",
] as const;

/** Row count and a digest of every row of the five catalog tables, read as the owner. */
async function catalogState(o: Queryable): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const t of CATALOG_TABLES) {
    const r = await o.query(
      `select count(*)::int as n, coalesce(md5(string_agg(x::text, '|' order by x::text)), '') as h from ${t} x`,
    );
    const row = r.rows[0] as { n: number; h: string };
    out[t] = `${row.n}:${row.h}`;
  }
  return out;
}

/** The key of the catalog unit `<ROW>-<NUMBER>` of a project. */
async function unitKeyOf(o: Queryable, project: string, code: string): Promise<string> {
  const r = await o.query(
    "select unit_key from catalog_units where subdivision_key = $1 and building_name || '-' || unit_number = $2",
    [project, code],
  );
  const key = (r.rows[0] as { unit_key: string } | undefined)?.unit_key;
  if (!key) throw new Error(`no catalog unit ${project}/${code}`);
  return key;
}

/** A pending unit of a company, written as the owner (a fixture). */
async function pending(
  w: World,
  code: string,
  opts: { company?: string; project?: string; retired?: boolean; unitKey?: string } = {},
): Promise<string> {
  const r = await w.db.owner.query<{ id: string }>(
    `insert into company_pending_units (company_id, raw_code, subdivision_key, retired_at, unit_key, matched_at)
     values ($1, $2, $3::text, case when $4::boolean then now() end, $5::text,
             case when $5::text is null then null else now() end)
     returning id::text`,
    [opts.company ?? w.A, code, opts.project ?? null, opts.retired ?? false, opts.unitKey ?? null],
  );
  return r.rows[0]!.id;
}

interface AliasRow {
  object_key: string;
  value: string;
}

interface PendingRow {
  unit_key: string | null;
  matched_at: string | null;
  subdivision_key: string | null;
}

async function pendingRow(w: World, id: string): Promise<PendingRow> {
  const r = await w.db.owner.query<PendingRow>(
    "select unit_key, matched_at::text, subdivision_key from company_pending_units where id = $1",
    [id],
  );
  return r.rows[0]!;
}

/** A committing transaction as one person of a company, through the door. */
const runAs =
  (w: World, who: Person, company?: string): RunAs =>
  (fn) =>
    withCompany(w.pool, { userId: w.id[who], companyId: company ?? w.A }, fn);

// Rule low-rise-type-sub-type, written here from ontology/entities/Unit.yaml, not read from the code under test.
const SUB_TYPE: Record<string, string> = {
  Attached: "Townhouse",
  Shophouse: "Townhouse",
  SemiDetached: "Single Family Residence",
  Quad: "Single Family Residence",
  Detached: "Single Family Residence",
};

// ---- E3: the load command ------------------------------------------------------------------------------------------

/** The units of the good E1 file (tests/fixtures/danh-muc/dung-hai-phan-khu.json), as its rows say. */
const GOOD_UNITS = [
  ["BT02-03", "mau-e1-phan-khu-b", "SemiDetached", 3, "BasicFinished", "Corner", 200],
  ["BT02-05", "mau-e1-phan-khu-b", "Quad", 3, null, "Interior", null],
  ["BT02-07", "mau-e1-phan-khu-b", "Detached", null, null, null, null],
  ["LK05-12", "mau-e1-phan-khu-a", "Attached", 4, "Shell", "Corner", 90.5],
  ["LK05-14", "mau-e1-phan-khu-a", "Attached", 4, "ExteriorFinished", "Interior", 75],
  ["SH01-01", "mau-e1-phan-khu-a", "Shophouse", 5, "Finished", "EndUnit", 120],
] as const;
const GOOD_PROJECT = "mau-e1-thap-tang";

describe("nap danh muc (E3)", () => {
  beforeEach(() => {
    pin = "low-rise columns empty";
  });

  it("nap danh muc: the command loads a low-rise project as the owner, and a second load adds no row", async () => {
    const w = await freshWorld("nap");
    const o = w.db.owner;
    const dir = catalogDir({ "khu.json": fixture("dung-hai-phan-khu") });

    const first = runCommand(w.db, dir);
    expect(first.code, first.out).toBe(0);
    expect(first.out).toContain("nap-danh-muc: 1 tệp, thêm 6 căn");
    expect(first.out).toContain("đã có, giữ nguyên: 0");
    expect(first.out).not.toContain("local-only");

    const nodes = await o.query(
      "select slug, node_type, subdivision_slug from catalog_nodes where slug like 'mau-e1-%' order by slug",
    );
    expect(nodes.rows).toEqual([
      { slug: "mau-e1-phan-khu-a", node_type: "complex", subdivision_slug: GOOD_PROJECT },
      { slug: "mau-e1-phan-khu-b", node_type: "complex", subdivision_slug: GOOD_PROJECT },
      { slug: GOOD_PROJECT, node_type: "project", subdivision_slug: null },
    ]);
    const buildings = await o.query(
      "select building_name, complex_key from catalog_buildings where subdivision_key = $1 order by 1",
      [GOOD_PROJECT],
    );
    expect(buildings.rows).toEqual([
      { building_name: "BT02", complex_key: "mau-e1-phan-khu-b" },
      { building_name: "LK05", complex_key: "mau-e1-phan-khu-a" },
      { building_name: "SH01", complex_key: "mau-e1-phan-khu-a" },
    ]);
    const units = await o.query<{
      code: string;
      complex_key: string;
      floor: string | null;
      stack: string | null;
      stack_key: string | null;
      low_rise_type: string | null;
      stories: number | null;
      finish_level: string | null;
      lot_position: string | null;
      living_area: number | null;
      property_sub_type: string;
    }>(
      `select building_name || '-' || unit_number as code, complex_key, floor, stack, stack_key, low_rise_type, stories,
              finish_level, lot_position, living_area::float8 as living_area, property_sub_type
         from catalog_units where subdivision_key = $1 order by 1`,
      [GOOD_PROJECT],
    );
    expect(units.rows).toHaveLength(6);
    expect(
      units.rows.filter((u) => u.low_rise_type !== null),
      "low-rise columns empty",
    ).toHaveLength(6);
    expect(
      units.rows.every((u) => u.floor === null && u.stack === null && u.stack_key === null),
    ).toBe(true);
    expect(
      units.rows.map((u) => [
        u.code,
        u.complex_key,
        u.low_rise_type,
        u.stories,
        u.finish_level,
        u.lot_position,
        u.living_area,
      ]),
    ).toEqual(GOOD_UNITS.map((x) => [...x]));
    for (const u of units.rows)
      expect(u.property_sub_type, u.code).toBe(SUB_TYPE[u.low_rise_type!]);
    const aliases = await o.query(
      `select a.value from catalog_aliases a join catalog_units u on u.unit_key = a.object_key
        where a.kind = 'ma_goc' and u.subdivision_key = $1 order by 1`,
      [GOOD_PROJECT],
    );
    expect(aliases.rows.map((r) => (r as { value: string }).value)).toEqual(
      GOOD_UNITS.map((x) => `${GOOD_PROJECT}/${x[0]}`),
    );

    const before = await catalogState(o);
    const second = runCommand(w.db, dir);
    expect(second.code, second.out).toBe(0);
    expect(second.out).toContain("nap-danh-muc: xong — thêm 0 căn, giữ nguyên 0, khớp 0");
    expect(await catalogState(o)).toEqual(before);
    expect(await loadCatalogDir(o, dir)).toEqual({ loaded: 0, kept: 0 });
    expect(await catalogState(o)).toEqual(before);
  });

  it("nap danh muc: the API role reads the loaded units but cannot write the catalog", async () => {
    const w = await freshWorld("chi_doc");
    await loadCatalogDir(w.db.owner, catalogDir({ "khu.json": fixture("dung-hai-phan-khu") }));
    const read = await asPerson(w, "CA", w.A, (c) =>
      c.query("select count(*)::int as n from catalog_units where floor is null"),
    );
    expect(read.rows[0]).toEqual({ n: 6 });
    await expect(
      withCompany(w.pool, { userId: w.id.CA, companyId: w.A }, (c) =>
        c.query(
          `insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number,
             property_type, property_sub_type)
           select 'unt_' || repeat('A', 26), 'urn:onehub:upi:thu-api', subdivision_key, building_key, building_name,
                  '99', 'Residential', 'Townhouse'
             from catalog_units limit 1`,
        ),
      ),
    ).rejects.toThrow(/permission denied/);
  });

  it("nap danh muc: one refused file refuses the whole folder before any query; the command exits non-zero and the catalog keeps every row", async () => {
    const w = await freshWorld("tu_choi");
    const o = w.db.owner;
    await loadCatalogDir(o, catalogDir({ "khu.json": fixture("dung-hai-phan-khu") }));
    const before = await catalogState(o);
    const dir = catalogDir({
      "a-moi.json": projectFile("khu-moi", { LK01: [unit("01")] }),
      "b-loai-la.json": fixture("loai-la"),
      "c-cot-la.json": fixture("cot-la"),
    });

    const queries: string[] = [];
    const spy: Queryable = {
      query: async (text, values) => {
        queries.push(text);
        return o.query(text, values);
      },
    };
    const refused = await loadCatalogDir(spy, dir).catch((err: unknown) => err);
    expect(refused).toBeInstanceOf(await catalogRefused());
    expect((refused as CatalogRefused).refusals).toEqual([
      { file: "b-loai-la.json", at: "rows[0].units[1]", reason: "unknown low-rise type" },
      { file: "c-cot-la.json", at: "rows[0].units[0].phone", reason: "column not allowed" },
      { file: "c-cot-la.json", at: "rows[0].units[0].ownerName", reason: "column not allowed" },
    ]);
    expect(queries).toEqual([]);

    const r = runCommand(w.db, dir);
    expect(r.code).toBe(1);
    expect(r.out).toContain(
      "nap-danh-muc: từ chối b-loai-la.json rows[0].units[1]: unknown low-rise type",
    );
    expect(r.out).toContain(
      "nap-danh-muc: từ chối c-cot-la.json rows[0].units[0].phone: column not allowed",
    );
    expect(r.out).toContain("nap-danh-muc: từ chối 2 tệp — chưa ghi gì");
    expect(r.out).not.toContain("0900 000 001");
    expect(await catalogState(o)).toEqual(before);
  });

  it("nap danh muc: a second load whose file changed a unit's type and stories overwrites nothing and prints «đã có, giữ nguyên: N» (Review Focus 3)", async () => {
    const w = await freshWorld("giu_nguyen");
    const o = w.db.owner;
    const v1 = projectFile("khu-doi", { LK01: [unit("01"), unit("02"), unit("03")] });
    expect(await loadCatalogDir(o, catalogDir({ "khu.json": v1 }))).toEqual({ loaded: 3, kept: 0 });
    const before = await catalogState(o);
    const v2 = projectFile("khu-doi", {
      LK01: [unit("01", "Detached", 2), unit("02", "Shophouse", 5), unit("03")],
    });
    const dir = catalogDir({ "khu.json": v2 });

    const r = runCommand(w.db, dir);
    expect(r.code, r.out).toBe(0);
    expect(r.out).toContain("đã có, giữ nguyên: 2");
    expect(r.out).toContain("thêm 0 căn");
    expect(await catalogState(o)).toEqual(before);
    const kept = await o.query(
      "select unit_number, low_rise_type, stories from catalog_units where subdivision_key = 'khu-doi' order by 1",
    );
    expect(kept.rows).toEqual([
      { unit_number: "01", low_rise_type: "Attached", stories: 4 },
      { unit_number: "02", low_rise_type: "Attached", stories: 4 },
      { unit_number: "03", low_rise_type: "Attached", stories: 4 },
    ]);
    expect(await loadCatalogDir(o, dir)).toEqual({ loaded: 0, kept: 2 });
  });
});

// ---- E4: the MAU low-rise sample -------------------------------------------------------------------------------------

async function freshDb(suffix: string): Promise<ScratchDb> {
  const d = await scratchDb(suffix, undefined, { prefix: "thap_tang_mau" });
  dbs.push(d);
  return d;
}

/** Catalog projects that carry the MAU label, by name or slug. */
async function mauProjects(o: Queryable): Promise<string[]> {
  const r = await o.query(
    `select n.slug from catalog_nodes n
      where n.node_type = 'project' and (n.name like '[MAU]%' or n.slug like 'mau-%')
        and exists (select from catalog_units u where u.subdivision_key = n.slug and u.floor is null)
      order by n.slug`,
  );
  return (r.rows as { slug: string }[]).map((x) => x.slug);
}

/** Every catalog project that carries the MAU label, whatever units it has: what must never reach the deploy's path. */
async function anyMauProject(o: Queryable): Promise<string[]> {
  const r = await o.query(
    `select slug from catalog_nodes
      where node_type = 'project' and (name like '%[MAU]%' or slug like 'mau-%') order by slug`,
  );
  return (r.rows as { slug: string }[]).map((x) => x.slug);
}

const OPTS = { companyName: "[Sàn thử]", email: "dev@example.test", personName: "[Tên] Dev" };

describe("mau (E4)", () => {
  beforeEach(() => {
    pin = "no low-rise sample";
  });

  it("mau: the deploy's folder db/danh-muc makes no MAU project; the dev sample loader does", async () => {
    const d = await freshDb("duong_trien_khai");
    expect(lowRiseSampleFile().startsWith(join(ROOT, await defaultDir()))).toBe(false);
    await loadCatalogDir(d.owner, join(ROOT, await defaultDir()));
    expect(await mauProjects(d.owner), "sample on deploy path").toEqual([]);
    // The command itself, as the deploy's step runs it, on the same folder.
    const r = runCommand(d, join(ROOT, await defaultDir()));
    expect(r.code, r.out).toBe(0);
    expect(await anyMauProject(d.owner), "sample on deploy path").toEqual([]);

    await loadDevSample(d.owner, OPTS);
    expect(await anyMauProject(d.owner), "no low-rise sample").toContain("mau-thap-tang");
    expect(await mauProjects(d.owner), "no low-rise sample").toEqual(["mau-thap-tang"]);
  });

  it("mau: the sample has one MAU low-rise project with two complexes, several rows and all five types", async () => {
    const d = await freshDb("du_nam_loai");
    await loadDevSample(d.owner, OPTS);
    const [project] = await mauProjects(d.owner);
    expect(project, "no low-rise sample").toBeDefined();
    const r = await d.owner.query<{
      complexes: number;
      rows: number;
      types: string[];
      units: number;
      unlabelled: number;
    }>(
      `select (select count(*)::int from catalog_nodes where node_type = 'complex' and subdivision_slug = $1) as complexes,
              (select count(*)::int from catalog_buildings where subdivision_key = $1) as rows,
              (select array_agg(distinct low_rise_type order by low_rise_type) from catalog_units
                where subdivision_key = $1) as types,
              (select count(*)::int from catalog_units where subdivision_key = $1 and floor is null) as units,
              (select count(*)::int from catalog_units
                where subdivision_key = $1 and upi not like 'urn:onehub:upi:mau:%') as unlabelled`,
      [project],
    );
    const s = r.rows[0]!;
    expect(s.complexes).toBeGreaterThanOrEqual(2);
    expect(s.rows).toBeGreaterThanOrEqual(2);
    expect(s.types).toEqual(["Attached", "Detached", "Quad", "SemiDetached", "Shophouse"]);
    expect(s.units).toBeGreaterThan(0);
    expect(s.unlabelled).toBe(0);
  });

  it("mau: seedSampleInventory alone loads no low-rise project, and a second low-rise sample load adds no row", async () => {
    const d = await freshDb("chi_can_ho");
    const company = (
      await d.owner.query<{ id: string }>(
        "insert into companies (name) values ('[MAU] Sàn thử') returning id",
      )
    ).rows[0]!.id;
    await seedSampleInventory(d.owner, company);
    expect(await mauProjects(d.owner)).toEqual([]);
    const first = await seedLowRiseSample(d.owner);
    expect(first.loaded).toBeGreaterThan(0);
    const before = await catalogState(d.owner);
    expect(await seedLowRiseSample(d.owner)).toEqual({ loaded: 0, kept: 0 });
    expect(await catalogState(d.owner)).toEqual(before);
  });

  it("mau: the apartment sample keeps every unit and code of the copy taken before the change", async () => {
    const d = await freshDb("can_ho_giu");
    await loadDevSample(d.owner, OPTS);
    const r = await d.owner.query<{
      code: string;
      tower: string;
      floor: string;
      stack: string;
      area: number;
    }>(
      `select split_part(a.value, '/', 2) as code, u.building_name as tower, u.floor, u.stack,
              u.living_area::float8 as area
         from catalog_units u
         join catalog_aliases a on a.object_key = u.unit_key and a.kind = 'ma_goc' and a.source = 'MAU'
        where u.floor is not null`,
    );
    const byCode = (a: { code: string }, b: { code: string }) => a.code.localeCompare(b.code);
    const before = JSON.parse(fixture("can-ho-truoc")) as typeof r.rows;
    expect(before).toHaveLength(432);
    expect([...r.rows].sort(byCode)).toEqual([...before].sort(byCode));
  });
});

// ---- E6: «Gán dự án» through /api/v1/company-layer -----------------------------------------------------------------

const ORIGIN = "http://127.0.0.1:3492";
function req(url: string, method: string, body?: unknown, cookie?: string): Request {
  return new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

/** A world with projects khu-p and khu-q in the catalog, the company layer's handlers and a session per person. */
async function apiWorld(suffix: string) {
  const w = await freshWorld(suffix);
  await loadCatalogDir(
    w.db.owner,
    catalogDir({
      "p.json": projectFile("khu-p", { LK05: [unit("12"), unit("14")] }),
      "q.json": projectFile("khu-q", { LK05: [unit("12")] }),
    }),
  );
  const code = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-thap-tang", sender: code.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const h = createCompanyLayerHandlers({ door, withCompany });
  /** A session of `who` with `company` chosen. */
  const cookie = async (who: Person, company: string): Promise<string> => {
    const email = w.email[who];
    await auth.requestCode(req(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
    const mail = [...code.sent].reverse().find((m) => m.email === email);
    const otp = mail?.text.match(/\b\d{6}\b/)?.[0];
    const res = await auth.verifyCode(
      req(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code: otp }),
    );
    if (!res.ok) throw new Error(`sign-in of ${who} answered ${res.status}`);
    const c = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
    const json = (await res.json()) as { company: { id: string } | null };
    if (json.company?.id !== company) {
      const chosen = await auth.chooseCompany(
        req(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: company }, c),
      );
      if (!chosen.ok) throw new Error(`choosing the company of ${who} answered ${chosen.status}`);
    }
    return c;
  };
  const url = `${ORIGIN}/api/v1/company-layer/pending-units/assign`;
  const assign = async (who: Person, company: string, body: unknown) => {
    if (typeof h.assign !== "function") throw new Error("no assign-project route");
    return h.assign(req(url, "POST", body, await cookie(who, company)));
  };
  return { w, h, cookie, assign };
}

describe("gan du an (E6)", () => {
  beforeEach(() => {
    pin = "no assign-project route";
  });

  it("gan du an: ListAgent, TeamLead and CompanyAdmin assign a project through /api/v1; BuyerAgent gets 403 and nothing changes", async () => {
    const { w, assign } = await apiWorld("gan");
    const ids = [
      await pending(w, "LK09-01"),
      await pending(w, "LK09-02"),
      await pending(w, "LK09-03"),
    ];
    const other = await pending(w, "LK09-04");
    const tl = await pending(w, "LK09-05");
    const ca = await pending(w, "LK09-06");

    const la = await assign("LA", w.A, { ids, subdivisionKey: "khu-p" });
    expect(la.status).toBe(200);
    expect(await la.json()).toEqual({ assigned: 3, matched: 0, waiting: 3 });
    const set = await w.db.owner.query(
      "select id::text from company_pending_units where subdivision_key = 'khu-p' order by id",
    );
    expect(set.rows.map((r) => (r as { id: string }).id)).toEqual([...ids].sort());
    expect((await pendingRow(w, other)).subdivision_key).toBeNull();

    expect((await assign("TL", w.A, { ids: [tl], subdivisionKey: "khu-q" })).status).toBe(200);
    expect((await assign("CA", w.A, { ids: [ca], subdivisionKey: "khu-q" })).status).toBe(200);
    expect((await pendingRow(w, tl)).subdivision_key).toBe("khu-q");
    expect((await pendingRow(w, ca)).subdivision_key).toBe("khu-q");

    const ba = await assign("BA", w.A, { ids: [other], subdivisionKey: "khu-p" });
    expect(ba.status).toBe(403);
    expect((await pendingRow(w, other)).subdivision_key).toBeNull();

    const unknown = await assign("LA", w.A, { ids: [other], subdivisionKey: "khu-khong-co" });
    expect(unknown.status).toBe(422);
    expect((await pendingRow(w, other)).subdivision_key).toBeNull();

    // A complex is a real catalog node but not a project: since migration 047 the door, not a column, refuses it.
    const complex = await assign("LA", w.A, { ids: [other], subdivisionKey: "khu-p-pk" });
    expect(complex.status).toBe(422);
    expect((await pendingRow(w, other)).subdivision_key).toBeNull();
  });

  it("gan du an: company B neither assigns nor reads the project of company A's pending units", async () => {
    const { w, h, cookie, assign } = await apiWorld("hai_san");
    const mine = await pending(w, "LK09-01", { project: "khu-p" });

    const fromB = await assign("Y", w.B, { ids: [mine], subdivisionKey: "khu-q" });
    expect([200, 404]).toContain(fromB.status);
    if (fromB.status === 200) expect(await fromB.json()).toMatchObject({ assigned: 0, matched: 0 });
    expect((await pendingRow(w, mine)).subdivision_key).toBe("khu-p");

    const layer = await h.read(
      req(`${ORIGIN}/api/v1/company-layer`, "GET", undefined, await cookie("Y", w.B)),
    );
    expect(layer.status).toBe(200);
    const body = (await layer.json()) as { pendingUnits: { id: string }[] };
    expect(body.pendingUnits.map((p) => p.id)).not.toContain(mine);
    const seen = await asPerson(w, "Y", w.B, (c) =>
      c.query("select subdivision_key from company_pending_units"),
    );
    expect(seen.rows).toEqual([]);

    const table = await w.db.owner.query(
      `select c.relrowsecurity, c.relforcerowsecurity,
              (select count(*)::int from information_schema.columns
                where table_name = 'company_pending_units' and column_name in ('company_id', 'subdivision_key')) as cols
         from pg_class c where c.relname = 'company_pending_units'`,
    );
    expect(table.rows[0]).toEqual({ relrowsecurity: true, relforcerowsecurity: true, cols: 2 });
  });

  it("gan du an: ids already matched, retired or of another company change no row, and a matched row is never re-pointed (Review Focus 4)", async () => {
    const { w } = await apiWorld("mot_lan");
    const pKey = await unitKeyOf(w.db.owner, "khu-p", "LK05-12");
    const matched = await pending(w, "LK05-12", { project: "khu-p", unitKey: pKey });
    const retired = await pending(w, "LK05-14", { retired: true });
    const theirs = await pending(w, "LK05-12", { company: w.B });
    const before = await Promise.all([matched, retired, theirs].map((id) => pendingRow(w, id)));

    const r = await assignPendingUnitProject(runAs(w, "CA"), {
      ids: [matched, retired, theirs],
      subdivisionKey: "khu-q",
    });
    expect(r).toEqual({ assigned: 0, matched: 0, waiting: 0 });
    expect(await Promise.all([matched, retired, theirs].map((id) => pendingRow(w, id)))).toEqual(
      before,
    );
    expect((await pendingRow(w, matched)).unit_key).toBe(pKey);
  });
});

// ---- E7: pending units with a project match by themselves --------------------------------------------------------

/** A world whose catalog has LK05-12 in khu-p and khu-q, DL02-07 and LK07-01 in khu-p only. */
async function matchWorld(suffix: string) {
  const w = await freshWorld(suffix);
  const p = {
    LK05: [unit("12"), unit("14")],
    DL02: [unit("07", "Detached", 3)],
    LK07: [unit("01")],
  };
  await loadCatalogDir(
    w.db.owner,
    catalogDir({
      "p.json": projectFile("khu-p", p),
      "q.json": projectFile("khu-q", { LK05: [unit("12")] }),
    }),
  );
  /** Loads khu-p again with more rows: the later catalog file. */
  const growP = (rows: Record<string, FileUnit[]>) =>
    loadCatalogDir(w.db.owner, catalogDir({ "p.json": projectFile("khu-p", { ...p, ...rows }) }));
  return { w, growP };
}

const HEADERS = ["Mã căn", "Block", "DT"];

/**
 * Imports one listing of code `code` with an empty tower cell through the real import handlers (row 11), as the list
 * agent of A, choosing a pending unit for the code. Returns the listing's id.
 */
async function importPending(w: World, code: string): Promise<string> {
  const { imports, cookie } = await importDoor(w);
  const rows = [[code, "", "80"]];
  const choices = {
    ...NO_CHOICES,
    columns: { 1: { target: { standard: "Unit.buildingName" } } },
    units: { [code.toLowerCase()]: { pending: true } },
  };
  const preview = await imports.preview(
    req(`${ORIGIN}/api/v1/imports/preview`, "POST", { headers: HEADERS, rows, choices }, cookie),
  );
  expect(preview.status).toBe(200);
  const p = (await preview.json()) as { counts: Record<string, number>; createCount: number };
  const opened = await imports.open(
    req(
      `${ORIGIN}/api/v1/imports`,
      "POST",
      {
        headers: HEADERS,
        rows,
        choices,
        fileName: "bang-hang.xlsx",
        sheetName: "Sheet1",
        expected: { ...p.counts, createCount: p.createCount },
      },
      cookie,
    ),
  );
  expect(opened.status).toBe(201);
  const id = ((await opened.json()) as { id: string }).id;
  const batch = await imports.batch(
    req(
      `${ORIGIN}/api/v1/imports/${id}/batches`,
      "POST",
      { headers: HEADERS, rows, choices, batchNo: 0, rowOffset: 0, last: true },
      cookie,
    ),
    id,
  );
  expect(batch.status).toBe(200);
  return listingIdOf(id, 0);
}

/** The import handlers with the list agent of A signed in; one sign-in per world, however many files it imports. */
const importDoors = new WeakMap<World, ReturnType<typeof openImportDoor>>();
function importDoor(w: World): ReturnType<typeof openImportDoor> {
  const open = importDoors.get(w) ?? openImportDoor(w);
  importDoors.set(w, open);
  return open;
}
async function openImportDoor(w: World) {
  const mail = captureSender();
  const deps: LoginDeps = {
    pool: w.pool,
    secret: "test-secret-thap-tang-nhap",
    sender: mail.sender,
  };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const email = w.email.LA;
  await auth.requestCode(req(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
  const otp = [...mail.sent]
    .reverse()
    .find((m) => m.email === email)
    ?.text.match(/\b\d{6}\b/)?.[0];
  const signed = await auth.verifyCode(
    req(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code: otp }),
  );
  expect(signed.ok).toBe(true);
  const cookie = (signed.headers.get("set-cookie") ?? "").split(";")[0]!;
  return { imports: keepingAll(createImportsHandlers({ door, withCompany })), cookie };
}

/** The catalog unit an imported listing stands on, null when it stands on none. */
async function unitOfListing(w: World, listingId: string): Promise<string | null> {
  const r = await w.db.owner.query<{ unit_key: string }>(
    "select u.unit_key from listing_units l join catalog_units u on u.upi = l.upi where l.listing_id = $1",
    [listingId],
  );
  return r.rows[0]?.unit_key ?? null;
}

/** Two rows named `row` in one project, each with a unit `number`: one code, two units. Written as the owner. */
async function twinUnits(o: Queryable, project: string, row: string, number: string) {
  for (const n of ["1", "2"]) {
    const tail = "0".repeat(25) + n;
    await o.query(
      `insert into catalog_buildings (building_key, subdivision_key, building_name, upi)
       values ($1, $2, $3, $4)`,
      [`bld_${tail}`, project, row, `urn:onehub:upi:thu:${project}-${row}-${n}`],
    );
    await o.query(
      `insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number,
                                  property_type, property_sub_type, low_rise_type)
       values ($1, $2, $3, $4, $5, $6, 'Residential', 'Townhouse', 'Attached')`,
      [
        `unt_${tail}`,
        `urn:onehub:upi:thu:${project}-${row}-${n}-${number}`,
        project,
        `bld_${tail}`,
        row,
        number,
      ],
    );
  }
}

async function pendingIdOf(w: World, code: string): Promise<string> {
  const r = await w.db.owner.query<{ id: string }>(
    "select id::text from company_pending_units where company_id = $1 and raw_code = $2 and retired_at is null",
    [w.A, code],
  );
  if (!r.rows[0]) throw new Error(`no pending unit ${code}`);
  return r.rows[0].id;
}

describe("tu khop (E7)", () => {
  beforeEach(() => {
    pin = "low-rise pending not matched";
  });

  it("tu khop (a): assigning the project matches a pending low-rise unit at once, nobody presses «Khớp với danh mục»", async () => {
    const { w } = await matchWorld("luc_gan");
    const id = await pending(w, "LK05-12");
    const catalog = await catalogState(w.db.owner);
    const r = await assignPendingUnitProject(runAs(w, "LA"), {
      ids: [id],
      subdivisionKey: "khu-p",
    });
    expect(r).toEqual({ assigned: 1, matched: 1, waiting: 0 });
    expect(await catalogState(w.db.owner), "the catalog changed").toEqual(catalog);
    const row = await pendingRow(w, id);
    expect(row.unit_key, "low-rise pending not matched").toBe(
      await unitKeyOf(w.db.owner, "khu-p", "LK05-12"),
    );
    expect(row.matched_at).not.toBeNull();
  });

  it("tu khop (b): a later import through /api/v1/imports matches a pending unit whose project was given before the catalog had it; a first import stays pending", async () => {
    const { w, growP } = await matchWorld("luc_nhap");
    const id = await pending(w, "LK06-03");
    expect(
      await assignPendingUnitProject(runAs(w, "LA"), { ids: [id], subdivisionKey: "khu-p" }),
    ).toEqual({ assigned: 1, matched: 0, waiting: 1 });
    await growP({ LK06: [unit("03")] });
    expect((await pendingRow(w, id)).unit_key).toBeNull();

    // The whole import: preview, open, the batch. Its listing stands on the catalog unit, not on the pending one.
    const catalog = await catalogState(w.db.owner);
    const key = await unitKeyOf(w.db.owner, "khu-p", "LK06-03");
    const listingId = await importPending(w, "LK06-03");
    expect(await pendingRow(w, id), "low-rise pending not matched").toMatchObject({
      unit_key: key,
      subdivision_key: "khu-p",
    });
    expect((await pendingRow(w, id)).matched_at).not.toBeNull();
    expect(await pendingIdOf(w, "LK06-03"), "a second pending unit").toBe(id);
    expect(await unitOfListing(w, listingId), "listing not on the catalog unit").toBe(key);
    const found = await lookupManyInCompany(runAs(w, "LA"), ["LK06-03"]);
    expect(found.get("LK06-03")).toEqual({ source: "pending", pendingId: id, unitKey: key });

    // A first import of a low-rise code the catalog has in one project only: a pending unit with no project, unmatched.
    await importPending(w, "LK07-01");
    const first = await pendingIdOf(w, "LK07-01");
    expect(await pendingRow(w, first), "first import stays pending").toMatchObject({
      unit_key: null,
      subdivision_key: null,
    });
    expect(await catalogState(w.db.owner), "the catalog changed").toEqual(catalog);
  });

  it("tu khop (b): an import matches only a unit that has a project: a pending apartment stays and the answer is the one of before, a low-rise unit matches even under an apartment's code", async () => {
    const { w } = await matchWorld("chi_co_du_an");
    const o = w.db.owner;
    for (const s of catalogLoadStatements(sampleCatalog())) await o.query(s.text, s.values);
    const { rows } = await o.query<{ object_key: string; value: string }>(
      `select min(object_key) as object_key, split_part(value, '/', 2) as value from catalog_aliases
        where kind = 'ma_goc' and object_key in (select unit_key from catalog_units where floor is not null)
        group by 2 having count(*) = 1 order by 2 limit 3`,
    );
    expect(rows, "the sample catalog has three apartments").toHaveLength(3);
    const [whole, short, shared] = rows as [AliasRow, AliasRow, AliasRow];
    // Two apartments that the catalog also names by a two-part code, the form of a low-rise one.
    for (const [unit, code] of [
      [short, "A1-01"],
      [shared, "LK05-14"],
    ] as const)
      await o.query(
        `insert into catalog_aliases (object_key, kind, value, source, first_seen)
         values ($1, 'ma_goc', $2, 'danh-muc/thu.json', now())`,
        [unit.object_key, `khu-ch/${code}`],
      );
    const waiting = [await pending(w, whole.value), await pending(w, "A1-01")];
    const lowRise = await pending(w, "LK05-14", { project: "khu-p" });

    const codes = [whole.value, "A1-01", "LK05-14"];
    const keys = [whole.object_key, short.object_key, shared.object_key];
    // The whole import of each code: its listing stands on the apartment, as before this row.
    for (const [i, code] of codes.entries())
      expect(await unitOfListing(w, await importPending(w, code)), code).toBe(keys[i]);
    for (const id of waiting)
      expect(await pendingRow(w, id), "pending apartment matched at import").toMatchObject({
        unit_key: null,
        matched_at: null,
      });
    // The control, in the same imports: the low-rise unit that has a project is matched inside it.
    expect((await pendingRow(w, lowRise)).unit_key, "low-rise pending not matched").toBe(
      await unitKeyOf(o, "khu-p", "LK05-14"),
    );
    // Counted on the two apartment codes: what each code's own lookup asks, and one read of the pending units.
    const asks = async (fn: (c: Parameters<typeof resolveUnitCode>[0]) => Promise<unknown>) => {
      let n = 0;
      await runAs(
        w,
        "LA",
      )((c) => fn({ query: (text, values) => ((n += 1), c.query(text, values as unknown[])) }));
      return n;
    };
    const own = await asks(async (c) => {
      for (const code of codes.slice(0, 2)) await resolveUnitCode(c, code);
    });
    expect(
      await asks((c) => lookupManyInCompany((fn) => fn(c as never), codes.slice(0, 2))),
      "queries of one lookup",
    ).toBe(own + 1);
    // The button still matches both apartments, as before.
    expect(await matchPendingUnits(runAs(w, "LA"))).toEqual({ matched: 2, waiting: 0 });
    expect((await pendingRow(w, waiting[0]!)).unit_key).toBe(whole.object_key);
    expect((await pendingRow(w, waiting[1]!)).unit_key).toBe(short.object_key);
  });

  it("tu khop (b): the units of one match are written at once, each found by the primary key under the row rules, at an import and at the button", async () => {
    const { w, growP } = await matchWorld("khoa_chinh");
    await growP({ LK06: [unit("01"), unit("02")] });
    // Many units of the company wait in the same project, so reading them all costs more than finding two by key.
    await w.db.owner.query(
      `insert into company_pending_units (company_id, raw_code, subdivision_key)
       select $1, 'CHO-' || i, 'khu-p' from generate_series(1, 3000) i`,
      [w.A],
    );
    await w.db.owner.query("analyze company_pending_units");
    // The plan of the product's own statement, as the API role.
    const plans: string[] = [];
    const watched: Parameters<typeof matchPendingUnits>[0] = (fn) =>
      runAs(
        w,
        "LA",
      )(async (c) => {
        await c.query("set local enable_seqscan = off");
        const query = async (text: string, values?: unknown[]) => {
          if (/^\s*update company_pending_units\b/.test(text))
            plans.push(
              JSON.stringify((await c.query(`explain (format json) ${text}`, values)).rows[0]),
            );
          return c.query(text, values);
        };
        return fn({ query } as never);
      });
    const byKey = (plan: string) =>
      expect(plan, "match write does not use the primary key").toMatch(
        /"Index Name":"company_pending_units_pkey"[^}]*"Index Cond":"\(id = /,
      );

    const atImport = [
      await pending(w, "LK05-12", { project: "khu-p" }),
      await pending(w, "LK05-14", { project: "khu-p" }),
    ];
    const found = await lookupManyInCompany(watched, ["LK05-12", "LK05-14"]);
    for (const [i, code] of ["LK05-12", "LK05-14"].entries()) {
      const key = await unitKeyOf(w.db.owner, "khu-p", code);
      expect((await pendingRow(w, atImport[i]!)).unit_key, code).toBe(key);
      expect(found.get(code)).toEqual({ source: "pending", pendingId: atImport[i], unitKey: key });
    }
    expect(plans, "writes of one import lookup").toHaveLength(1);
    byKey(plans[0]!);

    const atButton = [
      await pending(w, "LK06-01", { project: "khu-p" }),
      await pending(w, "LK06-02", { project: "khu-p" }),
    ];
    const some = { ids: atButton };
    expect(await matchPendingUnits(watched, some)).toEqual({ matched: 2, waiting: 0 });
    for (const [i, code] of ["LK06-01", "LK06-02"].entries())
      expect((await pendingRow(w, atButton[i]!)).unit_key, code).toBe(
        await unitKeyOf(w.db.owner, "khu-p", code),
      );
    expect(plans, "writes of one match").toHaveLength(2);
    byKey(plans[1]!);
  });

  it("tu khop (b): a unit another person matches or retires in the middle of a match keeps what they wrote and is not told as matched", async () => {
    const { w, growP } = await matchWorld("giua_chung");
    await growP({ LK06: [unit("01"), unit("02"), unit("03")] });
    const theirs = await unitKeyOf(w.db.owner, "khu-q", "LK05-12");
    let writes = 0;
    /** Runs a match in which, right before the product writes, another person matches one unit and retires another. */
    const disturbed =
      (taken: string, gone: string): Parameters<typeof matchPendingUnits>[0] =>
      (fn) =>
        runAs(
          w,
          "LA",
        )((c) => {
          const query = async (text: string, values?: unknown[]) => {
            if (/^\s*update company_pending_units\b/.test(text)) {
              writes += 1;
              await w.db.owner.query(
                "update company_pending_units set unit_key = $2, matched_at = now() where id = $1",
                [taken, theirs],
              );
              await w.db.owner.query(
                "update company_pending_units set retired_at = now() where id = $1",
                [gone],
              );
            }
            return c.query(text, values);
          };
          return fn({ query } as never);
        });
    const three = async () => [
      await pending(w, "LK06-01", { project: "khu-p" }),
      await pending(w, "LK06-02", { project: "khu-p" }),
      await pending(w, "LK06-03", { project: "khu-p" }),
    ];
    const key = await unitKeyOf(w.db.owner, "khu-p", "LK06-03");
    const check = async ([taken, gone, free]: string[]) => {
      expect((await pendingRow(w, taken!)).unit_key, "another person's match overwritten").toBe(
        theirs,
      );
      expect((await pendingRow(w, gone!)).unit_key, "a retired unit matched").toBeNull();
      expect((await pendingRow(w, free!)).unit_key).toBe(key);
    };

    const atImport = await three();
    const found = await lookupManyInCompany(disturbed(atImport[0]!, atImport[1]!), [
      "LK06-01",
      "LK06-02",
      "LK06-03",
    ]);
    expect(writes, "writes of one import lookup").toBe(1);
    await check(atImport);
    expect(
      ["LK06-01", "LK06-02", "LK06-03"].map((c) => found.get(c)),
      "told as matched",
    ).toEqual([
      { source: "pending", pendingId: atImport[0], unitKey: null },
      { source: "pending", pendingId: atImport[1], unitKey: null },
      { source: "pending", pendingId: atImport[2], unitKey: key },
    ]);

    await w.db.owner.query("update company_pending_units set retired_at = now()");
    const atButton = await three();
    expect(
      await matchPendingUnits(disturbed(atButton[0]!, atButton[1]!)),
      "told as matched",
    ).toEqual({ matched: 1, waiting: 2 });
    expect(writes, "writes of one match").toBe(2);
    await check(atButton);
  });

  it("tu khop (c): a pending unit with a project waits while the catalog lacks it, and matches after a catalog load; a second pass matches nothing", async () => {
    const { w, growP } = await matchWorld("sau_nap");
    const id = await pending(w, "LK08-02", { project: "khu-p" });
    expect(await matchPendingUnits(runAs(w, "LA"))).toMatchObject({ matched: 0 });
    expect((await pendingRow(w, id)).unit_key).toBeNull();

    expect(await growP({ LK08: [unit("02")] })).toEqual({ loaded: 1, kept: 0 });
    const catalog = await catalogState(w.db.owner);
    const pass = await matchAfterCatalogLoad(w.pool, w.db.owner);
    expect(pass).toEqual({ companies: 1, matched: 1, skipped: [] });
    expect(await catalogState(w.db.owner), "the catalog changed").toEqual(catalog);
    expect((await pendingRow(w, id)).unit_key, "low-rise pending not matched").toBe(
      await unitKeyOf(w.db.owner, "khu-p", "LK08-02"),
    );

    expect(await growP({ LK08: [unit("02")] })).toEqual({ loaded: 0, kept: 0 });
    expect(await matchAfterCatalogLoad(w.pool, w.db.owner)).toEqual({
      companies: 0,
      matched: 0,
      skipped: [],
    });
  });

  it("tu khop (c): the command matches after its load, through the login role", async () => {
    const { w } = await matchWorld("lenh");
    const id = await pending(w, "LK08-05", { project: "khu-p" });
    const dir = catalogDir({
      "p.json": projectFile("khu-p", {
        LK05: [unit("12"), unit("14")],
        DL02: [unit("07", "Detached", 3)],
        LK07: [unit("01")],
        LK08: [unit("05")],
      }),
    });
    const r = runCommand(w.db, dir);
    expect(r.code, r.out).toBe(0);
    expect(r.out).toContain("nap-danh-muc: khớp 1 căn chờ ở 1 sàn");
    expect((await pendingRow(w, id)).unit_key, "low-rise pending not matched").toBe(
      await unitKeyOf(w.db.owner, "khu-p", "LK08-05"),
    );
    const again = runCommand(w.db, dir);
    expect(again.out).toContain("nap-danh-muc: xong — thêm 0 căn, giữ nguyên 0, khớp 0");
  });

  it("tu khop (d): none or several stay pending; without a project a pending unit never matches, even when one project alone has the code", async () => {
    const { w, growP } = await matchWorld("khong_du_an");
    const none = await pending(w, "LK05-99", { project: "khu-p" });
    const several = await pending(w, "LK05-12");
    const single = await pending(w, "DL02-07");
    // One code on two units inside the known project: the product never picks one.
    await twinUnits(w.db.owner, "khu-p", "LK09", "01");
    const twins = await pending(w, "LK09-01", { project: "khu-p" });
    const catalog = await catalogState(w.db.owner);

    expect(await matchPendingUnits(runAs(w, "LA"))).toMatchObject({ matched: 0 });
    await lookupManyInCompany(runAs(w, "LA"), ["LK05-99", "LK05-12", "DL02-07", "LK09-01"]);
    // A whole import of each code that has no project: its listing waits on the same pending unit.
    for (const [code, id] of [
      ["LK05-12", several],
      ["DL02-07", single],
    ] as const) {
      const listingId = await importPending(w, code);
      expect(await pendingIdOf(w, code), "a second pending unit").toBe(id);
      expect(await unitOfListing(w, listingId), "matched without project").toBeNull();
      expect((await pendingRow(w, id)).unit_key, "matched without project").toBeNull();
    }
    await growP({});
    await matchAfterCatalogLoad(w.pool, w.db.owner);
    expect(await catalogState(w.db.owner), "the catalog changed").toEqual(catalog);
    expect((await pendingRow(w, none)).unit_key).toBeNull();
    expect((await pendingRow(w, several)).unit_key).toBeNull();
    expect((await pendingRow(w, twins)).unit_key, "matched one of two units").toBeNull();
    expect((await pendingRow(w, single)).unit_key, "matched without project").toBeNull();

    // Control: the same unit with its project matches at once.
    const r = await assignPendingUnitProject(runAs(w, "LA"), {
      ids: [single],
      subdivisionKey: "khu-p",
    });
    expect(r).toMatchObject({ matched: 1 });
    expect((await pendingRow(w, single)).unit_key).toBe(
      await unitKeyOf(w.db.owner, "khu-p", "DL02-07"),
    );
  });

  it("tu khop (d): a unit with a project matches nothing of another project, and a row named outside the two-part form matches in its own project alone", async () => {
    const { w, growP } = await matchWorld("trong_du_an");
    const o = w.db.owner;
    await growP({ "BT.05": [unit("12")] });
    for (const s of catalogLoadStatements(sampleCatalog())) await o.query(s.text, s.values);
    const { rows } = await o.query<{ unit_key: string; project: string; code: string }>(
      `select u.unit_key, u.subdivision_key as project, split_part(a.value, '/', 2) as code
         from catalog_units u join catalog_aliases a on a.object_key = u.unit_key and a.kind = 'ma_goc'
        where u.floor is not null order by 3 limit 1`,
    );
    const apartment = rows[0]!;
    const assign = (id: string, subdivisionKey: string) =>
      assignPendingUnitProject(runAs(w, "LA"), { ids: [id], subdivisionKey });

    const theirs = await pending(w, apartment.code);
    expect(await assign(theirs, "khu-p"), "matched in another project").toEqual({
      assigned: 1,
      matched: 0,
      waiting: 1,
    });
    expect((await pendingRow(w, theirs)).unit_key, "matched in another project").toBeNull();
    // The control: its own project finds it.
    expect(await assign(theirs, apartment.project)).toEqual({
      assigned: 1,
      matched: 1,
      waiting: 0,
    });
    expect((await pendingRow(w, theirs)).unit_key).toBe(apartment.unit_key);

    const dotted = await pending(w, "BT.05-12");
    expect(await matchPendingUnits(runAs(w, "LA")), "matched without project").toEqual({
      matched: 0,
      waiting: 1,
    });
    expect(await assign(dotted, "khu-p"), "low-rise pending not matched").toEqual({
      assigned: 1,
      matched: 1,
      waiting: 0,
    });
    expect((await pendingRow(w, dotted)).unit_key).toBe(await unitKeyOf(o, "khu-p", "BT.05-12"));
  });

  it("tu khop (e): the inventory row of a matched low-rise unit carries the catalog's project, complex and row; the catalog keeps every row", async () => {
    const { w } = await matchWorld("bang_hang");
    const catalog = await catalogState(w.db.owner);
    const listingId = await importPending(w, "LK07-01");
    const id = await pendingIdOf(w, "LK07-01");
    await assignPendingUnitProject(runAs(w, "LA"), { ids: [id], subdivisionKey: "khu-p" });
    expect((await pendingRow(w, id)).unit_key, "low-rise pending not matched").not.toBeNull();

    const read = await asPerson(w, "LA", w.A, (c) => readInventory(c, w.id.LA));
    const upi = read.listingUnits.find((x) => x.listingId === listingId)!.upi;
    const shown = read.units.find((u) => u.upi === upi)!;
    expect(shown.subdivisionName).toBe("[Khu thử] khu-p");
    expect(shown.complexName).toBe("[Phân khu thử] khu-p");
    expect(shown.buildingName).toBe("LK07");
    // What the grid draws its row from is the listing itself.
    expect([...read.current, ...read.earlier].find((l) => l.id === listingId)).toMatchObject({
      subdivisionName: "[Khu thử] khu-p",
      complexName: "[Phân khu thử] khu-p",
      buildingName: "LK07",
    });
    expect(await catalogState(w.db.owner)).toEqual(catalog);
  });

  it("tu khop: a company with no CompanyAdmin is skipped by the pass after a load, the others still match (Review Focus 1)", async () => {
    const { w, growP } = await matchWorld("khong_quan_tri");
    const o = w.db.owner;
    const company = async (name: string) =>
      (
        await o.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
          name,
        ])
      ).rows[0]!.id;
    const C = await company("[Sàn C]");
    const D = await company("[Sàn D]");
    await o.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{ListAgent}')",
      [C, w.id.LA],
    );
    const inA = await pending(w, "LK08-07", { project: "khu-p" });
    const inC = await pending(w, "LK08-07", { company: C, project: "khu-p" });
    const inD = await pending(w, "LK08-07", { company: D, project: "khu-p" });
    await growP({ LK08: [unit("07")] });

    const pass = await matchAfterCatalogLoad(w.pool, o);
    expect(pass.companies).toBe(1);
    expect(pass.matched).toBe(1);
    expect([...pass.skipped].sort()).toEqual([C, D].sort());
    expect((await pendingRow(w, inA)).unit_key).not.toBeNull();
    expect((await pendingRow(w, inC)).unit_key).toBeNull();
    expect((await pendingRow(w, inD)).unit_key).toBeNull();
  });

  it("tu khop: the pass after a load never acts as a locked admin: the next admin matches, a company with only a locked one is skipped", async () => {
    const { w, growP } = await matchWorld("quan_tri_khoa");
    const o = w.db.owner;
    // Company B's earliest admin is locked and another works; company E's only admin is locked.
    const E = (
      await o.query<{ id: string }>(
        "insert into companies (name) values ('[Sàn E]') returning id::text",
      )
    ).rows[0]!.id;
    await o.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{CompanyAdmin}')",
      [E, w.id.LA],
    );
    await o.query(
      `insert into company_members (company_id, user_id, name, roles, created_at)
       values ($1, $2, '[Tên]', '{CompanyAdmin}', now() + interval '1 hour')`,
      [w.B, w.id.TL],
    );
    await o.query(
      `update company_members set locked_at = now(), locked_by = $3
        where 'CompanyAdmin' = any (roles) and (company_id = $1 or (company_id = $2 and user_id <> $3))`,
      [E, w.B, w.id.TL],
    );
    const inB = await pending(w, "LK08-07", { company: w.B, project: "khu-p" });
    const inE = await pending(w, "LK08-07", { company: E, project: "khu-p" });
    await growP({ LK08: [unit("07")] });

    const pass = await matchAfterCatalogLoad(w.pool, o);
    expect(pass.matched).toBe(1);
    expect(pass.skipped).toEqual([E]);
    expect((await pendingRow(w, inB)).unit_key).not.toBeNull();
    expect((await pendingRow(w, inE)).unit_key).toBeNull();
  });

  it("tu khop: an apartment with no floor is still found by its codes alone; a low-rise unit with no low-rise type is not", async () => {
    const { w } = await matchWorld("thieu_tang");
    const o = w.db.owner;
    for (const st of catalogLoadStatements(sampleCatalog())) await o.query(st.text, st.values);
    const ownCode = (unitKey: string, code: string) =>
      o.query(
        "insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', $3)",
        [w.A, unitKey, code],
      );
    const apartment = (
      await o.query<{ unit_key: string; code: string }>(
        `select u.unit_key, split_part(a.value, '/', 2) as code
           from catalog_units u join catalog_aliases a on a.object_key = u.unit_key and a.kind = 'ma_goc'
          where u.property_sub_type = 'Condominium'
            and (select count(*) from catalog_aliases b
                  where b.kind = 'ma_goc' and split_part(b.value, '/', 2) = split_part(a.value, '/', 2)) = 1
          order by u.unit_key limit 1`,
      )
    ).rows[0]!;
    await ownCode(apartment.unit_key, "RIENG CAN HO");
    await o.query("update catalog_units set floor = null where unit_key = $1", [
      apartment.unit_key,
    ]);
    expect((await resolveUnitCode(o, apartment.code)).unitKeys).toEqual([apartment.unit_key]);
    expect((await resolveUnitCode(o, "RIENG CAN HO")).unitKeys).toEqual([apartment.unit_key]);

    const house = (await unitKeyOf(o, "khu-p", "DL02-07"))!;
    await ownCode(house, "RIENG NHA PHO");
    await o.query("update catalog_units set low_rise_type = null where unit_key = $1", [house]);
    expect((await resolveUnitCode(o, "DL02-07")).unitKeys).toEqual([]);
    expect((await resolveUnitCode(o, "RIENG NHA PHO")).unitKeys).toEqual([]);
    // Control: inside its project both codes find it, and so do the row and the number once its original code is gone.
    const inP = { project: "khu-p" };
    expect((await resolveUnitCode(o, "DL02-07", inP)).unitKeys).toEqual([house]);
    expect((await resolveUnitCode(o, "RIENG NHA PHO", inP)).unitKeys).toEqual([house]);
    await o.query("update catalog_aliases set retired_at = now() where object_key = $1", [house]);
    expect(await resolveUnitCode(o, "DL02-07", inP)).toEqual({
      source: "reader",
      unitKeys: [house],
    });
  });

  it("tu khop: a BuyerAgent's import lookup changes no row and raises no error; the unit still shows as pending (Review Focus 2)", async () => {
    const { w } = await matchWorld("dau_khach");
    const id = await pending(w, "LK05-14", { project: "khu-p" });

    const asBuyer = await lookupManyInCompany(runAs(w, "BA"), ["LK05-14"]);
    expect(asBuyer.get("LK05-14")).toEqual({ source: "pending", pendingId: id, unitKey: null });
    expect((await pendingRow(w, id)).unit_key).toBeNull();
    const layer = await readLayer(runAs(w, "BA"));
    expect(layer.pendingUnits.find((p) => p.id === id)?.unitKey).toBeNull();

    // Control: the list agent's lookup matches it.
    await lookupManyInCompany(runAs(w, "LA"), ["LK05-14"]);
    expect((await pendingRow(w, id)).unit_key).toBe(
      await unitKeyOf(w.db.owner, "khu-p", "LK05-14"),
    );
  });
});

// ---- E8: the isolation suite holds the project column -------------------------------------------------------------

/** The lines db/tests/cach-ly.sql prints for one case on a scratch database, run as db/scripts/cach-ly.sh runs it. */
function isolationLines(db: ScratchDb, name: string): string[] {
  const r = spawnSync(
    "bash",
    ["-c", 'source db/scripts/psql.sh && pg_psql -d "$0" -X -q -o /dev/null 2>&1', db.name],
    {
      cwd: ROOT,
      encoding: "utf8",
      input: readFileSync(join(ROOT, "db", "tests", "cach-ly.sql"), "utf8"),
    },
  );
  if (r.status !== 0) throw new Error(`cach-ly.sql did not run: ${r.stdout}${r.stderr}`);
  return r.stdout
    .split("\n")
    .map((l) => /(?:NOTICE|ERROR): {2}((?:ok|HỎNG) .*)$/.exec(l)?.[1] ?? "")
    .filter((l) => l.split(/[ :]/)[1] === name);
}

describe("the isolation suite and the project of a pending unit", () => {
  const CASE = "lop-rieng-theo-san";

  it("isolation suite: green on the migrated database, red with the column named when the table loses its row rule", async () => {
    const clean = await scratchDb("thap_tang_cach_ly_lanh");
    dbs.push(clean);
    expect(isolationLines(clean, CASE)).toEqual([expect.stringMatching(/^ok lop-rieng-theo-san/)]);

    const broken = await scratchDb("thap_tang_cach_ly_pha");
    dbs.push(broken);
    await broken.owner.query("alter table company_pending_units disable row level security");
    expect(isolationLines(broken, CASE)).toEqual([
      `HỎNG ${CASE}: column readable across companies — company_pending_units.subdivision_key`,
    ]);
  });
});
