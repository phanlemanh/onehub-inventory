// Row NT-D (nap-tep-boi-canh-va-bo-sung) on Postgres. The groups are named after the criteria of the record, and
// _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh runs each by its name.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { Listing } from "@/generated/ontology";
import {
  addPendingUnit,
  assignPendingUnitProject,
  setUnitProject,
  type RunAs,
} from "@/modules/company-config/store";
import { createCompanyLayerHandlers } from "@/modules/company-config/company-layer-http";
import type { WorkArea } from "@/modules/company-config/work-area";
import {
  forgetWorkAreas,
  readContextNames,
  rememberWorkAreas,
} from "@/modules/company-config/work-areas";
import {
  answered,
  settledOf,
  tableOfShape,
  type AboutAnswers,
  type FileAbout,
  type ImportContext,
  type MarkedTable,
} from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { BATCH_ROWS } from "@/modules/imports/server";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { label } from "@/modules/company-config";
import { holdMatches, matchPendingUnits, pressAgain } from "@/modules/company-config/server";
import { readInventory } from "@/modules/listings/inventory-read";
import { createAddListingHandlers } from "@/modules/listings/add-listing";
import { createListingsHandlers } from "@/modules/listings/listings-http";
import { undoRecord, unitBefore } from "@/modules/listings/save-door";
import { effectiveAttributes, effectiveStories } from "@/modules/listings/unit-attributes";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { migrate } from "./helpers";
import { keepingAll } from "./cot-cho-cua";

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
    expect(rows[0], `${AREAS}: row security not forced`).toEqual({
      on: true,
      forced: true,
    });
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
    ).rejects.toMatchObject({
      code: "23514",
      constraint: `${AREAS}_one_project`,
    });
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
      area({
        complexName: "Khu Bến Thuyền",
        propertySubType: "Townhouse",
        priceUnit: "Billion",
      }),
    ]);
    await rememberWorkAreas(as("TL"), [
      area({
        complexName: "KHU BẾN THUYỀN",
        priceUnit: "Million",
        lastUsedAt: DAY(3),
      }),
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
    const second = area({
      propertySubType: "Condominium",
      priceUnit: "Dong",
      lastUsedAt: DAY(5),
    });
    await rememberWorkAreas(as("LA"), [first]);
    await rememberWorkAreas(as("LA"), [second]);
    await forgetWorkAreas(as("LA"), [second], async () => [first]);
    expect(await rows(), "undo removed a work area another import still uses").toEqual([
      {
        project: "mau-song",
        complex: null,
        kind: "Townhouse",
        price: null,
        day: 2,
      },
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
      area({
        project: { pendingSubdivisionId: own },
        subdivisionName: "Làng Hồ Mẫu",
      }),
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
    expect(await unit("LK05-13")).toMatchObject({
      said: "Typed",
      complex: "Khu Rừng Thông",
    });
    await run((c) => setUnitProject(c, [both[1]!], SONG));
    expect(await unit("LK05-13"), "the phân khu of the project before stayed").toEqual({
      project: "mau-song",
      said: "Typed",
      complex: null,
      by: null,
    });
    await run((c) => setUnitProject(c, [both[1]!], null));
    expect(await unit("LK05-13")).toEqual({
      project: null,
      said: null,
      complex: null,
      by: null,
    });
  });
});

// ---- the import through its real door ---------------------------------------------------------------------------------

const ORIGIN = "http://127.0.0.1:3487";
const HEADERS = [label("Unit"), label("ListPrice"), label("PropertySubType")];
const SONG_MAU = {
  choice: { subdivisionKey: "mau-song" },
  name: "Khu đô thị Sông Mẫu",
};
const DOI_MAU = {
  choice: { subdivisionKey: "mau-doi" },
  name: "Khu đô thị Đồi Mẫu",
};
interface Table {
  headers: string[];
  rows: string[][];
}
/** Codes in the low-rise form, forty to a row of houses: LK01-01, LK01-02 … */
const codeAt = (i: number, block = "LK") =>
  `${block}${String(Math.floor(i / 40) + 1).padStart(2, "0")}-${String((i % 40) + 1).padStart(2, "0")}`;
const rowsOf = (n: number, price: (i: number) => string = () => "5,2 tỷ", block = "LK") =>
  Array.from({ length: n }, (_, i) => [codeAt(i, block), price(i), ""]);
const originOf = (rows: number, fileName = "bang.xlsx"): FileAbout["origin"] => ({
  fileName,
  sheets: [{ name: "Trang tính1", from: 0, to: rows, titleRows: [] }],
});
const said = (c: Partial<ImportContext>): ImportContext => ({
  scope: "file",
  source: "person",
  ...c,
});

/** One company with the two projects of the catalog, its real door, and what its people do through it. */
async function office(suffix: string) {
  const w = await world(suffix);
  await w.db.owner.query(
    `insert into catalog_nodes (slug, name, node_type, subdivision_slug) values
       ('mau-song', 'Khu đô thị Sông Mẫu', 'project', null), ('mau-doi', 'Khu đô thị Đồi Mẫu', 'project', null)`,
  );
  const sent = captureSender();
  const deps: LoginDeps = {
    pool: w.pool,
    secret: "test-secret-boi-canh",
    sender: sent.sender,
  };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const importsAs = (as: typeof withCompany) =>
    keepingAll(createImportsHandlers({ door, withCompany: as }));
  const h = importsAs(withCompany);
  const listings = createListingsHandlers({
    door,
    withCompany,
    now: () => new Date(),
  });
  const request = (path: string, method: string, body?: unknown, cookie?: string) =>
    new Request(`${ORIGIN}/api/v1/${path}`, {
      method,
      headers: {
        "content-type": "application/json",
        ...(cookie ? { cookie } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  const cookies = new Map<Person, string>();
  const cookieOf = async (who: Person) => {
    const known = cookies.get(who);
    if (known) return known;
    const email = w.email[who];
    await auth.requestCode(request("auth/code", "POST", { email }));
    const otp = [...sent.sent]
      .reverse()
      .find((m) => m.email === email)
      ?.text.match(/\b\d{6}\b/)?.[0];
    const res = await auth.verifyCode(request("auth/session", "POST", { email, code: otp }));
    const cookie = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
    cookies.set(who, cookie);
    return cookie;
  };
  const choices = {};
  const preview = async (who: Person, t: Table, about?: FileAbout) => {
    const res = await h.preview(
      request("imports/preview", "POST", { ...t, choices, about }, await cookieOf(who)),
    );
    expect(res.status).toBe(200);
    return (await res.json()) as MarkedTable;
  };
  const open = async (who: Person, t: Table, about?: FileAbout, seen?: MarkedTable, as = h) => {
    const m = seen ?? (await preview(who, t, about));
    const res = await as.open(
      request(
        "imports",
        "POST",
        {
          ...t,
          choices,
          about,
          fileName: "bang.xlsx",
          sheetName: "Trang tính1",
          listAgentUserId: w.id.LA,
          expected: { ...m.counts, createCount: m.createCount },
        },
        await cookieOf(who),
      ),
    );
    const body = (await res.json()) as { id?: string; error?: string };
    return { m, status: res.status, ...body };
  };
  const batch = async (who: Person, id: string, t: Table, b: number, about?: FileAbout, as = h) =>
    as.batch(
      request(
        `imports/${id}/batches`,
        "POST",
        {
          headers: t.headers,
          rows: t.rows.slice(b * BATCH_ROWS, (b + 1) * BATCH_ROWS),
          choices,
          about,
          batchNo: b,
          rowOffset: b * BATCH_ROWS,
          last: (b + 1) * BATCH_ROWS >= t.rows.length,
        },
        await cookieOf(who),
      ),
      id,
    );
  /** The whole import as the screen does it: preview, open, every batch. */
  const apply = async (who: Person, t: Table, about?: FileAbout) => {
    const { m, id, error, status } = await open(who, t, about);
    expect(status, error).toBe(201);
    for (let b = 0; b * BATCH_ROWS < t.rows.length; b += 1) {
      const res = await batch(who, id!, t, b, about);
      expect(res.status, ((await res.clone().json()) as { error?: string }).error).toBe(200);
    }
    return { m, id: id! };
  };
  /** One change of a listing through its own door, as the record sends it. */
  const asked = async (who: Person, id: string, body: unknown) => {
    const { version } = (
      await sql<{ version: number }>("select version from listings where id::text = $1", [id])
    )[0]!;
    return listings.change(
      request(`listings/${id}`, "PATCH", { version, change: body }, await cookieOf(who)),
      id,
    );
  };
  const change = async (who: Person, id: string, body: unknown) => {
    const res = await asked(who, id, body);
    expect(res.status, await res.clone().text()).toBe(200);
  };
  const undo = async (who: Person, id: string) => {
    const res = await h.undo(request(`imports/${id}/undo`, "POST", {}, await cookieOf(who)), id);
    expect(res.status).toBe(200);
  };
  const sql = async <T>(text: string, values: unknown[] = []) =>
    (await w.db.owner.query(text, values)).rows as T[];
  /** Every unit an import made or used, by its code, with its place and what its listing took. */
  const units = async (id: string) =>
    new Map(
      (
        await sql<{ code: string } & Record<string, unknown>>(
          `select p.raw_code as code, coalesce(n.name, s.name) as project, p.project_source as said,
                  p.complex_name as complex, p.complex_source as by, l.property_sub_type as kind,
                  l.property_sub_type_source as kind_said, l.stories, l.stories_source as stories_said,
                  l.list_price::float8 as price
             from listings l join listing_pending_units x on x.listing_id = l.id
             join company_pending_units p on p.id = x.pending_unit_id
             left join catalog_nodes n on n.slug = p.subdivision_key
             left join company_pending_subdivisions s on s.id = p.pending_subdivision_id
            where l.import_run_id::text = $1`,
          [id],
        )
      ).map(({ code: c, ...rest }) => [c, rest]),
    );
  return {
    w,
    h,
    importsAs,
    request,
    cookieOf,
    asked,
    preview,
    open,
    batch,
    apply,
    change,
    undo,
    sql,
    units,
  };
}
type Office = Awaited<ReturnType<typeof office>>;

/** What the screen sends on «Tiếp»: the guess with the person's answers, settled. */
const settledAbout = (
  origin: FileAbout["origin"],
  m: MarkedTable,
  answers: AboutAnswers = {},
): FileAbout => ({
  origin,
  contexts: settledOf(answered(m.about!.lines, answers)),
});

describe("AC-2 · every row carries the context", () => {
  let o: Office;
  beforeAll(async () => void (o = await office("boi_canh_mang")));
  afterAll(() => dropWorld(o.w));
  const FOUR = [
    said({ project: SONG_MAU }),
    said({ complexName: "Khu Bến Thuyền" }),
    said({ propertySubType: "Townhouse" }),
    said({ priceUnit: "Billion" }),
  ];
  const place = {
    project: "Khu đô thị Sông Mẫu",
    said: "Supplemented",
    complex: "Khu Bến Thuyền",
    by: "Supplemented",
    kind: "Townhouse",
    kind_said: "Supplemented",
  };

  it("450 rows in three batches take the four things, and an undo takes them away", async () => {
    const t = { headers: HEADERS, rows: rowsOf(450) };
    const { m, id } = await o.apply("LA", t, {
      origin: originOf(450),
      contexts: FOUR,
    });
    expect(m.createCount).toBe(450);
    const units = await o.units(id);
    expect(units.size).toBe(450);
    for (const [i, row] of [0, 200, 400, 449].entries())
      expect
        .soft(units.get(codeAt(row)), `row ${row + 1} has no project (${i})`)
        .toMatchObject(place);
    expect([...units.values()].filter((u) => u.project !== place.project)).toEqual([]);
    expect([...units.values()].filter((u) => u.kind_said !== "Supplemented")).toEqual([]);
    await o.undo("LA", id);
    expect(await o.sql("select 1 from listings where import_run_id::text = $1", [id])).toEqual([]);
    const live = "select 1 from company_pending_units where retired_at is null";
    expect(await o.sql(live)).toEqual([]);
    expect(await o.sql("select slug from catalog_nodes order by slug")).toHaveLength(2);
  });

  it("a project the company makes for the file is made once", async () => {
    const t = { headers: HEADERS, rows: rowsOf(450, undefined, "BT") };
    const project = {
      choice: { newSubdivisionName: "Khu Rạch Mẫu" },
      name: "Khu Rạch Mẫu",
    };
    const about = { origin: originOf(450), contexts: [said({ project })] };
    const { id } = await o.apply("LA", t, about);
    const made = "select name from company_pending_subdivisions where retired_at is null";
    expect(await o.sql(made)).toEqual([{ name: "Khu Rạch Mẫu" }]);
    const units = await o.units(id);
    expect([...units.values()].filter((u) => u.project !== "Khu Rạch Mẫu")).toEqual([]);
    expect(units.size).toBe(450);
  });

  it("a batch with another context than the one opened writes nothing", async () => {
    const t = { headers: HEADERS, rows: rowsOf(250, undefined, "SH") };
    const about = {
      origin: originOf(250),
      contexts: [said({ project: SONG_MAU })],
    };
    const { id } = await o.open("LA", t, about);
    expect((await o.batch("LA", id!, t, 0, about)).status).toBe(200);
    const other = { ...about, contexts: [said({ project: DOI_MAU })] };
    const res = await o.batch("LA", id!, t, 1, other);
    expect(res.status, "batch 2 wrote with another context").toBe(409);
    expect(await res.json()).toEqual({ error: "table-changed" });
    expect((await o.batch("LA", id!, t, 1)).status).toBe(409);
    expect((await o.units(id!)).size).toBe(200);
  });

  it("left empty, the four things write nothing the file did not say", async () => {
    const t = { headers: HEADERS, rows: rowsOf(3, undefined, "NP") };
    const { id } = await o.apply("LA", t, {
      origin: originOf(3),
      contexts: [],
    });
    for (const [c, unit] of await o.units(id))
      for (const [column, value] of Object.entries(unit))
        expect
          .soft(value, `blank context wrote ${column} on ${c}`)
          .toBe(column === "price" ? 5_200_000_000 : null);
  });

  it("a project that is gone since the preview refuses the import, and nothing is written", async () => {
    const t = { headers: HEADERS, rows: rowsOf(2, undefined, "PL") };
    const gone = {
      choice: { subdivisionKey: "mau-khong-co" },
      name: "Khu không còn",
    };
    const about = { origin: originOf(2), contexts: [said({ project: gone })] };
    const before = await o.sql("select 1 from import_runs");
    expect(await o.open("LA", t, about)).toMatchObject({
      status: 409,
      error: "project-refused",
    });
    expect(await o.sql("select 1 from import_runs")).toHaveLength(before.length);
  });
});

describe("AC-3 · the company's work areas, from one import to the next", () => {
  let o: Office;
  beforeAll(async () => void (o = await office("boi_canh_nho_lai")));
  afterAll(() => dropWorld(o.w));
  const guess = async (who: Person, block: string) => {
    const m = await o.preview(
      who,
      { headers: HEADERS, rows: rowsOf(2, undefined, block) },
      { origin: originOf(2) },
    );
    const line = m.about!.lines.find((l) => l.field === "project")!;
    return [line.contexts[0]?.project?.name ?? null, line.source ?? null, line.mark];
  };
  const about = (project: ImportContext["project"]): FileAbout => ({
    origin: originOf(250),
    contexts: [said({ project: project! }), said({ propertySubType: "Townhouse" })],
  });

  it("an import left half way is not remembered; a finished one is, for everybody of the company", async () => {
    const t = { headers: HEADERS, rows: rowsOf(250) };
    const { id } = await o.open("LA", t, about(SONG_MAU));
    await o.batch("LA", id!, t, 0, about(SONG_MAU));
    expect(await guess("TL", "SH"), "work area kept from an unfinished import").toEqual([
      null,
      null,
      "ask",
    ]);
    await o.batch("LA", id!, t, 1, about(SONG_MAU));
    expect(await guess("TL", "SH")).toEqual(["Khu đô thị Sông Mẫu", "work-area", "ask"]);
  });

  it("two projects: the newest is filled in and asked; an undo goes back to what still stands", async () => {
    const t = { headers: HEADERS, rows: rowsOf(2, undefined, "BT") };
    const second = await o.apply("LA", t, about(DOI_MAU));
    expect(await guess("TL", "SH"), "guessed Sông, the last import chose Đồi").toEqual([
      "Khu đô thị Đồi Mẫu",
      "work-area",
      "ask",
    ]);
    await o.undo("LA", second.id);
    expect(await guess("TL", "SH"), "undone import still guessed").toEqual([
      "Khu đô thị Sông Mẫu",
      "work-area",
      "ask",
    ]);
  });

  it("the next file takes the project of the last import only once a person says it is the one", async () => {
    const silent = { headers: HEADERS, rows: rowsOf(3, undefined, "NQ") };
    const asked = await o.preview("TL", silent, { origin: originOf(3) });
    const passed = await o.apply("TL", silent, settledAbout(originOf(3), asked));
    const waiting = [...(await o.units(passed.id)).values()];
    expect(waiting).toHaveLength(3);
    for (const unit of waiting)
      expect(unit, "a project nobody confirmed was written").toMatchObject({
        project: null,
        kind: null,
      });

    const t = { headers: HEADERS, rows: rowsOf(3, undefined, "NP") };
    const m = await o.preview("TL", t, { origin: originOf(3) });
    const { id } = await o.apply("TL", t, settledAbout(originOf(3), m, { project: "yes" }));
    for (const unit of (await o.units(id)).values())
      expect(unit).toMatchObject({
        project: "Khu đô thị Sông Mẫu",
        kind: "Townhouse",
      });
  });
});

describe("AC-5 · several projects in one file, applied", () => {
  let o: Office;
  beforeAll(async () => void (o = await office("boi_canh_nhieu_du_an")));
  afterAll(() => dropWorld(o.w));

  it("two sheets, a column and a group row each say their rows; the narrowest one wins", async () => {
    const headers = [label("Unit"), label("ListPrice"), "Dự án"];
    const first = rowsOf(260, undefined, "LK").map((r) => [...r]);
    // A group row at 190 (0-based) holds the forty rows under it, over the edge of the first batch.
    first.splice(190, 0, ["Khu đô thị Đồi Mẫu", "", ""]);
    first.splice(231, 0, ["Khu đô thị Sông Mẫu", "", ""]);
    const second = rowsOf(40, undefined, "BT").map((r, i) => [
      r[0]!,
      r[1]!,
      i < 5 ? "Sông Mẫu" : "",
    ]);
    const book = [
      { name: "Sông Mẫu", rows: [headers, ...first], merges: [] },
      { name: "Đồi Mẫu", rows: [headers, ...second], merges: [] },
    ];
    const t = tableOfShape(book, { sheet: 0, headerRow: 0, merged: [1] });
    const table = { headers: t.headers, rows: t.rows };
    const origin = { fileName: "hai du an.xlsx", ...t.origin };
    const m = await o.preview("LA", table, { origin });
    const about = settledAbout(origin, m);
    const { m: seen, id } = await o.apply("LA", table, about);
    expect(seen.createCount, "a group row became a unit").toBe(300);
    expect(seen.about!.groupRows.count).toBe(2);
    expect(seen.cells.flat().filter((c) => c.why === "other-project")).toEqual([]);
    const units = await o.units(id);
    expect(units.size).toBe(300);
    const project = (c: string) => units.get(c)?.project;
    for (let i = 0; i < 260; i += 1)
      expect
        .soft(
          project(codeAt(i)),
          i >= 199 && i < 230
            ? `row ${i + 2} lost the group of row 190`
            : `row ${i} of sheet «Sông Mẫu» has project «${String(project(codeAt(i)))}»`,
        )
        .toBe(i >= 190 && i < 230 ? "Khu đô thị Đồi Mẫu" : "Khu đô thị Sông Mẫu");
    for (let i = 0; i < 40; i += 1)
      expect
        .soft(
          project(codeAt(i, "BT")),
          `row ${i} of sheet «Đồi Mẫu» has project «${String(project(codeAt(i, "BT")))}»`,
        )
        .toBe(i < 5 ? "Khu đô thị Sông Mẫu" : "Khu đô thị Đồi Mẫu");
    expect(units.get(codeAt(0, "BT"))!.said).toBe("File");
    expect(units.get(codeAt(9, "BT"))!.said).toBe("Supplemented");
  });

  it("a sheet whose project nobody has said is written without one, not with the file's", async () => {
    const headers = [label("Unit"), label("ListPrice")];
    const sheet = (name: string, title: string, block: string) => ({
      name,
      rows: [[title], headers, ...rowsOf(3, undefined, block).map((r) => r.slice(0, 2))],
      merges: [],
    });
    const t = tableOfShape(
      [sheet("T12", "Bảng hàng", "PA"), sheet("Đồi Mẫu", "Khu đô thị Sông Mẫu", "PB")],
      { sheet: 0, headerRow: 1, merged: [1] },
    );
    const table = { headers: t.headers, rows: t.rows };
    const origin = { fileName: "Hàng Sông Mẫu.xlsx", ...t.origin };
    const m = await o.preview("LA", table, { origin });
    expect(m.about!.lines.map((l) => l.why)).toContain("two-places");
    const { id } = await o.apply("LA", table, settledAbout(origin, m));
    const units = await o.units(id);
    expect(
      ["PA", "PB"].map((b) => units.get(codeAt(0, b))!.project),
      "rows of a sheet still asked about were written with the file's project",
    ).toEqual(["Khu đô thị Sông Mẫu", null]);
  });

  it("a formula's error in the columns of projects and phân khu is written nowhere and asks nothing", async () => {
    const rows = [
      [codeAt(1, "LO"), "5,2 tỷ", "Đồi Mẫu", "Khu Lạ"],
      [codeAt(2, "LO"), "5,2 tỷ", "#REF!", "Khu Lạ"],
      [codeAt(3, "LO"), "5,2 tỷ", "", "#N/A"],
      [codeAt(4, "LO"), "5,2 tỷ", "#VALUE!", "#REF!"],
    ];
    const table = { headers: [label("Unit"), label("ListPrice"), "Dự án", "Phân khu"], rows };
    const origin = originOf(rows.length, "hang Sông Mẫu.xlsx");
    const m = await o.preview("LA", table, { origin });
    const NAME = "a formula's error became a name";
    expect.soft(JSON.stringify(m.about), NAME).not.toMatch(/#|"ref|n\/a/i);
    expect
      .soft(
        m.about!.lines.filter((l) => l.mark === "ask"),
        NAME,
      )
      .toEqual([]);
    const { id } = await o.apply("LA", table, settledAbout(origin, m));
    const units = await o.units(id);
    expect
      .soft(
        rows.map((r) => {
          const u = units.get(r[0]!)!;
          return [u.project, u.complex];
        }),
        NAME,
      )
      .toEqual([
        ["Khu đô thị Đồi Mẫu", "Khu Lạ"],
        [null, null],
        ["Khu đô thị Sông Mẫu", null],
        [null, null],
      ]);
    const written = await o.sql<{ n: string }>(
      `select name as n from company_pending_subdivisions where name like '#%'
       union all select complex_name from company_work_areas where complex_name like '#%'
       union all select complex_name from company_pending_units where complex_name like '#%'`,
    );
    expect(written, NAME).toEqual([]);
  });

  it("a waiting unit takes a project only when it has none, and an undo gives it back", async () => {
    const run: RunAs = (fn) => withCompany(o.w.pool, { userId: o.w.id.LA, companyId: o.w.A }, fn);
    await addPendingUnit(run, { rawCode: "SH01-01" });
    await addPendingUnit(run, {
      rawCode: "SH01-02",
      place: { project: DOI_MAU.choice, projectSource: "Typed" },
    });
    const t = { headers: HEADERS, rows: rowsOf(3, undefined, "SH") };
    const about = {
      origin: originOf(3),
      contexts: [said({ project: SONG_MAU })],
    };
    const { m, id } = await o.apply("LA", t, about);
    expect(m.createCount).toBe(2);
    expect(m.cells[1]![0]!.why).toBe("other-project");
    const places = async () =>
      Object.fromEntries(
        (
          await o.sql<{ code: string; project: string | null }>(
            `select raw_code as code, subdivision_key as project from company_pending_units
              where raw_code like 'SH01-0%' and retired_at is null`,
          )
        ).map((r) => [r.code, r.project]),
      );
    expect(await places(), "unit SH01-02 moved to another project").toEqual({
      "SH01-01": "mau-song",
      "SH01-02": "mau-doi",
      "SH01-03": "mau-song",
    });
    await o.undo("LA", id);
    expect(await places(), "a unit kept the project of an undone import").toEqual({
      "SH01-01": null,
      "SH01-02": "mau-doi",
    });
  });

  it("an undo takes back the match its project made, and the right project is then taken", async () => {
    const run: RunAs = (fn) => withCompany(o.w.pool, { userId: o.w.id.LA, companyId: o.w.A }, fn);
    const tail = "0".repeat(24);
    const inCatalog = (project: "mau-song" | "mau-doi", n: number) =>
      o.sql(
        `insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number,
                                    property_type, property_sub_type, low_rise_type, stories)
         values ($1, $2, $3, $4, 'MS08', $5, 'Residential', 'Townhouse', 'Attached', 3)`,
        [
          `unt_${project === "mau-song" ? 1 : 2}${tail}${n}`,
          `urn:onehub:upi:thu:${project}-ms08-0${n}`,
          project,
          project === "mau-song" ? `bld_1${tail}8` : `bld_2${tail}8`,
          `0${n}`,
        ],
      );
    await o.sql(
      `insert into catalog_buildings (building_key, subdivision_key, building_name, upi)
       values ($1, 'mau-song', 'MS08', 'urn:onehub:upi:thu:song-ms08'), ($2, 'mau-doi', 'MS08', 'urn:onehub:upi:thu:doi-ms08')`,
      [`bld_1${tail}8`, `bld_2${tail}8`],
    );
    await inCatalog("mau-doi", 1);
    // One unit waited before the file, one the file makes.
    await addPendingUnit(run, { rawCode: "MS08-01" });
    const t = {
      headers: HEADERS,
      rows: rowsOf(2, undefined, "MS").map((r, i) => [`MS08-0${i + 1}`, ...r.slice(1)]),
    };
    const as = (project: typeof SONG_MAU) => ({
      origin: originOf(2),
      contexts: [said({ project })],
    });
    const units = async () =>
      Object.fromEntries(
        (
          await o.sql<{ code: string; project: string | null; unit: string | null }>(
            `select p.raw_code as code, p.subdivision_key as project, u.upi as unit
               from company_pending_units p left join catalog_units u on u.unit_key = p.unit_key
              where p.raw_code like 'MS08-0%' and p.retired_at is null`,
          )
        ).map(({ code: c, ...rest }) => [c, rest]),
      );
    const wrong = await o.apply("LA", t, as(DOI_MAU));
    // The catalog gets the second unit later, and the button matches it in the project the file said.
    await inCatalog("mau-doi", 2);
    await matchPendingUnits(run);
    expect(await units()).toEqual({
      "MS08-01": { project: "mau-doi", unit: "urn:onehub:upi:thu:mau-doi-ms08-01" },
      "MS08-02": { project: "mau-doi", unit: "urn:onehub:upi:thu:mau-doi-ms08-02" },
    });
    await o.undo("LA", wrong.id);
    expect(await units(), "a unit kept the match of an undone import").toEqual({
      "MS08-01": { project: null, unit: null },
    });
    // Two more the wrong project matched: one another listing was put on since, one whose own listing a person changed.
    await inCatalog("mau-doi", 3);
    await inCatalog("mau-doi", 4);
    const third = await addPendingUnit(run, { rawCode: "MS08-03" });
    const again = await o.apply(
      "LA",
      { headers: HEADERS, rows: [3, 4].map((n) => [`MS08-0${n}`, "5,2 tỷ", ""]) },
      { ...as(DOI_MAU), origin: originOf(2) },
    );
    await matchPendingUnits(run);
    const [later] = await o.sql<{ id: string }>(
      `insert into listings (id, company_id, standard_status, list_price, close_price, close_date)
       values (gen_random_uuid(), $1, 'Closed', 3000000000, 3000000000, '2026-12-01') returning id::text`,
      [o.w.A],
    );
    await o.sql(
      "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, false)",
      [later!.id, o.w.A, third.ok ? third.id : null],
    );
    const [changed] = await o.sql<{ id: string }>(
      `select l.id::text from listings l join listing_pending_units x on x.listing_id = l.id
         join company_pending_units p on p.id = x.pending_unit_id where p.raw_code = 'MS08-04'`,
    );
    await o.change("LA", changed!.id, { field: "listPrice", listPrice: 5_300_000_000 });
    await o.undo("LA", again.id);
    const all = await units();
    expect(
      [all["MS08-03"], all["MS08-04"]],
      "a unit with a listing kept the project of an undone import",
    ).toEqual([
      { project: null, unit: null },
      { project: null, unit: null },
    ]);
    await inCatalog("mau-song", 1);
    const right = await o.apply("LA", t, as(SONG_MAU));
    expect(right.m.createCount, "the right project was refused after the undo").toBe(2);
    expect((await units())["MS08-01"]).toEqual({
      project: "mau-song",
      unit: "urn:onehub:upi:thu:mau-song-ms08-01",
    });
  });

  it("a project a file gave and a person then said again stays when the import is undone", async () => {
    const run: RunAs = (fn) => withCompany(o.w.pool, { userId: o.w.id.LA, companyId: o.w.A }, fn);
    const door = (r: Request, action: ActionName) => openDoor(() => o.w.pool, tokenFrom(r), action);
    const adding = createAddListingHandlers({ door, withCompany });
    const codes = [1, 2, 3, 4, 5, 6].map((n) => `MS09-0${n}`);
    const file = await o.apply(
      "LA",
      { headers: HEADERS, rows: codes.map((c) => [c, "5,2 tỷ", ""]) },
      { origin: originOf(codes.length), contexts: [said({ project: DOI_MAU })] },
    );
    // The catalog gets the third unit later, and the button matches it in the project the file said.
    const tail = "0".repeat(24);
    await o.sql(
      "insert into catalog_buildings (building_key, subdivision_key, building_name, upi) values ($1, 'mau-doi', 'MS09', 'urn:onehub:upi:thu:doi-ms09')",
      [`bld_2${tail}9`],
    );
    await o.sql(
      `insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number,
                                  property_type, property_sub_type, low_rise_type, stories)
       values ($1, 'urn:onehub:upi:thu:mau-doi-ms09-03', 'mau-doi', $2, 'MS09', '03', 'Residential', 'Townhouse', 'Attached', 3)`,
      [`unt_2${tail}9`, `bld_2${tail}9`],
    );
    await matchPendingUnits(run);
    // All but the last are off the market, so each can be added again.
    await o.sql(
      `with closed as (
         update listings l set standard_status = 'Closed', close_price = 3000000000, close_date = '2026-12-01',
                version = l.version + 1
           from listing_pending_units x join company_pending_units p on p.id = x.pending_unit_id
          where x.listing_id = l.id and l.import_run_id::text = $1 and p.raw_code <> $2 returning l.id)
       update listing_pending_units set open = false where listing_id in (select id from closed)`,
      [file.id, codes[5]],
    );
    const units = async () =>
      o.sql<{ id: string; said: string; matched: boolean }>(
        `select id::text, concat_ws(' · ', subdivision_key, project_source) as said, unit_key is not null as matched
           from company_pending_units where raw_code = any($1) order by raw_code`,
        [codes],
      );
    // The first unit stands for one whose project was read in the file; the others took the answer about the whole file.
    await o.sql("update company_pending_units set project_source = 'File' where raw_code = $1", [
      codes[0],
    ]);
    const before = await units();
    const MACHINE = "mau-doi · Supplemented";
    expect(before.map((u) => u.said)).toEqual([
      "mau-doi · File",
      ...codes.slice(1).map(() => MACHINE),
    ]);
    expect(before.map((u) => u.matched)).toEqual([false, false, true, false, false, false]);
    const project = DOI_MAU.choice;
    const TYPED = "mau-doi · Typed";
    const adds: readonly [what: string, unit: unknown, status: number, after: string][] = [
      ["by its code", { code: codes[0], project }, 201, TYPED],
      ["as the waiting unit", { pendingUnitId: before[1]!.id, project }, 201, TYPED],
      ["a unit the catalog has by now", { code: codes[2], project }, 201, TYPED],
      ["no project said", { pendingUnitId: before[3]!.id }, 201, MACHINE],
      ["by its code, no project said", { code: codes[4] }, 201, MACHINE],
      ["an add that is refused", { code: codes[5], project }, 409, MACHINE],
    ];
    for (const [what, unit, status] of adds) {
      const res = await adding.add(o.request("listings", "POST", { unit }, await o.cookieOf("LA")));
      expect(res.status, `${what}: ${await res.clone().text()}`).toBe(status);
    }
    const after = (await units()).map((u) => u.said);
    await o.undo("LA", file.id);
    const left = await units();
    expect(
      left.slice(0, 3).map((u) => [u.said, u.matched]),
      "an undo took a project a person had said",
    ).toEqual([
      [TYPED, false],
      [TYPED, false],
      [TYPED, true],
    ]);
    expect(
      left.slice(3, 5).map((u) => u.said),
      "an undo left a project only the file had said",
    ).toEqual(["", ""]);
    expect(after, "whose word the project is").toEqual(adds.map(([, , , said]) => said));
  });

  it("undoing one import leaves what another import still standing said of the unit", async () => {
    const none = { origin: originOf(1), contexts: [] };
    const about = (project: typeof SONG_MAU) => ({
      origin: originOf(1),
      contexts: [said({ project })],
    });
    /** One file of one unit, whose listing is then closed so that the next file may bring the unit again. */
    const file = async (who: Person, code: string, what: FileAbout) => {
      const { id } = await o.apply(who, { headers: HEADERS, rows: [[code, "5,2 tỷ", ""]] }, what);
      await o.sql(
        `with closed as (
           update listings set standard_status = 'Closed', close_price = 3000000000, close_date = '2026-12-01',
                  version = version + 1 where import_run_id::text = $1 returning id)
         update listing_pending_units set open = false where listing_id in (select id from closed)`,
        [id],
      );
      return id;
    };
    const place = async (code: string) =>
      (
        await o.sql<{ place: string }>(
          `select concat_ws(' · ', subdivision_key, project_source) as place from company_pending_units
            where raw_code = $1 and retired_at is null`,
          [code],
        )
      )[0]?.place;
    const clear = (code: string) =>
      o.sql(
        `update company_pending_units set subdivision_key = null, project_source = null where raw_code = $1`,
        [code],
      );
    const SONG = "mau-song · Supplemented";
    const DOI = "mau-doi · Supplemented";

    // The first file made the unit and said no project; the second, another person's, gave one.
    const a1 = await file("LA", "HL01-01", none);
    const b1 = await file("TL", "HL01-01", about(SONG_MAU));
    expect(await place("HL01-01")).toBe(SONG);
    await o.undo("LA", a1);
    expect(await place("HL01-01"), "an undo took a project another import gave").toBe(SONG);
    await o.undo("TL", b1);
    expect(await place("HL01-01"), "the undo of the import that gave it left it").toBe("");

    // Both said the same project: it goes with the last of them, whichever is undone first.
    for (const [code, first] of [
      ["HL01-02", 0],
      ["HL01-03", 1],
    ] as const) {
      const both = [
        await file("TL", code, about(SONG_MAU)),
        await file("TL", code, about(SONG_MAU)),
      ];
      await o.undo("TL", both[first]!);
      expect(await place(code), "an undo took a project another import said as well").toBe(SONG);
      await o.undo("TL", both[1 - first]!);
      expect(await place(code), "no import left says it").toBe("");
    }

    // The catalog has the unit before the second file, which then lands on the catalog unit and says the project as well.
    const a6 = await file("TL", "MS07-01", about(DOI_MAU));
    const tail = "0".repeat(24);
    await o.sql(
      "insert into catalog_buildings (building_key, subdivision_key, building_name, upi) values ($1, 'mau-doi', 'MS07', 'urn:onehub:upi:thu:doi-ms07')",
      [`bld_2${tail}7`],
    );
    await o.sql(
      `insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number,
                                  property_type, property_sub_type, low_rise_type, stories)
       values ($1, 'urn:onehub:upi:thu:mau-doi-ms07-01', 'mau-doi', $2, 'MS07', '01', 'Residential', 'Townhouse', 'Attached', 3)`,
      [`unt_2${tail}7`, `bld_2${tail}7`],
    );
    const b6 = await file("TL", "MS07-01", about(DOI_MAU));
    const matched = async () =>
      (
        await o.sql<{ on: boolean }>(
          "select unit_key is not null as on from company_pending_units where raw_code = 'MS07-01'",
        )
      )[0]!.on;
    expect(await matched(), "the second file did not find the unit in the catalog").toBe(true);
    await o.undo("TL", a6);
    expect(await place("MS07-01"), "an undo took a project another import said as well").toBe(DOI);
    expect(await matched(), "an undo took a match another import stands on").toBe(true);
    await o.undo("TL", b6);
    expect([await place("MS07-01"), await matched()]).toEqual(["", false]);

    // The company made the project before the catalog had one of that name: the two names are one project.
    const [mine] = await o.sql<{ id: string }>(
      `insert into company_pending_subdivisions (company_id, name, name_key) values ($1, '[MAU] Khu Tự Đặt', '[mau] khu tự đặt') returning id::text`,
      [o.w.A],
    );
    const own = { choice: { pendingSubdivisionId: mine!.id }, name: "[MAU] Khu Tự Đặt" };
    const a7 = await file("TL", "HL01-07", about(own as never));
    await o.sql(
      "insert into catalog_nodes (slug, name, node_type) values ('mau-tu-dat', '[MAU] Khu Tự Đặt', 'project')",
    );
    const b7 = await file(
      "TL",
      "HL01-07",
      about({ choice: { subdivisionKey: "mau-tu-dat" }, name: own.name } as never),
    );
    const stands = async () =>
      (
        await o.sql<{ own: string | null }>(
          "select coalesce(subdivision_key, pending_subdivision_id::text) as own from company_pending_units where raw_code = 'HL01-07'",
        )
      )[0]!.own;
    expect(await stands()).toBe(mine!.id);
    await o.undo("TL", a7);
    expect(await stands(), "an undo took a project another import said by its name").toBe(
      "mau-tu-dat",
    );
    await o.undo("TL", b7);
    expect(await stands()).toBe(null);

    // The first gave one project, a person took it off, the second gave another.
    const a4 = await file("TL", "HL01-04", about(DOI_MAU));
    await clear("HL01-04");
    const b4 = await file("TL", "HL01-04", about(SONG_MAU));
    await o.undo("TL", a4);
    expect(await place("HL01-04"), "an undo took a project another import gave").toBe(SONG);
    await o.undo("TL", b4);
    expect(await place("HL01-04")).toBe("");

    // A second file cannot say another project of a unit that has one: its row is stopped in the preview.
    const a5 = await file("TL", "HL01-05", about(DOI_MAU));
    const other = { headers: HEADERS, rows: [["HL01-05", "5,2 tỷ", ""]] };
    expect(await o.open("TL", other, about(SONG_MAU))).toMatchObject({
      status: 400,
      error: "blocked-cells",
    });
    expect(await place("HL01-05")).toBe(DOI);
    await o.undo("TL", a5);
    expect(await place("HL01-05")).toBe("");
  });
});

/**
 * The one rule every undo of an import follows, for any order of events on a unit: the unit stands as if the import had
 * never run, with all the others not undone and everything people did. Each chain runs twice through the real doors, as
 * it was and without the undone imports, on two codes; the chains are drawn from one seed, after those written by hand.
 */
describe("AC-5 · an undo as if the import had never run", () => {
  type Key = "A" | "B" | "C";
  /** P and Q are projects of the catalog, P1 and P2 are P with a phân khu; Own is one the company made before the
   * catalog had one of that name, which is Twin. */
  type Says = "nothing" | "complex" | "P" | "P1" | "P2" | "Q" | "Own" | "Twin";
  type Event =
    | { do: "import"; key: Key; says: Says; kept?: boolean }
    | { do: "undo"; key: Key }
    | { do: "set" | "record"; to: "P" | "Q" | "none" }
    | { do: "add"; says: "P" | "nothing" }
    | { do: "catalog" };
  interface Chain {
    /** The unit waits before the first event, on a listing a person put there and closed. */
    before: boolean;
    events: Event[];
  }
  interface State {
    project: string | null;
    by: string | null;
    complex: string | null;
    complexBy: string | null;
    matched: boolean;
  }
  const NOTHING: State = {
    project: null,
    by: null,
    complex: null,
    complexBy: null,
    matched: false,
  };
  /** Said by no one: the listings stand on the unit of the catalog. */
  const LISTED = "the catalog";
  const TWIN = "[MAU] Khu Trùng Tên";
  let own = "";
  const contextOf = (says: Says): Partial<ImportContext>[] =>
    ({
      nothing: [],
      complex: [{ complexName: "Khu Lẻ" }],
      P: [{ project: DOI_MAU }],
      P1: [{ project: DOI_MAU, complexName: "Khu Một" }],
      P2: [{ project: DOI_MAU, complexName: "Khu Hai" }],
      Q: [{ project: SONG_MAU }],
      Own: [{ project: { choice: { pendingSubdivisionId: own }, name: TWIN } }],
      Twin: [{ project: { choice: { subdivisionKey: "mau-trung-ten" }, name: TWIN } }],
    })[says];
  const PROJECT = { P: DOI_MAU.choice, Q: SONG_MAU.choice };
  const told = (e: Event) =>
    e.do === "import"
      ? `${e.key} says ${e.says}${e.kept ? " (its listing is changed)" : ""}`
      : e.do === "undo"
        ? `undo ${e.key}`
        : e.do === "set" || e.do === "record"
          ? `a person sets ${e.to}${e.do === "record" ? " in the record" : ""}`
          : e.do === "add"
            ? `a person adds it saying ${e.says}`
            : "the catalog gets it";

  const imp = (key: Key, says: Says, kept = false): Event => ({ do: "import", key, says, kept });
  const undo = (key: Key): Event => ({ do: "undo", key });
  const set = (to: "P" | "Q" | "none"): Event => ({ do: "set", to });
  const record = (to: "P" | "Q" | "none"): Event => ({ do: "record", to });
  const add = (says: "P" | "nothing"): Event => ({ do: "add", says });
  const BY_HAND: Event[][] = [
    [imp("A", "P"), imp("B", "P"), undo("A")],
    [imp("A", "P"), imp("B", "P"), undo("B")],
    [imp("A", "P"), imp("B", "P"), undo("A"), undo("B")],
    [imp("A", "P"), imp("B", "P"), undo("B"), undo("A")],
    [imp("A", "nothing", true), imp("B", "P"), undo("A")],
    [imp("A", "nothing"), imp("B", "P"), undo("A"), undo("B")],
    [imp("A", "P"), imp("B", "complex"), undo("A")],
    [imp("A", "P"), imp("B", "complex"), undo("B")],
    [imp("A", "P1"), imp("B", "P2"), undo("A")],
    [imp("A", "P1"), imp("B", "P2"), imp("C", "P"), undo("A"), undo("B")],
    [imp("A", "P"), set("none"), imp("B", "P"), undo("B")],
    [imp("A", "P"), set("none"), imp("B", "Q"), undo("A")],
    [imp("A", "P"), imp("B", "P"), set("none"), undo("A")],
    [imp("A", "P1"), add("P"), undo("A")],
    [imp("A", "P1"), add("P"), imp("B", "P2"), undo("A")],
    [imp("A", "P1"), imp("B", "P2"), add("P"), undo("A")],
    [imp("A", "P1"), set("Q"), undo("A")],
    [imp("A", "P"), add("nothing"), undo("A")],
    [imp("A", "P"), { do: "catalog" }, imp("B", "P"), undo("A")],
    [imp("A", "nothing"), { do: "catalog" }, imp("B", "P"), undo("A"), undo("B")],
    [{ do: "catalog" }, imp("A", "P"), add("P"), undo("A")],
    [imp("A", "Own"), imp("B", "Twin"), undo("A")],
    [imp("A", "Own"), imp("B", "Twin"), undo("B"), undo("A")],
    [imp("A", "P"), record("Q"), undo("A")],
    [imp("A", "P1"), record("none"), imp("B", "P2"), undo("B")],
  ];
  const SEED = 20261222;
  const DRAWN = 120;
  function* numbers(seed: number): Generator<number> {
    let a = seed;
    for (;;) {
      a = (a + 0x6d2b79f5) | 0;
      let x = Math.imul(a ^ (a >>> 15), 1 | a);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      yield ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    }
  }
  function drawn(count: number): Chain[] {
    const next = numbers(SEED);
    const one = <T>(from: readonly T[]): T => from[Math.floor(next.next().value! * from.length)]!;
    return Array.from({ length: count }, () => {
      const events: Event[] = [];
      const ran: Key[] = [];
      const waits: Key[] = ["A", "B", "C"];
      const size = one([3, 4, 5, 6]);
      let has = false;
      while (events.length < size) {
        const kind = one([
          "import",
          "import",
          "import",
          "undo",
          "undo",
          "set",
          "record",
          "add",
          "catalog",
        ] as const);
        if (kind === "import" && waits.length > 0) {
          const key = waits.shift()!;
          ran.push(key);
          const says = one([
            "nothing",
            "complex",
            "P",
            "P",
            "P1",
            "P2",
            "Q",
            "Own",
            "Twin",
          ] as const);
          events.push(imp(key, says, one([true, false, false])));
        } else if (kind === "undo" && ran.length > 0)
          events.push(undo(ran.splice(Math.floor(next.next().value! * ran.length), 1)[0]!));
        else if (kind === "set" || kind === "record")
          events.push({ do: kind, to: one(["P", "Q", "none"] as const) });
        else if (kind === "add") events.push(add(one(["P", "nothing"] as const)));
        else if (kind === "catalog" && !has) {
          has = true;
          events.push({ do: "catalog" });
        }
      }
      if (ran.length > 0) events.push(undo(one(ran)));
      return { before: one([true, false]), events };
    });
  }

  let o: Awaited<ReturnType<typeof office>>;
  let add_: ReturnType<typeof createAddListingHandlers>;
  let cookie: string;
  beforeAll(async () => {
    o = await office("boi_canh_mo_hinh");
    [{ id: own }] = (await o.sql<{ id: string }>(
      `insert into company_pending_subdivisions (company_id, name, name_key) values ($1, $2, lower($2)) returning id::text`,
      [o.w.A, TWIN],
    )) as [{ id: string }];
    await o.sql(
      "insert into catalog_nodes (slug, name, node_type) values ('mau-trung-ten', $1, 'project')",
      [TWIN],
    );
    const door = (r: Request, action: ActionName) => openDoor(() => o.w.pool, tokenFrom(r), action);
    add_ = createAddListingHandlers({ door, withCompany });
    cookie = await o.cookieOf("TL");
  });
  afterAll(() => dropWorld(o.w));

  /** Takes the listing off the market, so that the unit may come again; `changed` is a person's change of it. */
  const close = (id: string, changed: boolean) =>
    o.sql(
      `with closed as (
         update listings set standard_status = 'Closed', close_price = 3000000000, close_date = '2026-12-01',
                version = version + $2::int where id::text = $1 returning id)
       update listing_pending_units set open = false where listing_id in (select id from closed)`,
      [id, changed ? 1 : 0],
    );
  const byHand = async (code: string, project?: { subdivisionKey: string }) => {
    const res = await add_.add(
      o.request("listings", "POST", { unit: { code, ...(project ? { project } : {}) } }, cookie),
    );
    if (res.status !== 201) return false;
    await close(((await res.json()) as { id: string }).id, true);
    return true;
  };
  const live = async (code: string) =>
    (
      await o.sql<{ id: string }>(
        "select id::text from company_pending_units where raw_code = $1 and retired_at is null",
        [code],
      )
    )[0]?.id;
  let nth = 0;
  /** What each event does; false when the product refuses it. */
  async function happens(e: Event, code: string, runs: Map<Key, string>): Promise<boolean> {
    if (e.do === "import") {
      const t = { headers: HEADERS, rows: [[code, "5,2 tỷ", ""]] };
      const about = { origin: originOf(1), contexts: contextOf(e.says).map(said) };
      const { id, status } = await o.open("TL", t, about);
      if (status !== 201) return false;
      const res = await o.batch("TL", id!, t, 0, about);
      expect(res.status, await res.clone().text()).toBe(200);
      for (const l of await o.sql<{ id: string }>(
        "select id::text from listings where import_run_id::text = $1",
        [id],
      ))
        await close(l.id, !!e.kept);
      runs.set(e.key, id!);
      return true;
    }
    if (e.do === "undo") {
      const id = runs.get(e.key);
      if (!id) return false;
      await o.undo("TL", id);
      return true;
    }
    if (e.do === "add") return byHand(code, e.says === "P" ? PROJECT.P : undefined);
    if (e.do === "catalog") {
      const at = ++nth;
      const n = String(at).padStart(26, "0");
      const [building, unit] = code.split("-") as [string, string];
      await o.sql(
        `insert into catalog_buildings (building_key, subdivision_key, building_name, upi) values ($1, 'mau-doi', $2, $3)`,
        [`bld_${n}`, building, `urn:onehub:upi:thu:nha-${at}`],
      );
      await o.sql(
        `insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number,
                                    property_type, property_sub_type, low_rise_type, stories)
         values ($1, $2, 'mau-doi', $3, $4, $5, 'Residential', 'Townhouse', 'Attached', 3)`,
        [`unt_${n}`, `urn:onehub:upi:thu:can-${at}`, `bld_${n}`, building, unit],
      );
      return true;
    }
    const id = await live(code);
    if (!id) return false;
    if (e.do === "record") {
      // On a listing a person put there, so that the listings of the imports stay as the chain left them.
      const [listing] = await o.sql<{ id: string }>(
        `select l.id::text from listings l join listing_pending_units x on x.listing_id = l.id
          where x.pending_unit_id::text = $1 and l.import_run_id is null limit 1`,
        [id],
      );
      if (!listing) return false;
      const project = e.to === "none" ? null : PROJECT[e.to];
      // The record of a closed listing is locked: it is on offer again for the change, then closed as before.
      await o.sql(
        `with offered as (update listings set standard_status = 'Active', close_price = null, close_date = null
                           where id::text = $1 returning id)
         update listing_pending_units set open = true where listing_id in (select id from offered)`,
        [listing.id],
      );
      const res = await o.asked("TL", listing.id, { field: "record", project });
      await close(listing.id, true);
      return res.status === 200;
    }
    const run: RunAs = (fn) => withCompany(o.w.pool, { userId: o.w.id.TL, companyId: o.w.A }, fn);
    if (e.to !== "none") {
      const r = await assignPendingUnitProject(run, { ids: [id], ...PROJECT[e.to] });
      return "assigned" in r && r.assigned > 0;
    }
    return (await run((c) => setUnitProject(c, [id], null))).changed > 0;
  }
  /** The project of the catalog's unit of a code, when a listing stands on it. */
  const onCatalogUnit = async (code: string) =>
    (
      await o.sql<{ project: string }>(
        `select distinct u.subdivision_key as project from listing_units l join catalog_units u on u.upi = l.upi
          where u.building_name || '-' || u.unit_number = $1`,
        [code],
      )
    )[0]?.project;
  /** Where the unit of a code stands: the waiting one, or the catalog's when only listings on that one stand. */
  async function stateOf(code: string): Promise<State | null> {
    const rows = await o.sql<State>(
      `select coalesce(subdivision_key, pending_subdivision_id::text) as project, project_source as by,
              complex_name as complex, complex_source as "complexBy",
              coalesce((select u.building_name || '-' || u.unit_number = raw_code from catalog_units u
                         where u.unit_key = p.unit_key), false) as matched
         from company_pending_units p where raw_code = $1 and retired_at is null`,
      [code],
    );
    if (rows[0]) return rows[0];
    const project = await onCatalogUnit(code);
    return project ? { ...NOTHING, project, matched: true, by: LISTED } : null;
  }
  /** Runs the events on a code; answers the ones the product took, and where the unit stands after. */
  async function play(chain: Chain, code: string) {
    const runs = new Map<Key, string>();
    if (chain.before) expect(await byHand(code)).toBe(true);
    const took: Event[] = [];
    for (const e of chain.events) if (await happens(e, code, runs)) took.push(e);
    // Another import of the company looks every waiting unit up in the catalog at its end: here it always has.
    await matchPendingUnits((fn) =>
      withCompany(o.w.pool, { userId: o.w.id.TL, companyId: o.w.A }, fn),
    );
    return { took, state: await stateOf(code) };
  }

  /** How often each kind of event happened: a door that refuses them all would leave the rule unasked. */
  const seen = new Map<string, number>();
  /** Why a chain breaks the rule, or null. */
  async function fault(chain: Chain, i: number): Promise<string | null> {
    // One building to a code: the catalog gets a whole building with its one unit.
    const code = (block: string) => `${block}${String(i + 1).padStart(3, "0")}-01`;
    const real = await play(chain, code("MR"));
    for (const e of real.took) {
      const kind = e.do === "import" ? e.says : e.do;
      seen.set(kind, (seen.get(kind) ?? 0) + 1);
    }
    const undone = new Set(real.took.flatMap((e) => (e.do === "undo" ? [e.key] : [])));
    // A listing a person changed stands on after the undo of its import, so its unit does too: as if that import had
    // said nothing of the place. Any other undone import never ran.
    const kept = real.took.flatMap((e): Event[] => {
      if (e.do === "undo") return [];
      if (e.do !== "import" || !undone.has(e.key)) return [e];
      return e.kept ? [{ ...e, says: "nothing" }] : [];
    });
    const without = await play({ ...chain, events: kept }, code("MX"));
    if (JSON.stringify(real.state) === JSON.stringify(without.state)) return null;
    // On a unit of the catalog the screens show the catalog's place, whether a waiting unit was matched to it or the
    // listings stand on it (inventory-read.ts).
    if (
      real.state?.matched &&
      without.state?.matched &&
      real.state.project === without.state.project &&
      [real.state.by, without.state.by].includes(LISTED)
    )
      return null;
    // A listing an import put straight on the catalog's unit stays there, as every kept listing stays on its unit.
    if (real.state?.by === LISTED && JSON.stringify(without.state) === JSON.stringify(NOTHING))
      return null;
    // The person's listing went on the catalog's unit while the waiting one stood in another project: two units, and
    // what the person said stands on the first.
    if (
      JSON.stringify(real.state) === JSON.stringify(NOTHING) &&
      without.state?.by === "Typed" &&
      (await onCatalogUnit(code("MR"))) === without.state.project
    )
      return null;
    // Without the import there was no unit for a person to say the project of: what the person said stands.
    const refused = kept.find(
      (e) => (e.do === "set" || e.do === "record") && !without.took.includes(e),
    );
    const last = real.took.findLast(
      (e) => e.do === "set" || e.do === "record" || (e.do === "add" && e.says === "P"),
    );
    if (refused && last && real.state) {
      const to = last.do === "add" ? "P" : (last as { to: "P" | "Q" | "none" }).to;
      const project = to === "none" ? null : PROJECT[to].subdivisionKey;
      if (real.state.project === project && real.state.by === (project && "Typed")) return null;
    }
    return [
      `${chain.before ? "waiting before" : "not there before"}: ${real.took.map(told).join(" → ")}`,
      `  stands  ${JSON.stringify(real.state)}`,
      `  without ${JSON.stringify(without.state)}`,
    ].join("\n");
  }

  it("an import that kept no word of its own is not one that said nothing", async () => {
    const runs = new Map<Key, string>();
    const forget = (key: Key) =>
      o.sql("update import_runs set learned = learned - 'places' where id::text = $1", [
        runs.get(key),
      ]);
    const says = async (code: string) => {
      const state = await stateOf(code);
      return [state?.project, state?.by];
    };
    // The first gave the project and no version of the product wrote that down; the second says it as well.
    expect(await happens(imp("A", "P", true), "MC001-01", runs)).toBe(true);
    await forget("A");
    expect(await happens(imp("B", "P", true), "MC001-01", runs)).toBe(true);
    await happens(undo("B"), "MC001-01", runs);
    expect(await says("MC001-01"), "an undo took a project an older import gave").toEqual([
      "mau-doi",
      "Supplemented",
    ]);
    await happens(undo("A"), "MC001-01", runs);
    expect(await says("MC001-01"), "a project was taken without a word of who gave it").toEqual([
      "mau-doi",
      "Supplemented",
    ]);

    // A project given before its source was kept: only people gave one then.
    expect(await byHand("MC002-01", PROJECT.Q)).toBe(true);
    await o.sql(
      "update company_pending_units set project_source = null where raw_code = 'MC002-01'",
    );
    expect(await happens(imp("C", "nothing", true), "MC002-01", runs)).toBe(true);
    await forget("C");
    await happens(undo("C"), "MC002-01", runs);
    expect(await says("MC002-01"), "an undo took a project a person had given").toEqual([
      "mau-song",
      null,
    ]);
  });

  it(
    "a unit stands after an undo as if the import had never run",
    { timeout: 600_000 },
    async () => {
      const chains = [
        ...BY_HAND.flatMap((events) => [true, false].map((before): Chain => ({ before, events }))),
        ...drawn(DRAWN),
      ];
      const faults: string[] = [];
      const left = chains.map((chain, i) => ({ chain, i }));
      await Promise.all(
        Array.from({ length: 6 }, async () => {
          for (let next = left.shift(); next; next = left.shift()) {
            const why = await fault(next.chain, next.i);
            if (why) faults.push(why);
          }
        }),
      );
      expect(
        faults.length,
        `an undo left a unit otherwise than if the import had never run (seed ${SEED}):\n${faults.join("\n")}`,
      ).toBe(0);
      const rare = [
        "nothing",
        "complex",
        "P",
        "P1",
        "P2",
        "Q",
        "Own",
        "Twin",
        "undo",
        "set",
        "record",
        "add",
        "catalog",
      ].filter((kind) => (seen.get(kind) ?? 0) < 5);
      expect(rare, "a kind of event hardly happened").toEqual([]);
    },
  );
});

describe("AC-4 · group rows, applied", () => {
  let o: Office;
  beforeAll(async () => void (o = await office("boi_canh_dong_nhom")));
  afterAll(() => dropWorld(o.w));

  it("a group row makes no unit and holds the rows under it over two batches; the next one changes only what it says", async () => {
    const rows = rowsOf(260);
    rows.splice(150, 0, ["Khu đô thị Đồi Mẫu", "", ""]);
    rows.splice(0, 0, ["DÃY MẪU 1 · NHÀ LIỀN KỀ", "", ""]);
    const t = { headers: HEADERS, rows };
    const about = {
      origin: originOf(rows.length),
      contexts: [said({ project: SONG_MAU })],
    };
    const { m, id } = await o.apply("LA", t, about);
    expect(m.about!.groupRows.count, "group rows the preview counts").toBe(2);
    expect(m.createCount, "a group row became a unit").toBe(260);
    const units = await o.units(id);
    expect([...units.keys()].sort()).toEqual(
      rowsOf(260)
        .map((r) => r[0]!)
        .sort(),
    );
    for (let i = 0; i < 260; i += 1) {
      const u = units.get(codeAt(i))!;
      expect
        .soft(u.kind, `unit ${codeAt(i)} lost the kind of the first group row`)
        .toBe("Townhouse");
      expect
        .soft(u.project, `unit ${codeAt(i)} has another project than its group`)
        .toBe(i < 150 ? SONG_MAU.name : DOI_MAU.name);
    }
    expect(units.get(codeAt(259))).toMatchObject({ kind_said: "Supplemented" });
  });
});

describe("AC-8 · the company's own kind, applied", () => {
  let o: Office;
  beforeAll(async () => void (o = await office("boi_canh_loai_cua_san")));
  afterAll(() => dropWorld(o.w));

  for (const [name, answer, want, by] of [
    ["not answered", undefined, "Single Family Residence", "File"],
    ["«keep»", "keep", "Single Family Residence", "File"],
    ["«change»", "change", "Townhouse", "Typed"],
  ] as const)
    it(`a kind the company wrote against the context, ${name}`, async () => {
      const block = { undefined: "LK", keep: "BT", change: "SH" }[String(answer)]!;
      const rows = [
        [codeAt(0, block), "5,2 tỷ", "Biệt thự"],
        [codeAt(1, block), "5,3 tỷ", "Nhà phố"],
      ];
      const { m, id } = await o.apply(
        "LA",
        { headers: HEADERS, rows },
        {
          origin: originOf(2),
          contexts: [said({ project: SONG_MAU }), said({ propertySubType: "Townhouse" })],
          ...(answer ? { supplement: { kinds: { "Townhouse|biet thu": answer } } } : {}),
        },
      );
      expect(
        m.cells.map((r) => r.some((c) => c.why === "context-differs")),
        "only the cell that differs is asked, until it is answered",
      ).toEqual([answer === undefined, false]);
      const units = await o.units(id);
      expect(
        units.get(rows[0]![0]!),
        `the company's «Biệt thự», ${name}, was not written as said`,
      ).toMatchObject({ kind: want, kind_said: by });
      expect(units.get(rows[1]![0]!), "a kind that agrees is the file's").toMatchObject({
        kind: "Townhouse",
        kind_said: "File",
      });
    });
});

describe("AC-5 · one open listing for one unit", () => {
  let o: Office;
  const tail = "0".repeat(25);
  const run: RunAs = (fn) => withCompany(o.w.pool, { userId: o.w.id.LA, companyId: o.w.A }, fn);
  /** One number for each case of its own, then twenty for each of the three cases with two people at once. */
  const SINGLES = 26;
  const ROUNDS = 20;
  const numbers = Array.from({ length: SINGLES + 3 * ROUNDS }, (_, i) =>
    String(i + 1).padStart(2, "0"),
  );
  const roundsOf = (k: number) => numbers.slice(SINGLES + k * ROUNDS, SINGLES + (k + 1) * ROUNDS);
  const upiOf = (n: string) => `urn:onehub:upi:thu:lk09-${n}`;
  const keyOf = (n: string) => `unt_0${tail.slice(2)}${n}`;
  const about = {
    origin: originOf(1),
    contexts: [said({ project: SONG_MAU })],
  };
  const file = (rawCode: string) => ({
    headers: HEADERS,
    rows: [[rawCode, "5,2 tỷ", ""]],
  });
  /** An open listing the owner of the tables puts on a catalog unit, or on a waiting one. */
  const offer = async (on: { number: string } | { waiting: string }, company = o.w.A) => {
    const [l] = await o.sql<{ id: string }>(
      `insert into listings (id, company_id, standard_status, list_price)
       values (gen_random_uuid(), $1, 'Incomplete', 3000000000) returning id::text`,
      [company],
    );
    await ("number" in on
      ? o.sql(
          "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
          [l!.id, company, upiOf(on.number)],
        )
      : o.sql(
          "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, true)",
          [l!.id, company, on.waiting],
        ));
    return l!.id;
  };
  const waiting = async (rawCode: string) => {
    const made = await addPendingUnit(run, { rawCode });
    if (!made.ok) throw new Error(`no waiting unit ${rawCode}`);
    return made.id;
  };
  const unit = async (rawCode: string) =>
    (
      await o.sql<{ project: string | null; unit: string | null }>(
        "select subdivision_key as project, unit_key as unit from company_pending_units where raw_code = $1",
        [rawCode],
      )
    )[0];
  /** Every catalog unit the company offers twice: on the unit itself, or on a waiting unit matched to it. */
  const twice = async () =>
    (
      await o.sql<{ upi: string }>(
        `select upi from (
           select upi from listing_units where open and company_id = $1
           union all
           select u.upi from listing_pending_units l join company_pending_units p on p.id = l.pending_unit_id
             join catalog_units u on u.unit_key = p.unit_key where l.open and l.company_id = $1) t
          group by upi having count(*) > 1`,
        [o.w.A],
      )
    ).map((r) => r.upi);
  const held = { project: "mau-song", unit: null };

  beforeAll(async () => {
    o = await office("boi_canh_mot_lan_chao");
    await o.sql(
      `insert into catalog_buildings (building_key, subdivision_key, building_name, upi)
       values ($1, 'mau-song', 'LK09', 'urn:onehub:upi:thu:lk09')`,
      [`bld_${tail}9`],
    );
    for (const n of numbers)
      await o.sql(
        `insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number,
                                    property_type, property_sub_type, low_rise_type, stories)
         values ($1, $2, 'mau-song', $3, 'LK09', $4, 'Residential', 'Single Family Residence', 'Detached', 4)`,
        [keyOf(n), upiOf(n), `bld_${tail}9`, n],
      );
  });
  afterAll(() => dropWorld(o.w));

  it("a unit that waited takes the project of the file and goes on waiting while its catalog unit is on offer", async () => {
    await offer({ number: "01" });
    await waiting("LK09-01");
    const { m } = await o.apply("LA", file("LK09-01"), about);
    expect(m.createCount).toBe(1);
    expect(await twice(), "two open listings on one unit after an import").toEqual([]);
    expect(await unit("LK09-01")).toEqual(held);
  });

  it("a unit the file made is not matched into it later, by a lookup nor by the button", async () => {
    await offer({ number: "02" });
    await o.apply("LA", file("LK09-02"), about);
    expect(await unit("LK09-02")).toEqual(held);
    await o.preview("LA", file("LK09-02"));
    expect(await twice(), "two open listings on one unit after a lookup").toEqual([]);
    await matchPendingUnits(run);
    expect(await twice(), "two open listings on one unit after the button").toEqual([]);
    expect(await unit("LK09-02")).toEqual(held);
  });

  it("an assignment of many units gives the project and leaves it waiting as well", async () => {
    await offer({ number: "03" });
    const id = await waiting("LK09-03");
    await offer({ waiting: id });
    expect(
      await assignPendingUnitProject(run, {
        ids: [id],
        subdivisionKey: "mau-song",
      }),
    ).toEqual({
      assigned: 1,
      matched: 0,
      waiting: 1,
    });
    expect(await twice(), "two open listings on one unit after an assignment").toEqual([]);
    expect(await unit("LK09-03")).toEqual(held);
  });

  it("of two waiting units on offer that find one catalog unit in one pass, one is matched", async () => {
    const ids = [await waiting("LK09-04"), await waiting("LK09 - 04")];
    for (const id of ids) await offer({ waiting: id });
    expect(await assignPendingUnitProject(run, { ids, subdivisionKey: "mau-song" })).toEqual({
      assigned: 2,
      matched: 1,
      waiting: 1,
    });
    expect(await twice(), "two open listings on one unit in one pass").toEqual([]);
  });

  it("a unit nothing stands against is matched as before", async () => {
    // On offer in company B only: another company's listing is no reason, and is not seen.
    await offer({ number: "05" }, o.w.B);
    await waiting("LK09-05");
    await o.apply("LA", file("LK09-05"), about);
    expect(await unit("LK09-05"), "a free unit was held back").toEqual({
      project: "mau-song",
      unit: keyOf("05"),
    });
    // Without a listing of its own a waiting unit is no second offer.
    await offer({ number: "06" });
    const id = await waiting("LK09-06");
    await assignPendingUnitProject(run, {
      ids: [id],
      subdivisionKey: "mau-song",
    });
    expect((await unit("LK09-06"))!.unit, "a unit without a listing was held back").toBe(
      keyOf("06"),
    );
  });

  it("of two passes at once the second reads what the first one wrote", async () => {
    const ids = [await waiting("LK09-07"), await waiting("LK09 - 07")];
    for (const id of ids) await offer({ waiting: id });
    let finish!: () => void;
    const held1 = new Promise<void>((r) => (finish = r));
    let reach!: () => void;
    const reached = new Promise<void>((r) => (reach = r));
    const give =
      (id: string): RunAs =>
      (fn) =>
        run(async (c) => {
          const r = await fn(c);
          if (id === ids[0]) {
            reach();
            await held1;
          }
          return r;
        });
    const pass = (id: string) =>
      assignPendingUnitProject(give(id), {
        ids: [id],
        subdivisionKey: "mau-song",
      });
    const first = pass(ids[0]!);
    await reached;
    const second = pass(ids[1]!);
    // Long enough for the second pass to read what is on offer, were nothing to hold it.
    setTimeout(finish, 500);
    expect(
      (await Promise.all([first, second])).map((r) => ("matched" in r ? r.matched : r)),
      "two open listings on one unit from two passes at once",
    ).toEqual([1, 0]);
    expect(await twice(), "two open listings on one unit from two passes at once").toEqual([]);
  });

  it("two people's files at once, 20 times: one unit is matched, the other waits", async () => {
    let ran = 0;
    for (const n of roundsOf(0)) {
      const codes = [`LK09-${n}`, `LK09 - ${n}`];
      for (const c of codes) await waiting(c);
      const people = ["LA", "TL"] as const;
      const opened: Awaited<ReturnType<Office["open"]>>[] = [];
      for (const [i, who] of people.entries())
        opened.push(await o.open(who, file(codes[i]!), about));
      const written = await Promise.all(
        people.map((who, i) => o.batch(who, opened[i]!.id!, file(codes[i]!), 0, about)),
      );
      expect(written.map((r) => r.status)).toEqual([200, 200]);
      const now = [await unit(codes[0]!), await unit(codes[1]!)];
      expect(now.map((u) => u!.project)).toEqual(["mau-song", "mau-song"]);
      expect(now.filter((u) => u!.unit !== null)).toHaveLength(1);
      ran += 1;
    }
    expect(await twice(), "two open listings on one unit from two files at once").toEqual([]);
    expect(ran).toBe(ROUNDS);
  });

  /** The add and the record's save through their own doors, each in the transaction `as` gives it. */
  const byHand = (as: typeof withCompany) => {
    const door = (r: Request, action: ActionName) => openDoor(() => o.w.pool, tokenFrom(r), action);
    const adding = createAddListingHandlers({ door, withCompany: as });
    const saving = createListingsHandlers({
      door,
      withCompany: as,
      now: () => new Date(),
    });
    return {
      add: async (n: string) =>
        (
          await adding.add(
            o.request("listings", "POST", { unit: { upi: upiOf(n) } }, await o.cookieOf("TL")),
          )
        ).status,
      save: async (listing: string) =>
        (
          await saving.change(
            o.request(
              `listings/${listing}`,
              "PATCH",
              {
                version: 1,
                change: { field: "record", project: SONG_MAU.choice },
              },
              await o.cookieOf("TL"),
            ),
            listing,
          )
        ).status,
      move: async (listing: string, n: string) =>
        (
          await saving.change(
            o.request(
              `listings/${listing}`,
              "PATCH",
              { version: 1, change: { field: "unit", upi: upiOf(n) } },
              await o.cookieOf("TL"),
            ),
            listing,
          )
        ).status,
    };
  };
  /** Runs `first`, holds its transaction open until `second` had time to read, and gives both answers. */
  async function crossed<A, B>(
    first: (as: typeof withCompany) => Promise<A>,
    second: (as: typeof withCompany) => Promise<B>,
  ): Promise<[A, B]> {
    let finish!: () => void;
    const wait = new Promise<void>((r) => (finish = r));
    let reach!: () => void;
    const reached = new Promise<void>((r) => (reach = r));
    const halted: typeof withCompany = (pool, ctx, fn) =>
      withCompany(pool, ctx, async (c) => {
        const r = await fn(c);
        reach();
        await wait;
        return r;
      });
    await o.cookieOf("TL");
    const a = first(halted);
    await Promise.race([reached, a]);
    const b = second(withCompany);
    setTimeout(finish, 500);
    return Promise.all([a, b]);
  }
  /** One pass over many units, of one waiting unit; how many it matched. */
  const passOf = (id: string) => async (as: typeof withCompany) => {
    const r = await assignPendingUnitProject(
      (fn) => as(o.w.pool, { userId: o.w.id.LA, companyId: o.w.A }, fn),
      { ids: [id], subdivisionKey: "mau-song" },
    );
    return "matched" in r ? r.matched : r;
  };
  const ONE_ADD = "two open listings on one unit after an add by hand";
  const ONE_SAVE = "two open listings on one unit after a record is saved";
  const ONE_MOVE = "two open listings on one unit after a listing is moved";

  it("an add by hand and a pass at once, either one first: one open listing", async () => {
    for (const [n, addFirst] of [
      ["08", true],
      ["09", false],
    ] as const) {
      const id = await waiting(`LK09-${n}`);
      await offer({ waiting: id });
      const add = (as: typeof withCompany) => byHand(as).add(n);
      const got = await (addFirst ? crossed(add, passOf(id)) : crossed(passOf(id), add));
      expect.soft(await twice(), ONE_ADD).toEqual([]);
      expect.soft(got, ONE_ADD).toEqual(addFirst ? [201, 0] : [1, 409]);
    }
  });

  it("a record saved with a project and a pass at once, either one first: one open listing", async () => {
    for (const [n, saveFirst] of [
      ["10", true],
      ["11", false],
    ] as const) {
      const [mine, other] = [await waiting(`LK09-${n}`), await waiting(`LK09 - ${n}`)];
      const listing = await offer({ waiting: mine });
      await offer({ waiting: other });
      const save = (as: typeof withCompany) => byHand(as).save(listing);
      const got = await (saveFirst ? crossed(save, passOf(other)) : crossed(passOf(other), save));
      expect.soft(await twice(), ONE_SAVE).toEqual([]);
      expect.soft(got, ONE_SAVE).toEqual(saveFirst ? [200, 0] : [1, 400]);
    }
  });

  it.each([
    ["a catalog unit", "13", true, async () => offer({ number: "17" })],
    ["a catalog unit", "14", false, async () => offer({ number: "18" })],
    ["a waiting unit", "15", true, async () => offer({ waiting: await waiting("LK77-15") })],
    ["a waiting unit", "16", false, async () => offer({ waiting: await waiting("LK77-16") })],
  ] as const)(
    "a listing moved from %s to %s and a pass at once (the move first: %s): one open listing",
    async (_, n, moveFirst, made) => {
      const other = await waiting(`LK09-${n}`);
      await offer({ waiting: other });
      const listing = await made();
      const move = (as: typeof withCompany) => byHand(as).move(listing, n);
      const got = await (moveFirst ? crossed(move, passOf(other)) : crossed(passOf(other), move));
      expect
        .soft(
          (await twice()).filter((u) => u === upiOf(n)),
          ONE_MOVE,
        )
        .toEqual([]);
      expect.soft(got, ONE_MOVE).toEqual(moveFirst ? [200, 0] : [1, 400]);
    },
  );

  // The other pass is a file a person loads: its batch puts a listing on a waiting unit that is matched to the unit.
  it.each([
    ["19", "21", true],
    ["20", "22", false],
  ] as const)(
    "a listing moved to %s from %s and a file loaded at once (the move first: %s): one open listing",
    async (n, from, moveFirst) => {
      const id = await waiting(`LK09-${n}`);
      expect(await passOf(id)(withCompany), "the waiting unit is not matched").toBe(1);
      const listing = await offer({ number: from });
      const t = file(`LK09-${n}`);
      const run = await o.open("LA", t, about);
      expect(run.status, run.error).toBe(201);
      expect(run.m.createCount, "the file makes no listing").toBe(1);
      const load = async (as: typeof withCompany) => {
        const res = await o.batch("LA", run.id!, t, 0, about, o.importsAs(as));
        return ((await res.json()) as { created?: number }).created;
      };
      const move = (as: typeof withCompany) => byHand(as).move(listing, n);
      const got = await (moveFirst ? crossed(move, load) : crossed(load, move));
      expect
        .soft(
          (await twice()).filter((u) => u === upiOf(n)),
          ONE_MOVE,
        )
        .toEqual([]);
      expect.soft(got, ONE_MOVE).toEqual(moveFirst ? [200, 0] : [1, 400]);
    },
  );

  // Opening a file matches the waiting units it names: such a unit, with a listing of its own, goes to the same unit.
  it.each([
    ["23", "25", true],
    ["24", "26", false],
  ] as const)(
    "a listing moved to %s from %s and a file opened at once (the move first: %s): one open listing",
    async (n, from, moveFirst) => {
      await offer({ waiting: await waiting(`LK09-${n}`) });
      const listing = await offer({ number: from });
      const t = file(`LK09-${n}`);
      t.rows.push(...file(`LK55-${n}`).rows); // and one listing for the file to make
      // Seen before the unit has its project, so the opening is what matches it.
      const seen = await o.preview("LA", t);
      await o.sql(
        "update company_pending_units set subdivision_key = 'mau-song', project_source = 'Typed' where raw_code = $1",
        [`LK09-${n}`],
      );
      const open = async (as: typeof withCompany) =>
        (await o.open("LA", t, undefined, seen, o.importsAs(as))).status;
      const move = (as: typeof withCompany) => byHand(as).move(listing, n);
      const got = await (moveFirst ? crossed(move, open) : crossed(open, move));
      expect
        .soft(
          (await twice()).filter((u) => u === upiOf(n)),
          ONE_MOVE,
        )
        .toEqual([]);
      expect.soft(got, ONE_MOVE).toEqual(moveFirst ? [200, 201] : [201, 400]);
      expect
        .soft((await unit(`LK09-${n}`))!.unit, "the file matched it, or left it waiting")
        .toBe(moveFirst ? null : keyOf(n));
    },
  );

  it.each([
    ["an add by hand", 1, ONE_ADD, [201, 409]],
    ["a record saved with a project", 2, ONE_SAVE, [200, 400]],
  ] as const)(
    "%s while a file is written, 20 times, either one first: one open listing",
    async (_, k, says, answers) => {
      const hand = byHand(withCompany);
      let ran = 0;
      for (const [i, n] of roundsOf(k).entries()) {
        const rawCode = `LK09-${n}`;
        await waiting(rawCode);
        const listing = k === 2 ? await offer({ waiting: await waiting(`LK09 - ${n}`) }) : "";
        const opened = await o.open("LA", file(rawCode), about);
        const later = (on: boolean) => new Promise((r) => setTimeout(r, on ? i % 7 : 0));
        const [answer, written] = await Promise.all([
          later(i % 2 === 0).then(() => (k === 1 ? hand.add(n) : hand.save(listing))),
          later(i % 2 === 1).then(() => o.batch("LA", opened.id!, file(rawCode), 0, about)),
        ]);
        expect(written.status).toBe(200);
        expect(answers).toContain(answer);
        ran += 1;
      }
      expect(await twice(), says).toEqual([]);
      expect(ran).toBe(ROUNDS);
    },
  );

  it("an assignment in the middle of a pass waits for it, and moves no unit the pass has matched", async () => {
    // The catalog has the first; the second it does not, so the pass leaves it waiting.
    const ids = [await waiting("LK09-12"), await waiting("LK77-12")];
    await o.sql(
      "update company_pending_units set subdivision_key = 'mau-song', project_source = 'Typed' where id = any($1::uuid[])",
      [ids],
    );
    let given: ReturnType<typeof assignPendingUnitProject> | undefined;
    let early = false;
    // The pass has read its units; a colleague gives both another project; then the pass writes.
    const halfway: RunAs = (fn) =>
      run((c) =>
        fn(
          new Proxy(c, {
            get(target, key) {
              if (key !== "query") return Reflect.get(target, key) as unknown;
              return async (text: string, values?: unknown[]) => {
                if (/update company_pending_units p set unit_key/.test(text) && !given) {
                  given = assignPendingUnitProject(run, { ids, subdivisionKey: "mau-doi" });
                  // Long enough for the assignment to be written, were nothing to hold it.
                  early = await Promise.race([
                    given.then(() => true),
                    new Promise<boolean>((r) => setTimeout(() => r(false), 500)),
                  ]);
                }
                return target.query(text, values);
              };
            },
          }),
        ),
      );
    await matchPendingUnits(halfway);
    const said = "an assignment did not wait for the pass";
    expect(given, "the pass never reached its write").toBeDefined();
    expect(early, said).toBe(false);
    expect(await given, said).toEqual({ assigned: 1, matched: 0, waiting: 1 });
    expect(await unit("LK09-12"), said).toEqual({ project: "mau-song", unit: keyOf("12") });
    expect(await unit("LK77-12"), "the unit still waiting did not take the project").toEqual({
      project: "mau-doi",
      unit: null,
    });
  });

  it("a unit held back is matched once the other listing is closed", async () => {
    await o.sql("update listing_units set open = false where upi = $1", [upiOf("01")]);
    await o.preview("LA", file("LK09-01"));
    expect((await unit("LK09-01"))!.unit).toBe(keyOf("01"));
    expect(await twice()).toEqual([]);
  });
});

describe("AC-6 · the price that is written", () => {
  let o: Office;
  beforeAll(async () => void (o = await office("boi_canh_gia")));
  afterAll(() => dropWorld(o.w));
  /** Every hundred rows a cell says its own unit; the others are bare numbers. All stand near each other: a price far
   *  from the middle of its column is asked about, not written. */
  const table = (block: string, bare: (i: number) => string, own = "12,5 tỷ") => ({
    headers: HEADERS,
    rows: rowsOf(450, (i) => (i % 100 === 50 ? own : bare(i)), block),
  });
  const UNITS = [
    [
      "Billion",
      "LK",
      (i: number) => String(10 + (i % 5)),
      1_000_000_000,
      "billions",
      "12,5 tỷ",
      12_500_000_000,
    ],
    // 500 is a price in both units, so a unit lost on the way writes another price instead of asking.
    [
      "Million",
      "BT",
      (i: number) => String(500 + (i % 5)),
      1_000_000,
      "millions",
      "600 triệu",
      600_000_000,
    ],
    [
      "Dong",
      "SH",
      (i: number) => String((10 + (i % 5)) * 1_000_000_000),
      1,
      "đồng",
      "12,5 tỷ",
      12_500_000_000,
    ],
  ] as const;

  const readAs = (price: unknown, bare: string) =>
    ({ 1: "đồng", 1_000_000: "millions", 1_000_000_000: "billions" })[
      Number(price) / Number(bare)
    ] ?? String(price);
  for (const [priceUnit, block, bare, times, name, own, ownPrice] of UNITS)
    it(`a file in ${name}: every batch writes the price the preview shows`, async () => {
      const t = table(block, bare, own);
      const about = { origin: originOf(450), contexts: [said({ priceUnit })] };
      const { m, id } = await o.apply("LA", t, about);
      const units = await o.units(id);
      const want = (i: number) => (i % 100 === 50 ? ownPrice : Number(bare(i)) * times);
      for (const row of [0, 200, 400])
        expect
          .soft(
            units.get(codeAt(row, block))!.price,
            `row ${row + 1} price written as ${readAs(units.get(codeAt(row, block))!.price, bare(row))}, expected ${name}`,
          )
          .toBe(want(row));
      expect(units.get(codeAt(50, block))!.price).toBe(ownPrice);
      const sum = (values: (number | null)[]) => values.reduce<number>((a, v) => a + (v ?? 0), 0);
      const total = sum(Array.from({ length: 450 }, (_, i) => want(i)));
      expect(sum([...units.values()].map((u) => u.price as number | null))).toBe(total);
      expect(sum(m.cells.map((r) => r[1]!.value as number | null))).toBe(total);
    });

  it("a unit of past imports gives way to what the price column says, on every batch", async () => {
    const TY = ["4,65", "5,2", "6,1", "3,9", "4,1"];
    const t = { headers: HEADERS, rows: rowsOf(450, (i) => TY[i % 5]!, "GC") };
    const { id } = await o.apply("LA", t, {
      origin: originOf(450),
      contexts: [
        said({ project: SONG_MAU }),
        { scope: "file", priceUnit: "Million", source: "work-area" },
      ],
    });
    const units = await o.units(id);
    for (const row of [0, 200, 400])
      expect(units.get(codeAt(row, "GC"))!.price, `row ${row + 1} written in an old unit`).toBe(
        4_650_000_000,
      );
    const [past] = await o.sql<{ price_unit: string }>(
      "select price_unit from company_work_areas order by last_used_at desc limit 1",
    );
    expect(past!.price_unit, "the unit that gave way is remembered").toBe("Billion");
  });

  it("a price per square metre is written nowhere", async () => {
    const t = table("NP", (i) => String(60 + (i % 5)));
    const about = {
      origin: originOf(450),
      contexts: [said({ priceUnit: "MillionPerSqm" as const })],
    };
    const { m, id } = await o.apply("LA", t, about);
    // Soft, so the price that was written is named too.
    expect.soft(m.cells.filter((r) => r[1]!.why === "price-per-sqm")).toHaveLength(446);
    const units = await o.units(id);
    const written = [...units].filter(([, u]) => u.price !== null).map(([c]) => c);
    expect(written.toSorted(), "price per square metre written as a whole price").toEqual(
      [50, 150, 250, 350].map((i) => codeAt(i, "NP")).toSorted(),
    );
  });
});

describe("AC-7 · where a value came from", () => {
  let o: Office;
  beforeAll(async () => void (o = await office("boi_canh_nguon")));
  afterAll(() => dropWorld(o.w));

  it("undoing a change of project gives back the phân khu and who said each", async () => {
    const t = { headers: HEADERS, rows: rowsOf(2, undefined, "HT") };
    const { id } = await o.apply("LA", t, {
      origin: originOf(2),
      contexts: [
        said({ project: SONG_MAU, source: "file-name" }),
        said({ complexName: "Khu Bến Thuyền", source: "file-name" }),
      ],
    });
    const places = async () =>
      (
        await o.sql(
          `select p.raw_code, p.subdivision_key, p.project_source, p.complex_name, p.complex_source
             from company_pending_units p where p.raw_code like 'HT01-%' order by 1`,
        )
      ).map((r) => Object.values(r as object));
    const before = await places();
    expect(before[0]).toEqual([
      "HT01-01",
      "mau-song",
      "Supplemented",
      "Khu Bến Thuyền",
      "Supplemented",
    ]);
    const listings = await o.sql<{ id: string; code: string }>(
      `select l.id::text, p.raw_code as code from listings l join listing_pending_units x on x.listing_id = l.id
         join company_pending_units p on p.id = x.pending_unit_id where l.import_run_id::text = $1`,
      [id],
    );
    const change = { field: "record" as const, project: DOI_MAU.choice };
    for (const l of listings) {
      const read = await withCompany(o.w.pool, { userId: o.w.id.LA, companyId: o.w.A }, (c) =>
        readInventory(c, o.w.id.LA),
      );
      const upi = read.listingUnits.find((x) => x.listingId === l.id)!.upi;
      const was = read.waiting![upi]!;
      await o.change("LA", l.id, change);
      await o.change("LA", l.id, undoRecord({} as Listing, change, unitBefore(was)));
    }
    expect(await places(), "an undo lost the subdivision or who said it").toEqual(before);
  });
  const TABLE = {
    headers: [...HEADERS, "Hoàn thiện"],
    rows: [
      ["LK01-01", "5,2 tỷ", "", "Thô 5 tầng"],
      ["LK01-02", "5,3 tỷ", "Biệt thự", ""],
      ["LK01-03", "5,4 tỷ", "", ""],
    ],
  };
  const about: FileAbout = {
    origin: originOf(3),
    contexts: [
      said({ project: SONG_MAU }),
      said({ complexName: "Khu Bến Thuyền" }),
      said({ propertySubType: "Townhouse" }),
    ],
    supplement: { stories: "take", kinds: { "Townhouse|biet thu": "change" } },
  };
  /** The record of one unit as the inventory reads it: its listing, its unit, and what waits of it. */
  const record = async (rawCode: string) => {
    const [ids] = await o.sql<{ listing: string; unit: string }>(
      `select x.listing_id::text as listing, p.id::text as unit
         from company_pending_units p join listing_pending_units x on x.pending_unit_id = p.id
        where p.raw_code = $1 and p.retired_at is null`,
      [rawCode],
    );
    const read = await withCompany(o.w.pool, { userId: o.w.id.LA, companyId: o.w.A }, (c) =>
      readInventory(c, o.w.id.LA),
    );
    const listing = read.current.find((l) => l.id === ids!.listing)!;
    const { upi } = read.listingUnits.find((u) => u.listingId === listing.id)!;
    return {
      listing,
      unit: read.units.find((u) => u.upi === upi)!,
      waiting: read.waiting![upi],
    };
  };

  it("what the machine supplied says so, what the file said is the file's, an answer is the company's", async () => {
    await o.apply("LA", TABLE, about);
    const one = await record("LK01-01");
    expect(one.waiting?.projectSource, "filled project reads as from the file").toBe(
      "Supplemented",
    );
    expect(one.waiting).toMatchObject({
      project: SONG_MAU.choice,
      complexName: "Khu Bến Thuyền",
      complexSource: "Supplemented",
    });
    expect(one.listing).toMatchObject({
      propertySubType: "Townhouse",
      propertySubTypeSource: "Supplemented",
      stories: 5,
      storiesSource: "File",
    });
    expect((await record("LK01-02")).listing).toMatchObject({
      propertySubType: "Townhouse",
      propertySubTypeSource: "Typed",
    });
    expect((await record("LK01-03")).listing.stories ?? null).toBeNull();
  });

  it("left blank, a field has neither a value nor a source", async () => {
    const t = { ...TABLE, rows: [["BT01-01", "5,2 tỷ", "", "Thô 5 tầng"]] };
    const supplement = {
      blank: ["kind" as const, "complex" as const],
      stories: "blank" as const,
    };
    const { id } = await o.apply("LA", t, {
      ...about,
      origin: originOf(1),
      supplement,
    });
    expect((await o.units(id)).get("BT01-01")).toMatchObject({
      project: SONG_MAU.name,
      complex: null,
      by: null,
      kind: null,
      kind_said: null,
      stories: null,
      stories_said: null,
    });
  });

  it("the catalog stands over what the machine supplied, under what a person or the file said", async () => {
    const tail = "0".repeat(25);
    await o.sql(
      `insert into catalog_buildings (building_key, subdivision_key, building_name, upi)
       values ($1, 'mau-song', 'LK01', 'urn:onehub:upi:thu:lk01')`,
      [`bld_${tail}1`],
    );
    for (const n of ["01", "02", "03"])
      await o.sql(
        `insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number,
                                    property_type, property_sub_type, low_rise_type, stories)
         values ($1, $2, 'mau-song', $3, 'LK01', $4, 'Residential', 'Single Family Residence', 'Detached', 4)`,
        [`unt_0${tail.slice(2)}${n}`, `urn:onehub:upi:thu:lk01-${n}`, `bld_${tail}1`, n],
      );
    const before = await o.sql("select * from catalog_units order by upi");
    await matchPendingUnits((fn) =>
      withCompany(o.w.pool, { userId: o.w.id.LA, companyId: o.w.A }, fn),
    );
    const kindOf = (r: Awaited<ReturnType<typeof record>>) =>
      effectiveAttributes(r.listing, r.unit as never).propertySubType;
    const one = await record("LK01-01");
    expect(kindOf(one).value, "catalog value hidden by a supplemented one").toBe(
      "Single Family Residence",
    );
    expect(kindOf(one).source).toBe("Catalog");
    expect(
      effectiveStories(one.listing, one.unit.stories),
      "answered stories replaced by the catalog",
    ).toMatchObject({ value: 5, differs: true });
    expect(kindOf(await record("LK01-02")).value).toBe("Townhouse");
    const three = await record("LK01-03");
    expect(effectiveStories(three.listing, three.unit.stories)).toMatchObject({
      value: 4,
      source: "Catalog",
    });
    expect(
      await o.sql(
        `select property_sub_type as kind, stories from listings where id::text = any($1) order by stories nulls last`,
        [[one.listing.id, three.listing.id]],
      ),
      "catalog value copied into the listing",
    ).toEqual([
      { kind: "Townhouse", stories: 5 },
      { kind: "Townhouse", stories: null },
    ]);
    expect(await o.sql("select * from catalog_units order by upi")).toEqual(before);
  });

  it("a person's change makes the value the company's", async () => {
    const t = { ...TABLE, rows: [["SH01-01", "5,2 tỷ", "", ""]] };
    await o.apply("LA", t, { ...about, origin: originOf(1) });
    const { listing } = await record("SH01-01");
    await o.change("LA", listing.id, {
      field: "record",
      unitAttributes: { propertySubType: "Single Family Residence" },
      project: DOI_MAU.choice,
    });
    const after = await record("SH01-01");
    expect(after.listing.propertySubTypeSource, "edited value still says supplemented").toBe(
      "Typed",
    );
    expect(after.listing.propertySubType).toBe("Single Family Residence");
    expect(after.waiting).toMatchObject({
      project: DOI_MAU.choice,
      projectSource: "Typed",
    });
    expect(after.waiting).not.toHaveProperty("complexName");
  });
});

describe("AC-10 · one company waiting never stops another", () => {
  const BUSY = { error: "matches-busy" };
  let o: Office;
  let layer: ReturnType<typeof createCompanyLayerHandlers>;
  let adding: ReturnType<typeof createAddListingHandlers>;
  const holder = async (company: string) => {
    const c = o.w.db.owner;
    await c.query("begin");
    await c.query(
      "select pg_advisory_xact_lock(hashtextextended('company_unit_matches:' || $1, 0))",
      [company],
    );
    return async () => void (await c.query("rollback"));
  };
  const written = () =>
    o.sql(
      `select (select count(*)::int from listings) as listings, (select count(*)::int from import_runs) as runs,
              (select count(*)::int from company_pending_units where subdivision_key is not null) as placed`,
    );
  beforeAll(async () => {
    o = await office("boi_canh_cho_khoa");
    const door = (r: Request, a: ActionName) => openDoor(() => o.w.pool, tokenFrom(r), a);
    layer = createCompanyLayerHandlers({ door, withCompany });
    adding = createAddListingHandlers({ door, withCompany });
  });
  afterAll(() => dropWorld(o.w));

  const waiting = async (who: Person, company: string, rawCode: string) => {
    const run: RunAs = (fn) =>
      withCompany(o.w.pool, { userId: o.w.id[who], companyId: company }, fn);
    const made = await addPendingUnit(run, { rawCode });
    if (!made.ok) throw new Error(made.problem);
    return made.id;
  };
  const assign = async (who: Person, id: string) =>
    layer.assign(
      o.request(
        "company-layer/pending-units/assign",
        "POST",
        { ids: [id], subdivisionKey: "mau-song" },
        await o.cookieOf(who),
      ),
    );

  it("ten people waiting in one company: the other company is served, and they are told by name", async () => {
    const mine = await waiting("LA", o.w.A, "CK-01");
    const other = await waiting("Y", o.w.B, "CK-01");
    await o.cookieOf("Y");
    await o.cookieOf("LA");
    const free = await holder(o.w.A);
    const from = Date.now();
    // Without a limit nobody here ever answers: the test lets go by itself, so that it is red and not stuck.
    const giveUp = setTimeout(() => void free(), 45_000);
    try {
      const ten = Array.from({ length: 10 }, () => assign("LA", mine));
      await new Promise((r) => setTimeout(r, 300));
      const asked = Date.now();
      const read = await withCompany(o.w.pool, { userId: o.w.id.Y, companyId: o.w.B }, (c) =>
        c.query("select id from listings"),
      );
      const readIn = Date.now() - asked;
      const served = await assign("Y", other);
      const took = Date.now() - asked;
      expect(read.rows).toBeDefined();
      expect(readIn, "one company waiting stopped another from reading").toBeLessThan(1_000);
      expect(served.status).toBe(200);
      expect(took, "one company waiting stopped another").toBeLessThan(2_000);
      for (const r of await Promise.all(ten)) {
        expect(r.status, "a person was left waiting without a word").toBe(503);
        expect(await r.json()).toEqual(BUSY);
      }
      console.info(
        `[khoa-khop] mười lượt của sàn A gặp khoá bận: sàn B đọc ${readIn} ms, đọc rồi gán ${took} ms; sàn A được trả lời sau ${Date.now() - from} ms`,
      );
    } finally {
      clearTimeout(giveUp);
      await free().catch(() => {});
    }
    // The limit was the lock's alone: the same press now goes through.
    expect((await assign("LA", mine)).status).toBe(200);
  }, 70_000);

  it("matching many waiting units keeps nobody waiting while their codes are looked up", async () => {
    const UNITS = 40;
    await o.sql(
      `insert into company_pending_units (company_id, raw_code, subdivision_key)
       select $1, 'KM-' || n, 'mau-song' from generate_series(1, ${UNITS}) n`,
      [o.w.A],
    );
    const ctx = { userId: o.w.id.LA, companyId: o.w.A };
    let held = false;
    let whileHeld = 0;
    let lookedUp = 0;
    const run: RunAs = (fn) =>
      withCompany(o.w.pool, ctx, async (c) => {
        const counted = {
          query: async (...q: Parameters<typeof c.query>) => {
            if (held) whileHeld += 1;
            else lookedUp += 1;
            const answer = await c.query(...q);
            if (String(q[0]).includes("company_unit_matches")) held = true;
            return answer;
          },
        } as unknown as typeof c;
        return fn(counted).finally(() => (held = false));
      });
    const { waiting: left } = await matchPendingUnits(run, undefined, "press");
    expect(left).toBeGreaterThanOrEqual(UNITS);
    expect(whileHeld, "the others wait while the codes are looked up").toBeLessThan(6);
    expect(lookedUp, "no code was looked up").toBeGreaterThan(UNITS);
  });

  it("a company code taken back while the codes are looked up matches nothing", async () => {
    const tail = "0".repeat(24);
    const key = `unt_1${tail}6`;
    await o.sql(
      `insert into catalog_buildings (building_key, subdivision_key, building_name, upi)
       values ($1, 'mau-song', 'KH08', 'urn:onehub:upi:thu:song-kh08')`,
      [`bld_1${tail}6`],
    );
    await o.sql(
      `insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number,
                                  property_type, property_sub_type, low_rise_type, stories)
       values ($1, 'urn:onehub:upi:thu:mau-song-kh08-01', 'mau-song', $2, 'KH08', '01', 'Residential', 'Townhouse', 'Attached', 3)`,
      [key, `bld_1${tail}6`],
    );
    // One code is a name of the company's own, the other has the form of a row and a number and is typed loosely.
    const learnt = async (code: string, typed: string) => {
      await o.sql(
        "insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', $3)",
        [o.w.A, key, code],
      );
      const id = await waiting("LA", o.w.A, typed);
      await o.sql(
        "update company_pending_units set subdivision_key = 'mau-song' where id = $1::uuid",
        [id],
      );
      return id;
    };
    const gone = await learnt("ma-rieng-1", "ma-rieng-1");
    const kept = await learnt("LK98-01", "lk98 - 01");
    let trips = 0;
    const run: RunAs = async (fn) => {
      // The second trip is the one that writes: the import that had taught the code is undone just before it.
      if ((trips += 1) === 2)
        await o.sql(
          "update company_catalog_aliases set retired_at = now() where company_id = $1 and value = 'ma-rieng-1'",
          [o.w.A],
        );
      return withCompany(o.w.pool, { userId: o.w.id.LA, companyId: o.w.A }, fn);
    };
    const told = await matchPendingUnits(run, { ids: [gone, kept] }, "press");
    const rows = await o.sql<{ id: string; unit_key: string | null }>(
      "select id::text, unit_key from company_pending_units where id = any($1::uuid[])",
      [[gone, kept]],
    );
    const at = new Map(rows.map((r) => [r.id, r.unit_key]));
    expect(at.get(gone), "matched by a code that is no longer the company's").toBeNull();
    expect(at.get(kept), "a code still in use matches nothing").toBe(key);
    expect(told).toEqual({ matched: 1, waiting: 1 });
  });

  it("a step refused half way through a file goes on from there: every row once", async () => {
    const ROWS = 450;
    const t = { headers: HEADERS, rows: rowsOf(ROWS, undefined, "NC") };
    const about = { origin: originOf(ROWS), contexts: [said({ project: SONG_MAU })] };
    const { id } = await o.open("LA", t, about);
    const step = (b: number) => o.batch("LA", id!, t, b, about);
    const codes = async () =>
      (
        await o.sql<{ n: number; units: number }>(
          `select count(*)::int as n, count(distinct x.pending_unit_id)::int as units
             from listings l join listing_pending_units x on x.listing_id = l.id
            where l.import_run_id::text = $1`,
          [id],
        )
      )[0];
    expect((await step(0)).status).toBe(200);
    const free = await holder(o.w.A);
    try {
      const refused = await step(1);
      expect([refused.status, await refused.json()]).toEqual([503, BUSY]);
    } finally {
      await free();
    }
    expect(await codes(), "a refused step wrote rows").toEqual({ n: 200, units: 200 });
    // «Thử lại» sends that very step again; sent once more, as when its answer was lost, it writes nothing new.
    for (const b of [1, 1, 2]) expect((await step(b)).status, `step ${b}`).toBe(200);
    expect(await codes(), "a row is missing or twice there").toEqual({ n: ROWS, units: ROWS });
  }, 120_000);

  it("two real imports at once, five people pressing all the while: nobody is refused", async () => {
    const ROWS = 1_200;
    const about = { origin: originOf(ROWS), contexts: [said({ project: SONG_MAU })] };
    const ids: string[] = [];
    for (const n of [1, 2, 3, 4, 5]) ids.push(await waiting("LA", o.w.A, `NN${n}-01`));
    // Signed in one after the other: two sign-ins of one person at once would use up each other's code.
    for (const who of ["LA", "TL"] as const) await o.cookieOf(who);
    let going = true;
    const took: number[] = [];
    const refused: unknown[] = [];
    const from = Date.now();
    const imports = Promise.all([
      o.apply("LA", { headers: HEADERS, rows: rowsOf(ROWS, undefined, "NA") }, about),
      o.apply("TL", { headers: HEADERS, rows: rowsOf(ROWS, undefined, "NB") }, about),
    ]).finally(() => (going = false));
    const people = ids.map(async (id) => {
      while (going) {
        const at = Date.now();
        const r = await assign("LA", id);
        took.push(Date.now() - at);
        if (r.status !== 200) refused.push([r.status, await r.json()]);
        await new Promise((next) => setTimeout(next, 50));
      }
    });
    await Promise.all([imports, ...people]);
    took.sort((a, b) => a - b);
    console.info(
      `[khoa-khop] hai người nạp ${ROWS} dòng mỗi người trong ${Date.now() - from} ms: ${took.length} lượt gán, bị từ chối ${refused.length}, giữa ${took[took.length >> 1]} ms, lâu nhất ${took.at(-1)} ms`,
    );
    expect(refused, "a person was refused while two imports ran").toEqual([]);
    expect(took.length).toBeGreaterThan(10);
  }, 180_000);

  it("many companies busy at once, a person pressing in each: a company at rest is served", async () => {
    const BUSY_COMPANIES = 6;
    const as =
      (companyId: string): RunAs =>
      (fn) =>
        withCompany(o.w.pool, { userId: o.w.id.LA, companyId }, fn);
    let free!: () => void;
    const done = new Promise<void>((r) => (free = r));
    const companies = Array.from({ length: BUSY_COMPANIES }, () => crypto.randomUUID());
    // Without the limit nobody lets go before the test does: red, not stuck.
    const giveUp = setTimeout(() => free(), 6_000);
    const passes = companies.map((id) =>
      as(id)(async (c) => {
        await holdMatches(c, "import");
        await done;
      }),
    );
    await new Promise((r) => setTimeout(r, 300));
    const presses = companies.flatMap((id) =>
      [1, 2].map(() => pressAgain(() => as(id)((c) => holdMatches(c, "press")))),
    );
    await new Promise((r) => setTimeout(r, 300));
    try {
      const at = Date.now();
      await as(o.w.B)((c) => c.query("select id from listings"));
      const took = Date.now() - at;
      console.info(`[khoa-khop] ${BUSY_COMPANIES} sàn cùng bận: sàn rảnh đọc ${took} ms`);
      expect(took, "busy companies together stopped one at rest").toBeLessThan(1_000);
    } finally {
      clearTimeout(giveUp);
      free();
      await Promise.all([...passes, ...presses]);
    }
  }, 40_000);

  it("every door answers by name, a preview still shows, a command waits, and nothing is written", async () => {
    // A finished import, one still open, and a waiting unit the catalog has had since: each door has work to do.
    const about = (n: number) => ({ origin: originOf(n), contexts: [said({ project: SONG_MAU })] });
    const rowsAt = (k: number) => ({ headers: HEADERS, rows: [[`KH${k}-01`, "5,2 tỷ", ""]] });
    const done = await o.apply("LA", rowsAt(1), about(1));
    const half = await o.open("LA", rowsAt(2), about(1));
    const found = await waiting("LA", o.w.A, "KH09-01");
    expect((await assign("LA", found)).status).toBe(200);
    const tail = "0".repeat(24);
    await o.sql(
      `insert into catalog_buildings (building_key, subdivision_key, building_name, upi)
       values ($1, 'mau-song', 'KH09', 'urn:onehub:upi:thu:song-kh09')`,
      [`bld_1${tail}7`],
    );
    await o.sql(
      `insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number,
                                  property_type, property_sub_type, low_rise_type, stories)
       values ($1, 'urn:onehub:upi:thu:mau-song-kh09-01', 'mau-song', $2, 'KH09', '01', 'Residential', 'Townhouse', 'Attached', 3)`,
      [`unt_1${tail}7`, `bld_1${tail}7`],
    );
    const [listing] = await o.sql<{ id: string }>(
      "select id::text from listings where import_run_id::text = $1",
      [done.id],
    );
    const m = await o.preview("LA", rowsAt(3), about(1));
    const cookie = await o.cookieOf("LA");
    const post = (path: string, body: unknown = {}) => o.request(path, "POST", body, cookie);
    const doors: Record<string, () => Promise<Response>> = {
      assign: () => assign("LA", found),
      match: () => layer.match(post("company-layer/pending-units/match")),
      add: () =>
        adding.add(post("listings", { unit: { upi: "urn:onehub:upi:thu:mau-song-kh09-01" } })),
      record: () => o.asked("LA", listing!.id, { field: "record", project: DOI_MAU.choice }),
      move: () =>
        o.asked("LA", listing!.id, { field: "unit", upi: "urn:onehub:upi:thu:mau-song-kh09-01" }),
      open: () =>
        o.h.open(
          post("imports", {
            ...rowsAt(3),
            choices: {},
            about: about(1),
            fileName: "bang.xlsx",
            sheetName: "Trang tính1",
            expected: { ...m.counts, createCount: m.createCount },
          }),
        ),
      batch: () => o.batch("LA", half.id!, rowsAt(2), 0, about(1)),
      undo: () => o.h.undo(post(`imports/${done.id}/undo`), done.id),
    };
    const seen = async () =>
      (
        await o.h.preview(
          post("imports/preview", {
            headers: HEADERS,
            rows: [["KH09-01", "5,2 tỷ", ""]],
            choices: {},
          }),
        )
      ).json();
    const matchedYet = async () =>
      (
        await o.sql<{ n: number }>(
          "select count(*)::int as n from company_pending_units where id::text = $1 and unit_key is not null",
          [found],
        )
      )[0]!.n;
    const [before] = await written();
    const free = await holder(o.w.A);
    // The command of a catalog load waits as long as it takes: a company it skipped would keep its units waiting.
    let loaded = false;
    const load = matchPendingUnits((fn) =>
      withCompany(o.w.pool, { userId: o.w.id.CA, companyId: o.w.A }, fn),
    ).then((r) => ((loaded = true), r));
    const answers: Record<string, unknown> = {};
    const took: Record<string, number> = {};
    const giveUp = setTimeout(() => void free(), 90_000);
    try {
      const from = Date.now();
      const shown = await seen();
      expect(Date.now() - from, "a preview waited").toBeLessThan(2_000);
      expect(shown.canApply, "a preview was refused").toBe(true);
      expect(await matchedYet(), "a preview wrote a match beside another pass").toBe(0);
      await Promise.all(
        Object.entries(doors).map(async ([name, press]) => {
          const r = await press();
          took[name] = Date.now() - from;
          answers[name] = [r.status, await r.json()];
        }),
      );
    } finally {
      clearTimeout(giveUp);
      await free().catch(() => {});
    }
    console.info("[khoa-khop] mỗi cửa chờ (ms)", JSON.stringify(took));
    expect(answers).toEqual(Object.fromEntries(Object.keys(doors).map((d) => [d, [503, BUSY]])));
    expect(loaded, "the command gave up or went past the other pass").toBe(false);
    expect((await load).matched, "the command left a unit waiting").toBe(1);
    expect(await matchedYet()).toBe(1);
    expect(await written(), "a refused press left something behind").toEqual([before]);
    // Each goes through once the lock is free.
    expect((await doors["batch"]!()).status).toBe(200);
    expect((await doors["undo"]!()).status).toBe(200);
  }, 120_000);

  it("the limit is this lock's alone: the rows written after it wait as they always did", async () => {
    const run: RunAs = (fn) => withCompany(o.w.pool, { userId: o.w.id.LA, companyId: o.w.A }, fn);
    const limit = () =>
      run(async (c) => {
        const read = async () =>
          ((await c.query("show lock_timeout")).rows[0] as { lock_timeout: string }).lock_timeout;
        const before = await read();
        await holdMatches(c, "import");
        return [before, await read()];
      });
    const [before, after] = await limit();
    expect(after, "every later lock of the import has the limit too").toBe(before);
  });

  /** The four doors a person presses, each with work of its own to do and pressed again and again. */
  const pressable = async (name: string) => {
    const cookie = await o.cookieOf("LA");
    const unit = await waiting("LA", o.w.A, `${name}1-01`);
    const { id } = await o.apply(
      "LA",
      { headers: HEADERS, rows: [[`${name}2-01`, "5,2 tỷ", ""]] },
      { origin: originOf(1), contexts: [said({ project: SONG_MAU })] },
    );
    const [listing] = await o.sql<{ id: string }>(
      "select id::text from listings where import_run_id::text = $1",
      [id],
    );
    let n = 0;
    return {
      add: () =>
        adding.add(
          o.request("listings", "POST", { unit: { code: `${name}3-${(n += 1)}0` } }, cookie),
        ),
      assign: () => assign("LA", unit),
      record: () =>
        o.asked("LA", listing!.id, {
          field: "record",
          project: ((n += 1) % 2 ? DOI_MAU : SONG_MAU).choice,
        }),
      match: () => layer.match(o.request("company-layer/pending-units/match", "POST", {}, cookie)),
    };
  };

  it("two imports with steps as long as on the real server, five people at the four doors: each gets in", async () => {
    // A step of 200 rows sends about 1,800 statements; at the trip to the database measured there that is this long.
    const STEP_MS = 5_500;
    const run: RunAs = (fn) => withCompany(o.w.pool, { userId: o.w.id.LA, companyId: o.w.A }, fn);
    const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const doors = await pressable("KB");
    let going = true;
    const long = [1, 2].map(async () => {
      while (going) {
        await run(async (c) => {
          await holdMatches(c, "import");
          await pause(STEP_MS);
        });
        await pause(20);
      }
    });
    const took: string[] = [];
    const refused: unknown[] = [];
    try {
      await Promise.all(
        (["add", "assign", "record", "match", "add"] as const).map(async (door, k) => {
          await pause(200 * (k + 1));
          for (let again = 0; again < 2; again += 1) {
            const at = Date.now();
            const r = await doors[door]();
            took.push(`${door} ${Date.now() - at}`);
            if (!r.ok) refused.push([door, r.status, await r.json()]);
            await pause(500);
          }
        }),
      );
    } finally {
      going = false;
      await Promise.all(long);
    }
    console.info(`[khoa-khop] lô ${STEP_MS} ms, năm người ở bốn cửa: ${took.join(", ")} ms`);
    expect(refused, "a person was refused while two imports ran").toEqual([]);
  }, 180_000);

  // The steps of an import, one after another as the screen sends them: each holds the units, then lets go for as long as
  // one answer takes to reach the browser and come back.
  it.each([
    { imports: 1, hold: 1_500, gap: 100, presses: 3, what: "one long import" },
    { imports: 1, hold: 1_500, gap: 5, presses: 3, what: "one import that leaves no room" },
    { imports: 2, hold: 400, gap: 100, presses: 3, what: "two imports that take turns" },
  ])(
    "a person's add gets in beside $what",
    async ({ imports, hold, gap, presses }) => {
      const run: RunAs = (fn) => withCompany(o.w.pool, { userId: o.w.id.LA, companyId: o.w.A }, fn);
      const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
      let going = true;
      const long = Array.from({ length: imports }, async () => {
        while (going) {
          await run(async (c) => {
            await holdMatches(c, "import");
            await pause(hold);
          });
          await pause(gap);
        }
      });
      const cookie = await o.cookieOf("LA");
      const took: number[] = [];
      try {
        for (let k = 1; k <= presses; k += 1) {
          // Each press falls in the middle of a step, not in the gap the one before it left through.
          await pause(200);
          const at = Date.now();
          const code = `KG${imports}${gap}-${k}0`;
          const r = await adding.add(o.request("listings", "POST", { unit: { code } }, cookie));
          expect(r.status, `press ${k}: ${await r.clone().text()}`).toBe(201);
          took.push(Date.now() - at);
        }
      } finally {
        going = false;
        await Promise.all(long);
      }
      console.info(
        `[khoa-khop] ${imports} lượt nạp, lô ${hold} ms, hở ${gap} ms: ${took.join(", ")} ms`,
      );
    },
    60_000,
  );
});

describe("AC-10 · two companies, through the door", () => {
  let o: Office;
  beforeAll(async () => {
    o = await office("boi_canh_hai_san_cua");
    // Company B has a list agent of its own.
    await o.sql(
      "update company_members set roles = '{ListAgent}' where company_id = $1 and user_id = $2",
      [o.w.B, o.w.id.Y],
    );
  });
  afterAll(() => dropWorld(o.w));
  const about = {
    origin: originOf(2),
    contexts: [said({ project: SONG_MAU })],
  };

  it("what company A imported says nothing to company B", async () => {
    await o.apply("LA", { headers: HEADERS, rows: rowsOf(2) }, about);
    const read = async (who: Person) => {
      const t = { headers: HEADERS, rows: rowsOf(2, undefined, "BT") };
      const m = await o.preview(who, t, { origin: originOf(2) });
      return m.about!.lines.find((l) => l.field === "project")!.contexts;
    };
    expect(await read("TL")).toHaveLength(1);
    expect(await read("Y"), "company B guessed from company A").toEqual([]);
  });

  it("the buyer agent and the company admin cannot open an import, whatever it is about", async () => {
    const runs = await o.sql("select 1 from import_runs");
    for (const who of ["BA", "CA"] as const) {
      const body = {
        headers: HEADERS,
        rows: rowsOf(2, undefined, "SH"),
        choices: {},
        about,
        fileName: "bang.xlsx",
        sheetName: null,
        listAgentUserId: o.w.id.LA,
        expected: { keep: 0, fixed: 0, ask: 0, block: 0, createCount: 2 },
      };
      const res = await o.h.open(o.request("imports", "POST", body, await o.cookieOf(who)));
      expect(res.status, who).toBe(403);
    }
    expect(await o.sql("select 1 from import_runs")).toHaveLength(runs.length);
  });
});
