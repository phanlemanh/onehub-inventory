// Row NT-G (thap-tang-danh-muc-bang-hang, AC-1, AC-7, Hỏi-7): loads the public catalog files of db/danh-muc/ into the
// shared catalog, then matches the companies' waiting pending units that have a project.
//
// 1. Every `*.json` of the folder is read by readCatalogFile (src/modules/catalog/catalog-file.ts) BEFORE any
//    connection: one refused file refuses them all, each fault printed with its file, path and reason, exit 1, nothing
//    written. Then one transaction under the table owner writes every file with load-sql.ts.
// 2. Keys are minted once (rule prefixed-keys): a building or unit already in the catalog keeps its key, found by its
//    UPI, so a second load adds no row. A unit already there whose attributes in the file differ is never overwritten;
//    the command counts it («đã có, giữ nguyên: N», Review Focus 3), and names it when the file puts it in another row,
//    or in none (row DT-9). A UPI joins the project and the code by a dash, so two projects can give one UPI: a unit
//    whose UPI is already another project's refuses the whole load.
//    Before any of it (row DT-11): a file that would make a second project of a name VNRE already has is left out, the
//    command says its name and the key to use, and the rest load. That file's units are not looked at any more.
// 3. After the commit matchAfterCatalogLoad matches each company's live,
//    unmatched pending units that have a project, through the door, withCompany, on the app's login role, as that
//    company's earliest CompanyAdmin member. The owner connection only reads which companies have such units; it never
//    writes a company row (SP-1). A company with no CompanyAdmin is skipped, one line each. A match pass that cannot run
//    (the login role not signing in yet, e.g. during a password rotation) is one line and does not undo the load: the
//    next load, the next import lookup or the «Khớp với danh mục» button matches those units.
//
// Connections, never printed, by the one rule of dich-ghi.ts: MIGRATE_DATABASE_URL (owner) with DATABASE_URL (the app's
// login role), or on a lane DB=<db> with DB_PORT (owner postgres, login quy_hang_login, after `make db-login`). A run
// that names both, or a hosted run with only the owner, is refused before any connection. Exit 0 loaded, 1 refused or load failed,
// 2 usage, 3 loaded without the files left out.
//
//   make nap-danh-muc DB=onehub_dev                       (DB_PORT, default 5560)
//   MIGRATE_DATABASE_URL=… DATABASE_URL=… npx tsx --conditions=react-server db/scripts/nap-danh-muc.ts [dir]
import { randomBytes } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import pg from "pg";

import { readCatalogFile, type CatalogKeyMint } from "../../src/modules/catalog/catalog-file";
import { mintKey } from "../../src/modules/catalog/keys";
import { catalogLoadStatements } from "../../src/modules/catalog/load-sql";
import { repeatedNames } from "../../src/modules/catalog/project-sources";
import type { SampleCatalog } from "../../src/modules/catalog/sample";
import { projectNameKey } from "../../src/modules/company-config/project-names";
import type { DbPool } from "../../src/modules/identity/with-company";

import { writeTarget, type WriteTarget } from "./dich-ghi";

/** Exit code of a load that left a file out; the deploy step (tools/deploy/len-ban.mjs) goes on after it. */
const LEFT_OUT = 3;
/** The folder `make nap-danh-muc` and the deploy step read; the MAU sample is never in it. */
export const DEFAULT_DIR = "db/danh-muc";
/** Source of the original codes of a catalog file: `danh-muc/<file name>`, the same on every machine and folder. */
export const sourceOf = (file: string): string => `danh-muc/${basename(file)}`;

/** What the load needs of a connection: node-postgres' query. */
export interface Queryable {
  query(text: string, values?: unknown[]): Promise<{ rows: unknown[]; rowCount?: number | null }>;
}

export interface CatalogRefusal {
  file: string;
  at: string;
  reason: string;
}

/** Thrown before any query when one file or more of the folder is refused; names every fault. */
export class CatalogRefused extends Error {
  constructor(readonly refusals: readonly CatalogRefusal[]) {
    super(`refused ${new Set(refusals.map((r) => r.file)).size} catalog file(s)`);
    this.name = "CatalogRefused";
  }
}

export interface CatalogRead {
  file: string;
  catalog: SampleCatalog;
}

export interface CatalogWrite {
  /** Catalog units this load added. */
  loaded: number;
  /** Units already in the catalog whose attributes in the file differ: kept as they are. */
  kept: number;
  /** Row DT-9: the original codes of the kept units the file puts in another row, or in none; absent when none. */
  differentRow?: string[];
  /** Row DT-11: the files left out, each with its project's name and the keys VNRE's projects of that name have. */
  leftOut?: { file: string; name: string; use: string[] }[];
}

/** Thrown by the load when a unit of the file has the UPI of a unit of another project; nothing of the load stays. */
export class UnitOfAnotherProject extends Error {
  constructor(
    readonly upi: string,
    readonly inCatalog: string,
    readonly inFile: string,
  ) {
    super(`khoá căn ${upi} đã thuộc dự án ${inCatalog}, tệp lại ghi cho dự án ${inFile}`);
    this.name = "UnitOfAnotherProject";
  }
}

/** A key mint of the real clock and crypto randomness: the load command's (rule prefixed-keys). */
export const realMint: CatalogKeyMint = (prefix) =>
  mintKey(prefix, Date.now(), [...randomBytes(16)]);

/** Reads every `*.json` of `dir`, in name order; throws CatalogRefused, naming every fault, when any file is refused. */
export function readCatalogDir(
  dir: string,
  opts: { mint?: CatalogKeyMint; firstSeen?: string } = {},
): CatalogRead[] {
  if (!existsSync(dir) || !statSync(dir).isDirectory())
    throw new Error(`không có thư mục danh mục ${dir}`);
  const mint = opts.mint ?? realMint;
  const firstSeen = opts.firstSeen ?? new Date().toISOString();
  const refusals: CatalogRefusal[] = [];
  const reads: CatalogRead[] = [];
  const files = readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort();
  for (const name of files) {
    let json: unknown;
    try {
      json = JSON.parse(readFileSync(join(dir, name), "utf8"));
    } catch {
      refusals.push({ file: name, at: "", reason: "not JSON" });
      continue;
    }
    const read = readCatalogFile(json, sourceOf(name), { mint, firstSeen });
    if (read.ok) reads.push({ file: name, catalog: read.catalog });
    else refusals.push(...read.errors.map((e) => ({ file: name, at: e.at, reason: e.reason })));
  }
  if (refusals.length) throw new CatalogRefused(refusals);
  return reads;
}

interface KnownUnit {
  upi: string;
  unit_key: string;
  subdivision_key: string;
  complex_key: string | null;
  building_key: string | null;
  living_area: number | null;
  stories: number | null;
  finish_level: string | null;
  lot_position: string | null;
  low_rise_type: string | null;
  property_sub_type: string;
}

/** The keys the catalog already holds for the UPIs of `c`, by the key the reader minted, and the units as stored. */
async function knownKeys(owner: Queryable, c: SampleCatalog) {
  const keyOf = new Map<string, string>();
  const buildings = await owner.query(
    "select upi, building_key from catalog_buildings where upi = any($1::text[])",
    [c.buildings.map((b) => b.upi)],
  );
  const buildingKey = new Map(
    (buildings.rows as { upi: string; building_key: string }[]).map((r) => [r.upi, r.building_key]),
  );
  for (const b of c.buildings) {
    const k = buildingKey.get(b.upi);
    if (k) keyOf.set(b.buildingKey, k);
  }
  const units = await owner.query(
    `select upi, unit_key, subdivision_key, complex_key, building_key, living_area::float8 as living_area, stories, finish_level, lot_position,
            low_rise_type, property_sub_type
       from catalog_units where upi = any($1::text[])`,
    [c.units.map((u) => u.upi)],
  );
  const unitOf = new Map((units.rows as KnownUnit[]).map((r) => [r.upi, r]));
  for (const u of c.units) {
    const was = unitOf.get(u.upi);
    if (!was) continue;
    if (was.subdivision_key !== u.subdivisionKey)
      throw new UnitOfAnotherProject(u.upi, was.subdivision_key, u.subdivisionKey);
    keyOf.set(u.unitKey, was.unit_key);
  }
  return { keyOf, unitOf };
}

/** `c` with every minted key that names something already in the catalog replaced by the catalog's key. */
function rekeyed(c: SampleCatalog, keyOf: ReadonlyMap<string, string>): SampleCatalog {
  const k = (key: string) => keyOf.get(key) ?? key;
  return {
    subdivisions: c.subdivisions.map((s) => ({ ...s })),
    complexes: c.complexes.map((x) => ({ ...x })),
    buildings: c.buildings.map((b) => ({ ...b, buildingKey: k(b.buildingKey) })),
    stacks: c.stacks.map((s) => ({ ...s, stackKey: k(s.stackKey), buildingKey: k(s.buildingKey) })),
    units: c.units.map((u) => ({
      ...u,
      unitKey: k(u.unitKey),
      ...(u.buildingKey ? { buildingKey: k(u.buildingKey) } : {}),
      ...(u.stackKey ? { stackKey: k(u.stackKey) } : {}),
    })),
    aliases: c.aliases.map((a) => ({ ...a, objectKey: k(a.objectKey) })),
  };
}

/** Whether the file puts a stored unit in another row than the catalog, or in none; `u` carries the catalog's keys. */
const inAnotherRow = (was: KnownUnit, u: SampleCatalog["units"][number]): boolean =>
  was.building_key !== (u.buildingKey ?? null);

/** Whether a stored unit differs from the file's unit in what the file says about it. */
function differs(was: KnownUnit, u: SampleCatalog["units"][number]): boolean {
  return (
    inAnotherRow(was, u) ||
    was.complex_key !== (u.complexKey ?? null) ||
    was.living_area !== (u.livingArea ?? null) ||
    was.stories !== (u.stories ?? null) ||
    was.finish_level !== (u.finishLevel ?? null) ||
    was.lot_position !== (u.lotPosition ?? null) ||
    was.low_rise_type !== (u.lowRiseType ?? null) ||
    was.property_sub_type !== u.propertySubType
  );
}

const UNIT_INSERT = "insert into catalog_units ";

/**
 * Writes one catalog with the statements of load-sql.ts, keys reused by UPI. Runs in the caller's transaction, as the
 * table owner; never overwrites a row already there.
 */
export async function writeCatalog(owner: Queryable, c: SampleCatalog): Promise<CatalogWrite> {
  const { keyOf, unitOf } = await knownKeys(owner, c);
  const out = rekeyed(c, keyOf);
  const keptUnits = out.units.filter((u) => {
    const was = unitOf.get(u.upi);
    return was !== undefined && differs(was, u);
  });
  const codeOf = new Map(
    out.aliases.filter((a) => a.kind === "ma_goc").map((a) => [a.objectKey, a.value]),
  );
  const differentRow = keptUnits
    .filter((u) => inAnotherRow(unitOf.get(u.upi)!, u))
    .map((u) => codeOf.get(u.unitKey) ?? u.upi);
  let loaded = 0;
  for (const s of catalogLoadStatements(out)) {
    const r = await owner.query(s.text, s.values);
    if (s.text.startsWith(UNIT_INSERT)) loaded += r.rowCount ?? 0;
  }
  return { loaded, kept: keptUnits.length, ...(differentRow.length ? { differentRow } : {}) };
}

/** The files that would make a second project of a name VNRE already has (row DT-11). */
async function filesLeftOut(
  owner: Queryable,
  reads: readonly CatalogRead[],
): Promise<NonNullable<CatalogWrite["leftOut"]>> {
  // A load of VNRE's list waits here, and then sees the projects these files make.
  await owner.query("lock table catalog_project_sources in share row exclusive mode");
  const projects = reads.flatMap((r) => r.catalog.subdivisions);
  const known = await owner.query("select slug from catalog_nodes where slug = any ($1::text[])", [
    projects.map((p) => p.slug),
  ]);
  const vnre = await owner.query(
    `select s.subdivision_key as slug, array_agg(s.name) || array_agg(n.name) as names
       from catalog_project_sources s join catalog_nodes n on n.slug = s.subdivision_key
      where s.source = 'vnre' group by s.subdivision_key`,
  );
  const again = new Map(
    repeatedNames(
      projects,
      new Set((known.rows as { slug: string }[]).map((r) => r.slug)),
      vnre.rows as { slug: string; names: string[] }[],
      projectNameKey,
    ).map((r) => [r.slug, r]),
  );
  return reads.flatMap(({ file, catalog }) =>
    catalog.subdivisions.flatMap(({ slug }) => {
      const r = again.get(slug);
      return r ? [{ file, name: r.name, use: r.use }] : [];
    }),
  );
}

/** Says of each project of a file that one of ours names it, so VNRE never hides nor renames it (migration 069). */
async function noteOwnProjects(owner: Queryable, c: SampleCatalog): Promise<void> {
  for (const p of c.subdivisions)
    await owner.query(
      `insert into catalog_project_sources (source, source_id, subdivision_key, name) values ('kho', $1, $1, $2)
       on conflict (source, source_id) do update set name = excluded.name, last_seen_at = now(), missing_at = null`,
      [p.slug, p.name],
    );
}

/** Writes catalogs already read, in one transaction. */
export async function loadCatalogs(
  owner: Queryable,
  reads: readonly CatalogRead[],
): Promise<CatalogWrite> {
  await owner.query("begin");
  try {
    const leftOut = await filesLeftOut(owner, reads);
    const out = new Set(leftOut.map((x) => x.file));
    const sum: CatalogWrite = { loaded: 0, kept: 0, ...(leftOut.length ? { leftOut } : {}) };
    for (const r of reads) {
      if (out.has(r.file)) continue;
      const w = await writeCatalog(owner, r.catalog);
      await noteOwnProjects(owner, r.catalog);
      sum.loaded += w.loaded;
      sum.kept += w.kept;
      if (w.differentRow) sum.differentRow = [...(sum.differentRow ?? []), ...w.differentRow];
    }
    await owner.query("commit");
    return sum;
  } catch (err) {
    await owner.query("rollback").catch(() => {});
    throw err;
  }
}

/**
 * Loads every catalog file of `dir` as the table owner, in one transaction. Throws CatalogRefused before any query when
 * any file is refused.
 */
export async function loadCatalogDir(owner: Queryable, dir: string): Promise<CatalogWrite> {
  return loadCatalogs(owner, readCatalogDir(dir));
}

export interface MatchAfterLoad {
  /** Companies the pass ran for. */
  companies: number;
  /** Pending units the pass matched. */
  matched: number;
  /** Ids of the companies with waiting units that have a project but no CompanyAdmin member to act for them. */
  skipped: string[];
}

/**
 * For each company with live, unmatched pending units that have a project, matches those units (matchPendingUnits of
 * the company layer) inside withCompany on `app`, the app's login role, as the company's earliest CompanyAdmin member.
 * `owner` only reads, in a read-only transaction, which companies and units those are.
 */
export async function matchAfterCatalogLoad(
  app: DbPool,
  owner: Queryable,
): Promise<MatchAfterLoad> {
  // Loaded here, not at the top: the sample loaders import this file outside the react-server condition.
  const { withCompany } = await import("../../src/modules/identity/server");
  const { matchPendingUnits } = await import("../../src/modules/company-config/server");
  await owner.query("begin transaction read only");
  let due: { company_id: string; ids: string[]; person: string | null }[];
  try {
    const { rows } = await owner.query(
      `select p.company_id::text as company_id, array_agg(p.id::text order by p.id) as ids,
              (select m.user_id::text from company_members m
                where m.company_id = p.company_id and 'CompanyAdmin' = any (m.roles) and m.locked_at is null
                order by m.created_at, m.user_id limit 1) as person
         from company_pending_units p
        where p.retired_at is null and p.unit_key is null and p.subdivision_key is not null
        group by p.company_id
        order by p.company_id`,
    );
    due = rows as typeof due;
    await owner.query("commit");
  } catch (err) {
    await owner.query("rollback").catch(() => {});
    throw err;
  }
  const out: MatchAfterLoad = { companies: 0, matched: 0, skipped: [] };
  for (const company of due) {
    const person = company.person;
    if (!person) {
      out.skipped.push(company.company_id);
      continue;
    }
    const { matched } = await matchPendingUnits(
      (fn) => withCompany(app, { userId: person, companyId: company.company_id }, fn),
      { ids: company.ids },
    );
    out.companies += 1;
    out.matched += matched;
  }
  return out;
}

// ---- the command ---------------------------------------------------------------------------------------------------

/** `text` without the connection strings, nor their host, user or password. */
function hide(text: unknown, conn: WriteTarget): string {
  const parts: string[] = [];
  for (const value of [conn.ownerUrl, conn.loginUrl]) {
    parts.push(value);
    try {
      const u = new URL(value);
      parts.push(
        u.host,
        u.hostname,
        decodeURIComponent(u.username),
        decodeURIComponent(u.password),
      );
    } catch {
      // Not a URL: its whole value is already hidden.
    }
  }
  let out = String(text ?? "");
  for (const p of parts.filter((x) => x && x.length >= 4).sort((a, b) => b.length - a.length))
    out = out.split(p).join("***");
  return out;
}

const why = (err: unknown): string =>
  err instanceof Error
    ? err.message || String((err as Error & { code?: string }).code ?? err.name)
    : String(err);

const say = (text: string) => console.log(`nap-danh-muc: ${text}`);

async function matchPass(conn: WriteTarget, owner: pg.Client): Promise<number> {
  const { createPool } = await import("../../src/modules/identity/server");
  const app = createPool(conn.loginUrl) as DbPool & { end(): Promise<void> };
  try {
    const m = await matchAfterCatalogLoad(app, owner);
    for (const id of m.skipped) say(`bỏ qua sàn ${id} — sàn không có Quản trị sàn để khớp thay`);
    say(`khớp ${m.matched} căn chờ ở ${m.companies} sàn`);
    return m.matched;
  } catch (err) {
    // The load is committed; matching waits for the next load, import lookup or button.
    say(`lượt khớp sau nạp không chạy — ${hide(why(err), conn)}`);
    return 0;
  } finally {
    await app.end().catch(() => {});
  }
}

async function main(): Promise<number> {
  const dir = resolve(process.argv[2] ?? DEFAULT_DIR);
  let reads: CatalogRead[];
  try {
    reads = readCatalogDir(dir);
  } catch (err) {
    if (!(err instanceof CatalogRefused)) {
      say(why(err));
      return 1;
    }
    for (const r of err.refusals) say(`từ chối ${r.file} ${r.at || "(cả tệp)"}: ${r.reason}`);
    const files = new Set(err.refusals.map((r) => r.file)).size;
    say(`từ chối ${files} tệp — chưa ghi gì`);
    return 1;
  }
  let conn: WriteTarget;
  try {
    conn = writeTarget({
      script: "make nap-danh-muc, DB là",
      db: process.env["DB"],
      env: process.env,
    });
  } catch (err) {
    say(why(err));
    return 2;
  }
  const owner = new pg.Client({ connectionString: conn.ownerUrl });
  try {
    await owner.connect();
    let w: CatalogWrite;
    try {
      w = await loadCatalogs(owner, reads);
    } catch (err) {
      say(`nạp lỗi, chưa ghi gì — ${hide(why(err), conn)}`);
      return 1;
    }
    const leftOut = w.leftOut ?? [];
    say(`${reads.length - leftOut.length} tệp, thêm ${w.loaded} căn`);
    console.log(`đã có, giữ nguyên: ${w.kept}`);
    if (w.differentRow) say(`khác về dãy, giữ nguyên: ${w.differentRow.join(", ")}`);
    const matched = await matchPass(conn, owner);
    for (const x of leftOut)
      say(
        `bỏ ${x.file}: dự án ${x.name} đã có từ VNRE — dùng khoá ${x.use.join(" hoặc ")} trong tệp`,
      );
    say(`xong — thêm ${w.loaded} căn, giữ nguyên ${w.kept}, khớp ${matched}`);
    return leftOut.length ? LEFT_OUT : 0;
  } catch (err) {
    say(`không nối được cơ sở dữ liệu — ${hide(why(err), conn)}`);
    return 1;
  } finally {
    await owner.end().catch(() => {});
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  main().then(
    (code) => process.exit(code),
    (err: unknown) => {
      console.error("nap-danh-muc:", err instanceof Error ? err.name : "lỗi không rõ");
      process.exit(1);
    },
  );
