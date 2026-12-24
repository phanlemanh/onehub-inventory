// Row DT-11 (danh-muc-du-an-vnre) on this lane's Postgres. Filters of rang/chay.sh are the describe names. The load runs
// as the table owner against a fake VNRE on this machine; everything the product does goes through the door, withCompany,
// on the app's login role. Every red side has its pinned message. All names are made up and marked [MAU].
import { spawn } from "node:child_process";

import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { inventorySendInput } from "@/app/(app)/inventory-send-input";
import { catalogAttributesOf, rowsOf } from "@/app/(app)/inventory-view";
import type { GridRow } from "@/components/candidate/data-region";
import { readCatalogProjectNames } from "@/modules/catalog/server";
import { withCompany } from "@/modules/identity/with-company";
import { readInventory } from "@/modules/listings/inventory-read";
import { publicUnit } from "@/modules/sharing";

import { runLoad } from "../../db/scripts/nap-du-an-vnre";
import { laneVar } from "../support/lane";
import {
  FAILURES,
  fakeProjects,
  fakeVnre,
  type FakeProject,
  type FakeVnre,
} from "../fixtures/vnre/server";
import type { Person } from "./bang-quyen-world";
import {
  copiedWorlds,
  doors,
  keysOf,
  type CopiedWorlds,
  type World,
} from "./danh-muc-du-an-vnre-world";
import { importCases } from "./danh-muc-du-an-vnre-import";
import { linkCases } from "./danh-muc-du-an-vnre-link";
import { breakCases } from "./danh-muc-du-an-vnre-pha";
import { fileCases } from "./danh-muc-du-an-vnre-tep";
import { placeCases } from "./danh-muc-du-an-vnre-vi-tri";

vi.mock("server-only", () => ({}));

let worlds: CopiedWorlds;
beforeAll(async () => {
  worlds = await copiedWorlds("vnre");
});
afterAll(() => worlds.dropBase());
const servers: FakeVnre[] = [];
afterEach(async () => {
  for (const v of servers.splice(0)) await v.close();
  await worlds.dropCopies();
});

interface Scene {
  w: World;
  v: FakeVnre;
}
async function scene(projects: readonly FakeProject[]): Promise<Scene> {
  const w = await worlds.open();
  const v = await fakeVnre(projects);
  servers.push(v);
  return { w, v };
}

/** Runs the whole load command; the environment is only what is written here. */
async function load(
  { w, v }: Scene,
  opts: { args?: string[]; env?: Record<string, string> } = {},
): Promise<{ code: number; out: string }> {
  const lines: string[] = [];
  const code = await runLoad({
    args: opts.args ?? [],
    env: {
      DB: w.db.name,
      DB_PORT: String(laneVar("DB_PORT")),
      VNRE_API_KEY: v.key,
      VNRE_BASE_URL: v.url,
      ...opts.env,
    },
    print: (line) => lines.push(line),
    timeoutMs: 1_500,
  });
  return { code, out: lines.join("\n") };
}

/** A project of our own files, as the catalog file load writes it. */
const ownProject = (w: World, slug: string, name: string) =>
  w.db.owner.query("insert into catalog_nodes (slug, node_type, name) values ($1, 'project', $2)", [
    slug,
    name,
  ]);

interface Loaded {
  id: number;
  slug: string;
  name: string;
  ward: string | null;
  builder: string | null;
  buildings: number | null;
  missing: boolean;
}
async function loaded(w: World): Promise<Loaded[]> {
  const { rows } = await w.db.owner.query<Loaded>(
    `select s.source_id::int as id, n.slug, n.name, s.ward, s.builder_name as builder,
            s.building_count as buildings, s.missing_at is not null as missing
       from catalog_project_sources s join catalog_nodes n on n.slug = s.subdivision_key
      where s.source = 'vnre' order by 1`,
  );
  return rows;
}
const projectCount = async (w: World): Promise<number> =>
  (
    await w.db.owner.query<{ n: number }>(
      "select count(*)::int as n from catalog_nodes where node_type = 'project'",
    )
  ).rows[0]!.n;

/** One hash of every row of the shared catalog. */
async function catalogHash(w: World): Promise<string> {
  const tables = [
    "catalog_nodes",
    "catalog_buildings",
    "catalog_stacks",
    "catalog_units",
    "catalog_aliases",
    "catalog_project_sources",
  ];
  const all = tables.map((t) => `select '${t}' || row_to_json(x)::text as r from ${t} x`);
  const { rows } = await w.db.owner.query<{ h: string }>(
    `select md5(string_agg(r, chr(10) order by r)) as h from (${all.join(" union all ")}) y`,
  );
  return rows[0]!.h;
}

/** What the fake list must become, worked out from the list alone. */
const expected = (projects: readonly FakeProject[]): Loaded[] =>
  projects.map((p) => ({
    id: p.projectId as number,
    slug: `vnre-${String(p.projectId)}`,
    name: p.subdivisionName as string,
    ward: (p.city as string | null) ?? null,
    builder: (p.builderName as string | null) ?? null,
    buildings: (p.buildingCount as number | null) || null,
    missing: false,
  }));

/** A waiting unit of a company in a catalog project, and the project name its company reads for it. */
async function unitIn(w: World, company: string, code: string, slug: string): Promise<void> {
  await w.db.owner.query(
    "insert into company_pending_units (company_id, raw_code, subdivision_key) values ($1, $2, $3)",
    [company, code, slug],
  );
}
const nameOfUnit = (w: World, who: Person, company: string, code: string) =>
  withCompany(w.pool, { userId: w.id[who], companyId: company }, async (c) => {
    const { rows } = await c.query(
      "select subdivision_key as slug from company_pending_units where raw_code = $1",
      [code],
    );
    const slug = (rows[0] as { slug: string | null } | undefined)?.slug ?? "";
    return (await readCatalogProjectNames(c, [slug])).get(slug) ?? null;
  });

describe("AC-1 · load twice", () => {
  it("loads 250 projects with what tells them apart, and a second load changes no row and no key", async () => {
    const list = fakeProjects(250);
    const s = await scene(list);
    const before = await projectCount(s.w);
    const first = await load(s);
    expect(first.code, first.out).toBe(0);
    expect(first.out).toContain("đọc 250 dự án trong 3 lượt gọi, bỏ qua 0; thêm 250, gắn mã 0");
    expect(await loaded(s.w)).toEqual(expected(list));
    expect(await projectCount(s.w)).toBe(before + 250);

    const again = await load(s);
    expect(again.out).toContain("thêm 0, gắn mã 0, đổi tên 0, vắng 0");
    expect(await loaded(s.w)).toEqual(expected(list));
    expect(await projectCount(s.w)).toBe(before + 250);
  });

  it("a new name reaches the units that are in the project, under the key they hold", async () => {
    const list = fakeProjects(3);
    const s = await scene(list);
    await load(s);
    const slug = (await loaded(s.w))[0]!.slug;
    await unitIn(s.w, s.w.A, "A-01", slug);
    s.v.serve([{ ...list[0]!, subdivisionName: "[MAU] Tên Mới" }, ...list.slice(1)]);
    const { out } = await load(s);
    expect(await nameOfUnit(s.w, "LA", s.w.A, "A-01"), "unit lost its project after a rename").toBe(
      "[MAU] Tên Mới",
    );
    expect((await loaded(s.w))[0]!.slug).toBe(slug);
    expect(out).toContain("thêm 0, gắn mã 0, đổi tên 1, vắng 0");
  });

  it("a project of our own files keeps its key and name, gets the VNRE id, and the rest are named", async () => {
    const s = await scene([
      { projectId: 7, subdivisionName: "[MAU] SONG XANH", city: "[MAU] Phường 1" },
      { projectId: 8, subdivisionName: "[MAU] Hồ Tây" },
      { projectId: 9, subdivisionName: "[MAU] Hồ Tây" },
    ]);
    await ownProject(s.w, "mau-song-xanh", "[MAU] Sông Xanh");
    await ownProject(s.w, "mau-ho-tay", "[MAU] Hồ Tây");
    const before = await projectCount(s.w);
    const { out } = await load(s);
    expect(await projectCount(s.w), "2 catalog projects for one name").toBe(before + 2);
    const rows = await loaded(s.w);
    expect(rows.map((r) => [r.id, r.slug, r.name])).toEqual([
      [7, "mau-song-xanh", "[MAU] Sông Xanh"],
      [8, "vnre-8", "[MAU] Hồ Tây"],
      [9, "vnre-9", "[MAU] Hồ Tây"],
    ]);
    const named = out.split("\n").filter((l) => l.includes("chưa gắn mã VNRE"));
    expect(named).toEqual(["nap-du-an-vnre: tệp của kho chưa gắn mã VNRE: [MAU] Hồ Tây"]);

    // VNRE renames it: our file's name stays, and the id stays on the same project.
    s.v.serve([
      { projectId: 7, subdivisionName: "[MAU] Tên Khác" },
      { projectId: 8, subdivisionName: "[MAU] Hồ Tây" },
      { projectId: 9, subdivisionName: "[MAU] Hồ Tây" },
      // The old name comes back under another id: a second project, not a second id on ours.
      { projectId: 10, subdivisionName: "[MAU] Sông Xanh" },
    ]);
    await load(s);
    expect((await loaded(s.w)).map((r) => [r.id, r.slug, r.name])).toEqual([
      [7, "mau-song-xanh", "[MAU] Sông Xanh"],
      [8, "vnre-8", "[MAU] Hồ Tây"],
      [9, "vnre-9", "[MAU] Hồ Tây"],
      [10, "vnre-10", "[MAU] Sông Xanh"],
    ]);
  });

  it("two VNRE projects that come to share a name stay two projects", async () => {
    const list = fakeProjects(3);
    const s = await scene(list);
    await load(s);
    s.v.serve([list[0]!, { ...list[1]!, subdivisionName: list[0]!.subdivisionName }, list[2]!]);
    await load(s);
    const rows = await loaded(s.w);
    expect(rows.slice(0, 2).map((r) => r.slug)).toEqual(["vnre-1", "vnre-2"]);
    expect(rows[1]!.name).toBe(rows[0]!.name);
  });

  it("a project whose name VNRE emptied stays as it was, and does not count as gone", async () => {
    const list = fakeProjects(4);
    const s = await scene(list);
    await load(s);
    s.v.serve([{ ...list[0]!, subdivisionName: null }, ...list.slice(1)]);
    const { code, out } = await load(s);
    expect(code, out).toBe(0);
    expect(out).toContain("bỏ qua 1; thêm 0, gắn mã 0, đổi tên 0, vắng 0");
    expect(await loaded(s.w)).toEqual(expected(list));
  });

  // The table is shared by every company (SP-1), so it is on the written list of db/tests/cach-ly.sql.
  it("the app's role only reads where a project comes from, and the table holds nothing of a company", async () => {
    const s = await scene(fakeProjects(3));
    const { w } = s;
    await w.db.owner.query(
      "insert into company_pending_subdivisions (company_id, name, name_key) values ($1, '[MAU] Khu Của Sàn', '[mau] khu cua san')",
      [w.A],
    );
    await load(s);
    const TRIES = {
      select: "select 1 from catalog_project_sources",
      insert:
        "insert into catalog_project_sources (source, source_id, subdivision_key, name) values ('vnre', '777', 'vnre-' || (select min(source_id) from catalog_project_sources), '[MAU] Chen')",
      update: "update catalog_project_sources set name = '[MAU] Sửa'",
      delete: "delete from catalog_project_sources",
      truncate: "truncate catalog_project_sources",
    };
    /** What a person of the company can do to the table, each tried for real and taken back. */
    const can = async (): Promise<string[]> => {
      const done: string[] = [];
      for (const [what, sql] of Object.entries(TRIES)) {
        const undo = new Error("taken back");
        await withCompany(w.pool, { userId: w.id.CA, companyId: w.A }, async (c) => {
          const r = await c.query(sql);
          if (what === "truncate" || (r.rowCount ?? 0) > 0) done.push(what);
          throw undo;
        }).catch((err: unknown) => {
          if (err !== undo && (err as { code?: string }).code !== "42501") throw err;
        });
      }
      return done;
    };
    expect(await can(), "the app's role writes the shared list of project sources").toEqual([
      "select",
    ]);

    const columns = async () =>
      (
        await w.db.owner.query<{ name: string }>(
          `select attname as name from pg_attribute
            where attrelid = 'catalog_project_sources'::regclass and attnum > 0 and not attisdropped order by 1`,
        )
      ).rows.map((r) => r.name);
    const COLUMNS = [
      "building_count",
      "builder_name",
      "first_seen_at",
      "last_seen_at",
      "missing_at",
      "name",
      "source",
      "source_id",
      "subdivision_key",
      "ward",
    ].sort();
    const same = async () => JSON.stringify((await columns()).sort()) === JSON.stringify(COLUMNS);
    expect(await same(), "a column nobody declared on the shared list of project sources").toBe(
      true,
    );
    const points = await w.db.owner.query<{ to: string }>(
      `select confrelid::regclass::text as to from pg_constraint
        where conrelid = 'catalog_project_sources'::regclass and contype = 'f'`,
    );
    expect(points.rows, "the shared list points at a table of a company").toEqual([
      { to: "catalog_nodes" },
    ]);
    const said = await w.db.owner.query<{ row: string }>(
      "select row_to_json(x)::text as row from catalog_project_sources x",
    );
    expect(said.rows).toHaveLength(3);
    expect(
      said.rows.filter((r) => r.row.includes("Khu Của Sàn")),
      "a company's own project name reached the shared list",
    ).toEqual([]);

    // The red side: one grant with its row rule, then one column, and the two measures see them.
    await w.db.owner.query("grant update on catalog_project_sources to quy_hang_app");
    await w.db.owner.query(
      "create policy thu_sua on catalog_project_sources for update using (true) with check (true)",
    );
    expect(await can()).toEqual(["select", "update"]);
    await w.db.owner.query("alter table catalog_project_sources add column company_id uuid");
    expect(await same()).toBe(false);
  });
});

fileCases({ scene, load });

describe("AC-2 · a failed load changes nothing", () => {
  /** What the printed line says of each failure. */
  const REASON: Record<(typeof FAILURES)[number], string> = {
    "401": "từ chối khoá (401)",
    "403": "không có quyền đọc danh sách dự án (403)",
    "429": "hết lượt gọi VNRE (429)",
    "500": "VNRE trả lỗi (500)",
    "503": "VNRE trả lỗi (503)",
    slow: "trả lời quá lâu ở trang 1",
    "cut-at-page-2": "đứt kết nối với VNRE ở trang 2",
    "not-json": "không phải JSON",
    "bad-row": "sai khuôn ở trang 1",
    empty: "danh sách trống",
  };

  it("twelve cases: ten failures, a tenth gone is news, more than a tenth is refused until accepted", async () => {
    const list = fakeProjects(150);
    const s = await scene(list);
    expect((await load(s)).code).toBe(0);
    const renamed = list.map((p) => ({
      ...p,
      subdivisionName: `${String(p.subdivisionName)} mới`,
    }));
    s.v.serve(renamed);
    const before = await catalogHash(s.w);
    let cases = 0;
    const refused = async (what: string, reason: string) => {
      const { code, out } = await load(s);
      expect(await catalogHash(s.w), `catalog changed after a failed load: ${what}`).toBe(before);
      expect(code, what).toBe(1);
      expect(out).toContain("giữ danh mục dự án cũ");
      expect(out, what).toContain(reason);
      expect(out.includes(s.v.key), `the key was printed: ${what}`).toBe(false);
      cases += 1;
    };
    for (const how of FAILURES) {
      s.v.fail(how);
      await refused(how, REASON[how]);
    }
    s.v.fail(null);

    // 17 of 150 is 11.3 %.
    s.v.serve(renamed.slice(17));
    await refused("11 % gone", "thiếu 17 trong 150");
    const accepted = await load(s, { args: ["--nhan-giam"] });
    expect(accepted.code, accepted.out).toBe(0);
    expect(accepted.out).toContain("đổi tên 133, vắng 17");
    expect((await loaded(s.w)).filter((r) => r.missing).length).toBe(17);

    // The list is back, then loses exactly a tenth: 15 of 150.
    s.v.serve(renamed);
    expect((await load(s)).code).toBe(0);
    expect((await loaded(s.w)).filter((r) => r.missing).length).toBe(0);
    s.v.serve(renamed.slice(15));
    const tenth = await load(s);
    expect(tenth.code, tenth.out).toBe(0);
    expect(tenth.out).toContain("vắng 15");
    cases += 1;
    expect(cases).toBe(12);
  });

  it("runs as a command, with the exit code the deploy step reads", async () => {
    const s = await scene(fakeProjects(2));
    const run = () =>
      new Promise<{ code: number | null; out: string }>((done) => {
        const child = spawn(
          process.execPath,
          ["node_modules/tsx/dist/cli.mjs", "db/scripts/nap-du-an-vnre.ts"],
          {
            env: {
              PATH: process.env["PATH"],
              NODE_ENV: "test",
              DB: s.w.db.name,
              DB_PORT: String(laneVar("DB_PORT")),
              VNRE_API_KEY: s.v.key,
              VNRE_BASE_URL: s.v.url,
            },
          },
        );
        let out = "";
        child.stdout.on("data", (d: Buffer) => (out += d.toString()));
        child.stderr.on("data", (d: Buffer) => (out += d.toString()));
        child.on("close", (code) => done({ code, out }));
      });
    const good = await run();
    expect(good.code, good.out).toBe(0);
    expect(good.out).toContain("thêm 2");
    s.v.fail("401");
    const bad = await run();
    expect(bad.code).toBe(1);
    expect(bad.out).toContain("từ chối khoá");
    expect(bad.out.includes(s.v.key), "the key was printed").toBe(false);
  });

  it("the key goes to no other address, and no key means no call", async () => {
    const s = await scene(fakeProjects(3));
    const before = await catalogHash(s.w);
    const port = new URL(s.v.url).port;
    for (const address of [
      `http://localhost:${port}`,
      "http://vnre.io",
      "https://vnre.example.test",
    ]) {
      const { code, out } = await load(s, { env: { VNRE_BASE_URL: address } });
      expect(code, address).toBe(1);
      expect(out).toContain("không gửi khoá");
      expect(out.includes(s.v.key), "the key was printed").toBe(false);
    }
    const none = await load(s, { env: { VNRE_API_KEY: " " } });
    expect(none.code).toBe(0);
    expect(none.out).toContain("bỏ qua");
    expect(s.v.requests()).toBe(0);
    expect(await catalogHash(s.w)).toBe(before);
    // Positive control: the same scene loads.
    expect((await load(s)).code).toBe(0);
    expect(await catalogHash(s.w)).not.toBe(before);
  });
});

/** The projects the units with these codes carry, in the order of the codes. */
async function projectsOf(w: World, company: string, codes: readonly string[]) {
  const { rows } = await w.db.owner.query<{ id: string; code: string; slug: string | null }>(
    `select id::text, raw_code as code, subdivision_key as slug from company_pending_units
      where company_id = $1 and raw_code = any ($2::text[])`,
    [company, [...codes]],
  );
  return codes.map((code) => rows.find((r) => r.code === code) ?? { id: "", code, slug: null });
}

describe("AC-3 · a project leaves the list", () => {
  it("is gone for a company that never used it, stays for one with units and one that linked, and comes back", async () => {
    const list = [
      ...fakeProjects(20),
      { projectId: 21, subdivisionName: "[MAU] Tệp Kho" },
    ] satisfies FakeProject[];
    const s = await scene(list);
    const { w } = s;
    await ownProject(w, "mau-tep-kho", "[MAU] Tệp Kho");
    expect((await load(s)).code).toBe(0);
    const gone = "vnre-1";
    const name = "[MAU] Dự án 001";
    const [a, b, c] = [doors(w, "LA", w.A), doors(w, "Y", w.B), doors(w, "Y", w.C)];

    // A used it once and no longer does; B has a unit on offer in it; C joined a name of its own to it.
    await unitIn(w, w.A, "A-CU", gone);
    await w.db.owner.query("update company_pending_units set retired_at = now()");
    const added = await b.add({ code: "B-01", project: { subdivisionKey: gone } });
    expect(added.status, JSON.stringify(added.body)).toBe(201);
    await w.db.owner.query(
      `insert into company_pending_subdivisions (company_id, name, name_key, subdivision_key, matched_at)
       values ($1, '[MAU] Tên Riêng', '[mau] ten rieng', $2, now())`,
      [w.C, gone],
    );

    s.v.serve(list.filter((p) => p.projectId !== 1 && p.projectId !== 21));
    const dropped = await load(s);
    expect(dropped.out).toContain("vắng 2");

    expect(keysOf((await a.search(name)).found), "a project VNRE dropped is still offered").toEqual(
      [],
    );
    const direct = await a.add({ code: "A-01", project: { subdivisionKey: gone } });
    expect(direct.status, "a project VNRE dropped is still offered").toBe(400);
    expect(direct.body["why"]).toBe("project-unknown");
    expect((await projectsOf(w, w.A, ["A-01"]))[0]!.id).toBe("");

    for (const [who, door, company] of [
      ["B", b, w.B],
      ["C", c, w.C],
    ] as const) {
      const lost = `a company lost the project its units are in: ${who}`;
      expect(keysOf((await door.search(name)).found), lost).toEqual([gone]);
      const more = await door.add({ code: `${who}-02`, project: { subdivisionKey: gone } });
      expect(more.status, lost).toBe(201);
      expect((await projectsOf(w, company, [`${who}-02`]))[0]!.slug, lost).toBe(gone);
    }
    expect((await projectsOf(w, w.B, ["B-01"]))[0]!.slug).toBe(gone);
    const { rows } = await w.db.owner.query<{ id: string; version: number }>(
      `select l.id::text, l.version from listings l join listing_pending_units p on p.listing_id = l.id
         join company_pending_units u on u.id = p.pending_unit_id where u.raw_code = 'B-01'`,
    );
    const price = await b.save(rows[0]!.id, rows[0]!.version, { listPrice: 8_000_000_000 });
    expect(price.status, JSON.stringify(price.body)).toBe(200);

    for (const door of [a, b, c])
      expect(
        keysOf((await door.search("[MAU] Tệp Kho")).found),
        "a project of our own file was hidden",
      ).toEqual(["mau-tep-kho"]);

    s.v.serve(list);
    await load(s);
    for (const door of [a, b, c]) expect(keysOf((await door.search(name)).found)).toEqual([gone]);
  });
});

describe("AC-4 · the project picked is the project kept", () => {
  it("shows both projects of one name with what tells them apart, and every way to save keeps the one picked", async () => {
    const twin = {
      subdivisionName: "[MAU] Song Sinh",
      city: "[MAU] Phường 1",
      builderName: "[MAU] Chủ A",
      buildingCount: 4,
    };
    const s = await scene([
      { projectId: 5, ...twin },
      { projectId: 6, ...twin },
      { projectId: 7, subdivisionName: "[MAU] Khác" },
    ]);
    const { w } = s;
    await load(s);
    await w.db.owner.query(
      "insert into catalog_nodes (slug, node_type, name, subdivision_slug) values ('mau-phan-khu', 'complex', '[MAU] Phân khu', 'vnre-5')",
    );
    const a = doors(w, "LA", w.A);
    const { found } = await a.search("song sinh");
    expect(found).toEqual(
      [5, 6].map((id) => ({
        source: "catalog",
        subdivisionKey: `vnre-${id}`,
        name: "[MAU] Song Sinh",
        hint: `[MAU] Phường 1 · [MAU] Chủ A · 4 toà · mã VNRE ${id}`,
      })),
    );

    const picked = { subdivisionKey: "vnre-6" };
    const other = "the unit went to the other project of that name";
    expect((await a.add({ code: "S-01", project: picked })).status).toBe(201);
    const second = await a.add({ code: "S-02", project: { subdivisionKey: "vnre-7" } });
    expect(second.status, JSON.stringify(second.body)).toBe(201);
    const { rows } = await w.db.owner.query<{ id: string; version: number }>(
      `select l.id::text, l.version from listings l join listing_pending_units p on p.listing_id = l.id
         join company_pending_units u on u.id = p.pending_unit_id where u.raw_code = 'S-02'`,
    );
    const listing = rows[0]!;
    expect((await a.save(listing.id, listing.version, { project: picked })).status).toBe(200);
    for (const code of ["S-03", "S-04"])
      await w.db.owner.query(
        "insert into company_pending_units (company_id, raw_code) values ($1, $2)",
        [w.A, code],
      );
    const waiting = (await projectsOf(w, w.A, ["S-03", "S-04"])).map((r) => r.id);
    expect((await a.assign({ ids: waiting, ...picked })).status).toBe(200);
    const codes = ["S-01", "S-02", "S-03", "S-04"];
    const kept = async () => (await projectsOf(w, w.A, codes)).map((r) => r.slug);
    expect(await kept(), other).toEqual(codes.map(() => "vnre-6"));

    // The inventory says which of the two each unit is in, by key: a unit of a named project never comes without one.
    const own = await a.add({ code: "S-06", project: { newSubdivisionName: "[MAU] Khu Của Sàn" } });
    expect(own.status, JSON.stringify(own.body)).toBe(201);
    const inventory = await withCompany(w.pool, { userId: w.id.LA, companyId: w.A }, (c) =>
      readInventory(c, w.id.LA),
    );
    const named = inventory.units.filter((u) => u.subdivisionName);
    expect(named.length).toBeGreaterThan(2);
    expect(
      named.filter((u) => !u.projectKey).map((u) => u.unitNumber),
      "a unit of a named project without the project's key",
    ).toEqual([]);
    const keyOfUnit = new Map(named.map((u) => [u.unitNumber, u.projectKey]));
    expect([keyOfUnit.get("S-01"), keyOfUnit.get("S-02")]).toEqual(["vnre-6", "vnre-6"]);
    expect(keyOfUnit.get("S-06")).not.toMatch(/^vnre-/);

    // A complex is no project, and neither is a key nobody has: three doors refuse both and change nothing.
    for (const subdivisionKey of ["mau-phan-khu", "vnre-999"]) {
      const project = { subdivisionKey };
      const refused = [
        await a.add({ code: "S-05", project }),
        await a.save(listing.id, listing.version + 1, { project }),
        await a.assign({ ids: waiting, ...project }),
      ];
      expect(refused.map((r) => r.status >= 400 && r.status < 500)).toEqual([true, true, true]);
      expect(await kept()).toEqual(codes.map(() => "vnre-6"));
      expect((await projectsOf(w, w.A, ["S-05"]))[0]!.id).toBe("");
    }
  });
});

describe("AC-9 · a thousand projects", () => {
  it("twenty searches give their answer, half of them within 300 ms", async () => {
    const s = await scene(fakeProjects(1000));
    expect((await load(s)).code).toBe(0);
    const a = doors(s.w, "LA", s.w.A);
    const from = (first: number, count: number) =>
      Array.from({ length: count }, (_, i) => `vnre-${first + i}`);
    const ANSWERS: [typed: string, keys: string[], more: boolean][] = [
      ["Dự án 07", from(70, 10), false],
      ["du an 500", ["vnre-500"], false],
      ["MAU", from(1, 20), true],
      ["1000", ["vnre-1000"], false],
      ["[MAU] Không có đâu cả", [], false],
    ];
    await a.search("");
    const took: number[] = [];
    for (let round = 0; round < 4; round += 1)
      for (const [typed, keys, more] of ANSWERS) {
        const start = performance.now();
        const got = await a.search(typed);
        took.push(performance.now() - start);
        expect(keysOf(got.found), typed).toEqual(keys);
        expect(got.more, typed).toBe(more);
      }
    const sorted = [...took].sort((x, y) => x - y);
    const median = (sorted[9]! + sorted[10]!) / 2;
    console.log(
      `project search over 1000: median ${median.toFixed(0)} ms, slowest ${sorted[19]!.toFixed(0)} ms`,
    );
    expect(took.length).toBe(20);
    expect(median, `project search median ${median.toFixed(0)} ms`).toBeLessThanOrEqual(300);
  });
});

describe("AC-9 · the answer of Settings", () => {
  it("carries the company's own projects and no list of the catalog's, under any name", async () => {
    const s = await scene(fakeProjects(1000));
    expect((await load(s)).code).toBe(0);
    const { w } = s;
    await w.db.owner.query(
      `insert into company_pending_subdivisions (company_id, name, name_key, subdivision_key, matched_at)
       select $1, '[MAU] Tên Riêng', '[mau] ten rieng', slug, now() from catalog_nodes where slug = 'vnre-500'`,
      [w.A],
    );
    const { status, body } = await doors(w, "LA", w.A).settings();
    expect(status, JSON.stringify(body).slice(0, 300)).toBe(200);
    const text = JSON.stringify(body);
    expect(text, "positive control: the linked project is there").toContain("[MAU] Tên Riêng");
    const named = [...new Set(text.match(/vnre-\d+/g))];
    expect(named, "the answer of Settings carries a list of projects").toEqual(["vnre-500"]);
    expect(Object.keys(body).sort()).toEqual([
      "aliases",
      "fields",
      "labels",
      "pendingProjects",
      "pendingUnits",
      "templates",
    ]);
  });
});

describe("AC-8 · the customer never sees it", () => {
  it("six inner facts of a project, none in the public part nor in the copied text", async () => {
    const s = await scene([
      {
        projectId: 904417,
        subdivisionName: "[MAU] Vườn Sen",
        city: "[MAU] Phường Kín",
        builderName: "[MAU] Chủ Kín",
        buildingCount: 7319,
      },
    ]);
    const { w } = s;
    await load(s);
    const a = doors(w, "LA", w.A);
    const slug = "vnre-904417";
    const added = await a.add({ code: "K-01", project: { subdivisionKey: slug } });
    expect(added.status, JSON.stringify(added.body)).toBe(201);
    await w.db.owner.query(
      `insert into company_pending_subdivisions (company_id, name, name_key, subdivision_key, matched_at)
       values ($1, '[MAU] Tên Kín', '[mau] ten kin', $2, now())`,
      [w.A, slug],
    );
    // The second unit comes by the company's own name of the project, and remembers that it did.
    const byName = await a.add({ code: "K-02", project: { newSubdivisionName: "[MAU] Tên Kín" } });
    expect(byName.status, JSON.stringify(byName.body)).toBe(201);
    const via = await w.db.owner.query(
      "select 1 from company_pending_units where raw_code = 'K-02' and via_pending_subdivision_id is not null",
    );
    expect(via.rowCount, "K-02 came through the company's own name").toBe(1);
    await w.db.owner.query(
      "update listings set standard_status = 'Active', legal_status = '[Sổ]', occupant_type = 'Vacant', list_price = 9e9",
    );
    const data = await withCompany(w.pool, { userId: w.id.LA, companyId: w.A }, (c) =>
      readInventory(c, w.id.LA),
    );
    // Both parts as the product builds them: with what the catalog says of the unit. The page's own input is built whole.
    const catalog = catalogAttributesOf(data);
    const page = inventorySendInput(data.current, rowsOf(data) as GridRow[], catalog);
    const outputs = [added, byName].flatMap(({ body }) => {
      const listing = data.current.find((l) => l.id === body["id"])!;
      const known = catalog[listing.id];
      expect(known, "the catalog's side of the unit was not handed over").toBeDefined();
      return [
        ["customer page", JSON.stringify(publicUnit(listing, known))],
        ["copied text", page.units[listing.id]!.copyText!],
      ] as const;
    });
    const SECRETS = {
      ward: "Phường Kín",
      builderName: "Chủ Kín",
      buildingCount: "7319",
      sourceId: "904417",
      companyName: "Tên Kín",
      source: "VNRE",
    };
    let looked = 0;
    for (const [where, text] of outputs) {
      expect(text, `positive control: the ${where} names the project`).toContain("[MAU] Vườn Sen");
      for (const [field, value] of Object.entries(SECRETS)) {
        expect(
          text.toLowerCase().includes(value.toLowerCase()),
          `the ${where} carries ${field}`,
        ).toBe(false);
        looked += 1;
      }
    }
    expect(looked).toBe(24);
  });
});

linkCases(() => worlds.open());
importCases(() => worlds.open());
placeCases(() => worlds.open());
breakCases(() => worlds.open());
