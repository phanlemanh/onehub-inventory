// Row NT-G (thap-tang-danh-muc-bang-hang), evals E1–E3 on this lane's Postgres. E1 «nap:» loads the shared low-rise
// batch with the loader the command runs; E2 «lenh:» runs the command itself as a process; E3 «khop:» imports pending
// units through the real /api/v1/imports handlers, matches them with the company layer's matchPendingUnits through
// withCompany under the API role, and reads them with readInventory, as the inventory page does.
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { sampleCatalog } from "@/modules/catalog";
import { loadCatalogSource } from "@/modules/catalog/load-source";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { matchPendingUnits } from "@/modules/company-config/server";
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

import { tempDir } from "../support/temp-dir";
import { asPerson, dropWorld, world, type World } from "./bang-quyen-world";
import { scratchDb, type ScratchDb } from "./helpers";
import { firstOf, LO_PROJECT, thapTangBatch, type LoBatch, type LoRow } from "./thap-tang-lo";

// The catalog's server door is imported by the read; outside Next.js its "server-only" guard has nothing to guard.
vi.mock("server-only", () => ({}));

const ROOT = join(__dirname, "../..");
const CATALOG_TABLES = [
  "catalog_nodes",
  "catalog_buildings",
  "catalog_stacks",
  "catalog_units",
  "catalog_aliases",
];
const dbs: ScratchDb[] = [];
const worlds: World[] = [];
afterEach(async () => {
  for (const d of dbs.splice(0)) await d.drop();
  for (const w of worlds.splice(0)) await dropWorld(w);
});

async function freshDb(suffix: string): Promise<ScratchDb> {
  const d = await scratchDb(suffix, undefined, { prefix: "thap_tang" });
  dbs.push(d);
  return d;
}

async function loadSample(owner: ScratchDb["owner"]): Promise<void> {
  for (const s of catalogLoadStatements(sampleCatalog())) await owner.query(s.text, s.values);
}

async function counts(
  owner: ScratchDb["owner"],
  tables: readonly string[],
): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  for (const t of tables)
    out[t] = Number((await owner.query(`select count(*) from ${t}`)).rows[0].count);
  return out;
}

/** Every row of the five catalog tables as text, keyed by table and primary key (aliases by id). */
async function catalogRows(owner: ScratchDb["owner"]): Promise<Map<string, string>> {
  const keyOf: Record<string, string> = {
    catalog_nodes: "slug",
    catalog_buildings: "building_key",
    catalog_stacks: "stack_key",
    catalog_units: "unit_key",
    catalog_aliases: "id",
  };
  const out = new Map<string, string>();
  for (const t of CATALOG_TABLES) {
    const { rows } = await owner.query(`select ${keyOf[t]}::text as k, t::text as v from ${t} t`);
    for (const r of rows) out.set(`${t}:${r.k}`, r.v);
  }
  return out;
}

const ok = (r: Awaited<ReturnType<typeof loadCatalogSource>>) => {
  if (!r.ok) throw new Error(r.errors.join("\n"));
  return r.counts;
};

describe("thap-tang E1 (nap:)", () => {
  it("nap: lo-moi — 3 rows under their complexes, 9 units without floor or stack, 9 codes; counts printed", async () => {
    const d = await freshDb("lo_moi");
    const counted = ok(await loadCatalogSource(d.owner, thapTangBatch()));

    expect(counted).toEqual({ nodes: 3, buildings: 3, units: 9, aliases: 9 });
    const b = await d.owner.query(
      "select building_name, complex_key, subdivision_key from catalog_buildings order by 1",
    );
    expect(b.rows).toEqual([
      {
        building_name: "Dãy BT1",
        complex_key: `${LO_PROJECT.slug}-p2`,
        subdivision_key: LO_PROJECT.slug,
      },
      {
        building_name: "Dãy LD1",
        complex_key: `${LO_PROJECT.slug}-p1`,
        subdivision_key: LO_PROJECT.slug,
      },
      {
        building_name: "Dãy LK1",
        complex_key: `${LO_PROJECT.slug}-p1`,
        subdivision_key: LO_PROJECT.slug,
      },
    ]);
    const u = await d.owner.query(
      "select property_type, property_sub_type, count(*)::int as n, bool_and(floor is null and stack is null) as flat " +
        "from catalog_units group by 1, 2 order by 2",
    );
    expect(u.rows).toEqual([
      {
        property_type: "Residential",
        property_sub_type: "Single Family Residence",
        n: 4,
        flat: true,
      },
      { property_type: "Residential", property_sub_type: "Townhouse", n: 4, flat: true },
      { property_type: "Land", property_sub_type: "Unimproved Land", n: 1, flat: true },
    ]);
    const a = await d.owner.query(
      "select value from catalog_aliases where kind = 'ma_goc' order by value",
    );
    expect(a.rows).toHaveLength(9);
    expect(a.rows.map((r) => r.value)).toContain(`${LO_PROJECT.slug}/LK1-05`);
    expect(a.rows.every((r) => String(r.value).startsWith(`${LO_PROJECT.slug}/`))).toBe(true);
  });

  it("nap: lo-lai — loading the same file again adds nothing and counts zero", async () => {
    const d = await freshDb("lo_lai");
    ok(await loadCatalogSource(d.owner, thapTangBatch()));
    const before = await counts(d.owner, CATALOG_TABLES);
    expect(before["catalog_units"]).toBe(9); // positive control: the first load wrote

    expect(ok(await loadCatalogSource(d.owner, thapTangBatch()))).toEqual({
      nodes: 0,
      buildings: 0,
      units: 0,
      aliases: 0,
    });
    expect(await counts(d.owner, CATALOG_TABLES)).toEqual(before);
  });

  it("nap: can-ho-giu-nguyen — every apartment row stored before is the same after the low-rise load", async () => {
    const d = await freshDb("can_ho");
    await loadSample(d.owner);
    const before = await catalogRows(d.owner);
    expect(before.size).toBeGreaterThan(400); // positive control: the sample catalog is there

    ok(await loadCatalogSource(d.owner, thapTangBatch()));
    const after = await catalogRows(d.owner);
    const changed = [...before].filter(([k, v]) => after.get(k) !== v).map(([k]) => k);
    expect(changed).toEqual([]);
    expect(after.size).toBe(before.size + 3 + 3 + 9 + 9);
  });

  it("nap: khong-ghi-du-lieu-san — no table with a company_id changes", async () => {
    const w = await world("thap_tang_san");
    worlds.push(w);
    await loadSample(w.db.owner);
    const { rows } = await w.db.owner.query(
      "select distinct table_schema || '.' || table_name as t from information_schema.columns " +
        "where column_name = 'company_id' and table_schema not in ('pg_catalog', 'information_schema') order by 1",
    );
    const tables = rows.map((r) => String(r.t));
    expect(tables.length).toBeGreaterThan(10);
    await importPending(w, ["LK9-01"]);
    const unit = (
      await w.db.owner.query("select unit_key from catalog_units order by unit_key limit 1")
    ).rows[0].unit_key;
    for (const c of [w.A, w.B])
      await w.db.owner.query(
        "insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', $3)",
        [c, unit, `MA-RIENG-${c.slice(0, 4)}`],
      );
    const before = await counts(w.db.owner, tables);
    expect(before["public.company_pending_units"]).toBeGreaterThan(0); // positive control: the company data is there
    expect(before["public.company_catalog_aliases"]).toBe(2);

    ok(await loadCatalogSource(w.db.owner, thapTangBatch()));
    expect(await counts(w.db.owner, tables)).toEqual(before);
  });
});

/** Runs the command itself on a file, as the owner would. */
function runCommand(
  d: ScratchDb,
  batch: unknown,
): { status: number | null; stdout: string; stderr: string } {
  const file = join(tempDir("thap-tang-lo-"), "lo.json");
  writeFileSync(file, JSON.stringify(batch));
  const r = spawnSync("npx", ["tsx", "db/scripts/nap-danh-muc.ts", file, d.name], {
    cwd: ROOT,
    env: process.env,
    encoding: "utf8",
  });
  return { status: r.status, stdout: r.stdout, stderr: r.stderr };
}

/** Each broken class: one item broken in a good batch, and the text stderr must hold. */
const BROKEN: [string, (b: LoBatch) => string][] = [
  [
    "thieu-truong",
    (b) => (
      delete b.items[firstOf(b, "unit")]!["unitNumber"],
      `items[${firstOf(b, "unit")}].unitNumber`
    ),
  ],
  [
    "tang-sai-mau",
    (b) => ((b.items[firstOf(b, "unit")]!["floor"] = "05"), `items[${firstOf(b, "unit")}].floor`),
  ],
  [
    "toa-tro-nut-khong-co",
    (b) => (
      (b.items[firstOf(b, "building")]!["nodeSlug"] = "khong-co-nut"),
      `items[${firstOf(b, "building")}].nodeSlug`
    ),
  ],
  [
    "can-tro-toa-khong-co",
    (b) => (
      (b.items[firstOf(b, "unit")]!["buildingKey"] = "bld_00000000000000000000000000"),
      `items[${firstOf(b, "unit")}].buildingKey`
    ),
  ],
  [
    "khoa-sai-mau",
    (b) => (
      (b.items[firstOf(b, "building")]!["buildingKey"] = "bld_sai"),
      `items[${firstOf(b, "building")}].buildingKey`
    ),
  ],
  [
    "trang-thai-khac-active",
    (b) => (
      (b.items[firstOf(b, "unit")]!["status"] = "merged"),
      `items[${firstOf(b, "unit")}].status`
    ),
  ],
];

describe("thap-tang E2 (lenh:)", () => {
  it("lenh: tot — exit 0 and the four count lines", async () => {
    const d = await freshDb("lenh_tot");
    const r = runCommand(d, thapTangBatch());
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout.split("\n").filter(Boolean)).toEqual([
      "nút: 3",
      "dãy: 3",
      "căn: 9",
      "mã gốc: 9",
    ]);
  });

  for (const [name, breakIt] of BROKEN)
    it(`lenh: hong-${name} — refuses the whole file, names the item and field, writes nothing`, async () => {
      const d = await freshDb(`lenh_${name}`);
      const before = await counts(d.owner, CATALOG_TABLES);
      const b = thapTangBatch();
      const where = breakIt(b);
      const r = runCommand(d, b);
      expect(r.status).not.toBe(0);
      expect(r.stderr).toContain(where);
      expect(await counts(d.owner, CATALOG_TABLES)).toEqual(before);
    });

  it("lenh: hong-trung-khoa-khac-gia-tri — a stored unit given another type is refused by key", async () => {
    const d = await freshDb("lenh_trung");
    expect(runCommand(d, thapTangBatch()).status).toBe(0); // positive control: the good file loads
    const before = await counts(d.owner, CATALOG_TABLES);
    const b = thapTangBatch();
    const i = firstOf(b, "unit");
    const attrs = b.items[i]!["attributes"] as Record<string, { value: string }>;
    attrs["propertySubType"]!.value = "Single Family Residence";
    const r = runCommand(d, b);
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain(
      `căn ${String(b.items[i]!["unitKey"])} đã có trong danh mục với property_sub_type khác`,
    );
    expect(await counts(d.owner, CATALOG_TABLES)).toEqual(before);
  });
});

const ORIGIN = "http://127.0.0.1:3490";
const HEADERS = ["Mã căn", "Block", "DT"];

/** Imports `codes` as pending units of company A, through its list agent and the real import handlers. */
async function importPending(w: World, codes: string[]): Promise<string[]> {
  const code = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-thap-tang", sender: code.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const send = (url: string, body: unknown, c?: string) =>
    new Request(url, {
      method: "POST",
      headers: { "content-type": "application/json", ...(c ? { cookie: c } : {}) },
      body: JSON.stringify(body),
    });
  const email = w.email.LA;
  await auth.requestCode(send(`${ORIGIN}/api/v1/auth/code`, { email }));
  const otp = [...code.sent]
    .reverse()
    .find((m) => m.email === email)
    ?.text.match(/\b\d{6}\b/)?.[0];
  const signed = await auth.verifyCode(send(`${ORIGIN}/api/v1/auth/session`, { email, code: otp }));
  expect(signed.ok).toBe(true);
  const cookie = (signed.headers.get("set-cookie") ?? "").split(";")[0]!;
  const imports = createImportsHandlers({ door, withCompany });
  const rows = codes.map((c) => [c, "[Dãy]", "80"]);
  const choices = {
    ...NO_CHOICES,
    columns: { 1: { target: { standard: "Unit.buildingName" } } },
    units: Object.fromEntries(codes.map((c) => [c.trim().toLowerCase(), { pending: true }])),
  };
  const preview = await imports.preview(
    send(`${ORIGIN}/api/v1/imports/preview`, { headers: HEADERS, rows, choices }, cookie),
  );
  expect(preview.status).toBe(200);
  const p = (await preview.json()) as { counts: Record<string, number>; createCount: number };
  const opened = await imports.open(
    send(
      `${ORIGIN}/api/v1/imports`,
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
    send(
      `${ORIGIN}/api/v1/imports/${id}/batches`,
      { headers: HEADERS, rows, choices, batchNo: 0, rowOffset: 0, last: true },
      cookie,
    ),
    id,
  );
  expect(batch.status).toBe(200);
  return codes.map((_, i) => listingIdOf(id, i));
}

/** The company's matching, committed as its route does. */
const matchA = (w: World) =>
  withCompany(w.pool, { userId: w.id.LA, companyId: w.A }, (c) => matchPendingUnits((fn) => fn(c)));

/** The catalog unit a pending code of company A now points at (null while it waits). */
async function pendingUnitKey(w: World, raw: string): Promise<string | null> {
  const { rows } = await w.db.owner.query(
    "select unit_key from company_pending_units where company_id = $1 and upper(trim(raw_code)) = upper(trim($2))",
    [w.A, raw],
  );
  expect(rows).toHaveLength(1);
  return rows[0].unit_key;
}

async function batchUnitKey(w: World, code: string, project = LO_PROJECT.slug): Promise<string> {
  const { rows } = await w.db.owner.query(
    "select object_key from catalog_aliases where kind = 'ma_goc' and value = $1",
    [`${project}/${code}`],
  );
  expect(rows).toHaveLength(1);
  return rows[0].object_key;
}

async function khopWorld(suffix: string): Promise<World> {
  const w = await world(`thap_tang_${suffix}`);
  worlds.push(w);
  return w;
}

describe("thap-tang E3 (khop:)", () => {
  it("khop: sau-khi-nap — LK1-05 waits, the load lands, one press matches it under its project and complex", async () => {
    const w = await khopWorld("khop_nap");
    await loadSample(w.db.owner);
    const [listingId] = await importPending(w, ["LK1-05"]);
    await matchA(w);
    expect(await pendingUnitKey(w, "LK1-05")).toBeNull(); // before the load: nothing to match

    ok(await loadCatalogSource(w.db.owner, thapTangBatch()));
    await matchA(w);

    expect(await pendingUnitKey(w, "LK1-05")).toBe(await batchUnitKey(w, "LK1-05"));
    const read = await asPerson(w, "LA", w.A, (c) => readInventory(c, w.id.LA));
    const upi = read.listingUnits.find((x) => x.listingId === listingId)!.upi;
    const unit = read.units.find((u) => u.upi === upi)!;
    expect(unit.subdivisionName).toBe(LO_PROJECT.name);
    expect(unit.complexName).toBe("[Phân khu 1]");
  });

  it("khop: chu-thuong — « lk1-05 » matches the same unit", async () => {
    const w = await khopWorld("khop_thuong");
    await importPending(w, [" lk1-05 "]);
    ok(await loadCatalogSource(w.db.owner, thapTangBatch()));
    await matchA(w);
    expect(await pendingUnitKey(w, "LK1-05")).toBe(await batchUnitKey(w, "LK1-05"));
  });

  it("khop: hai-du-an — a code in two projects stays pending", async () => {
    const w = await khopWorld("khop_hai");
    await importPending(w, ["LK2-01"]);
    const lk2: LoRow[] = [
      { code: "LK2", name: "Dãy LK2", complex: "p1", units: [{ no: "01", subType: "Townhouse" }] },
    ];
    ok(
      await loadCatalogSource(
        w.db.owner,
        thapTangBatch({ project: { slug: "thu-hai-x", name: "[Dự án X]" }, rows: lk2, salt: 50 }),
      ),
    );
    ok(
      await loadCatalogSource(
        w.db.owner,
        thapTangBatch({ project: { slug: "thu-hai-y", name: "[Dự án Y]" }, rows: lk2, salt: 90 }),
      ),
    );
    const twins = await w.db.owner.query(
      "select split_part(value, '/', 1) as project from catalog_aliases where kind = 'ma_goc' and split_part(value, '/', 2) = 'LK2-01'",
    );
    expect(new Set(twins.rows.map((r) => r.project))).toEqual(new Set(["thu-hai-x", "thu-hai-y"])); // positive control

    await matchA(w);
    expect(await pendingUnitKey(w, "LK2-01")).toBeNull();
  });

  it("khop: can-ho-van-khop — an apartment code still matches when the catalog also holds the low-rise rows", async () => {
    const w = await khopWorld("khop_can_ho");
    const sample = sampleCatalog();
    const alias = sample.aliases.find(
      (a) => a.kind === "ma_goc" && a.objectKey.startsWith("unt_"),
    )!;
    const code = alias.value.split("/")[1]!;
    await importPending(w, [code]);
    await loadSample(w.db.owner);
    ok(await loadCatalogSource(w.db.owner, thapTangBatch()));
    await matchA(w);
    expect(await pendingUnitKey(w, code)).toBe(alias.objectKey);
  });

  it("khop: khong-co — LK9-99 is in no catalog and stays pending", async () => {
    const w = await khopWorld("khop_khong");
    await importPending(w, ["LK9-99"]);
    ok(await loadCatalogSource(w.db.owner, thapTangBatch()));
    await matchA(w);
    expect(await pendingUnitKey(w, "LK9-99")).toBeNull();
  });
});
