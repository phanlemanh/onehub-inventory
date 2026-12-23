// Row DT-5a (ten-du-an-can-cho-ra-mat), evals E1, E3, E4, E5, E6 in the database: a company's waiting unit that was
// given a project of the shared catalog shows that project's name wherever the inventory read reaches. The project is
// given through the company layer's own assignPendingUnitProject, the read is the real readInventory inside withCompany
// under the API role, and the grid rows, records, tree and customer copy are built by the code the screens call.
//   «mot ten» (E1) — four roles read one name on the grid, the record, the tree, the filter and the settings part.
//   «ban chep» (E3) — the customer copy names it as the copy of a catalog unit of that project does.
//   «nhu hom nay», «giu phan khu», «thu tu» (E4) — what already worked stays.
//   «hai san», «nam nghin can cho» (E5) — another company sees nothing; 5,000 waiting units read under 1.5 s.
//   «nap ten» (E6) — the release's own load command takes a file that only names a project.
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, it, vi } from "vitest";

import { catalogAttributesOf, placesOf, recordsOf, rowsOf } from "@/app/(app)/inventory-view";
import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import type { GridRow } from "@/components/candidate/data-region";
import { filterRows } from "@/components/candidate/grid-view";
import { mintKey, readCatalogFile, sampleCatalog, type KeyPrefix } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { searchProjects } from "@/modules/company-config/projects";
import { assignPendingUnitProject, readLayer } from "@/modules/company-config/server";
import { withCompany } from "@/modules/identity/with-company";
import type { InventoryData } from "@/modules/listings/inventory-data";
import { readInventory } from "@/modules/listings/inventory-read";
import { geoFiltersFor, geoTree, type GeoNode } from "@/modules/listings/ui/geo-tree";
import {
  INVENTORY_FIELDS,
  inventoryColumns,
  type InventoryField,
} from "@/modules/listings/ui/inventory-rows";
import { customerCopies } from "@/modules/sharing";

import { DEFAULT_DIR, writeCatalog } from "../../db/scripts/nap-danh-muc";
import { tempDir } from "../support/temp-dir";
import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";

// The catalog's server door is imported by the read; outside Next.js its "server-only" guard has nothing to guard.
vi.mock("server-only", () => ({}));

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const ONE = { slug: "mau-du-an-mot", name: "[MAU] Dự án Một" } as const;
const TWO = { slug: "mau-du-an-hai", name: "[MAU] Dự án Hai" } as const;
const COLUMNS = inventoryColumns(
  Object.fromEntries(INVENTORY_FIELDS.map((f) => [f, f])) as Record<InventoryField, string>,
);

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

let minted = 0;
const mint = (prefix: KeyPrefix) =>
  mintKey(prefix, 1_700_000_000_000 + ++minted, Array(16).fill(1));

/** A project of the shared catalog that only has a name: a catalog file with no rows, written by the load's writer. */
async function nameOnly(w: World, project: { slug: string; name: string }): Promise<void> {
  const read = readCatalogFile({ project, rows: [] }, "test", {
    mint,
    firstSeen: "2026-12-01T00:00:00.000Z",
  });
  if (!read.ok) throw new Error(`refused: ${JSON.stringify(read.errors)}`);
  await writeCatalog(w.db.owner, read.catalog);
}

async function made(suffix: string): Promise<World> {
  const w = await world(`ten_du_an_${suffix}`);
  worlds.push(w);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
  await nameOnly(w, ONE);
  await nameOnly(w, TWO);
  return w;
}

interface Waiting {
  id: string;
  listingId: string;
}

/** An open listing ready to send, written as the owner (a fixture); `at` is when it was entered. */
async function listingOf(w: World, company: string, keeper: Person, at: string): Promise<string> {
  const { rows } = await w.db.owner.query<{ id: string }>(
    `insert into listings (id, company_id, standard_status, list_price, fee_inclusion, legal_status,
                           occupant_type, list_agent_user_id, list_agent_full_name,
                           original_entry_timestamp, last_confirmed_at)
     values (gen_random_uuid(), $1, 'Active', 9000000000, 'Included', 'Sổ hồng', 'Vacant', $2, '[Tên]', $3, now()) returning id::text`,
    [company, w.id[keeper], at],
  );
  return rows[0]!.id;
}

/** A company's unit the catalog does not have (or, with `unitKey`, one it has matched), with one open listing. */
async function waiting(
  w: World,
  code: string,
  opts: {
    tower?: string;
    unitKey?: string;
    project?: string;
    company?: string;
    keeper?: Person;
    at?: string;
  } = {},
): Promise<Waiting> {
  const company = opts.company ?? w.A;
  const { rows } = await w.db.owner.query<{ id: string }>(
    `insert into company_pending_units (company_id, raw_code, building_text, unit_key, matched_at, subdivision_key)
     values ($1, $2, $3, $4::text, case when $4::text is null then null else now() end, $5) returning id::text`,
    [company, code, opts.tower ?? null, opts.unitKey ?? null, opts.project ?? null],
  );
  const id = rows[0]!.id;
  const listingId = await listingOf(
    w,
    company,
    opts.keeper ?? "LA",
    opts.at ?? "2026-12-01T00:00:00Z",
  );
  await w.db.owner.query(
    "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, true)",
    [listingId, company, id],
  );
  return { id, listingId };
}

interface CatalogUnit {
  unit_key: string;
  upi: string;
  slug: string;
  project: string;
  complex: string;
  building: string;
}

/** A catalog unit that stands in a complex, with the names the tree shows. */
async function catalogUnit(w: World): Promise<CatalogUnit> {
  const { rows } = await w.db.owner.query<CatalogUnit>(
    `select u.unit_key, u.upi, p.slug, p.name as project, c.name as complex, u.building_name as building
       from catalog_units u join catalog_nodes p on p.slug = u.subdivision_key
       join catalog_nodes c on c.slug = u.complex_key order by u.unit_key limit 1`,
  );
  return rows[0]!;
}

async function onCatalog(w: World, unit: CatalogUnit): Promise<string> {
  const id = await listingOf(w, w.A, "LA", "2026-12-01T00:00:00Z");
  await w.db.owner.query(
    "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
    [id, w.A, unit.upi],
  );
  return id;
}

/** Gives units a project the way the Settings screen does, committed, as the list agent. */
async function assign(w: World, units: readonly Waiting[], slug: string): Promise<void> {
  const answer = await withCompany(w.pool, { userId: w.id.LA, companyId: w.A }, (c) =>
    assignPendingUnitProject((fn) => fn(c), { ids: units.map((u) => u.id), subdivisionKey: slug }),
  );
  expect(answer).toEqual({ assigned: units.length, matched: 0, waiting: units.length });
}

const readAs = (w: World, who: Person, company = w.A): Promise<InventoryData> =>
  asPerson(w, who, company, (c) => readInventory(c, w.id[who]));

const rowOf = (read: InventoryData, listingId: string): GridRow =>
  (rowsOf(read) as GridRow[]).find((r) => r.id === listingId)!;

/** The grid's project of a listing is `want` (undefined: none); throws the pinned message otherwise. */
function checkProject(read: InventoryData, code: string, listingId: string, want?: string): void {
  const got = rowOf(read, listingId)["Listing.subdivisionName"] ?? undefined;
  if (got !== want)
    throw new Error(`grid project of ${code} reads ${got ?? "—"}, expected ${want ?? "—"}`);
}

const flat = (nodes: readonly GeoNode[]): GeoNode[] =>
  nodes.flatMap((n) => [n, ...flat(n.children)]);
const treeOf = (read: InventoryData) => geoTree(rowsOf(read) as GridRow[], placesOf(read));
const sorted = (ids: readonly unknown[]) => ids.map(String).sort();

describe("mot ten (E1)", () => {
  it("mot ten: the four roles read one name on the grid, the record, the tree, the filter and the settings part", async () => {
    const w = await made("mot_ten");
    const tower = await waiting(w, "M1-0801", { tower: "[MAU] Tháp M1" });
    const bare = await waiting(w, "M1-1204");
    const alone = await waiting(w, "HAI-01");
    const none = await waiting(w, "CHO-01", { tower: "[MAU] Tháp lạ" });
    await assign(w, [tower, bare], ONE.slug);
    await assign(w, [alone], TWO.slug);
    const want = [
      ["M1-0801", tower, ONE.name],
      ["M1-1204", bare, ONE.name],
      ["HAI-01", alone, TWO.name],
      ["CHO-01", none, undefined],
    ] as const;

    for (const who of ["LA", "BA", "TL", "CA"] as const) {
      const read = await readAs(w, who);
      const rows = rowsOf(read) as GridRow[];
      expect(rows, who).toHaveLength(4);
      const records = recordsOf(read, new Date("2026-12-20T00:00:00Z"));
      for (const [code, unit, name] of want) {
        checkProject(read, code, unit.listingId, name);
        expect(records[unit.listingId]!.unit.subdivisionName, `${who} record ${code}`).toBe(
          name ?? null,
        );
      }
      const tree = treeOf(read);
      for (const [name, units] of [
        [ONE.name, [tower, bare]],
        [TWO.name, [alone]],
      ] as const) {
        const node = tree.find((n) => n.name === name);
        if (!node) throw new Error(`tree has no project «${name}»`);
        expect(node.count, `${who} tree ${name}`).toBe(units.length);
        const ids = sorted(units.map((u) => u.listingId));
        const picked = filterRows(rows, COLUMNS, geoFiltersFor(tree, [node.key]));
        expect(sorted(picked.map((r) => r.id)), `${who} picks ${name}`).toEqual(ids);
        const typed = filterRows(rows, COLUMNS, { "Listing.subdivisionName": name });
        expect(sorted(typed.map((r) => r.id)), `${who} types ${name}`).toEqual(ids);
      }
      const layer = await asPerson(w, who, w.A, (c) => readLayer((fn) => fn(c)));
      const settings = new Map(layer.pendingUnits.map((p) => [p.id, p.subdivisionName]));
      for (const [code, unit, name] of want)
        expect(settings.get(unit.id) ?? undefined, `${who} settings ${code}`).toBe(name);
    }
  });
});

describe("ban chep (E3)", () => {
  it("ban chep: the customer copy names the project as the copy of a catalog unit of it does", async () => {
    const w = await made("ban_chep");
    const unit = await catalogUnit(w);
    const control = await onCatalog(w, unit);
    const given = await waiting(w, "M1-0801", { tower: "[MAU] Tháp M1" });
    const none = await waiting(w, "CHO-01", { tower: "[MAU] Tháp lạ" });
    const bare = await waiting(w, "M1-1204");
    await assign(w, [given, bare], unit.slug);

    const read = await readAs(w, "BA");
    const copies = new Map(
      customerCopies(read.current, PUBLIC_UNIT_WORDS, catalogAttributesOf(read)).map((c) => [
        c.id,
        c.copyText,
      ]),
    );
    const part = `${PUBLIC_UNIT_WORDS.project} ${unit.project}`;
    /** The line of a copy that names the place, split at its separators. */
    const place = (id: string) =>
      copies
        .get(id)
        ?.split("\n")
        .find((l) => l.startsWith(PUBLIC_UNIT_WORDS.building))
        ?.split(" · ");
    expect(place(control), "the copy of the catalog unit").toEqual([
      `${PUBLIC_UNIT_WORDS.building} ${unit.building}`,
      part,
    ]);
    if (!copies.get(given.listingId)?.includes(part))
      throw new Error(`customer copy of M1-0801 has no project, expected ${unit.project}`);
    expect(place(given.listingId)).toEqual([`${PUBLIC_UNIT_WORDS.building} [MAU] Tháp M1`, part]);
    // Without a tower the project stands alone on the place's line, between the same neighbours.
    const bareLines = copies.get(bare.listingId)!.split("\n");
    const givenLines = copies.get(given.listingId)!.split("\n");
    expect(
      bareLines.map((l) =>
        l === part ? `${PUBLIC_UNIT_WORDS.building} [MAU] Tháp M1 · ${part}` : l,
      ),
    ).toEqual(givenLines);
    expect(bareLines).toContain(part);
    expect(place(none.listingId)).toEqual([`${PUBLIC_UNIT_WORDS.building} [MAU] Tháp lạ`]);
    expect(copies.get(none.listingId)).not.toContain(PUBLIC_UNIT_WORDS.project);
    for (const text of copies.values()) expect(text).not.toContain(unit.slug);
  });
});

describe("nhu hom nay (E4)", () => {
  it("nhu hom nay: an unassigned unit has no project, a matched one keeps its catalog unit's", async () => {
    const w = await made("hom_nay");
    const unit = await catalogUnit(w);
    const none = await waiting(w, "CHO-01");
    const matched = await waiting(w, "KHOP-01", { unitKey: unit.unit_key, project: ONE.slug });
    // Another unit still waiting in that project, so its name is among the names the read looked up.
    await waiting(w, "M1-0801", { project: ONE.slug });
    const read = await readAs(w, "LA");
    checkProject(read, "CHO-01", none.listingId);
    const row = rowOf(read, matched.listingId);
    if (row["Listing.subdivisionName"] !== unit.project)
      throw new Error("matched KHOP-01 shows the pending project");
    expect(row["Listing.complexName"]).toBe(unit.complex);
    expect(row["Listing.buildingName"]).toBe(unit.building);
  });

  it("giu phan khu: a newer waiting unit of the same project and tower does not take the complex off the tree", async () => {
    const w = await made("phan_khu");
    const unit = await catalogUnit(w);
    await waiting(w, "KHOP-01", {
      tower: unit.building,
      unitKey: unit.unit_key,
      at: "2026-11-01T00:00:00Z",
    });
    const newer = await waiting(w, "M1-0801", { tower: unit.building, at: "2026-12-01T00:00:00Z" });
    const before = flat(treeOf(await readAs(w, "LA"))).map((n) => n.name);
    expect(before).toContain(unit.complex);
    await assign(w, [newer], unit.slug);
    const read = await readAs(w, "LA");
    checkProject(read, "M1-0801", newer.listingId, unit.project);
    const after = treeOf(read);
    if (!flat(after).some((n) => n.name === unit.complex))
      throw new Error(`complex ${unit.complex} left the tree`);
    expect(after.map((n) => [n.name, n.count])).toEqual([[unit.project, 2]]);
  });

  it("thu tu: an assigned unit leaves the head of the grid for its project's place", async () => {
    const w = await made("thu_tu");
    const unit = await catalogUnit(w);
    await onCatalog(w, unit);
    await waiting(w, "CHO-01");
    const given = await waiting(w, "M1-0801");
    await waiting(w, "HAI-01", { project: TWO.slug });
    const projects = async () =>
      (rowsOf(await readAs(w, "LA")) as GridRow[]).map((r) => ({
        id: r.id,
        project: String(r["Listing.subdivisionName"] ?? ""),
      }));
    const placeOf = (rows: { id: string }[]) => rows.findIndex((r) => r.id === given.listingId);
    expect(placeOf(await projects()), "before: among the two without a project").toBeLessThan(2);
    await assign(w, [given], ONE.slug);
    const rows = await projects();
    const names = rows.map((r) => r.project);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    expect(names).toEqual(expect.arrayContaining(["", ONE.name, TWO.name, unit.project]));
    expect(placeOf(rows)).toBe(names.indexOf(ONE.name));
    expect(placeOf(rows)).toBeGreaterThan(0);
  });
});

describe("hai san (E5)", () => {
  it("hai san: a project one company gave its unit never reaches the same code of another company", async () => {
    const w = await made("hai_san");
    const mine = await waiting(w, "M1-0801", { tower: "[MAU] Tháp M1" });
    const theirs = await waiting(w, "M1-0801", {
      tower: "[MAU] Tháp M1",
      company: w.B,
      keeper: "Y",
    });
    await assign(w, [mine], ONE.slug);
    checkProject(await readAs(w, "LA"), "M1-0801", mine.listingId, ONE.name);
    const other = await readAs(w, "Y", w.B);
    if (rowOf(other, theirs.listingId)["Listing.subdivisionName"] !== null)
      throw new Error("company B shows the project of company A");
    expect(other.current.map((l) => l.id)).toEqual([theirs.listingId]);
  });

  it("nam nghin can cho: 5,000 waiting units that all have a project are read under 1.5 s, each with its name", async () => {
    const w = await made("nam_nghin");
    const o = w.db.owner;
    const uuid = (head: string) => `('${head}-0000-4000-8000-' || lpad(g::text, 12, '0'))::uuid`;
    await o.query(
      `insert into company_pending_units (id, company_id, raw_code, building_text, subdivision_key)
       select ${uuid("00000001")}, $1, 'CHO-' || g, '[MAU] Tháp ' || (g % 20), case when g % 2 = 0 then $2 else $3 end
         from generate_series(1, 5000) g`,
      [w.A, ONE.slug, TWO.slug],
    );
    await o.query(
      `insert into listings (id, company_id, standard_status, list_price)
       select ${uuid("00000002")}, $1, 'Active', 3000000000 from generate_series(1, 5000) g`,
      [w.A],
    );
    await o.query(
      `insert into listing_pending_units (listing_id, company_id, pending_unit_id, open)
       select ${uuid("00000002")}, $1, ${uuid("00000001")}, true from generate_series(1, 5000) g`,
      [w.A],
    );
    const started = performance.now();
    const read = await readAs(w, "LA");
    const ms = performance.now() - started;
    console.log(`nam nghin can cho: ${read.current.length} căn trong ${Math.round(ms)} ms`);
    expect(read.current).toHaveLength(5000);
    // Each unit by its own name: the id carries g, and g's parity chose the project.
    const wrong = read.current.filter(
      (l) => l.subdivisionName !== (Number(l.id.slice(-12)) % 2 === 0 ? ONE : TWO).name,
    );
    expect(wrong.map((l) => l.id)).toEqual([]);
    expect(ms).toBeLessThan(1500);
  });
});

/** The release's load command on this world's database, over a folder holding one file. */
function load(w: World, json: unknown): string {
  const dir = tempDir("ten-du-an-");
  writeFileSync(join(dir, "du-an.json"), JSON.stringify(json));
  return loadFolder(w, dir);
}

/** The projects the repository's own files name. */
const realFiles = (): { slug: string; name: string }[] =>
  readdirSync(join(ROOT, DEFAULT_DIR))
    .filter((f) => f.endsWith(".json"))
    .map(
      (f) =>
        (
          JSON.parse(readFileSync(join(ROOT, DEFAULT_DIR, f), "utf8")) as {
            project: { slug: string; name: string };
          }
        ).project,
    );

/** The release's load command on this world's database, over `dir`. */
function loadFolder(w: World, dir: string): string {
  // The owner only for the load (MIGRATE_), the login role for the match pass, as danh-muc-thap-tang.db.test.ts does.
  const { url: ownerUrl, appUrl: loginUrl } = w.db;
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
  const out = `${r.stdout ?? ""}${r.stderr ?? ""}`;
  expect(r.status, out).toBe(0);
  return out;
}

/** What the project field offers a person before they type (row DT-11: Settings no longer sends the catalog's list). */
const offered = async (w: World, who: Person, company: string) =>
  (await asPerson(w, who, company, (c) => searchProjects((fn) => fn(c), ""))).found.flatMap((p) =>
    p.source === "catalog" ? [{ slug: p.subdivisionKey, name: p.name }] : [],
  );

describe("nap ten (E6)", () => {
  it("nap ten: a file that only names a project fills the assign box of every company and adds no unit", async () => {
    const w = await made("nap_ten");
    const slug = "mau-du-an-ba";
    const name = "[MAU] Dự án Ba";
    const unitsInCatalog = async () =>
      (await w.db.owner.query<{ n: number }>("select count(*)::int as n from catalog_units"))
        .rows[0]!.n;
    const choices = async (who: Person, company: string) =>
      (await offered(w, who, company)).find((p) => p.slug === slug)?.name;
    const units = await unitsInCatalog();
    expect(await choices("LA", w.A)).toBeUndefined();

    expect(load(w, { project: { slug, name }, rows: [] })).toContain("1 tệp, thêm 0 căn");
    expect(await unitsInCatalog()).toBe(units);
    for (const [who, company] of [
      ["LA", w.A],
      ["Y", w.B],
    ] as const)
      expect(await choices(who, company), who).toBe(name);

    load(w, { project: { slug, name: `${name} sửa` }, rows: [] });
    if ((await choices("LA", w.A)) !== name) throw new Error(`reload renamed ${slug}`);
    expect(await unitsInCatalog()).toBe(units);

    const unit = await waiting(w, "BA-01");
    await assign(w, [unit], slug);
    checkProject(await readAs(w, "LA"), "BA-01", unit.listingId, name);
  });

  it("nap ten: the files of db/danh-muc/ fill an empty catalog, and names one digit apart stay apart", async () => {
    const w = await world("ten_du_an_that");
    worlds.push(w);
    const files = realFiles();
    expect(files.length).toBeGreaterThan(0);
    const out = loadFolder(w, join(ROOT, DEFAULT_DIR));
    expect(out).toContain("thêm 0 căn");
    const bySlug = (a: { slug: string }, b: { slug: string }) => (a.slug < b.slug ? -1 : 1);
    expect((await offered(w, "LA", w.A)).sort(bySlug)).toEqual([...files].sort(bySlug));

    const units = new Map<string, Waiting>();
    for (const [i, { slug, name }] of files.entries()) {
      const unit = await waiting(w, `THAT-0${i + 1}`);
      await assign(w, [unit], slug);
      units.set(name, unit);
    }
    const read = await readAs(w, "LA");
    const rows = rowsOf(read) as GridRow[];
    const tree = geoTree(rows, placesOf(read));
    expect(tree.map((n) => [n.name, n.count]).sort()).toEqual(
      files.map((p) => [p.name, 1] as [string, number]).sort(),
    );
    for (const { name } of files) {
      const own = [units.get(name)!.listingId];
      const node = tree.find((n) => n.name === name)!;
      const ids = (filters: Parameters<typeof filterRows>[2]) =>
        filterRows(rows, COLUMNS, filters).map((r) => r.id);
      expect(ids(geoFiltersFor(tree, [node.key])), `tree ${name}`).toEqual(own);
      // Typing a whole name finds it, and only a longer name that holds it (none today).
      const typed = files.filter((p) => p.name.includes(name));
      expect(ids({ "Listing.subdivisionName": name }).sort(), `filter ${name}`).toEqual(
        typed.map((p) => units.get(p.name)!.listingId).sort(),
      );
    }
    const shared = files.filter((p) => p.name.includes("Ocean Park"));
    expect(
      filterRows(rows, COLUMNS, { "Listing.subdivisionName": "Ocean Park" }),
      "a part of the name finds every project with it",
    ).toHaveLength(shared.length);
  });

  it("nap ten: the files of db/danh-muc/ change nothing of a catalog that already has the sample", async () => {
    const w = await made("ten_tren_mau");
    const nodes = async () =>
      (
        await w.db.owner.query<{ node: string }>(
          "select to_jsonb(n)::text as node from catalog_nodes n order by 1",
        )
      ).rows.map((r) => r.node);
    const units = async () =>
      (
        await w.db.owner.query<{ unit: string }>(
          "select to_jsonb(u)::text as unit from catalog_units u order by 1",
        )
      ).rows.map((r) => r.unit);
    const before = { nodes: await nodes(), units: await units() };
    const said = loadFolder(w, join(ROOT, DEFAULT_DIR));
    const after = { nodes: await nodes(), units: await units() };
    expect(before.nodes.filter((n) => !after.nodes.includes(n))).toEqual([]);
    expect(after.units).toEqual(before.units);
    // The load did read the files: each of their projects is in the catalog now, by its code.
    const slugs = after.nodes.map((n) => (JSON.parse(n) as { slug: string }).slug);
    expect(realFiles().filter((p) => !slugs.includes(p.slug))).toEqual([]);
    expect(said).toContain(`${realFiles().length} tệp`);
  });
});
