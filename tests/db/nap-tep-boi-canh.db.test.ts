// Row NT-D (nap-tep-boi-canh-va-bo-sung) on Postgres. The groups are named after the criteria of the record, and
// _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh runs each by its name.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  addPendingUnit,
  lookupManyInCompany,
  setUnitProject,
  type RunAs,
} from "@/modules/company-config/store";
import {
  forgetWorkAreas,
  readContextNames,
  rememberWorkAreas,
  type WorkArea,
} from "@/modules/company-config/work-areas";
import { withCompany } from "@/modules/identity/with-company";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { migrate } from "./helpers";

vi.mock("server-only", () => ({}));

const AREAS = "company_work_areas";
const code = (e: unknown) => (e as { code?: string }).code;

describe("AC-10 · two companies", () => {
  let w: World;
  const project = {} as Record<"A" | "B", string>;
  const area = {} as Record<"A" | "B", string>;

  beforeAll(async () => {
    w = await world("boi_canh_hai_san");
    for (const k of ["A", "B"] as const) {
      project[k] = (
        await w.db.owner.query<{ id: string }>(
          "insert into company_pending_subdivisions (company_id, name, name_key) values ($1, $2, lower($2)) returning id::text",
          [w[k], `[MAU] ${k}`],
        )
      ).rows[0]!.id;
      area[k] = (
        await w.db.owner.query<{ id: string }>(
          `insert into ${AREAS} (company_id, pending_subdivision_id, subdivision_name) values ($1, $2, $3) returning id::text`,
          [w[k], project[k], `[MAU] ${k}`],
        )
      ).rows[0]!.id;
    }
  });
  afterAll(() => dropWorld(w));

  /** One statement as `who` in `company`: how many rows it touched, or «refused»; rolled back. */
  const touch = (who: Person, company: string, sql: string, values: unknown[] = []) =>
    asPerson(w, who, company, async (c) => {
      try {
        return (await c.query(sql, values)).rowCount ?? 0;
      } catch (err) {
        if (code(err) === "42501") return "refused";
        throw err;
      }
    });
  const ADD = `insert into ${AREAS} (company_id, pending_subdivision_id, subdivision_name, complex_name, complex_key)
               values ($1, $2, '[MAU]', 'Khu 2', 'khu 2')`;

  it("the table forces its rules on every reader", async () => {
    const { rows } = await w.db.owner.query<{ on: boolean; forced: boolean }>(
      `select relrowsecurity as on, relforcerowsecurity as forced from pg_class where oid = to_regclass('${AREAS}')`,
    );
    expect(rows[0], `${AREAS}: row security not forced`).toEqual({ on: true, forced: true });
  });

  it("company B reads, adds, changes and removes nothing of company A", async () => {
    const seen = await asPerson(w, "Y", w.B, async (c) => {
      const { rows } = await c.query(`select subdivision_name as n from ${AREAS}`);
      return (rows as { n: string }[]).map((r) => r.n);
    });
    expect(seen).toEqual([]); // Y is CompanyAdmin of B: no import, no work area
    // X imports for A and is CompanyAdmin of B, so a list agent of B is made here: the strongest reader B has.
    await w.db.owner.query(
      "update company_members set roles = '{ListAgent,TeamLead}' where company_id = $1 and user_id = $2",
      [w.B, w.id.Y],
    );
    const names = await asPerson(w, "Y", w.B, async (c) => {
      const { rows } = await c.query(`select subdivision_name as n from ${AREAS}`);
      return (rows as { n: string }[]).map((r) => r.n);
    });
    expect(names).toEqual(["[MAU] B"]);
    const byId = [area.A];
    expect(await touch("Y", w.B, ADD, [w.A, project.A])).toBe("refused");
    expect(
      await touch("Y", w.B, `update ${AREAS} set price_unit = 'Dong' where id = $1`, byId),
    ).toBe(0);
    expect(await touch("Y", w.B, `delete from ${AREAS} where id = $1`, byId)).toBe(0);
    // A row of B never points at a project A made: the key is the pair.
    await expect(
      withCompany(w.pool, { userId: w.id.Y, companyId: w.B }, (c) =>
        c.query(ADD, [w.B, project.A]),
      ),
    ).rejects.toMatchObject({ code: "23503" });
  });

  it("the buyer agent and the company admin have no way in; the list agent and the team lead do", async () => {
    for (const who of ["BA", "CA"] as const) {
      expect(await touch(who, w.A, `select 1 from ${AREAS}`), who).toBe(0);
      expect(await touch(who, w.A, ADD, [w.A, project.A]), who).toBe("refused");
      expect(await touch(who, w.A, `update ${AREAS} set last_used_at = now()`), who).toBe(0);
      expect(await touch(who, w.A, `delete from ${AREAS}`), who).toBe(0);
    }
    for (const who of ["LA", "TL"] as const) {
      expect(await touch(who, w.A, `select 1 from ${AREAS}`), who).toBe(1);
      expect(await touch(who, w.A, ADD, [w.A, project.A]), who).toBe(1);
      expect(await touch(who, w.A, `update ${AREAS} set last_used_at = now()`), who).toBe(1);
      expect(await touch(who, w.A, `delete from ${AREAS}`), who).toBe(1);
    }
  });

  it("one row for one place, and exactly one project on it", async () => {
    const again = `insert into ${AREAS} (company_id, pending_subdivision_id, subdivision_name) values ($1, $2, '[MAU]')`;
    await expect(w.db.owner.query(again, [w.A, project.A])).rejects.toMatchObject({
      code: "23505",
    });
    await expect(
      w.db.owner.query(`insert into ${AREAS} (company_id, subdivision_name) values ($1, '[MAU]')`, [
        w.A,
      ]),
    ).rejects.toMatchObject({ code: "23514", constraint: `${AREAS}_one_project` });
  });

  it("applying migration 066 a second time changes nothing", async () => {
    const shape = async () =>
      (
        await w.db.owner.query(
          `select conrelid::regclass::text as t, conname, pg_get_constraintdef(oid) as def from pg_constraint
            where conrelid in ('${AREAS}'::regclass, 'listings'::regclass, 'company_pending_units'::regclass)
           union all
           select tablename, policyname, concat_ws(' / ', permissive, cmd, qual, with_check) from pg_policies
            where tablename = '${AREAS}'
           order by 1, 2`,
        )
      ).rows;
    const before = await shape();
    expect(before.length).toBeGreaterThan(20);
    await w.db.owner.query("delete from schema_migrations where name like '066_%'");
    migrate(w.db.name);
    expect(await shape()).toEqual(before);
  });
});

const DAY = (d: number) => `2026-12-${String(d).padStart(2, "0")}T00:00:00.000Z`;

describe("AC-3 · the company's work areas", () => {
  let w: World;
  let own = "";
  const as =
    (who: Person): RunAs =>
    (fn) =>
      withCompany(w.pool, { userId: w.id[who], companyId: w.A }, fn);
  const SONG = { subdivisionKey: "mau-song" };
  const area = (over: Partial<WorkArea> = {}): WorkArea => ({
    project: SONG,
    subdivisionName: "Khu đô thị Sông Mẫu",
    lastUsedAt: DAY(1),
    ...over,
  });
  const rows = async () =>
    (
      await w.db.owner.query(
        `select coalesce(subdivision_key, 'own') as project, complex_name as complex, property_sub_type as kind,
                price_unit as price, extract(day from last_used_at at time zone 'UTC')::int as day
           from ${AREAS} order by 1, 2 nulls first`,
      )
    ).rows;

  beforeAll(async () => {
    w = await world("boi_canh_vung");
    await w.db.owner.query(
      `insert into catalog_nodes (slug, name, node_type) values
         ('mau-song', 'Khu đô thị Sông Mẫu', 'project'), ('mau-doi', 'Khu đô thị Đồi Mẫu', 'project')`,
    );
    await w.db.owner.query(
      `insert into catalog_nodes (slug, name, node_type, subdivision_slug)
       values ('mau-song-ben', 'Khu Bến Thuyền', 'complex', 'mau-song')`,
    );
    own = (
      await w.db.owner.query<{ id: string }>(
        `insert into company_pending_subdivisions (company_id, name, name_key)
         values ($1, 'Làng Hồ Mẫu', 'lang ho mau') returning id::text`,
        [w.A],
      )
    ).rows[0]!.id;
  });
  afterAll(() => dropWorld(w));

  it("what one person's import was about is there for the next person, and a word not said is kept", async () => {
    await rememberWorkAreas(as("LA"), [
      area({ complexName: "Khu Bến Thuyền", propertySubType: "Townhouse", priceUnit: "Billion" }),
    ]);
    await rememberWorkAreas(as("TL"), [
      area({ complexName: "KHU BẾN THUYỀN", priceUnit: "Million", lastUsedAt: DAY(3) }),
    ]);
    expect(await rows(), "a later import wiped what an earlier one said").toEqual([
      {
        project: "mau-song",
        complex: "Khu Bến Thuyền",
        kind: "Townhouse",
        price: "Million",
        day: 3,
      },
    ]);
    const names = await readContextNames(as("X"));
    expect(names.areas, "the next import knows nothing of the last one").toEqual([
      {
        project: SONG,
        subdivisionName: "Khu đô thị Sông Mẫu",
        complexName: "Khu Bến Thuyền",
        propertySubType: "Townhouse",
        priceUnit: "Million",
        lastUsedAt: DAY(3),
      },
    ]);
    expect(names.projects.map((p) => p.name)).toEqual([
      "Khu đô thị Đồi Mẫu",
      "Khu đô thị Sông Mẫu",
    ]);
    expect(names.complexes).toEqual([{ subdivisionKey: "mau-song", name: "Khu Bến Thuyền" }]);
  });

  it("twenty imports that finish at once on two places in either order leave two rows, and none fails", async () => {
    await w.db.owner.query(`delete from ${AREAS}`);
    const two = [
      area({ lastUsedAt: DAY(2) }),
      area({
        project: { subdivisionKey: "mau-doi" },
        subdivisionName: "Khu đô thị Đồi Mẫu",
        lastUsedAt: DAY(2),
      }),
    ];
    const done = await Promise.allSettled(
      Array.from({ length: 20 }, (_, i) =>
        rememberWorkAreas(as(i % 2 ? "LA" : "TL"), i % 3 ? two : two.toReversed()),
      ),
    );
    expect(
      done.filter((d) => d.status === "rejected"),
      "an import that finished at the same time failed",
    ).toEqual([]);
    expect(await rows()).toHaveLength(2);
  });

  it("undoing forgets only what no import left standing says", async () => {
    await w.db.owner.query(`delete from ${AREAS}`);
    const first = area({ propertySubType: "Townhouse", lastUsedAt: DAY(2) });
    const second = area({ propertySubType: "Condominium", priceUnit: "Dong", lastUsedAt: DAY(5) });
    await rememberWorkAreas(as("LA"), [first]);
    await rememberWorkAreas(as("LA"), [second]);
    await forgetWorkAreas(as("LA"), [second], async () => [first]);
    expect(await rows(), "undo removed a work area another import still uses").toEqual([
      { project: "mau-song", complex: null, kind: "Townhouse", price: null, day: 2 },
    ]);
    await forgetWorkAreas(as("LA"), [first], async () => []);
    expect(await rows(), "a place no import names is still remembered").toEqual([]);
  });

  it("a project the company made is known while a waiting unit carries it, and left out after", async () => {
    const place = {
      project: { pendingSubdivisionId: own },
      projectSource: "Supplemented" as const,
    };
    const added = await addPendingUnit(as("LA"), { rawCode: "LH-01", place });
    expect(added.ok).toBe(true);
    await rememberWorkAreas(as("LA"), [
      area({ project: { pendingSubdivisionId: own }, subdivisionName: "Làng Hồ Mẫu" }),
    ]);
    const known = await readContextNames(as("TL"));
    expect(known.areas.map((a) => a.subdivisionName)).toEqual(["Làng Hồ Mẫu"]);
    expect(known.projects.at(-1)).toEqual({
      source: "company",
      pendingSubdivisionId: own,
      name: "Làng Hồ Mẫu",
    });
    await w.db.owner.query(
      "update company_pending_units set retired_at = now() where raw_code = 'LH-01'",
    );
    expect((await readContextNames(as("TL"))).areas).toEqual([]);
  });
});

describe("AC-5 · several projects in one file", () => {
  let w: World;
  const run: RunAs = (fn) => withCompany(w.pool, { userId: w.id.LA, companyId: w.A }, fn);
  const SONG = { subdivisionKey: "mau-song" };
  const DOI = { subdivisionKey: "mau-doi" };
  const unit = async (code: string) =>
    (
      await w.db.owner.query(
        `select subdivision_key as project, project_source as said, complex_name as complex, complex_source as by
           from company_pending_units where raw_code = $1`,
        [code],
      )
    ).rows[0];

  beforeAll(async () => {
    w = await world("boi_canh_cho");
    await w.db.owner.query(
      `insert into catalog_nodes (slug, name, node_type) values
         ('mau-song', 'Khu đô thị Sông Mẫu', 'project'), ('mau-doi', 'Khu đô thị Đồi Mẫu', 'project')`,
    );
  });
  afterAll(() => dropWorld(w));

  it("a waiting unit is made with its project and phân khu, each with who said it", async () => {
    const added = await addPendingUnit(run, {
      rawCode: "LK05-12",
      place: {
        project: SONG,
        projectSource: "Supplemented",
        complex: { name: " Khu Bến Thuyền ", source: "File" },
      },
    });
    expect(added.ok).toBe(true);
    expect(await unit("LK05-12")).toEqual({
      project: "mau-song",
      said: "Supplemented",
      complex: "Khu Bến Thuyền",
      by: "File",
    });
    const found = await lookupManyInCompany(run, ["LK05-12"]);
    expect(found.get("LK05-12")).toMatchObject({ source: "pending", project: SONG });
  });

  it("an import gives a project only to a unit that has none; a person's change makes it the company's", async () => {
    const id = async (code: string) =>
      (
        await w.db.owner.query<{ id: string }>(
          "select id::text from company_pending_units where raw_code = $1",
          [code],
        )
      ).rows[0]!.id;
    await addPendingUnit(run, { rawCode: "LK05-13" });
    const import_ = {
      onlyWithout: true,
      source: "Supplemented",
      complex: { name: "Khu Rừng Thông", source: "Supplemented" },
    } as const;
    const both = [await id("LK05-12"), await id("LK05-13")];
    await run((c) => setUnitProject(c, both, DOI, import_));
    expect(await unit("LK05-12"), "unit LK05-12 moved to another project").toMatchObject({
      project: "mau-song",
      complex: "Khu Bến Thuyền",
    });
    expect(await unit("LK05-13")).toEqual({
      project: "mau-doi",
      said: "Supplemented",
      complex: "Khu Rừng Thông",
      by: "Supplemented",
    });
    await run((c) => setUnitProject(c, [both[1]!], DOI));
    expect(await unit("LK05-13")).toMatchObject({ said: "Typed", complex: "Khu Rừng Thông" });
    await run((c) => setUnitProject(c, [both[1]!], SONG));
    expect(await unit("LK05-13"), "the phân khu of the project before stayed").toEqual({
      project: "mau-song",
      said: "Typed",
      complex: null,
      by: null,
    });
    await run((c) => setUnitProject(c, [both[1]!], null));
    expect(await unit("LK05-13")).toEqual({ project: null, said: null, complex: null, by: null });
  });
});
