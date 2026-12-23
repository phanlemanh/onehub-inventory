// Row DT-9 (ma-can-khong-co-day) on this lane's Postgres: a low-rise unit whose project has no rows. Filters of
// _acceptance/ma-can-khong-co-day/rang/chay.sh:
//   «rang buoc» — E4: what the catalog's tables refuse of a unit without a row, and that migration 068 changes no unit;
//   «do sql»    — E4: no query under src leaves out a unit because it has no row;
//   «nap»       — E3: the load command on files whose units stand in no row, and what it refuses;
//   «tu khop»   — E6: when a waiting unit matches, and only inside the project it was given;
//   «doc that»  — E8, E13 («phan khach»): loaded by the command, read by the inventory, said by the real functions;
//   «ten can»   — E8: the unit's name in the import summary and the admin log, and why «So giá» has nothing to compare;
//   «tra ma»    — E5: which unit a code finds, by the project it is asked in, and «LK-101» in a row or in none (E2).
// Fixtures are written as the owner. Each measure is a function that names what it found, so its red side breaks the
// real thing (a constraint, a query) and reads the pinned message from the same measure. Sample codes only: [MAU].
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { inventorySendInput } from "@/app/(app)/inventory-send-input";
import { recordsOf, rowsOf } from "@/app/(app)/inventory-view";
import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import { LABELS } from "@/generated/labels";
import { resolveUnitCode, sampleCatalog, type UnitResolution } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { readUnitsAround } from "@/modules/catalog/read-units";
import {
  assignPendingUnitProject,
  lookupManyInCompany,
  matchPendingUnits,
  type RunAs,
} from "@/modules/company-config/store";
import { withCompany } from "@/modules/identity/with-company";
import { NO_CHOICES } from "@/modules/imports";
import { previewImport } from "@/modules/imports/store";
import { readComparables } from "@/modules/listings/comparables-read";
import { guessAround } from "@/modules/listings/field-set";
import type { InventoryData } from "@/modules/listings/inventory-data";
import { readInventory } from "@/modules/listings/inventory-read";
import { unitErrorReport } from "@/modules/listings/messages";
import { unitFieldRows } from "@/modules/listings/ui/unit-fields";
import { listingUnitCodes } from "@/modules/listings/unit-codes";
import { publicUnit } from "@/modules/sharing";

import {
  loadCatalogDir,
  matchAfterCatalogLoad,
  UnitOfAnotherProject,
  type CatalogWrite,
} from "../../db/scripts/nap-danh-muc";
import { tempDir } from "../support/temp-dir";
import { dropWorld, world, type World } from "./bang-quyen-world";
import { offer } from "./can-cu-tra-gia-world";
import { migrate, scratchDb, type ScratchDb } from "./helpers";

// Server doors guard themselves with "server-only"; outside Next.js there is nothing to guard.
vi.mock("server-only", () => ({}));

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** A catalog key of a prefix, made from a number: fixtures only. */
const key = (prefix: "bld" | "stk" | "unt", n: number): string =>
  `${prefix}_${String(n).padStart(26, "0")}`;

interface PgError extends Error {
  constraint?: string;
  column?: string;
}

// ---- E4: what the tables refuse ------------------------------------------------------------------------------------

/** Two projects, a complex in each, and one row with a stack in the first. */
async function seedTwoProjects(db: ScratchDb): Promise<void> {
  const o = db.owner;
  await o.query(
    `insert into catalog_nodes (slug, node_type, name) values
       ('mau-mot', 'project', '[MAU] Một'), ('mau-hai', 'project', '[MAU] Hai')`,
  );
  await o.query(
    `insert into catalog_nodes (slug, node_type, name, subdivision_slug) values
       ('mau-mot-pk', 'complex', '[MAU] Phân khu', 'mau-mot'), ('mau-hai-pk', 'complex', '[MAU] Phân khu', 'mau-hai')`,
  );
  await o.query(
    `insert into catalog_buildings (building_key, subdivision_key, complex_key, building_name, upi)
     values ($1, 'mau-mot', 'mau-mot-pk', 'LK01', 'urn:onehub:upi:mau-mot-lk01')`,
    [key("bld", 1)],
  );
  await o.query(
    "insert into catalog_stacks (stack_key, building_key, stack_code) values ($1, $2, '05')",
    [key("stk", 1), key("bld", 1)],
  );
}

interface DirectUnit {
  project: string;
  complex?: string;
  building?: string;
  buildingName?: string;
  stack?: string;
  subType?: string;
}

/** Writes one unit straight into the table, as the owner; `null` when it went in, else the error. */
async function writeUnit(db: ScratchDb, u: DirectUnit): Promise<PgError | null> {
  await db.owner.query("savepoint can");
  try {
    await db.owner.query(
      `insert into catalog_units (unit_key, upi, subdivision_key, complex_key, building_key, building_name, stack_key,
         stack, unit_number, property_type, property_sub_type)
       values ($1, 'urn:onehub:upi:mau-thu', $2, $3, $4, $5, $6, $7, '101', 'Residential', $8)`,
      [
        key("unt", 1),
        u.project,
        u.complex ?? null,
        u.building ?? null,
        u.buildingName ?? null,
        u.stack ?? null,
        u.stack ? "05" : null,
        u.subType ?? "Townhouse",
      ],
    );
    return null;
  } catch (err) {
    return err as PgError;
  } finally {
    await db.owner.query("rollback to savepoint can");
  }
}

/** The six wrong units, the constraint that refuses each and what it means when none does. */
const REFUSED: readonly { unit: DirectUnit; constraint: string; accepted: string }[] = [
  {
    unit: { project: "mau-mot", subType: "Condominium" },
    constraint: "catalog_units_apartment_has_building",
    accepted: "apartment without a building accepted",
  },
  {
    unit: { project: "mau-mot", buildingName: "LK01" },
    constraint: "catalog_units_building_pair",
    accepted: "building name without its key accepted",
  },
  {
    unit: { project: "mau-mot", stack: key("stk", 1) },
    constraint: "catalog_units_stack_needs_building",
    accepted: "stack without a building accepted",
  },
  {
    unit: { project: "mau-khong-co" },
    constraint: "catalog_units_project_fk",
    accepted: "unit without a building points to no project",
  },
  {
    // A complex is a node too: the project column takes a project only.
    unit: { project: "mau-mot-pk" },
    constraint: "catalog_units_project_fk",
    accepted: "unit without a building points to no project",
  },
  {
    unit: { project: "mau-mot", complex: "mau-hai-pk" },
    constraint: "catalog_units_complex_of_project",
    accepted: "complex of another project accepted",
  },
];

/** What the tables let through that they must not, and what they refuse that they must take. */
async function constraintFaults(db: ScratchDb): Promise<string[]> {
  const faults: string[] = [];
  for (const { unit, constraint, accepted } of REFUSED) {
    const err = await writeUnit(db, unit);
    if (!err) faults.push(accepted);
    else if (err.constraint !== constraint)
      faults.push(
        `${constraint}: refused by ${err.constraint ?? (err.column ? `not null ${err.column}` : err.message)}`,
      );
  }
  for (const unit of [
    { project: "mau-mot" },
    { project: "mau-mot", complex: "mau-mot-pk" },
    { project: "mau-mot", complex: "mau-mot-pk", building: key("bld", 1), buildingName: "LK01" },
  ]) {
    const err = await writeUnit(db, unit);
    if (err)
      faults.push(
        `right unit refused: ${err.constraint ?? (err.column ? `not null ${err.column}` : err.message)}`,
      );
  }
  return faults;
}

describe("rang buoc (E4)", () => {
  let db: ScratchDb;
  beforeAll(async () => {
    db = await scratchDb("rang_buoc", undefined, { prefix: "khong_day" });
    await seedTwoProjects(db);
  });
  afterAll(() => db?.drop());

  it("rang buoc: wrong units are refused, each by its own constraint; a right unit without a row goes in", async () => {
    await db.owner.query("begin");
    try {
      expect(await constraintFaults(db)).toEqual([]);
    } finally {
      await db.owner.query("rollback");
    }
  });

  it("rang buoc, red: without its foreign key to the project or the complex, the measure says so", async () => {
    for (const [constraint, says] of [
      ["catalog_units_project_fk", "unit without a building points to no project"],
      ["catalog_units_complex_of_project", "complex of another project accepted"],
    ] as const) {
      await db.owner.query("begin");
      try {
        await db.owner.query(`alter table catalog_units drop constraint ${constraint}`);
        expect(new Set(await constraintFaults(db))).toEqual(new Set([says]));
      } finally {
        await db.owner.query("rollback");
      }
    }
  });

  it("rang buoc: migration 068 changes no value of the units before it", async () => {
    const old = await scratchDb("truoc_068", undefined, { prefix: "khong_day", upTo: 67 });
    try {
      for (const s of catalogLoadStatements(sampleCatalog()))
        await old.owner.query(s.text, s.values);
      const cols = await old.owner.query(
        `select string_agg(quote_ident(column_name), ', ' order by ordinal_position) as list
           from information_schema.columns where table_name = 'catalog_units'`,
      );
      const list = (cols.rows[0] as { list: string }).list;
      const digest = async () =>
        (
          await old.owner.query(
            `select count(*)::int as n, md5(string_agg(row(${list})::text, '|' order by unit_key)) as h from catalog_units`,
          )
        ).rows[0] as { n: number; h: string };
      const before = await digest();
      expect(before.n).toBeGreaterThan(100);
      migrate(old.name, 68);
      const has068 = await old.owner.query(
        "select 1 from pg_constraint where conname = 'catalog_units_project_fk'",
      );
      expect(has068.rowCount, "migration 068 did not run").toBe(1);
      expect(await digest()).toEqual(before);
    } finally {
      await old.drop();
    }
  });
});

// ---- E4: no query drops a unit without a row -----------------------------------------------------------------------

/** The places of a source text where a query joins the rows and keeps only units that have one. */
function innerRowJoins(text: string): number {
  return [...text.matchAll(/(\b\w+\s+)?\bjoin\s+(?:public\.)?catalog_buildings\b/gi)].filter(
    (m) => !/^(left|outer)\s+$/i.test(m[1] ?? ""),
  ).length;
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((f) => f.isFile() && /\.tsx?$/.test(f.name) && !/\.test\.tsx?$/.test(f.name))
    .map((f) => join(f.parentPath, f.name));
}

describe("do sql (E4)", () => {
  it("do sql: no query under src needs a unit to have a row; a planted one is caught", () => {
    const files = sourceFiles(join(ROOT, "src"));
    expect(files.length).toBeGreaterThan(100);
    expect(files.filter((f) => innerRowJoins(readFileSync(f, "utf8")) > 0)).toEqual([]);
    expect(innerRowJoins("from catalog_units u\n join catalog_buildings b on true")).toBe(1);
    expect(innerRowJoins("from catalog_units u inner join catalog_buildings b on true")).toBe(1);
    expect(innerRowJoins("from catalog_units u left join catalog_buildings b on true")).toBe(0);
    expect(innerRowJoins("from catalog_units u left outer join catalog_buildings b on true")).toBe(
      0,
    );
  });
});

// ---- E3: the load command -------------------------------------------------------------------------------------------

const FIXTURE = JSON.parse(
  readFileSync(join(ROOT, "tests", "fixtures", "danh-muc", "khong-co-day.json"), "utf8"),
) as { rows: unknown[]; units: { code: string; number: string }[] };
const PROJECT = "mau-thoi-dai";

/** A new folder of catalog files. */
function catalogDir(files: Record<string, unknown>): string {
  const dir = tempDir("danh-muc-");
  for (const [name, json] of Object.entries(files))
    writeFileSync(join(dir, name), JSON.stringify(json));
  return dir;
}

/** A file of one project whose units stand in no row. */
const rowlessFile = (
  project: string,
  codes: readonly (readonly [code: string, number: string])[],
) => ({
  project: { slug: project, name: `[MAU] ${project}` },
  rows: [],
  units: codes.map(([code, number]) => ({ code, number, type: "Attached" })),
});

/** The real command, as `make nap-danh-muc` runs it. */
function runCommand(db: ScratchDb, dir: string): { code: number | null; out: string } {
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

const CATALOG = [
  "catalog_nodes",
  "catalog_buildings",
  "catalog_stacks",
  "catalog_units",
  "catalog_aliases",
] as const;

/** Every row of the catalog, as one digest per table. */
async function catalogState(db: ScratchDb): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const t of CATALOG) {
    const r = await db.owner.query(
      `select count(*)::int as n, coalesce(md5(string_agg(x::text, '|' order by x::text)), '') as h from ${t} x`,
    );
    const row = r.rows[0] as { n: number; h: string };
    out[t] = `${row.n}:${row.h}`;
  }
  return out;
}

/** Empties the catalog between cases: one database serves every load below. */
const emptyCatalog = (db: ScratchDb) =>
  db.owner.query(`truncate ${CATALOG.join(", ")} restart identity cascade`);

const countOf = async (db: ScratchDb, table: (typeof CATALOG)[number]) =>
  (await db.owner.query<{ n: number }>(`select count(*)::int as n from ${table}`)).rows[0]!.n;

// The units of khong-co-day.json in no row, by code, written from the file by hand.
const ANSWER = [
  ["77a", "77A", null, "Attached", "Townhouse", null],
  ["LK-101", "101", null, "Quad", "Single Family Residence", null],
  ["LK9M-101", "101", null, "SemiDetached", "Single Family Residence", null],
  ["MauThoiDai-BT-12-05", "12-05", "mau-thoi-dai-b", "Detached", "Single Family Residence", 3],
  ["MauThoiDai-LK-9M-101", "101", "mau-thoi-dai-a", "Attached", "Townhouse", 4],
  ["MauThoiDai-LK-9M-102", "102", "mau-thoi-dai-a", "Shophouse", "Townhouse", null],
  ["S1.07", "07", null, "Attached", "Townhouse", null],
];

describe("nap (E3)", () => {
  let db: ScratchDb;
  beforeAll(async () => {
    db = await scratchDb("nap", undefined, { prefix: "khong_day" });
  });
  afterAll(() => db?.drop());

  it("nap: the command puts each unit in its project and complex, in no row, and adds no building", async () => {
    await emptyCatalog(db);
    const before = await countOf(db, "catalog_buildings");
    const run = runCommand(db, catalogDir({ "khu.json": { ...FIXTURE, rows: [] } }));
    expect(run.code, run.out).toBe(0);
    expect(run.out).toContain("nap-danh-muc: 1 tệp, thêm 7 căn");
    expect(await countOf(db, "catalog_buildings"), "load added a building").toBe(before);
    const units = await db.owner.query(
      `select split_part(a.value, '/', 1) as project, split_part(a.value, '/', 2) as code, u.unit_number, u.complex_key,
              u.low_rise_type, u.property_sub_type, u.stories, u.subdivision_key, u.building_key, u.building_name, u.floor
         from catalog_units u join catalog_aliases a on a.object_key = u.unit_key and a.kind = 'ma_goc'`,
    );
    const rows = units.rows as Record<string, string | number | null>[];
    rows.sort((a, b) => (String(a["code"]) < String(b["code"]) ? -1 : 1));
    expect(
      rows.map((r) => r["code"]),
      "original code changed",
    ).toEqual(ANSWER.map((x) => x[0]));
    expect(
      rows.map((r) => [
        r["code"],
        r["unit_number"],
        r["complex_key"],
        r["low_rise_type"],
        r["property_sub_type"],
        r["stories"],
      ]),
    ).toEqual(ANSWER);
    for (const r of rows)
      expect([
        r["project"],
        r["subdivision_key"],
        r["building_key"],
        r["building_name"],
        r["floor"],
      ]).toEqual([PROJECT, PROJECT, null, null, null]);
  });

  it("nap: a file with rows and units in none loads both", async () => {
    await emptyCatalog(db);
    expect(await loadCatalogDir(db.owner, catalogDir({ "khu.json": FIXTURE }))).toEqual({
      loaded: 8,
      kept: 0,
    });
    expect(await countOf(db, "catalog_buildings")).toBe(1);
  });

  it("nap: a second load adds no row, also when the file only writes its codes in another case", async () => {
    await emptyCatalog(db);
    await loadCatalogDir(db.owner, catalogDir({ "khu.json": FIXTURE }));
    const before = await catalogState(db);
    expect(await loadCatalogDir(db.owner, catalogDir({ "khu.json": FIXTURE }))).toEqual({
      loaded: 0,
      kept: 0,
    });
    expect(await catalogState(db)).toEqual(before);
    const other = {
      ...FIXTURE,
      units: FIXTURE.units.map((u) => ({ ...u, code: u.code.toUpperCase() })),
    };
    const again = await loadCatalogDir(db.owner, catalogDir({ "khu.json": other }));
    expect(again.loaded, "same code in two loads made two units").toBe(0);
    expect(await catalogState(db)).toEqual(before);
  });

  it("nap: a unit whose row the file changes stays as it is and is named", async () => {
    await emptyCatalog(db);
    const inRow = {
      project: { slug: PROJECT, name: "[MAU] Thời Đại" },
      rows: [
        {
          code: "LK01",
          units: [
            { number: "05", type: "Attached" },
            { number: "06", type: "Attached" },
          ],
        },
      ],
    };
    const inNone = rowlessFile(PROJECT, [["LK01-05", "05"]]);
    const unitRows = async () =>
      (await db.owner.query("select * from catalog_units order by unit_key")).rows;

    await loadCatalogDir(db.owner, catalogDir({ "khu.json": inRow }));
    const before = await catalogState(db);
    const run = runCommand(db, catalogDir({ "khu.json": inNone }));
    expect(run.code, run.out).toBe(0);
    expect(run.out).toContain("đã có, giữ nguyên: 1");
    expect(run.out).toContain(`nap-danh-muc: khác về dãy, giữ nguyên: ${PROJECT}/LK01-05`);
    expect(await catalogState(db)).toEqual(before);

    // The other way round: the unit stood in no row, and the file puts it in one.
    await emptyCatalog(db);
    await loadCatalogDir(db.owner, catalogDir({ "khu.json": inNone }));
    const units = await unitRows();
    expect(await loadCatalogDir(db.owner, catalogDir({ "khu.json": inRow }))).toEqual({
      loaded: 1,
      kept: 1,
      differentRow: [`${PROJECT}/LK01-05`],
    } satisfies CatalogWrite);
    expect(await unitRows()).toEqual(expect.arrayContaining(units));
  });

  // Two projects whose codes give one UPI: mau + thoi-1-2, and mau-thoi + 1-2.
  const FIRST = rowlessFile("mau", [["thoi-1-2", "2"]]);
  const SECOND = rowlessFile("mau-thoi", [
    ["1-1", "1"],
    ["1-2", "2"],
  ]);

  /** What the load of `dir` threw, or the pinned message when it threw nothing. */
  async function refused(dir: string): Promise<unknown> {
    try {
      await loadCatalogDir(db.owner, dir);
    } catch (err) {
      return err;
    }
    throw new Error("unit of another project taken as known");
  }

  it("nap: a unit key that is another project's refuses the whole load and names both projects", async () => {
    await emptyCatalog(db);
    await loadCatalogDir(db.owner, catalogDir({ "a.json": FIRST }));
    const before = await catalogState(db);
    const err = await refused(catalogDir({ "b.json": SECOND }));
    expect(err).toBeInstanceOf(UnitOfAnotherProject);
    expect(err).toMatchObject({
      upi: "urn:onehub:upi:mau-thoi-1-2",
      inCatalog: "mau",
      inFile: "mau-thoi",
    });
    expect(await catalogState(db)).toEqual(before);
    const run = runCommand(db, catalogDir({ "b.json": SECOND }));
    expect(run.code).toBe(1);
    expect(run.out).toContain("nap-danh-muc: nạp lỗi, chưa ghi gì");
    expect(run.out).toMatch(/dự án mau,.*mau-thoi/);
    expect(await catalogState(db)).toEqual(before);
  });

  it("nap: when the second of two files is refused by the load, nothing of the first stays", async () => {
    await emptyCatalog(db);
    const before = await catalogState(db);
    const err = await refused(catalogDir({ "a.json": FIRST, "b.json": SECOND }));
    expect(err).toBeInstanceOf(UnitOfAnotherProject);
    expect(await catalogState(db)).toEqual(before);
  });
});

// ---- E5: which unit a code finds ------------------------------------------------------------------------------------

/** The apartment project: one tower with an apartment of each code, its original code `<project>/<CODE>`. */
async function seedApartments(o: ScratchDb["owner"], project: string, codes: readonly string[]) {
  await o.query("insert into catalog_nodes (slug, node_type, name) values ($1, 'project', $2)", [
    project,
    `[MAU] ${project}`,
  ]);
  await o.query(
    "insert into catalog_buildings (building_key, subdivision_key, building_name, upi) values ($1, $2, 'B12', $3)",
    [key("bld", 900), project, `urn:onehub:upi:${project}-b12`],
  );
  for (const [i, code] of codes.entries()) {
    await o.query(
      `insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number, floor, stack_key,
         property_type, property_sub_type)
       values ($1, $2, $3, $4, 'B12', $5, '7', null, 'Residential', 'Condominium')`,
      [
        key("unt", 900 + i),
        `urn:onehub:upi:${project}-${code.toLowerCase()}`,
        project,
        key("bld", 900),
        code,
      ],
    );
    await o.query(
      "insert into catalog_aliases (object_key, kind, value, source) values ($1, 'ma_goc', $2, 'mau')",
      [key("unt", 900 + i), `${project}/${code}`],
    );
  }
}

describe("tra ma (E5)", () => {
  const FLATS = "mau-can-ho";
  const HOUSES = "mau-nha-pho";
  const ROWS = "mau-co-day";
  // Three codes that look alike: one is an apartment's, one a unit's in no row, one is both.
  const FLAT_ONLY = "B12-07-01";
  const HOUSE_ONLY = "B12-07-02";
  const BOTH = "B12-07-08";
  const LONG = "MauNhaPho-LK-9M-101";

  let w: World;
  /** A project the company made: its id is no catalog project's. */
  let ours: string;
  const unitName = new Map<string, string>();

  beforeAll(async () => {
    w = await world("khong_day_tra_ma");
    const o = w.db.owner;
    await seedApartments(o, FLATS, [FLAT_ONLY, BOTH]);
    const houses = rowlessFile(HOUSES, [
      [HOUSE_ONLY, "02"],
      [BOTH, "08"],
      [LONG, "101"],
      ["LK-101", "101"],
      ["LK9M-101", "101"],
    ]);
    const rows = {
      project: { slug: ROWS, name: "[MAU] Có dãy" },
      rows: ["LK", "LK9M"].map((code) => ({ code, units: [{ number: "101", type: "Attached" }] })),
    };
    await loadCatalogDir(o, catalogDir({ "a.json": houses, "b.json": rows }));
    const named = await o.query<{ unit_key: string; value: string }>(
      "select object_key as unit_key, value from catalog_aliases where object_key like 'unt%'",
    );
    for (const r of named.rows) unitName.set(r.unit_key, r.value);
    ours = (
      await o.query<{ id: string }>(
        `insert into company_pending_subdivisions (company_id, name, name_key)
         values ($1, '[MAU] Dự án sàn tạo', 'mau du an san tao') returning id::text`,
        [w.A],
      )
    ).rows[0]!.id;
  });
  afterAll(async () => {
    if (w) await dropWorld(w);
  });

  /** The lookup as the product runs it: inside the company, on the app's login role. */
  const find = (code: string, project?: string): Promise<UnitResolution> =>
    withCompany(w.pool, { userId: w.id.LA, companyId: w.A }, (c) =>
      resolveUnitCode(c, code, project ? { project } : {}),
    );
  /** What a lookup said, in words: the units by project and code, «needs project», or «not found». */
  const said = (r: UnitResolution): string =>
    r.source
      ? r.unitKeys.map((k) => unitName.get(k) ?? k).join(" + ")
      : "reason" in r
        ? r.reason
        : "not found";

  const FOUND_ELSEWHERE = "code found a unit of another project";
  const LOOKS_ALIKE = "apartment-like code matched another project";
  // The whole matrix, written before the code: what each code answers in each project.
  const MATRIX: readonly (readonly [
    code: string,
    project: string | null,
    says: string,
    wrong: string,
  ])[] = [
    [FLAT_ONLY, null, `${FLATS}/${FLAT_ONLY}`, "apartment lost without a project"],
    [FLAT_ONLY, FLATS, `${FLATS}/${FLAT_ONLY}`, "apartment lost in its project"],
    [FLAT_ONLY, HOUSES, "not found", FOUND_ELSEWHERE],
    [FLAT_ONLY, "ours", "not found", FOUND_ELSEWHERE],
    [HOUSE_ONLY, null, "needs project", "unit without a row found without a project"],
    [HOUSE_ONLY, FLATS, "not found", FOUND_ELSEWHERE],
    [HOUSE_ONLY, HOUSES, `${HOUSES}/${HOUSE_ONLY}`, "unit without a row lost in its project"],
    [HOUSE_ONLY, "ours", "not found", FOUND_ELSEWHERE],
    [BOTH, null, "needs project", LOOKS_ALIKE],
    [BOTH, FLATS, `${FLATS}/${BOTH}`, FOUND_ELSEWHERE],
    [BOTH, HOUSES, `${HOUSES}/${BOTH}`, FOUND_ELSEWHERE],
    [BOTH, "ours", "not found", FOUND_ELSEWHERE],
  ];

  it.each(MATRIX)("tra ma: %s in %s answers «%s»", async (code, project, says, wrong) => {
    const r = await find(code, project === "ours" ? ours : (project ?? undefined));
    expect(said(r), wrong).toBe(says);
  });

  it("tra ma: the whole code finds its unit however it is typed, only inside its project", async () => {
    for (const typed of [
      LONG,
      LONG.toLowerCase(),
      LONG.replaceAll("-", " - "),
      LONG.replaceAll("-", "\u2013"),
      ` ${LONG.replaceAll("-", "\u2014")} `,
    ]) {
      expect(said(await find(typed, HOUSES)), typed).toBe(`${HOUSES}/${LONG}`);
      expect(said(await find(typed)), typed).toBe("needs project");
      expect(said(await find(typed, FLATS)), typed).toBe("not found");
    }
    expect(said(await find("MauNhaPho-LK-9M-999", HOUSES))).toBe("not found");
    expect(said(await find("MauNhaPho-LK-9M-999"))).toBe("not found");
  });

  it("tra ma: LK-101 and LK9M-101 find the unit of the project asked, in a row or in none", async () => {
    for (const code of ["LK-101", "LK9M-101", "lk9m \u2013 101"]) {
      const whole = code.startsWith("lk") ? "LK9M-101" : code;
      expect(said(await find(code, HOUSES)), code).toBe(`${HOUSES}/${whole}`);
      expect(said(await find(code, ROWS)), code).toBe(`${ROWS}/${whole}`);
      expect(said(await find(code)), code).toBe("needs project");
    }
  });

  it("tra ma: a company's own code of an apartment wins over the same code of a unit without a row", async () => {
    const o = w.db.owner;
    await o.query(
      "insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', $3)",
      [w.A, key("unt", 900), HOUSE_ONLY],
    );
    try {
      const r = await find(HOUSE_ONLY);
      expect(r.source).toBe("company");
      expect(said(r)).toBe(`${FLATS}/${FLAT_ONLY}`);
      expect(said(await find(HOUSE_ONLY, HOUSES))).toBe(`${HOUSES}/${HOUSE_ONLY}`);
    } finally {
      await o.query("delete from company_catalog_aliases where value = $1", [HOUSE_ONLY]);
    }
  });

  it("tra ma: a company's own low-rise code stored with a long dash is still the company's, inside the project", async () => {
    const o = w.db.owner;
    const OWN_CODE = "ZZ77–12";
    const [house] = (await find(HOUSE_ONLY, HOUSES)).unitKeys;
    await o.query(
      "insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', $3)",
      [w.A, house, OWN_CODE],
    );
    try {
      const r = await find(OWN_CODE, HOUSES);
      expect(said(r), "a company code with a long dash is lost").toBe(`${HOUSES}/${HOUSE_ONLY}`);
      expect(r.source).toBe("company");
    } finally {
      await o.query("delete from company_catalog_aliases where value = $1", [OWN_CODE]);
    }
  });
});

// ---- E8: what a unit in no row is called ------------------------------------------------------------------------------

describe("ten can (E8)", () => {
  const CODES = ["MauDuAn-LK-9M-101", "77a"] as const;
  let w: World;
  const upiOf = new Map<string, string>();

  beforeAll(async () => {
    w = await world("khong_day_ten_can");
    await loadCatalogDir(
      w.db.owner,
      catalogDir({
        "a.json": {
          ...rowlessFile("mau-du-an", [
            [CODES[0], "101"],
            [CODES[1], "77A"],
          ]),
          rows: [
            {
              code: "LK01",
              units: ["05", "06"].map((number) => ({ number, type: "Attached" })),
            },
          ],
        },
      }),
    );
    const { rows } = await w.db.owner.query<{ upi: string; code: string }>(
      `select u.upi, split_part(a.value, '/', 2) as code
         from catalog_units u join catalog_aliases a on a.object_key = u.unit_key where a.kind = 'ma_goc'`,
    );
    for (const r of rows) upiOf.set(r.code, r.upi);
  });
  afterAll(async () => {
    if (w) await dropWorld(w);
  });

  const inA = <T>(fn: Parameters<typeof withCompany<T>>[2]): Promise<T> =>
    withCompany(w.pool, { userId: w.id.LA, companyId: w.A }, fn);

  it("ten can: a unit in no row goes by its original code, never by nothing; a unit in a row keeps its name", async () => {
    const ids = {
      long: await offer(w, upiOf.get(CODES[0])!),
      short: await offer(w, upiOf.get(CODES[1])!),
      inRow: await offer(w, upiOf.get("LK01-05")!),
    };
    const named = async () =>
      new Map(
        (await inA((c) => listingUnitCodes(c, Object.values(ids)))).map((r) => [r.id, r.code]),
      );
    const names = await named();
    expect(names.get(ids.long), "unit has an empty name in the log").toBe(CODES[0]);
    expect(names.get(ids.short), "unit has an empty name in the log").toBe(CODES[1]);
    expect(names.get(ids.inRow)).toBe("LK01 05");
    // With its original code retired the unit still has a name: its number.
    const retire = (at: string) =>
      w.db.owner.query(
        `update catalog_aliases set retired_at = ${at} where value = 'mau-du-an/${CODES[0]}'`,
      );
    await retire("now()");
    try {
      expect((await named()).get(ids.long), "unit has an empty name in the log").toBe("101");
    } finally {
      await retire("null");
    }
  });

  it("ten can: «So giá» of a unit in no row lists nothing and says why; in a row or still waiting it says nothing of it", async () => {
    const alone = await offer(w, upiOf.get(CODES[0])!, { status: "Withdrawn" });
    const inRow = await offer(w, upiOf.get("LK01-06")!);
    const waiting = await offer(w, upiOf.get("LK01-06")!, { status: "Withdrawn" });
    await w.db.owner.query("delete from listing_units where listing_id = $1", [waiting]);
    const view = (id: string) => inA((c) => readComparables(c, id));
    expect(await view(alone)).toMatchObject({ noRow: true, buildingName: null, items: [] });
    expect(await view(inRow)).toMatchObject({ buildingName: "LK01" });
    expect(await view(inRow)).not.toHaveProperty("noRow");
    expect(await view(waiting)).toMatchObject({ buildingName: null });
    expect(await view(waiting)).not.toHaveProperty("noRow");

    // Imported first, in the catalog later: the listing stays on its waiting unit, and the unit is the catalog's.
    const later = async (code: string, matched: boolean, building: string | null) => {
      const listing = crypto.randomUUID();
      await w.db.owner.query(
        "insert into listings (id, company_id, standard_status, list_price) values ($1, $2, 'Incomplete', 3000000000)",
        [listing, w.A],
      );
      const { rows } = await w.db.owner.query<{ id: string }>(
        `insert into company_pending_units (company_id, raw_code, building_text, unit_key, matched_at)
         select $1::uuid, $2::text, $3::text,
                case when $4::boolean then u.unit_key end, case when $4::boolean then now() end
           from catalog_units u where u.upi = $5::text
         returning id::text`,
        [w.A, `${code}-${listing}`, building, matched, upiOf.get(code)],
      );
      await w.db.owner.query(
        "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, false)",
        [listing, w.A, rows[0]!.id],
      );
      return view(listing);
    };
    const SAYS = "«So giá» of a matched unit in no row speaks of a building";
    expect(await later(CODES[0], true, null), SAYS).toMatchObject({ noRow: true, items: [] });
    expect(await later("LK01-05", true, null)).not.toHaveProperty("noRow");
    expect(await later(CODES[0], false, null)).not.toHaveProperty("noRow");
    // The file named a building and the person reads it on the record: the sentence speaks of that building.
    expect(await later(CODES[0], true, "LK01")).not.toHaveProperty("noRow");
  });
});

// ---- E8, E13: the real load, the real read, then the functions that say it to a person --------------------------------

describe("doc that (E8, E13)", () => {
  const PROJECT_NAME = "[MAU] Thời Đại";
  const ROWLESS = "MauThoiDai-LK-9M-101";
  /** Each unit of the file, with the number that stands in its code. */
  const UNITS = [ROWLESS, "MauThoiDai-BT-12-05", "77a", "S1.07"] as const;
  let w: World;
  let data: InventoryData;
  const idOf: Record<string, string> = {};

  beforeAll(async () => {
    w = await world("khong_day_doc_that");
    const run = runCommand(w.db, catalogDir({ "khu.json": FIXTURE }));
    expect(run.code, run.out).toBe(0);
    const { rows } = await w.db.owner.query<{ upi: string; code: string }>(
      `select u.upi, split_part(a.value, '/', 2) as code
         from catalog_units u join catalog_aliases a on a.object_key = u.unit_key where a.kind = 'ma_goc'`,
    );
    const upi = new Map(rows.map((r) => [r.code, r.upi]));
    for (const code of [...UNITS, "LK01-05"]) idOf[code] = await offer(w, upi.get(code)!);
    // Ready to list, so the units may go to a customer.
    await w.db.owner.query(
      "update listings set legal_status = 'SPA', occupant_type = 'Vacant' where company_id = $1",
      [w.A],
    );
    data = await withCompany(w.pool, { userId: w.id.LA, companyId: w.A }, (c) =>
      readInventory(c, w.id.LA),
    );
  });
  afterAll(async () => {
    if (w) await dropWorld(w);
  });

  const words = {
    word: (code: string) => (LABELS[code as keyof typeof LABELS] as { pref: string }).pref,
    known: {},
    subTypeValues: {},
  };
  const recordOf = (code: string) => recordsOf(data, new Date())[idOf[code]!]!.unit;

  it("doc that: the record of a unit in no row has its low-rise lines and no line for a row", () => {
    const fields = (code: string) =>
      unitFieldRows(recordOf(code), words as never).map((r) => r.field as string);
    const inRow = fields("LK01-05");
    expect(inRow).toContain("buildingName");
    for (const code of UNITS) {
      expect(fields(code), "empty row line in the record").not.toContain("buildingName");
      expect(fields(code), code).toEqual(
        expect.arrayContaining(inRow.filter((f) => f !== "buildingName")),
      );
    }
    // What the file says of this unit alone is there too.
    expect(fields(ROWLESS)).toEqual(expect.arrayContaining(["finishLevel", "lotPosition"]));
    expect(recordOf(ROWLESS)).toMatchObject({ unitNumber: ROWLESS, stories: 4 });
  });

  it("doc that: the wrong-unit report of a unit in no row has no line for a building", () => {
    const report = (code: string) => {
      const listing = data.current.find((l) => l.id === idOf[code])!;
      return unitErrorReport({
        reportLabel: "[MAU] Báo sai",
        unitLabel: "Căn",
        unitNumber: listing.unitNumber!,
        building: listing.buildingName,
        subdivision: listing.subdivisionName!,
        buildingLabel: "Toà",
        subdivisionLabel: "Dự án",
        field: "Diện tích",
        shown: "80 m²",
        right: "82 m²",
        basis: "",
      }).split("\n");
    };
    for (const code of UNITS)
      expect(report(code).slice(0, 3), "empty building line in the report").toEqual([
        `[MAU] Báo sai căn ${code}`,
        `Dự án: ${PROJECT_NAME}`,
        "Thuộc tính: Diện tích",
      ]);
    expect(report("LK01-05")[1]).toBe("Toà: LK01");
  });

  it("doc that: the subtype guess reads the project though most of its units stand in no row", async () => {
    const around = await withCompany(w.pool, { userId: w.id.LA, companyId: w.A }, (c) =>
      readUnitsAround(c, [PROJECT]),
    );
    expect(around.filter((u) => u.buildingName === undefined)).toHaveLength(7);
    const guess = (building: string | null) => {
      try {
        return guessAround(around, PROJECT, building);
      } catch {
        throw new Error("subtype guess fails on a unit without a building");
      }
    };
    expect(guess("LK01")).toEqual({ value: "Townhouse", from: "stack" });
    // The units of the project are of two subtypes, so a building nobody knows says nothing.
    expect(guess("LK99")).toBeNull();
    expect(guess(null)).toBeNull();
  });

  it("phan khach: what a customer gets of a loaded unit in no row is its project alone; in a row, its row too", () => {
    const send = inventorySendInput(data.current, rowsOf(data));
    const textOf = (code: string) => send.units[idOf[code]!]!.copyText!;
    for (const code of UNITS) {
      expect(textOf(code), "unit code in the customer text").not.toContain(code);
      const lines = textOf(code).split("\n");
      expect(lines, "empty building in the customer text").toContain(
        `${PUBLIC_UNIT_WORDS.project} ${PROJECT_NAME}`,
      );
      expect(textOf(code), "empty building in the customer text").not.toMatch(
        /(^|\n)\s*·|·\s*(·|\n|$)|\n\n|undefined|null/,
      );
      const listing = data.current.find((l) => l.id === idOf[code])!;
      expect(publicUnit(listing).building, "empty building in the customer text").toBeNull();
      expect(JSON.stringify(publicUnit(listing)), "unit code in the customer text").not.toContain(
        code,
      );
    }
    expect(textOf("LK01-05").split("\n")).toContain(
      `${PUBLIC_UNIT_WORDS.building} LK01 · ${PUBLIC_UNIT_WORDS.project} ${PROJECT_NAME}`,
    );
  });
});

// ---- E11: the API role reads the shared catalog and never writes it ---------------------------------------------------

describe("vai api (E11)", () => {
  let w: World;
  beforeAll(async () => {
    w = await world("khong_day_vai_api");
  });
  afterAll(async () => {
    if (w) await dropWorld(w);
  });

  const WRITES = [
    "insert into catalog_units default values",
    "update catalog_units set building_key = null, building_name = null where false",
    "delete from catalog_units where false",
  ];
  const asMember = <T>(fn: Parameters<typeof withCompany<T>>[2]): Promise<T> =>
    withCompany(w.pool, { userId: w.id.LA, companyId: w.A }, fn);
  /** What the API role may do to the units of the catalog and must not; empty when every write is refused by grants. */
  async function apiWrites(): Promise<string[]> {
    const faults: string[] = [];
    for (const sql of WRITES) {
      const said = await asMember((c) => c.query(sql)).then(
        () => "",
        (e: Error) => e.message,
      );
      if (said !== "permission denied for table catalog_units")
        faults.push(`api role writes the shared catalog: ${sql}`);
    }
    return faults;
  }

  it("vai api: after migration 068 every write to the catalog's units is still refused; granted ones are named", async () => {
    // The positive control: the same role on the same door reads the table.
    await asMember((c) => c.query("select count(*) from catalog_units"));
    expect(await apiWrites()).toEqual([]);
    const { rows } = await asMember((c) => c.query("select quote_ident(current_user) as name"));
    const role = (rows[0] as { name: string }).name;
    await w.db.owner.query(`grant insert, update, delete on catalog_units to ${role}`);
    try {
      expect(await apiWrites()).toEqual(
        WRITES.map((sql) => `api role writes the shared catalog: ${sql}`),
      );
    } finally {
      await w.db.owner.query(`revoke insert, update, delete on catalog_units from ${role}`);
    }
  });
});

// ---- E6: a waiting unit matches by any code, only inside the project it was given ------------------------------------

describe("tu khop (E6)", () => {
  const FLATS = "mau-can-ho";
  const HOUSES = "mau-nha-pho";
  /** Written like an apartment's code: an apartment of FLATS and a unit in no row of HOUSES both have it. */
  const BOTH = "B12-07-08";
  const LONG = "MauNhaPho-LK-9M-101";
  const LATER = "B12-07-09";
  const NEVER = "waiting unit with an apartment-like code never matched";
  const LOOSE = "matched without a project";
  const TWICE = "two open listings on one unit in no row";
  /** Units in no row of HOUSES: one whose code the company gave to an apartment, one on offer, one of two at once. */
  const OWN = "MauNhaPho-LK-9M-103";
  const OFFERED = "MauNhaPho-LK-9M-104";
  const RACED = "MauNhaPho-LK-9M-105";

  let w: World;
  const houses = (more: readonly (readonly [string, string])[] = []) =>
    catalogDir({
      "a.json": rowlessFile(HOUSES, [
        [BOTH, "08"],
        [LONG, "101"],
        [OWN, "103"],
        [OFFERED, "104"],
        [RACED, "105"],
        ...more,
      ]),
    });

  beforeAll(async () => {
    w = await world("khong_day_tu_khop");
    await seedApartments(w.db.owner, FLATS, [BOTH]);
    await loadCatalogDir(w.db.owner, houses());
  });
  afterAll(async () => {
    if (w) await dropWorld(w);
  });
  afterEach(async () => {
    await w.db.owner.query("delete from listing_pending_units where company_id = $1", [w.A]);
    await w.db.owner.query("delete from company_pending_units where company_id = $1", [w.A]);
  });

  const inA: RunAs = (fn) => withCompany(w.pool, { userId: w.id.LA, companyId: w.A }, fn);
  const waits = async (code: string, project: string | null = null, company = w.A) =>
    (
      await w.db.owner.query<{ id: string }>(
        `insert into company_pending_units (company_id, raw_code, subdivision_key) values ($1, $2, $3)
         returning id::text`,
        [company, code, project],
      )
    ).rows[0]!.id;
  /** The catalog unit a waiting unit stands on, as «project/code»; null while it waits. */
  const standsOn = async (id: string): Promise<string | null> =>
    (
      await w.db.owner.query<{ value: string | null }>(
        `select (select a.value from catalog_aliases a
                  where a.object_key = p.unit_key and a.kind = 'ma_goc' limit 1) as value
           from company_pending_units p where p.id = $1`,
        [id],
      )
    ).rows[0]!.value;

  it("tu khop: giving the project matches a unit of any code inside it, not the apartment of another project", async () => {
    for (const code of [BOTH, LONG]) {
      const id = await waits(code);
      expect(
        await assignPendingUnitProject(inA, { ids: [id], subdivisionKey: HOUSES }),
        NEVER,
      ).toEqual({ assigned: 1, matched: 1, waiting: 0 });
      expect(await standsOn(id), NEVER).toBe(`${HOUSES}/${code}`);
    }
  });

  it("tu khop: a file import matches a waiting unit of any code that has a project; one without keeps waiting", async () => {
    for (const code of [BOTH, LONG]) {
      const loose = await waits(code);
      const still = (await lookupManyInCompany(inA, [code])).get(code);
      expect(await standsOn(loose), LOOSE).toBeNull();
      expect(still, LOOSE).toEqual({ source: "pending", pendingId: loose, unitKey: null });
      expect(await matchPendingUnits(inA), LOOSE).toEqual({ matched: 0, waiting: 1 });
      await w.db.owner.query("delete from company_pending_units where id = $1", [loose]);

      const id = await waits(code, HOUSES);
      const found = (await lookupManyInCompany(inA, [code])).get(code);
      expect(await standsOn(id), NEVER).toBe(`${HOUSES}/${code}`);
      expect(found).toMatchObject({ source: "pending", pendingId: id });
      expect((found as { unitKey: string | null }).unitKey, NEVER).not.toBeNull();
      await w.db.owner.query("delete from company_pending_units where id = $1", [id]);
    }
  });

  it("tu khop: a code only an apartment of another project has keeps that answer, and the unit waiting under it stays", async () => {
    // An apartment's code only FLATS has, and a unit of HOUSES waiting under the same code: the answer stays the flat.
    await w.db.owner.query(
      `insert into catalog_aliases (object_key, kind, value, source, first_seen)
       values ($1, 'ma_goc', $2, 'danh-muc/thu.json', now())`,
      [key("unt", 900), `${FLATS}/B12-07-10`],
    );
    const id = await waits("B12-07-10", HOUSES);
    expect((await lookupManyInCompany(inA, ["B12-07-10"])).get("B12-07-10")).toEqual({
      source: "catalog",
      unitKeys: [key("unt", 900)],
    });
    expect(await standsOn(id), "matched into another project").toBeNull();
  });

  it("tu khop: a code the company uses for another unit keeps that answer, and the unit waiting under it still matches", async () => {
    await w.db.owner.query(
      `insert into company_catalog_aliases (company_id, unit_key, kind, value)
       select $1, object_key, 'ma', $2 from catalog_aliases where kind = 'ma_goc' and value = $3`,
      [w.A, OWN, `${FLATS}/${BOTH}`],
    );
    const flat = await w.db.owner.query<{ unit_key: string }>(
      "select unit_key from company_catalog_aliases where company_id = $1 and value = $2",
      [w.A, OWN],
    );
    expect(flat.rows).toHaveLength(1);
    const id = await waits(OWN, HOUSES);
    expect((await lookupManyInCompany(inA, [OWN])).get(OWN), "answer of the code changed").toEqual({
      source: "company",
      unitKeys: [flat.rows[0]!.unit_key],
    });
    expect(await standsOn(id), NEVER).toBe(`${HOUSES}/${OWN}`);
  });

  it("tu khop: at the button, a company's own code finds its unit however either was typed; one taken back while codes are looked up does not", async () => {
    const o = w.db.owner;
    // Stored and typed in two ways of writing: a code of any form, and one that reads as a row and a number.
    const TYPED: [stored: string, typed: string][] = [
      ["Riêng–A–1", "riêng–a–1"],
      ["RIÊNG-B-2", "riêng – b – 2"],
      ["ZZ78–12", "zz78–12"],
      ["ZZ79-12", "zz79 – 12"],
    ];
    const flat = await o.query<{ key: string }>(
      "select object_key as key from catalog_aliases where kind = 'ma_goc' and value = $1",
      [`${HOUSES}/${RACED}`],
    );
    const teach = (value: string) =>
      o.query(
        "insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', $3)",
        [w.A, flat.rows[0]!.key, value],
      );
    try {
      for (const [stored, typed] of TYPED) {
        await teach(stored);
        const id = await waits(typed, HOUSES);
        expect(await matchPendingUnits(inA, { ids: [id] }, "press"), `«${typed}» lost`).toEqual({
          matched: 1,
          waiting: 0,
        });
        expect(await standsOn(id)).toBe(`${HOUSES}/${RACED}`);
        await o.query("update company_catalog_aliases set retired_at = now() where value = $1", [
          stored,
        ]);
      }
      // The import that had taught the code is undone between the look-up and the write.
      await teach("RIÊNG-C-3");
      const gone = await waits("riêng-c-3", HOUSES);
      let trips = 0;
      const between: RunAs = async (fn) => {
        if ((trips += 1) === 2)
          await o.query("update company_catalog_aliases set retired_at = now() where value = $1", [
            "RIÊNG-C-3",
          ]);
        return inA(fn);
      };
      const LATE = "matched by a code that is no longer the company's";
      expect(await matchPendingUnits(between, { ids: [gone] }, "press"), LATE).toEqual({
        matched: 0,
        waiting: 1,
      });
      expect(await standsOn(gone), LATE).toBeNull();
    } finally {
      await o.query("delete from company_catalog_aliases where unit_key = $1", [flat.rows[0]!.key]);
    }
  });

  /** An open listing on a waiting unit, as the owner of the tables. */
  const offerWaiting = async (id: string) => {
    const listing = crypto.randomUUID();
    await w.db.owner.query(
      "insert into listings (id, company_id, standard_status, list_price) values ($1, $2, 'Incomplete', 3000000000)",
      [listing, w.A],
    );
    await w.db.owner.query(
      "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, true)",
      [listing, w.A, id],
    );
  };
  /** The units in no row company A offers twice: on the unit itself, or on a waiting unit matched to it. */
  const twice = async () =>
    (
      await w.db.owner.query<{ value: string }>(
        `select a.value from (
           select u.unit_key from listing_units l join catalog_units u on u.upi = l.upi
            where l.open and l.company_id = $1
           union all
           select p.unit_key from listing_pending_units l join company_pending_units p on p.id = l.pending_unit_id
            where l.open and l.company_id = $1) t
           join catalog_aliases a on a.object_key = t.unit_key and a.kind = 'ma_goc'
          group by a.value having count(*) > 1`,
        [w.A],
      )
    ).rows.map((r) => r.value);

  it("tu khop: a unit in no row already on offer takes no second open listing, at an import, at the button or when the project is given", async () => {
    const { rows } = await w.db.owner.query<{ upi: string }>(
      `select u.upi from catalog_units u join catalog_aliases a on a.object_key = u.unit_key where a.value = $1`,
      [`${HOUSES}/${OFFERED}`],
    );
    await offer(w, rows[0]!.upi);
    const id = await waits(OFFERED, HOUSES);
    await offerWaiting(id);
    expect((await lookupManyInCompany(inA, [OFFERED])).get(OFFERED), TWICE).toEqual({
      source: "pending",
      pendingId: id,
      unitKey: null,
    });
    expect(await matchPendingUnits(inA), TWICE).toEqual({ matched: 0, waiting: 1 });
    expect(
      await assignPendingUnitProject(inA, { ids: [id], subdivisionKey: HOUSES }),
      TWICE,
    ).toEqual({ assigned: 1, matched: 0, waiting: 1 });
    expect(await twice(), TWICE).toEqual([]);
  });

  it("tu khop: of two imports at once on one unit in no row, the second reads what the first wrote", async () => {
    // One unit under two spellings, each waiting with an open listing of its own.
    const codes = [RACED, RACED.replaceAll("-", " - ")];
    const ids: string[] = [];
    for (const code of codes) {
      const id = await waits(code, HOUSES);
      await offerWaiting(id);
      ids.push(id);
    }
    let finish!: () => void;
    const held = new Promise<void>((r) => (finish = r));
    let reach!: () => void;
    const reached = new Promise<void>((r) => (reach = r));
    const first = inA(async (c) => {
      const found = await lookupManyInCompany((fn) => fn(c), [codes[0]!]);
      reach();
      await held;
      return found;
    });
    await Promise.race([reached, first]);
    const second = lookupManyInCompany(inA, [codes[1]!]);
    // Long enough for the second to read what is on offer, were nothing to hold it.
    setTimeout(finish, 500);
    await Promise.all([first, second]);
    expect(await twice(), `${TWICE}, from two imports at once`).toEqual([]);
    expect([await standsOn(ids[0]!), await standsOn(ids[1]!)]).toEqual([
      `${HOUSES}/${RACED}`,
      null,
    ]);
  });

  it("tu khop: a later catalog load matches the unit that has a project and leaves the one without", async () => {
    const told = await waits(LATER, HOUSES);
    const loose = await waits(`${LATER}a`);
    const app = w.pool as Parameters<typeof matchAfterCatalogLoad>[0];
    expect(await matchAfterCatalogLoad(app, w.db.owner)).toMatchObject({ matched: 0 });
    await loadCatalogDir(
      w.db.owner,
      houses([
        [LATER, "09"],
        [`${LATER}a`, "09A"],
      ]),
    );
    expect(await matchAfterCatalogLoad(app, w.db.owner), NEVER).toMatchObject({ matched: 1 });
    expect(await standsOn(told), NEVER).toBe(`${HOUSES}/${LATER}`);
    expect(await standsOn(loose), LOOSE).toBeNull();
  });

  it("tu khop: a file whose code is an apartment's and a unit's in no row is asked about and attaches no unit", async () => {
    const marked = await inA((c) =>
      previewImport(c, { headers: ["Mã căn", "Giá"], rows: [[BOTH, "5 tỷ"]] }, NO_CHOICES),
    );
    const cell = marked.cells[0]![0]!;
    expect(cell, "a code of two kinds was attached").toMatchObject({ mark: "ask", value: null });
    expect(marked.counts.ask).toBeGreaterThan(0);
    const { rows } = await w.db.owner.query("select 1 from company_pending_units");
    expect(rows).toHaveLength(0);
  });

  it("tu khop: matching the units of company A leaves every row of company B as it was", async () => {
    await waits(BOTH, HOUSES, w.B);
    await waits(LONG, null, w.B);
    const ofB = async () =>
      (
        await w.db.owner.query<{ h: string }>(
          "select md5(string_agg(p::text, '|' order by p.id)) as h from company_pending_units p where company_id = $1",
          [w.B],
        )
      ).rows[0]!.h;
    const before = await ofB();
    try {
      const id = await waits(BOTH, HOUSES);
      await lookupManyInCompany(inA, [BOTH, LONG]);
      await matchPendingUnits(inA);
      expect(await standsOn(id), NEVER).toBe(`${HOUSES}/${BOTH}`);
      expect(await ofB(), "company B changed").toBe(before);
    } finally {
      await w.db.owner.query("delete from company_pending_units where company_id = $1", [w.B]);
    }
  });

  it("tu khop: the inventory reads a catalog unit in no row with no building, never with a made-up one", async () => {
    const { rows } = await w.db.owner.query<{ upi: string }>(
      `select u.upi from catalog_units u join catalog_aliases a on a.object_key = u.unit_key where a.value = $1`,
      [`${HOUSES}/${LONG}`],
    );
    const upi = rows[0]!.upi;
    const id = await offer(w, upi);
    const read = await inA((c) => readInventory(c, w.id.LA));
    expect(read.current.find((l) => l.id === id)).toMatchObject({ buildingName: "" });
    const unit = read.units.find((u) => u.upi === upi)!;
    expect(unit.buildingName ?? null, "unit in no row reads a building").toBeNull();
    expect([unit.unitNumber, unit.bareNumber]).toEqual([LONG, "101"]);
  });
});
