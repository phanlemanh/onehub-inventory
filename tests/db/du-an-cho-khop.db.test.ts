// Row DT-5 (du-an-cho-khop) on this lane's Postgres: the project of a unit the catalog lacks. Filters of rang/chay.sh are
// the describe names («AC-2 …» … «AC-8 …»). Fixtures are written as the owner; everything the product does runs through the
// door, withCompany, on the app's login role. Every red side has its pinned message. Project names are made up per test.
import { randomBytes, randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

import { mintKey, readCatalogFile, sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { fold } from "@/modules/company-config";
import {
  resolveProject,
  searchProjects,
  type ProjectChoice,
  type ProjectOption,
} from "@/modules/company-config/projects";
import { createCompanyLayerHandlers } from "@/modules/company-config/company-layer-http";
import { ASSIGN_AT_ONCE } from "@/modules/company-config/rules";
import { createProjectsHandlers } from "@/modules/company-config/projects-http";
import { matchPendingUnits, setUnitProject, type RunAs } from "@/modules/company-config/store";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { createAddListingHandlers } from "@/modules/listings/add-listing";
import type { InventoryData } from "@/modules/listings/inventory-data";
import { readInventory } from "@/modules/listings/inventory-read";
import { createListingsHandlers } from "@/modules/listings/listings-http";
import { changeUnitProject } from "@/modules/listings/unit-project";
import { createUnitSearchHandlers } from "@/modules/listings/unit-search";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";

// The store loads the company layer's server door; outside Next.js its "server-only" guard has nothing to guard.
vi.mock("server-only", () => ({}));

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

async function open(suffix: string): Promise<World> {
  const w = await world(`du_an_cho_${suffix}`);
  worlds.push(w);
  return w;
}

/** A text no other test or round uses. */
const nonce = () => randomUUID().slice(0, 8);

/** A committing transaction as one person of a company, through the door. */
const runAs =
  (w: World, who: Person, company: string): RunAs =>
  (fn) =>
    withCompany(w.pool, { userId: w.id[who], companyId: company }, fn);

/** A project of the shared catalog, loaded by the statements of today's catalog load. */
async function catalogProject(w: World, name: string, slug = `khu-${nonce()}`): Promise<string> {
  const statements = catalogLoadStatements({
    subdivisions: [{ slug, name }],
    complexes: [],
    buildings: [],
    stacks: [],
    units: [],
    aliases: [],
  });
  for (const s of statements) await w.db.owner.query(s.text, s.values);
  return slug;
}

/** A project the company made, written by the owner of the tables. */
async function companyProject(w: World, company: string, name: string, key = fold(name)) {
  const { rows } = await w.db.owner.query<{ id: string }>(
    "insert into company_pending_subdivisions (company_id, name, name_key) values ($1, $2, $3) returning id",
    [company, name, key],
  );
  return rows[0]!.id;
}

async function pendingUnit(w: World, company: string, code: string, project: string | null = null) {
  const { rows } = await w.db.owner.query<{ id: string }>(
    "insert into company_pending_units (company_id, raw_code, pending_subdivision_id) values ($1, $2, $3) returning id",
    [company, code, project],
  );
  return rows[0]!.id;
}

/** The name of the constraint that refused a statement, or `message` when nothing did. */
async function refusedBy(run: Promise<unknown>, message: string): Promise<string> {
  try {
    await run;
  } catch (err) {
    return (err as { constraint?: string }).constraint ?? String(err);
  }
  return message;
}

describe("AC-8 · link stays in the company", () => {
  it("the database refuses a link to a project of another company, and two projects on one unit", async () => {
    const w = await open("lien_ket");
    const o = w.db.owner;
    const ofA = await companyProject(w, w.A, "[Khu A]");
    const unitB = await pendingUnit(w, w.B, "B-01");
    const unitA = await pendingUnit(w, w.A, "A-01");
    const link = (unit: string) =>
      o.query("update company_pending_units set pending_subdivision_id = $1 where id = $2", [
        ofA,
        unit,
      ]);
    expect(await refusedBy(link(unitB), "unit of B linked to a project of A")).toBe(
      "company_pending_units_pending_subdivision",
    );
    await link(unitA);
    const slug = `khu-${randomUUID().slice(0, 8)}`;
    await o.query(
      "insert into catalog_nodes (slug, node_type, name) values ($1, 'project', '[Khu danh mục]')",
      [slug],
    );
    expect(
      await refusedBy(
        o.query("update company_pending_units set subdivision_key = $1 where id = $2", [
          slug,
          unitA,
        ]),
        "unit carries 2 projects",
      ),
    ).toBe("company_pending_units_one_project");
  });
});

const names = (list: readonly ProjectOption[]) => list.map((o) => `${o.source}: ${o.name}`);

/** The live projects a company made whose key is the key of `name`. */
async function madeBy(w: World, company: string, name: string) {
  const { rows } = await w.db.owner.query<{ id: string; name: string }>(
    "select id, name from company_pending_subdivisions where company_id = $1 and name_key = $2 and retired_at is null",
    [company, fold(name)],
  );
  return rows;
}

describe("AC-3 · one project per name", () => {
  it("four spellings by two people are one project, named as the first one typed it", async () => {
    const w = await open("cach_viet");
    const n = nonce();
    const d = doors(w);
    const typed = [`Khu  Đồng ${n}`, `khu dong ${n}`, ` KHU ĐỒNG ${n} `, `khù đong   ${n}`];
    const codes = typed.map((_, i) => `V${i}-${n}`);
    // Each spelling saved through a door people use: the first three with a new unit, the last one in Settings.
    for (const [i, name] of typed.entries()) {
      const who = i % 2 ? "TL" : "LA";
      const project = { newSubdivisionName: name };
      const r =
        i < 3
          ? await d.add(who, { code: codes[i], project })
          : await d.assign(who, { ids: [await pendingUnit(w, w.A, codes[i]!)], ...project });
      expect(r.status, JSON.stringify(r.body)).toBe(i < 3 ? 201 : 200);
    }
    const made = await madeBy(w, w.A, typed[0]!);
    expect(made.length, `${made.length} company projects for one name «${typed[0]}»`).toBe(1);
    expect(made[0]!.name).toBe(`Khu  Đồng ${n}`);
    expect(
      (await pendingRows(w, codes)).map((r) => [r.subdivision_key, r.pending_subdivision_id]),
      "units of one name linked to other projects",
    ).toEqual(codes.map(() => [null, made[0]!.id]));
  });

  it("two open transactions making one name at once make one project, 20 rounds", async () => {
    const w = await open("cung_luc");
    for (let round = 0; round < 20; round++) {
      const name = `[Khu ${nonce()}]`;
      let bothOpen!: () => void;
      const gate = new Promise<void>((done) => (bothOpen = done));
      let opened = 0;
      const make = (who: Person) =>
        runAs(
          w,
          who,
          w.A,
        )(async (c) => {
          await c.query("select 1");
          if (++opened === 2) bothOpen();
          await gate;
          return resolveProject(c, { newSubdivisionName: name });
        });
      const [a, b] = await Promise.all([make("LA"), make("TL")]);
      expect(a).toEqual(b);
      const made = await madeBy(w, w.A, name);
      expect(made.length, `${made.length} company projects for one name «${name}»`).toBe(1);
    }
  });

  it("a name the catalog has, in another spelling, is the catalog's project", async () => {
    const w = await open("ten_danh_muc");
    const n = nonce();
    const slug = await catalogProject(w, `Đồng Mẫu ${n}`);
    const run = runAs(w, "LA", w.A);
    expect(
      await run((c) => resolveProject(c, { newSubdivisionName: `dong  mau ${n}` })),
      `company project made for catalog name Đồng Mẫu ${n}`,
    ).toEqual({ subdivisionKey: slug });
    const saved = await doors(w).add("LA", {
      code: `C-${n}`,
      project: { newSubdivisionName: `ĐỒNG mâu ${n}` },
    });
    expect(saved.status, JSON.stringify(saved.body)).toBe(201);
    expect(
      (await madeBy(w, w.A, `Đồng Mẫu ${n}`)).length,
      `company project made for catalog name Đồng Mẫu ${n}`,
    ).toBe(0);
    expect(await pendingRows(w, [`C-${n}`])).toMatchObject([
      { subdivision_key: slug, pending_subdivision_id: null },
    ]);
  });

  it("a catalog project loaded between the search and the save wins, for a new name and for a made one", async () => {
    const w = await open("nap_giua");
    const n = nonce();
    const run = runAs(w, "LA", w.A);
    const made = await companyProject(w, w.A, `Khu Giữa ${n}`);
    await pendingUnit(w, w.A, `G-${n}`, made);
    expect(names((await searchProjects(run, `khu giua ${n}`)).exact)).toEqual([
      `company: Khu Giữa ${n}`,
    ]);
    const slug = await catalogProject(w, `KHU GIỮA ${n}`);
    for (const choice of [
      { pendingSubdivisionId: made },
      { newSubdivisionName: `khu giua ${n}` },
    ] satisfies ProjectChoice[])
      expect(await run((c) => resolveProject(c, choice))).toEqual({ subdivisionKey: slug });
  });

  it("a project no unit carries any more is not suggested, and its name gives it back", async () => {
    const w = await open("het_can");
    const n = nonce();
    const run = runAs(w, "LA", w.A);
    const made = await companyProject(w, w.A, `Khu Trống ${n}`);
    const unit = await pendingUnit(w, w.A, `T-${n}`, made);
    expect(names((await searchProjects(run, n)).found)).toEqual([`company: Khu Trống ${n}`]);
    await w.db.owner.query("update company_pending_units set retired_at = now() where id = $1", [
      unit,
    ]);
    const after = await searchProjects(run, `khu trong ${n}`);
    expect(names(after.found), `empty project «Khu Trống ${n}» still suggested`).toEqual([]);
    expect(after.canCreate).toBe(true);
    expect(await run((c) => resolveProject(c, { newSubdivisionName: `khu trống ${n}` }))).toEqual({
      pendingSubdivisionId: made,
    });
  });

  it("two catalog projects of one name are refused with both, never picked for the person", async () => {
    const w = await open("trung_ten");
    const n = nonce();
    const slugs = [
      await catalogProject(w, `Song Sinh ${n}`, `sinh-a-${n}`),
      await catalogProject(w, `SONG SINH ${n}`, `sinh-b-${n}`),
    ];
    const run = runAs(w, "LA", w.A);
    const r = await run((c) => resolveProject(c, { newSubdivisionName: `song sinh ${n}` }));
    expect(r, `picked 1 of 2 catalog projects named «Song Sinh ${n}»`).toMatchObject({
      problem: "project-ambiguous",
    });
    const { options } = r as { options: ProjectOption[] };
    expect(options.map((o) => (o.source === "catalog" ? o.subdivisionKey : o.source))).toEqual(
      slugs,
    );
    expect(options.map((o) => (o.source === "catalog" ? o.hint : undefined))).toEqual(slugs);
    const saved = await doors(w).add("LA", {
      code: `S-${n}`,
      project: { newSubdivisionName: `song sinh ${n}` },
    });
    expect(saved).toMatchObject({ status: 400, body: { why: "project-ambiguous" } });
    expect(await pendingRows(w, [`S-${n}`])).toEqual([]);
    expect(await madeBy(w, w.A, `song sinh ${n}`)).toEqual([]);
    expect(await run((c) => resolveProject(c, { subdivisionKey: slugs[1]! }))).toEqual({
      subdivisionKey: slugs[1],
    });
  });

  it("refuses a name that cannot be one, and a project nobody has", async () => {
    const w = await open("ten_hong");
    const run = runAs(w, "LA", w.A);
    for (const name of ["   ", "x".repeat(121), "Khu\u0000 Lạ", "Khu\u200B Lạ"])
      expect(await run((c) => resolveProject(c, { newSubdivisionName: name }))).toEqual({
        problem: "project-name",
      });
    for (const choice of [
      { subdivisionKey: "khong-co" },
      { pendingSubdivisionId: randomUUID() },
    ] satisfies ProjectChoice[])
      expect(await run((c) => resolveProject(c, choice))).toEqual({ problem: "project-unknown" });
  });
});

describe("AC-7 · the catalog grows", () => {
  it("projects loaded the way the catalog is loaded today are offered at once, and take the name over", async () => {
    const w = await open("danh_muc_lon");
    const n = nonce();
    const run = runAs(w, "LA", w.A);
    const made = await companyProject(w, w.A, `X ${n}`);
    const ids = [
      await pendingUnit(w, w.A, `X1-${n}`, made),
      await pendingUnit(w, w.A, `X2-${n}`, made),
    ];
    const slug = await catalogProject(w, `x  ${n}`);
    await catalogProject(w, `Dự Án Lạ ${n}`);
    const { found } = await searchProjects(run, n);
    expect(names(found), `catalog project Dự Án Lạ ${n} not offered after the load`).toEqual([
      `catalog: Dự Án Lạ ${n}`,
      `catalog: x  ${n}`,
    ]);
    const { rows } = await w.db.owner.query(
      `select p.pending_subdivision_id as project, s.subdivision_key as joined
         from company_pending_units p join company_pending_subdivisions s on s.id = p.pending_subdivision_id
        where p.raw_code like $1`,
      [`X%-${n}`],
    );
    expect(rows).toEqual([
      { project: made, joined: null },
      { project: made, joined: null },
    ]);
    // Assigned again in one press, by the name alone: both are the catalog project's, and the company's link is gone.
    const again = await doors(w).assign("LA", { ids, newSubdivisionName: `X ${n}` });
    expect(again.status, JSON.stringify(again.body)).toBe(200);
    expect(
      (await pendingRows(w, [`X1-${n}`, `X2-${n}`])).map((r) => [
        r.subdivision_key,
        r.pending_subdivision_id,
      ]),
      "units assigned again still carry the company's project",
    ).toEqual([
      [slug, null],
      [slug, null],
    ]);
  });
});

describe("AC-8 · two companies", () => {
  it("a company sees no project of another, cannot name one by id, and makes its own of the same name", async () => {
    const w = await open("hai_san");
    const n = nonce();
    const ofA = await companyProject(w, w.A, `Khu Riêng ${n}`);
    await pendingUnit(w, w.A, `R-${n}`, ofA);
    const b = runAs(w, "Y", w.B);
    const seen = await searchProjects(b, n);
    expect([...seen.found, ...seen.near], "B is offered a project of A").toEqual([]);
    // The same search by a person of A finds it: the empty answer is about the company, not about the words.
    const own = await searchProjects(runAs(w, "LA", w.A), n);
    expect([...own.found, ...own.near]).toEqual([
      { source: "company", pendingSubdivisionId: ofA, name: `Khu Riêng ${n}` },
    ]);
    expect(await b((c) => resolveProject(c, { pendingSubdivisionId: ofA }))).toEqual({
      problem: "project-unknown",
    });
    const ofB = await b((c) => resolveProject(c, { newSubdivisionName: `Khu Riêng ${n}` }));
    expect(ofB).not.toEqual({ pendingSubdivisionId: ofA });
    expect(await madeBy(w, w.A, `Khu Riêng ${n}`)).toEqual([{ id: ofA, name: `Khu Riêng ${n}` }]);
    expect(await madeBy(w, w.B, `Khu Riêng ${n}`)).toHaveLength(1);
  });

  it("no door of one company takes a project of the other by its id, and nothing here writes the shared catalog", async () => {
    const w = await open("ba_cua");
    const d = doors(w);
    const n = nonce();
    const catalog = async () => {
      const out: Record<string, string> = {};
      for (const table of ["catalog_nodes", "catalog_units", "catalog_aliases"]) {
        const { rows } = await w.db.owner.query<{ h: string; n: number }>(
          `select md5(coalesce(string_agg(t::text, '|' order by t::text), '')) as h, count(*)::int as n from ${table} t`,
        );
        expect(rows[0]!.n, `${table} is empty: its sum would say nothing`).toBeGreaterThan(0);
        out[table] = rows[0]!.h;
      }
      return out;
    };
    await apartmentCode(w);
    const before = await catalog();
    const ofA = await companyProject(w, w.A, `Khu A ${n}`);
    const unitA = await pendingUnit(w, w.A, `A-${n}`, ofA);
    // Y alone may do all three in company B: the refusal below is about the project, not about the person.
    await w.db.owner.query("update company_members set roles = $1 where user_id = $2", [
      ["CompanyAdmin", "ListAgent"],
      w.id.Y,
    ]);
    const unitB = await pendingUnit(w, w.B, `B-${n}`);
    const listingB = await listingOn(w, unitB, { company: w.B });
    const through = async (project: Record<string, string>, code: string, version: number) => ({
      add: await d.add("Y", { code, project }, w.B),
      record: await d.change("Y", listingB, version, record({ project }), w.B),
      assign: await d.assign("Y", { ids: [unitB], ...project }, w.B),
    });
    const refused = await through({ pendingSubdivisionId: ofA }, `B1-${n}`, 1);
    const unknown = await through({ pendingSubdivisionId: randomUUID() }, `B1-${n}`, 1);
    expect(
      Object.values(refused).map((r) => r.status),
      "unit of B linked to a project of A",
    ).toEqual([400, 400, 422]);
    expect(refused, "an id of A answers otherwise than one nobody has").toEqual(unknown);
    expect(await pendingRows(w, [`B-${n}`, `B1-${n}`], w.B)).toEqual([
      { id: unitB, subdivision_key: null, pending_subdivision_id: null, unit_key: null },
    ]);
    // The same three doors take a project of B itself.
    const own = await through({ newSubdivisionName: `Khu A ${n}` }, `B2-${n}`, 1);
    expect(Object.values(own).map((r) => r.status)).toEqual([201, 200, 200]);
    const [ofB] = await madeBy(w, w.B, `Khu A ${n}`);
    expect(
      (await pendingRows(w, [`B-${n}`, `B2-${n}`], w.B)).map((r) => r.pending_subdivision_id),
    ).toEqual([ofB!.id, ofB!.id]);
    expect(ofB!.id).not.toBe(ofA);
    expect(await pendingRows(w, [`A-${n}`])).toEqual([
      { id: unitA, subdivision_key: null, pending_subdivision_id: ofA, unit_key: null },
    ]);
    expect(await madeBy(w, w.A, `Khu A ${n}`)).toEqual([{ id: ofA, name: `Khu A ${n}` }]);
    expect(await catalog(), "the shared catalog was written").toEqual(before);
  });
});

// ---- the search door over HTTP --------------------------------------------------------------------------------------

const ORIGIN = "http://127.0.0.1:3000";
const req = (url: string, method: string, body?: unknown, cookie?: string) =>
  new Request(url, {
    method,
    headers: {
      ...(body === undefined ? {} : { "content-type": "application/json" }),
      ...(cookie ? { cookie } : {}),
      origin: ORIGIN,
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

/** A session cookie of one person, signed in with the code mailed to them, working in one company. */
async function cookieOf(w: World, who: Person, company = w.A): Promise<string> {
  const mail = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-du-an", sender: mail.sender };
  const auth = createAuthHandlers(() => deps);
  const email = w.email[who];
  await auth.requestCode(req(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
  const code = [...mail.sent]
    .reverse()
    .find((m) => m.email === email)
    ?.text.match(/\b\d{6}\b/)?.[0];
  const signed = await auth.verifyCode(
    req(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code }),
  );
  if (!signed.ok) throw new Error(`sign-in of ${who} answered ${signed.status}`);
  const cookie = (signed.headers.get("set-cookie") ?? "").split(";")[0]!;
  const json = (await signed.json()) as { company: { id: string } | null };
  if (json.company?.id === company) return cookie;
  const chosen = await auth.chooseCompany(
    req(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: company }, cookie),
  );
  if (!chosen.ok) throw new Error(`choosing the company of ${who} answered ${chosen.status}`);
  return cookie;
}

const doorOf = (w: World) => ({
  door: (r: Request, a: ActionName) => openDoor(() => w.pool, tokenFrom(r), a),
  withCompany,
});

describe("AC-1 · the search door", () => {
  it("answers everyone who reads the catalog, and refuses no session and a text too long", async () => {
    const w = await open("cua_tim");
    const n = nonce();
    await catalogProject(w, `Đồng Mẫu ${n}`);
    const { search } = createProjectsHandlers(doorOf(w));
    const ask = async (text: string, cookie?: string) => {
      const r = await search(
        req(
          `${ORIGIN}/api/v1/catalog/projects?name=${encodeURIComponent(text)}`,
          "GET",
          undefined,
          cookie,
        ),
      );
      return { status: r.status, body: (await r.json()) as Record<string, unknown> };
    };
    expect((await ask("x")).status).toBe(401);
    const cookie = await cookieOf(w, "BA");
    const found = await ask(`dong mau ${n}`, cookie);
    expect(found.status).toBe(200);
    expect(names(found.body["found"] as ProjectOption[])).toEqual([`catalog: Đồng Mẫu ${n}`]);
    expect((await ask("", cookie)).status).toBe(200);
    expect((await ask("x".repeat(121), cookie)).status).toBe(400);
  });
});

/** A catalog project with low-rise units, given as their codes «LK01-05», loaded by today's statements. */
async function catalogWithUnits(w: World, name: string, codes: readonly string[]): Promise<string> {
  const slug = `khu-${nonce()}`;
  const rows = new Map<string, { number: string; type: string; stories: number }[]>();
  for (const code of codes) {
    const [row, number] = code.split("-") as [string, string];
    rows.set(row, [...(rows.get(row) ?? []), { number, type: "Attached", stories: 4 }]);
  }
  const read = readCatalogFile(
    {
      project: { slug, name },
      complexes: [{ slug: `${slug}-pk`, name: "[Phân khu thử]" }],
      rows: [...rows].map(([code, units]) => ({ code, complex: `${slug}-pk`, units })),
    },
    "THU",
    {
      mint: (prefix) => mintKey(prefix, Date.now(), [...randomBytes(16)]),
      firstSeen: "2026-12-20",
    },
  );
  if (!read.ok) throw new Error(`catalog file refused: ${JSON.stringify(read)}`);
  for (const s of catalogLoadStatements(read.catalog)) await w.db.owner.query(s.text, s.values);
  return slug;
}

/** The doors of this row over HTTP, with one session per person and company. */
function doors(w: World) {
  const cookies = new Map<string, Promise<string>>();
  const session = (who: Person, company: string) => {
    const key = `${who}:${company}`;
    if (!cookies.has(key)) cookies.set(key, cookieOf(w, who, company));
    return cookies.get(key)!;
  };
  const layer = createCompanyLayerHandlers(doorOf(w));
  const units = createUnitSearchHandlers(doorOf(w));
  const answer = async (r: Response) => ({
    status: r.status,
    body: (await r.json()) as Record<string, unknown>,
  });
  return {
    assign: async (who: Person, body: unknown, company = w.A) =>
      answer(
        await layer.assign(
          req(
            `${ORIGIN}/api/v1/company-layer/pending-units/assign`,
            "POST",
            body,
            await session(who, company),
          ),
        ),
      ),
    read: async (who: Person, company = w.A) =>
      answer(
        await layer.read(
          req(`${ORIGIN}/api/v1/company-layer`, "GET", undefined, await session(who, company)),
        ),
      ),
    add: async (
      who: Person,
      unit: unknown,
      company = w.A,
      newId?: () => string,
      unitAttributes?: Record<string, unknown>,
    ) =>
      answer(
        await createAddListingHandlers({ ...doorOf(w), ...(newId ? { newId } : {}) }).add(
          req(
            `${ORIGIN}/api/v1/listings`,
            "POST",
            { unit, ...(unitAttributes ? { unitAttributes } : {}) },
            await session(who, company),
          ),
        ),
      ),
    change: async (
      who: Person,
      listingId: string,
      version: number,
      change: unknown,
      company = w.A,
    ) =>
      answer(
        await createListingsHandlers(doorOf(w)).change(
          req(
            `${ORIGIN}/api/v1/listings/${listingId}`,
            "PATCH",
            { version, change },
            await session(who, company),
          ),
          listingId,
        ),
      ),
    units: async (who: Person, code: string, company = w.A) =>
      answer(
        await units.search(
          req(
            `${ORIGIN}/api/v1/catalog/units?code=${encodeURIComponent(code)}`,
            "GET",
            undefined,
            await session(who, company),
          ),
        ),
      ),
    ready: (who: Person, company = w.A) => session(who, company),
  };
}

interface PendingRow {
  id: string;
  subdivision_key: string | null;
  pending_subdivision_id: string | null;
  unit_key: string | null;
}

/** The pending units of these codes in a company, straight from the table. */
async function pendingRows(w: World, codes: readonly string[], company = w.A) {
  const { rows } = await w.db.owner.query<PendingRow>(
    `select id::text, subdivision_key, pending_subdivision_id::text, unit_key from company_pending_units
      where company_id = $1 and raw_code = any($2::text[]) order by raw_code`,
    [company, [...codes]],
  );
  return rows;
}

const openOnUnit = async (w: World, slug: string, code: string) =>
  (
    await w.db.owner.query<{ listing_id: string }>(
      `select l.listing_id from listing_units l join catalog_units u on u.upi = l.upi
        where l.open and u.subdivision_key = $1 and u.building_name || '-' || u.unit_number = $2`,
      [slug, code],
    )
  ).rows;

/** The catalog's sample apartments, and a code exactly one of them has. */
async function apartmentCode(w: World): Promise<string> {
  for (const st of catalogLoadStatements(sampleCatalog()))
    await w.db.owner.query(st.text, st.values);
  const { rows } = await w.db.owner.query<{ code: string }>(
    "select split_part(value, '/', 2) as code from catalog_aliases where kind = 'ma_goc' group by 1 having count(*) = 1 order by 1 limit 1",
  );
  return rows[0]!.code;
}

describe("AC-6 · one project for many units", () => {
  it("450 units go to a made project, to a new name and to a catalog project, in the screen's turns", async () => {
    const w = await open("gan_lo");
    const d = doors(w);
    const n = nonce();
    const two = (i: number) => String(i).padStart(2, "0");
    const codes = Array.from(
      { length: 450 },
      (_, i) => `LK${two(1 + Math.floor(i / 50))}-${two(1 + (i % 50))}`,
    );
    // The catalog project has the first 120 of them: the written answer of the matched count.
    const slug = await catalogWithUnits(w, `Khu Có Mã ${n}`, codes.slice(0, 120));
    const { rows } = await w.db.owner.query<{ id: string }>(
      "insert into company_pending_units (company_id, raw_code) select $1, unnest($2::text[]) returning id",
      [w.A, codes],
    );
    const ids = rows.map((r) => r.id);
    /** One press of the dialog: the ticked units in turns, one after the other. */
    const press = async (choice: Record<string, string>) => {
      const sum = { assigned: 0, matched: 0, waiting: 0, turns: 0 };
      for (let at = 0; at < ids.length; at += ASSIGN_AT_ONCE) {
        const r = await d.assign("LA", { ids: ids.slice(at, at + ASSIGN_AT_ONCE), ...choice });
        expect(r.status, JSON.stringify(r.body)).toBe(200);
        for (const k of ["assigned", "matched", "waiting"] as const) sum[k] += Number(r.body[k]);
        sum.turns += 1;
      }
      return sum;
    };

    const made = await companyProject(w, w.A, `Khu Sẵn ${n}`);
    expect(await press({ pendingSubdivisionId: made })).toEqual({
      assigned: 450,
      matched: 0,
      waiting: 450,
      turns: 3,
    });
    const first = await pendingRows(w, codes);
    expect(first.every((r) => r.pending_subdivision_id === made && !r.subdivision_key)).toBe(true);

    await press({ newSubdivisionName: `Khu Mới ${n}` });
    const named = await madeBy(w, w.A, `Khu Mới ${n}`);
    expect(named.length, `${named.length} company projects for one press`).toBe(1);
    const second = await pendingRows(w, codes);
    expect(new Set(second.map((r) => r.pending_subdivision_id))).toEqual(new Set([named[0]!.id]));

    expect(await press({ subdivisionKey: slug })).toEqual({
      assigned: 450,
      matched: 120,
      waiting: 330,
      turns: 3,
    });
    const third = await pendingRows(w, codes);
    expect(third.every((r) => r.subdivision_key === slug && !r.pending_subdivision_id)).toBe(true);
    expect(third.map((r) => r.unit_key !== null)).toEqual(codes.map((_, i) => i < 120));
  });

  it("refuses two projects in one body, an empty choice and a project nobody has", async () => {
    const w = await open("gan_hong");
    const d = doors(w);
    const n = nonce();
    const slug = await catalogProject(w, `Khu Một ${n}`);
    const made = await companyProject(w, w.A, `Khu Hai ${n}`);
    const id = await pendingUnit(w, w.A, `H-${n}`);
    for (const [body, status] of [
      [{ subdivisionKey: slug, pendingSubdivisionId: made }, 400],
      [{ subdivisionKey: slug, newSubdivisionName: "X" }, 400],
      [{}, 400],
      [{ newSubdivisionName: "  " }, 422],
      [{ pendingSubdivisionId: randomUUID() }, 422],
      [{ subdivisionKey: "khong-co" }, 422],
    ] as const)
      expect((await d.assign("LA", { ids: [id], ...body })).status, JSON.stringify(body)).toBe(
        status,
      );
    expect(await pendingRows(w, [`H-${n}`])).toMatchObject([
      { subdivision_key: null, pending_subdivision_id: null },
    ]);
  });

  it("a unit of a company project is never matched into a catalog project that has its code", async () => {
    const w = await open("khong_khop_nham");
    const d = doors(w);
    const n = nonce();
    const y = await catalogWithUnits(w, `Khu Y ${n}`, ["LK07-07"]);
    const id = await pendingUnit(w, w.A, "LK07-07");
    expect((await d.assign("LA", { ids: [id], newSubdivisionName: `Khu X ${n}` })).body).toEqual({
      assigned: 1,
      matched: 0,
      waiting: 1,
    });
    const stays = async (after: string) => {
      const [row] = await pendingRows(w, ["LK07-07"]);
      expect(row!.unit_key, `unit of company project X matched into Y: ${after}`).toBeNull();
      expect(row!.pending_subdivision_id).not.toBeNull();
    };
    await stays("assign");
    expect(await matchPendingUnits(runAs(w, "CA", w.A))).toEqual({ matched: 0, waiting: 1 });
    await stays("match button");
    // The same unit, once told it is of Y, is the catalog's.
    expect((await d.assign("LA", { ids: [id], subdivisionKey: y })).body).toMatchObject({
      matched: 1,
    });
  });

  it("an apartment code of a company project is not matched either, though the catalog has it", async () => {
    const w = await open("khong_khop_can_ho");
    const n = nonce();
    const code = await apartmentCode(w);
    const made = await companyProject(w, w.A, `Khu X ${n}`);
    await pendingUnit(w, w.A, code, made);
    const told = await matchPendingUnits(runAs(w, "CA", w.A));
    expect(
      (await pendingRows(w, [code]))[0]!.unit_key,
      "unit of company project X matched into Y: match button",
    ).toBeNull();
    expect(told).toEqual({ matched: 0, waiting: 1 });
  });

  it("the match after a catalog load matches the unit told its project, and no unit of a company project", async () => {
    const w = await open("khop_sau_nap");
    const n = nonce();
    const code = await apartmentCode(w);
    const made = await companyProject(w, w.A, `Khu X ${n}`);
    await pendingUnit(w, w.A, "LK07-07", made);
    await pendingUnit(w, w.A, code, made);
    // Loaded after the units were there, as on the day VNRE's file comes.
    const y = await catalogWithUnits(w, `Khu Y ${n}`, ["LK07-07", "LK07-08"]);
    const told = await pendingUnit(w, w.A, "LK07-08");
    await giveCatalog(w, told, y);
    const { matchAfterCatalogLoad } = await import("../../db/scripts/nap-danh-muc");
    const result = await matchAfterCatalogLoad(w.pool, w.db.owner);
    for (const row of await pendingRows(w, ["LK07-07", code])) {
      expect(
        row.unit_key,
        "unit of company project X matched into Y: match after a load",
      ).toBeNull();
      expect(row.pending_subdivision_id).toBe(made);
    }
    // The one that had to match did: this run could have matched the others.
    expect((await pendingRows(w, ["LK07-08"]))[0]!.unit_key).not.toBeNull();
    expect(result).toEqual({ companies: 1, matched: 1, skipped: [] });
  });

  it.each([
    ["a project the company made", "made"],
    ["another catalog project", "catalog"],
  ] as const)(
    "a unit given %s while a match runs keeps it, and the others are matched",
    async (_, to) => {
      const w = await open("doi_luc_khop");
      const n = nonce();
      const x = await catalogWithUnits(w, `Khu X ${n}`, ["LK08-01", "LK08-02"]);
      const y = await catalogProject(w, `Khu Y ${n}`);
      const z = await companyProject(w, w.A, `Khu Z ${n}`);
      const moved = await pendingUnit(w, w.A, "LK08-01");
      const other = await pendingUnit(w, w.A, "LK08-02");
      await w.db.owner.query(
        "update company_pending_units set subdivision_key = $1 where id = any($2::uuid[])",
        [x, [moved, other]],
      );
      // The match has read its units and found their catalog units; one is given another project; then the match writes.
      // Written past the doors: since row NT-D the assign door waits for a match (its own case measures that), and a
      // write that does not wait is still never matched into the project it had left.
      let saved = 0;
      const halfway: RunAs = (fn) =>
        runAs(
          w,
          "CA",
          w.A,
        )((c) =>
          fn(
            new Proxy(c, {
              get(target, key) {
                if (key !== "query") return Reflect.get(target, key) as unknown;
                return async (text: string, values?: unknown[]) => {
                  if (/update company_pending_units p set unit_key/.test(text) && saved++ === 0) {
                    const given = await w.db.owner.query(
                      "update company_pending_units set subdivision_key = $2, pending_subdivision_id = $3::uuid where id = $1",
                      to === "made" ? [moved, null, z] : [moved, y, null],
                    );
                    expect(given.rowCount).toBe(1);
                  }
                  return target.query(text, values);
                };
              },
            }),
          ),
        );
      const result = await matchPendingUnits(halfway).catch((err: unknown) => String(err));
      expect(saved, "the match never reached its write").toBe(1);
      expect(result, "one unit moved during the match stopped the whole company").toEqual({
        matched: 1,
        waiting: 1,
      });
      const [one, two] = await pendingRows(w, ["LK08-01", "LK08-02"]);
      expect(one!.unit_key, "matched into the project it had left").toBeNull();
      expect(one!.subdivision_key).toBe(to === "made" ? null : y);
      expect(two!.unit_key).not.toBeNull();
    },
  );

  // The other half of the case above, through the door a person presses: it waits for the match, answers 200 in the end
  // and writes the project on every unit the match left waiting. A unit the match has taken is no longer its to change.
  it.each([
    ["a project the company made", "made"],
    ["another catalog project", "catalog"],
  ] as const)(
    "giving %s through the door while a match runs succeeds after the match, and the project is written",
    async (_, to) => {
      const w = await open("doi_luc_khop");
      const d = doors(w);
      const n = nonce();
      const x = await catalogWithUnits(w, `Khu X ${n}`, ["LK18-01"]);
      const y = await catalogProject(w, `Khu Y ${n}`);
      const taken = await pendingUnit(w, w.A, "LK18-01");
      const left = await pendingUnit(w, w.A, "LK88-01");
      const ids = [taken, left];
      await w.db.owner.query(
        "update company_pending_units set subdivision_key = $1 where id = any($2::uuid[])",
        [x, ids],
      );
      const choice = to === "made" ? { newSubdivisionName: `Khu Z ${n}` } : { subdivisionKey: y };
      let given: ReturnType<typeof d.assign> | undefined;
      let early = false;
      const halfway: RunAs = (fn) =>
        runAs(
          w,
          "CA",
          w.A,
        )((c) =>
          fn(
            new Proxy(c, {
              get(target, key) {
                if (key !== "query") return Reflect.get(target, key) as unknown;
                return async (text: string, values?: unknown[]) => {
                  if (/update company_pending_units p set unit_key/.test(text) && !given) {
                    given = d.assign("LA", { ids, ...choice });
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
      expect(given, "the match never reached its write").toBeDefined();
      expect(early, "the door did not wait for the match").toBe(false);
      const answer = await given!;
      expect(answer.status, "the assignment did not succeed after the match").toBe(200);
      expect(answer.body).toEqual({ assigned: 1, matched: 0, waiting: 1 });
      const [one, two] = await pendingRows(w, ["LK18-01", "LK88-01"]);
      expect(one!.unit_key).not.toBeNull();
      expect(one!.subdivision_key).toBe(x);
      const made = await w.db.owner.query<{ id: string }>(
        "select id::text from company_pending_subdivisions where company_id = $1 and name = $2",
        [w.A, `Khu Z ${n}`],
      );
      expect(two, "the project was not written").toMatchObject(
        to === "made"
          ? { unit_key: null, subdivision_key: null, pending_subdivision_id: made.rows[0]!.id }
          : { unit_key: null, subdivision_key: y, pending_subdivision_id: null },
      );
    },
  );

  it("taking the project off a unit leaves it waiting, though the catalog has its code", async () => {
    const w = await open("go_du_an");
    const n = nonce();
    const code = await apartmentCode(w);
    const made = await companyProject(w, w.A, `Khu Gỡ ${n}`);
    const id = await pendingUnit(w, w.A, code, made);
    expect(await runAs(w, "LA", w.A)((c) => setUnitProject(c, [id], null))).toEqual({
      changed: 1,
      matched: 0,
      waiting: 1,
    });
    expect(
      await pendingRows(w, [code]),
      "cleared unit went to a catalog unit nobody chose",
    ).toMatchObject([{ unit_key: null, subdivision_key: null, pending_subdivision_id: null }]);
  });

  it("a new name for units that are gone makes no project", async () => {
    const w = await open("gan_vao_khong");
    const d = doors(w);
    const n = nonce();
    const id = await pendingUnit(w, w.A, `G1-${n}`);
    await w.db.owner.query("update company_pending_units set retired_at = now() where id = $1", [
      id,
    ]);
    const name = `khu mo coi ${n}`;
    expect((await d.assign("LA", { ids: [id], newSubdivisionName: name })).body).toEqual({
      assigned: 0,
      matched: 0,
      waiting: 0,
    });
    expect(await madeBy(w, w.A, name), "project made for no unit").toEqual([]);
  });

  it("the three roles that may, do; a BuyerAgent does not, and the layer reads the name back", async () => {
    const w = await open("gan_vai");
    const d = doors(w);
    const n = nonce();
    for (const who of ["LA", "TL", "CA"] as const) {
      const id = await pendingUnit(w, w.A, `${who}-${n}`);
      const r = await d.assign(who, { ids: [id], newSubdivisionName: `Khu ${who} ${n}` });
      expect(r.status).toBe(200);
    }
    const kept = await pendingUnit(w, w.A, `BA-${n}`);
    const refused = await d.assign("BA", { ids: [kept], newSubdivisionName: `Khu BA ${n}` });
    expect(refused.status, `BuyerAgent assigned a project: ${refused.status}`).toBe(403);
    expect(await madeBy(w, w.A, `Khu BA ${n}`)).toEqual([]);
    const units = (await d.read("BA")).body["pendingUnits"] as {
      rawCode: string;
      subdivisionName: string | null;
      pendingSubdivisionId: string | null;
    }[];
    const byCode = new Map(units.map((u) => [u.rawCode, u]));
    expect(byCode.get(`TL-${n}`)).toMatchObject({ subdivisionName: `Khu TL ${n}` });
    expect(byCode.get(`TL-${n}`)!.pendingSubdivisionId).not.toBeNull();
    expect(byCode.get(`BA-${n}`)).toMatchObject({
      subdivisionName: null,
      pendingSubdivisionId: null,
    });
  });

  it("a company cannot give its units a project of another", async () => {
    const w = await open("gan_hai_san");
    const d = doors(w);
    const n = nonce();
    const ofA = await companyProject(w, w.A, `Khu A ${n}`);
    const ofB = await pendingUnit(w, w.B, `B-${n}`);
    const r = await d.assign("Y", { ids: [ofB], pendingSubdivisionId: ofA }, w.B);
    const [row] = await pendingRows(w, [`B-${n}`], w.B);
    expect(row!.pending_subdivision_id, "unit of B linked to a project of A").toBeNull();
    expect(r).toEqual({ status: 422, body: { error: "project-unknown" } });
    // The same person gives the same unit a project of B: the refusal is about the project.
    const own = await companyProject(w, w.B, `Khu B ${n}`);
    const given = await d.assign("Y", { ids: [ofB], pendingSubdivisionId: own }, w.B);
    expect(given.status).toBe(200);
    expect((await pendingRows(w, [`B-${n}`], w.B))[0]!.pending_subdivision_id).toBe(own);
  });
});

describe("AC-2 · the unit carries the project", () => {
  it("a catalog project and a new name are kept with the unit, the name letter by letter, and the search says it", async () => {
    const w = await open("them_kem");
    const d = doors(w);
    const n = nonce();
    const slug = await catalogProject(w, `Đồng Mẫu ${n}`);
    expect((await d.add("LA", { code: `M1-${n}`, project: { subdivisionKey: slug } })).status).toBe(
      201,
    );
    const name = `Khu  Rạch Mẫu ${n}`;
    expect(
      (await d.add("LA", { code: `M2-${n}`, project: { newSubdivisionName: ` ${name} ` } })).status,
    ).toBe(201);
    const [one, two] = await pendingRows(w, [`M1-${n}`, `M2-${n}`]);
    expect(one).toMatchObject({ subdivision_key: slug, pending_subdivision_id: null });
    const made = await madeBy(w, w.A, name);
    expect(made).toEqual([{ id: two!.pending_subdivision_id, name }]);
    expect(two!.subdivision_key).toBeNull();
    const found = async (code: string) => (await d.units("LA", code)).body["units"];
    expect(await found(`M1-${n}`)).toMatchObject([
      { kind: "pending", project: { name: `Đồng Mẫu ${n}`, source: "catalog" } },
    ]);
    expect(await found(`M2-${n}`)).toMatchObject([
      { kind: "pending", project: { name, source: "company" } },
    ]);
  });

  it("a listing that fails after the unit was written leaves no unit and no project", async () => {
    const w = await open("hong_giua");
    const d = doors(w);
    const n = nonce();
    const first = await d.add("LA", { code: `F0-${n}` });
    const taken = String(first.body["id"]);
    const name = `Khu Mồ Côi ${n}`;
    const r = await d.add(
      "LA",
      { code: `F1-${n}`, project: { newSubdivisionName: name } },
      w.A,
      () => taken,
    );
    expect(r.status).toBe(500);
    expect(await madeBy(w, w.A, name), `orphan company project ${name} after a failed add`).toEqual(
      [],
    );
    expect(await pendingRows(w, [`F1-${n}`])).toEqual([]);
  });

  it("a waiting unit keeps its project when none is sent, refuses another, and takes one when it has none", async () => {
    const w = await open("giu_du_an");
    const d = doors(w);
    const n = nonce();
    const a = await companyProject(w, w.A, `Khu A ${n}`);
    const codes = [`K1-${n}`, `K2-${n}`, `K3-${n}`, `K4-${n}`] as const;
    const ids: string[] = [];
    for (const code of codes)
      ids.push(await pendingUnit(w, w.A, code, code === codes[3] ? null : a));
    expect((await d.add("LA", { pendingUnitId: ids[0] })).status).toBe(201);
    for (const unit of [{ pendingUnitId: ids[1] }, { code: codes[1] }]) {
      const other = `Khu B ${n}`;
      const r = await d.add("LA", { ...unit, project: { newSubdivisionName: other } });
      expect(r.status, "unit kept A while the save said ok").toBe(400);
      expect(r.body).toEqual({
        error: "invalid",
        why: "project-other",
        message: `${codes[1]} đang ở dự án Khu A ${n}.`,
      });
      expect(await madeBy(w, w.A, other)).toEqual([]);
    }
    expect(
      (await d.add("LA", { pendingUnitId: ids[2], project: { newSubdivisionName: `khu a ${n}` } }))
        .status,
    ).toBe(201);
    expect(
      (await d.add("LA", { code: codes[3], project: { pendingSubdivisionId: a } })).status,
    ).toBe(201);
    expect((await pendingRows(w, codes)).map((r) => r.pending_subdivision_id)).toEqual([
      a,
      a,
      a,
      a,
    ]);
  });

  it("the add asks for the right to assign when it carries a project, and only then", async () => {
    const w = await open("them_hoi_quyen");
    const d = doors(w);
    const n = nonce();
    const slug = await catalogProject(w, `Khu Một ${n}`);
    const made = await companyProject(w, w.A, `Khu Hai ${n}`);
    const waiting = await pendingUnit(w, w.A, `W-${n}`);
    // Today whoever may add may assign as well, so a missing question shows only where the two rights part: the real door,
    // closed for the one action.
    const { door } = doorOf(w);
    const asked: ActionName[] = [];
    const parted = createAddListingHandlers({
      withCompany,
      door: async (r, action) => {
        asked.push(action);
        return action === "assignPendingUnitProject" ? "forbidden" : door(r, action);
      },
    });
    const cookie = await cookieOf(w, "LA");
    const add = async (unit: unknown) =>
      (await parted.add(req(`${ORIGIN}/api/v1/listings`, "POST", { unit }, cookie))).status;
    for (const unit of [{ code: `P-${n}` }, { pendingUnitId: waiting }])
      for (const project of [
        { subdivisionKey: slug },
        { pendingSubdivisionId: made },
        { newSubdivisionName: `Khu Ba ${n}` },
      ]) {
        const status = await add({ ...unit, project });
        expect(status, `assigned a project through the add: ${status}`).toBe(403);
      }
    expect(await madeBy(w, w.A, `Khu Ba ${n}`)).toEqual([]);
    expect(await pendingRows(w, [`P-${n}`, `W-${n}`])).toMatchObject([
      { id: waiting, subdivision_key: null, pending_subdivision_id: null },
    ]);
    // Without a project the add is as before and asks for nothing more; with both rights the project goes in.
    asked.length = 0;
    expect(await add({ code: `P-${n}` })).toBe(201);
    expect(asked).toEqual(["createListing"]);
    const both = await d.add("LA", { pendingUnitId: waiting, project: { subdivisionKey: slug } });
    expect(both.status, JSON.stringify(both.body)).toBe(201);
  });

  it("two people adding one new code with two projects at once: one unit, one project, 20 rounds", async () => {
    const w = await open("hai_nguoi");
    const d = doors(w);
    await Promise.all([d.ready("LA"), d.ready("TL")]);
    for (let round = 0; round < 20; round++) {
      const n = nonce();
      const names2 = [`Khu Một ${n}`, `Khu Hai ${n}`] as const;
      const r = await Promise.all(
        (["LA", "TL"] as const).map((who, i) =>
          d.add(who, { code: `R-${n}`, project: { newSubdivisionName: names2[i] } }),
        ),
      );
      const won = r.findIndex((x) => x.status === 201);
      expect(r.map((x) => x.status).sort()).toEqual([201, 400]);
      expect(r[1 - won]!.body).toMatchObject({
        why: "project-other",
        message: `R-${n} đang ở dự án ${names2[won]}.`,
      });
      const rows = await pendingRows(w, [`R-${n}`]);
      const made = await madeBy(w, w.A, names2[won]!);
      expect(rows.map((x) => x.pending_subdivision_id)).toEqual([made[0]!.id]);
      expect(await madeBy(w, w.A, names2[1 - won]!)).toEqual([]);
    }
  });

  it("two people giving one waiting unit two projects at once: the second is told, 20 rounds", async () => {
    const w = await open("hai_nguoi_can_cu");
    const d = doors(w);
    await Promise.all([d.ready("LA"), d.ready("TL")]);
    for (let round = 0; round < 20; round++) {
      const n = nonce();
      const id = await pendingUnit(w, w.A, `S-${n}`);
      const r = await Promise.all(
        (["LA", "TL"] as const).map((who, i) =>
          d.add(who, { pendingUnitId: id, project: { newSubdivisionName: `Khu ${i} ${n}` } }),
        ),
      );
      expect(r.map((x) => x.status).sort()).toEqual([201, 400]);
      const won = r.findIndex((x) => x.status === 201);
      const [row] = await pendingRows(w, [`S-${n}`]);
      expect(row!.pending_subdivision_id).toBe((await madeBy(w, w.A, `Khu ${won} ${n}`))[0]!.id);
      expect(await madeBy(w, w.A, `Khu ${1 - won} ${n}`)).toEqual([]);
    }
  });

  it("a catalog project that has the code puts the listing on the catalog unit, and refuses a second one", async () => {
    const w = await open("ma_danh_muc");
    const d = doors(w);
    const n = nonce();
    const slug = await catalogWithUnits(w, `Khu Có Mã ${n}`, ["LK03-03", "LK03-04"]);
    const add = (unit: Record<string, unknown>) =>
      d.add("LA", { ...unit, project: { subdivisionKey: slug } });
    expect((await add({ code: "LK03-03" })).status).toBe(201);
    expect(await pendingRows(w, ["LK03-03"])).toEqual([]);
    expect(await openOnUnit(w, slug, "LK03-03")).toHaveLength(1);
    const again = await add({ code: "LK03-03" });
    const open2 = await openOnUnit(w, slug, "LK03-03");
    expect(open2.length, `${open2.length} open listings on one catalog unit`).toBe(1);
    expect(again).toMatchObject({
      status: 409,
      body: { message: "LK03-03 đã có tin đang mở.", listingId: open2[0]!.listing_id },
    });
    // A unit that waited without a project becomes the catalog's, and so does its listing.
    const waiting = await pendingUnit(w, w.A, "LK03-04");
    expect((await add({ pendingUnitId: waiting })).status).toBe(201);
    expect((await pendingRows(w, ["LK03-04"]))[0]).toMatchObject({ subdivision_key: slug });
    expect((await pendingRows(w, ["LK03-04"]))[0]!.unit_key).not.toBeNull();
    expect(await openOnUnit(w, slug, "LK03-04")).toHaveLength(1);
  });

  it("values typed with a project are kept when the unit turns out to be the catalog's, as when it is picked there", async () => {
    const w = await open("gia_tri_danh_muc");
    const d = doors(w);
    const typed = { floor: "5", bedroomsTotal: 2, livingArea: 60 };
    await apartmentCode(w);
    // Three apartments whose «tower-unit» code is theirs alone, in their own project.
    const { rows: flats } = await w.db.owner.query<{ upi: string; slug: string; code: string }>(
      `select upi, subdivision_key as slug, building_name || '-' || unit_number as code from catalog_units u
        where property_sub_type = 'Condominium'
          and 1 = (select count(*) from catalog_units o where o.subdivision_key = u.subdivision_key
                    and o.building_name = u.building_name and o.unit_number = u.unit_number)
        order by upi limit 3`,
    );
    const [picked, byCode, waiting] = flats as [
      (typeof flats)[0],
      (typeof flats)[0],
      (typeof flats)[0],
    ];
    const own = async (unit: Record<string, unknown>, upi: string) => {
      const r = await d.add("LA", unit, w.A, undefined, typed);
      expect(r.status, JSON.stringify(r.body)).toBe(201);
      const { rows } = await w.db.owner.query(
        `select l.floor, l.bedrooms_total, l.living_area::float8 as living_area
           from listings l join listing_units u on u.listing_id = l.id
          where l.id = $1 and u.upi = $2`,
        [r.body["id"], upi],
      );
      return rows[0];
    };
    const all = { floor: "5", bedrooms_total: 2, living_area: 60 };
    expect(await own({ upi: picked.upi }, picked.upi), "control: the unit itself").toEqual(all);
    const project = { subdivisionKey: byCode.slug };
    expect(
      await own({ code: byCode.code, project }, byCode.upi),
      "typed values dropped by a saved add",
    ).toEqual(all);
    const pendingUnitId = await pendingUnit(w, w.A, waiting.code);
    expect(
      await own({ pendingUnitId, project: { subdivisionKey: waiting.slug } }, waiting.upi),
      "typed values dropped by a saved add of a waiting unit",
    ).toEqual(all);
  });

  it("a waiting unit of a project is found by its code, though the catalog has that code elsewhere", async () => {
    const w = await open("tim_ca_hai");
    const d = doors(w);
    const n = nonce();
    const code = await apartmentCode(w);
    const made = await companyProject(w, w.A, `Khu Riêng ${n}`);
    const id = await pendingUnit(w, w.A, code, made);
    const added = await d.add("LA", { pendingUnitId: id });
    expect(added.status).toBe(201);
    const units = (await d.units("LA", code.toLowerCase())).body["units"] as Record<
      string,
      unknown
    >[];
    expect(
      units.map((u) => u["kind"]),
      "the company's own unit is hidden by a catalog unit of another project",
    ).toEqual(["unit", "pending"]);
    expect(units[0]!["openListingId"]).toBeUndefined();
    expect(units[1]).toMatchObject({
      pendingId: id,
      openListingId: added.body["id"],
      project: { name: `Khu Riêng ${n}`, source: "company" },
    });
    // Another company sees the catalog's unit alone.
    expect((await d.units("Y", code, w.B)).body["units"]).toMatchObject([{ kind: "unit" }]);
  });

  it("the unit's own project stays the same one when the catalog gets that name", async () => {
    const w = await open("cung_ten");
    const d = doors(w);
    const n = nonce();
    const made = await companyProject(w, w.A, `Khu Trung Ten ${n}`);
    for (const code of [`T1-${n}`, `T2-${n}`, `T3-${n}`]) await pendingUnit(w, w.A, code, made);
    const slug = await catalogProject(w, `Khu Trung Tên ${n}`);
    const choices = [
      { subdivisionKey: slug },
      { pendingSubdivisionId: made },
      { newSubdivisionName: `khu trung ten ${n}` },
    ];
    for (const [i, project] of choices.entries()) {
      const r = await d.add("LA", { code: `T${i + 1}-${n}`, project });
      expect(r.status, `its own project refused: ${JSON.stringify(r.body)}`).toBe(201);
    }
    // Nothing moves by itself (AC-7): the units stay on the company's project until somebody assigns them.
    expect(
      (await pendingRows(w, [`T1-${n}`, `T2-${n}`, `T3-${n}`])).map(
        (r) => r.pending_subdivision_id,
      ),
    ).toEqual([made, made, made]);
  });

  it("refuses a project of another company, two projects at once and a project on a catalog unit", async () => {
    const w = await open("them_hong");
    const d = doors(w);
    const n = nonce();
    const ofA = await companyProject(w, w.A, `Khu A ${n}`);
    await w.db.owner.query("update company_members set roles = $1 where user_id = $2", [
      ["CompanyAdmin", "ListAgent"],
      w.id.Y,
    ]);
    const r = await d.add("Y", { code: `B-${n}`, project: { pendingSubdivisionId: ofA } }, w.B);
    expect(r).toEqual({ status: 400, body: { error: "invalid", why: "project-unknown" } });
    expect(await pendingRows(w, [`B-${n}`], w.B)).toEqual([]);
    // The same person and code with a project of B go in: the refusal is about the project.
    const own = await companyProject(w, w.B, `Khu B ${n}`);
    const given = await d.add("Y", { code: `B-${n}`, project: { pendingSubdivisionId: own } }, w.B);
    expect(given.status, JSON.stringify(given.body)).toBe(201);
    expect((await pendingRows(w, [`B-${n}`], w.B))[0]!.pending_subdivision_id).toBe(own);
    for (const unit of [
      { code: `C-${n}`, project: { pendingSubdivisionId: ofA, newSubdivisionName: "X" } },
      { upi: "u1", project: { pendingSubdivisionId: ofA } },
    ])
      expect((await d.add("LA", unit)).status).toBe(400);
    expect(await pendingRows(w, [`C-${n}`])).toEqual([]);
  });
});

// ---- reading the project, and changing it in the record (Task 5) -------------------------------------------------------

/** A listing on a pending unit, written as the owner of the tables. */
async function listingOn(
  w: World,
  pendingId: string,
  opts: { company?: string; status?: "Active" | "Withdrawn"; at?: string; price?: number } = {},
): Promise<string> {
  const company = opts.company ?? w.A;
  const status = opts.status ?? "Active";
  const { rows } = await w.db.owner.query<{ id: string }>(
    `insert into listings (id, company_id, standard_status, list_price, withdrawn_reason, list_agent_user_id,
                           list_agent_full_name, original_entry_timestamp)
     values (gen_random_uuid(), $1, $2, $3, $4, $5, '[Tên]', $6) returning id::text`,
    [
      company,
      status,
      opts.price ?? 9_000_000_000,
      status === "Withdrawn" ? "unreachable" : null,
      company === w.A ? w.id.LA : w.id.Y,
      opts.at ?? "2026-12-01T00:00:00Z",
    ],
  );
  await w.db.owner.query(
    "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, $4)",
    [rows[0]!.id, company, pendingId, status === "Active"],
  );
  return rows[0]!.id;
}

/** A pending unit with one open listing. */
async function offered(w: World, code: string, project: string | null = null) {
  const id = await pendingUnit(w, w.A, code, project);
  return { id, listingId: await listingOn(w, id) };
}

const giveCatalog = (w: World, unit: string, slug: string) =>
  w.db.owner.query("update company_pending_units set subdivision_key = $1 where id = $2", [
    slug,
    unit,
  ]);

const read = (w: World, who: Person = "LA", company = w.A): Promise<InventoryData> =>
  asPerson(w, who, company, (c) => readInventory(c, w.id[who]));

/** What the inventory says of a listing's project: its name, and what it says of the unit while it waits. */
function projectOf(data: InventoryData, listingId: string) {
  const upi = data.listingUnits.find((l) => l.listingId === listingId)!.upi;
  return {
    name: [...data.current, ...data.earlier].find((l) => l.id === listingId)!.subdivisionName,
    waiting: data.waiting?.[upi],
  };
}

const listingRow = async (w: World, id: string) =>
  (
    await w.db.owner.query<{ version: number; price: string }>(
      "select version, list_price::text as price from listings where id = $1",
      [id],
    )
  ).rows[0]!;

const projectLinks = async (w: World, unit: string) =>
  (
    await w.db.owner.query<Omit<PendingRow, "id">>(
      "select subdivision_key, pending_subdivision_id::text, unit_key from company_pending_units where id = $1",
      [unit],
    )
  ).rows[0]!;

const record = (over: Record<string, unknown>) => ({ field: "record", ...over });

/** The names of every project the company made. */
const projectNames = async (w: World): Promise<string[]> =>
  (
    await w.db.owner.query<{ name: string }>(
      "select name from company_pending_subdivisions where company_id = $1 order by name",
      [w.A],
    )
  ).rows.map((r) => r.name);

describe("AC-4 · read order", () => {
  it("a unit shows its catalog unit's project, else the catalog project it was given, else the company's, else none", async () => {
    const w = await open("doc_thu_tu");
    const n = nonce();
    const slug = await catalogWithUnits(w, `Khu Danh Mục ${n}`, ["LK01-01", "LK01-02"]);
    const other = await catalogProject(w, `Khu Khác ${n}`);
    const own = await companyProject(w, w.A, `Khu  Sàn ${n}`);
    const alone = await companyProject(w, w.A, `Khu Một Căn ${n}`);
    const none = await offered(w, `N0-${n}`);
    const given = await offered(w, `N1-${n}`);
    await giveCatalog(w, given.id, other);
    const made = await offered(w, `N2-${n}`, own);
    await w.db.owner.query("update company_pending_units set building_text = $1 where id = $2", [
      "[Toà thử]",
      made.id,
    ]);
    const single = await offered(w, `N3-${n}`, alone);
    const { rows } = await w.db.owner.query<{ unit_key: string; upi: string }>(
      "select unit_key, upi from catalog_units where subdivision_key = $1 order by unit_number",
      [slug],
    );
    // Matched, and still carrying the key of another project: the catalog unit's own project wins.
    const matched = await offered(w, `N4-${n}`);
    await w.db.owner.query(
      "update company_pending_units set subdivision_key = $1, unit_key = $2, matched_at = now() where id = $3",
      [other, rows[0]!.unit_key, matched.id],
    );
    const onCatalog = (
      await w.db.owner.query<{ id: string }>(
        `insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name)
         values (gen_random_uuid(), $1, 'Active', $2, '[Tên]') returning id::text`,
        [w.A, w.id.LA],
      )
    ).rows[0]!.id;
    await w.db.owner.query(
      "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
      [onCatalog, w.A, rows[1]!.upi],
    );
    const want = [
      [`N0-${n}`, none.listingId, undefined, {}],
      [`N1-${n}`, given.listingId, `Khu Khác ${n}`, { project: { subdivisionKey: other } }],
      [`N2-${n}`, made.listingId, `Khu  Sàn ${n}`, { project: { pendingSubdivisionId: own } }],
      [
        `N3-${n}`,
        single.listingId,
        `Khu Một Căn ${n}`,
        { project: { pendingSubdivisionId: alone } },
      ],
      [`N4-${n}`, matched.listingId, `Khu Danh Mục ${n}`, undefined],
      ["LK01-02", onCatalog, `Khu Danh Mục ${n}`, undefined],
    ] as const;
    for (const who of ["LA", "BA", "TL", "CA"] as const) {
      const data = await read(w, who);
      for (const [code, id, name, waiting] of want) {
        const got = projectOf(data, id);
        expect(
          got.name,
          `${who}: grid project of ${code} reads ${got.name ?? "—"}, expected ${name ?? "—"}`,
        ).toBe(name);
        expect(got.waiting, `${who}: what waits on ${code}`).toEqual(waiting);
      }
    }
  });

  it("a listing whose unit Settings stopped using says so, so its project is not open to a save that cannot work", async () => {
    const w = await open("doc_ngung_dung");
    const n = nonce();
    const own = await companyProject(w, w.A, `Khu Ngừng ${n}`);
    const unit = await offered(w, `R-${n}`, own);
    await w.db.owner.query("update company_pending_units set retired_at = now() where id = $1", [
      unit.id,
    ]);
    expect(projectOf(await read(w), unit.listingId)).toEqual({
      name: `Khu Ngừng ${n}`,
      waiting: { project: { pendingSubdivisionId: own }, retired: true },
    });
  });

  it("a company reads its own project of a name, and nothing of another company's", async () => {
    const w = await open("doc_hai_san");
    const n = nonce();
    const ofA = await companyProject(w, w.A, `Khu Trùng ${n}`);
    const ofB = await companyProject(w, w.B, `KHU TRÙNG ${n}`);
    const a = await offered(w, `A-${n}`, ofA);
    const unitB = await pendingUnit(w, w.B, `B-${n}`, ofB);
    const b = await listingOn(w, unitB, { company: w.B });
    const dataA = await read(w);
    expect(projectOf(dataA, a.listingId)).toEqual({
      name: `Khu Trùng ${n}`,
      waiting: { project: { pendingSubdivisionId: ofA } },
    });
    for (const hidden of [ofB, unitB, b, `KHU TRÙNG ${n}`])
      expect(JSON.stringify(dataA)).not.toContain(hidden);
    expect(projectOf(await read(w, "Y", w.B), b).name).toBe(`KHU TRÙNG ${n}`);
  });

  it("5,000 waiting units in 300 company projects are read with the names, in as many questions as one unit", async () => {
    const w = await open("doc_nam_nghin");
    const n = nonce();
    const o = w.db.owner;
    const questions = async () => {
      let asked = 0;
      let data!: InventoryData;
      await asPerson(w, "LA", w.A, async (c) => {
        data = await readInventory(
          {
            query: (text: string, values?: unknown[]) => {
              asked += 1;
              return c.query(text, values);
            },
            release: () => {},
          },
          w.id.LA,
        );
      });
      return { asked, data };
    };
    await offered(w, `Q-${n}`, await companyProject(w, w.A, `Khu Đầu ${n}`));
    const one = await questions();
    await o.query(
      `insert into company_pending_subdivisions (company_id, name, name_key)
       select $1, 'Khu ' || g || ' ' || $2, 'khu ' || g || ' ' || $2 from generate_series(1, 300) g`,
      [w.A, n],
    );
    await o.query(
      `with p as (select id, row_number() over (order by name) - 1 as k from company_pending_subdivisions
                   where company_id = $1 and name_key like 'khu % ' || $2 and name_key <> 'khu dau ' || $2),
            u as (insert into company_pending_units (company_id, raw_code, pending_subdivision_id)
                  select $1, 'H' || g || '-' || $2, p.id from generate_series(1, 5000) g join p on p.k = g % 300
                  returning id),
            l as (insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name)
                  select id, $1, 'Active', $3, '[Tên]' from u returning id)
       insert into listing_pending_units (listing_id, company_id, pending_unit_id, open)
       select id, $1, id, true from l`,
      [w.A, n, w.id.LA],
    );
    await o.query("analyze");
    const many = await questions();
    expect(many.data.current).toHaveLength(5001);
    expect(many.data.current.filter((l) => !l.subdivisionName)).toEqual([]);
    expect(new Set(many.data.current.map((l) => l.subdivisionName)).size).toBe(301);
    expect(many.asked, "questions grow with the rows").toBe(one.asked);
  });
});

describe("AC-5 · the unit changes, once", () => {
  /** Both links of a unit, or the pinned message when it carries two. */
  const oneLink = async (w: World, unit: string) => {
    const links = await projectLinks(w, unit);
    if (links.subdivision_key && links.pending_subdivision_id)
      throw new Error("unit carries 2 projects after a change");
    return links.subdivision_key ?? links.pending_subdivision_id;
  };

  it("one listing's record changes the project of every listing of the unit, between the catalog and the company", async () => {
    const w = await open("doi_mot_lan");
    const d = doors(w);
    const n = nonce();
    const slug = await catalogProject(w, `Khu Danh Mục ${n}`);
    const { id, listingId } = await offered(w, `S1-${n}`);
    const earlier = await listingOn(w, id, { status: "Withdrawn", at: "2026-10-01T00:00:00Z" });
    const steps = [
      [{ subdivisionKey: slug }, `Khu Danh Mục ${n}`],
      [{ newSubdivisionName: `Khu Sàn ${n}` }, `Khu Sàn ${n}`],
      [{ subdivisionKey: slug }, `Khu Danh Mục ${n}`],
      [null, undefined],
    ] as const;
    for (const [i, [project, name]] of steps.entries()) {
      const r = await d.change("LA", listingId, i + 1, record({ project }));
      expect(r.status, JSON.stringify(r.body)).toBe(200);
      expect(Boolean(await oneLink(w, id))).toBe(project !== null);
      const data = await read(w, "TL");
      expect(projectOf(data, listingId).name).toBe(name);
      expect(projectOf(data, earlier).name, "the other listing of the unit").toBe(name);
    }
    expect((await listingRow(w, earlier)).version).toBe(1);
    // No project at all in the body is not «take it off».
    await d.change("LA", listingId, 5, record({ project: { subdivisionKey: slug } }));
    expect((await d.change("LA", listingId, 6, record({ listPrice: 8_000_000_000 }))).status).toBe(
      200,
    );
    expect(await oneLink(w, id)).toBe(slug);
  });

  it("changed through the unit's other listing since it was read: refused, and theirs stands (row NQ-B)", async () => {
    const w = await open("doi_tin_kia");
    const d = doors(w);
    const n = nonce();
    const [a, b, c] = [
      await companyProject(w, w.A, `Khu A ${n}`),
      await companyProject(w, w.A, `Khu B ${n}`),
      await companyProject(w, w.A, `Khu C ${n}`),
    ];
    const of = (id: string) => ({ pendingSubdivisionId: id });
    const { id, listingId } = await offered(w, `T1-${n}`);
    const other = await listingOn(w, id, { status: "Withdrawn", at: "2026-10-01T00:00:00Z" });
    const put = (listing: string, version: number, project: unknown, projectRead?: unknown) =>
      d.change("LA", listing, version, record({ project, projectRead, listPrice: 7_700_000_000 }));
    expect((await put(listingId, 1, of(a), null)).status).toBe(200);
    // Somebody else, through the other listing, whose version is its own.
    await w.db.owner.query(
      "update company_pending_units set pending_subdivision_id = $2::uuid where id = $1",
      [id, b],
    );
    const before = await listingRow(w, listingId);
    const late = await put(listingId, 2, of(c), of(a));
    expect(late.status, "written over a colleague's project").toBe(409);
    expect(await oneLink(w, id), "written over a colleague's project").toBe(b);
    expect(await listingRow(w, listingId), "part of a refused save was kept").toEqual(before);
    // None seen, though it has one now; the same one chosen by both; the one it has; a caller that says nothing.
    expect((await put(listingId, 2, of(c), null)).status).toBe(409);
    expect((await put(listingId, 2, of(b), of(a))).status).toBe(200);
    expect((await put(listingId, 3, of(c), of(b))).status).toBe(200);
    expect((await put(listingId, 4, of(a))).status).toBe(200);
    expect((await put(listingId, 5, null, of(a))).status).toBe(200);
    expect((await put(listingId, 6, { newSubdivisionName: `Khu D ${n}` }, null)).status).toBe(200);
    const made = await oneLink(w, id);
    // Seen by a name: a project is seen by its id only, and saying what was seen never makes one.
    const names = await projectNames(w);
    expect((await put(listingId, 7, of(a), { newSubdivisionName: `Khu E ${n}` })).status).toBe(400);
    expect(await projectNames(w), "a project made by saying it was seen").toEqual(names);
    expect((await put(listingId, 7, of(a), of(made!))).status).toBe(200);
    expect((await listingRow(w, other)).version).toBe(1);
    // Without a project it says nothing, and is no change.
    expect((await d.change("LA", listingId, 8, record({ projectRead: null }))).status).toBe(400);
  });

  it("a project typed by a new name with a save that is refused: the name is not kept (row NQ-B)", async () => {
    const w = await open("doi_mo_coi");
    const d = doors(w);
    const n = nonce();
    const seen = await companyProject(w, w.A, `Khu A ${n}`);
    const theirs = await companyProject(w, w.A, `Khu B ${n}`);
    const { id, listingId } = await offered(w, `M1-${n}`, theirs);
    const names = await projectNames(w);
    const late = await d.change(
      "LA",
      listingId,
      1,
      record({
        project: { newSubdivisionName: `Khu Mới ${n}` },
        projectRead: { pendingSubdivisionId: seen },
      }),
    );
    expect(late.status).toBe(409);
    expect(await projectNames(w), "a project no unit is in was left behind").toEqual(names);
    expect(await oneLink(w, id)).toBe(theirs);
    // The other refusal that comes after the project is settled: the catalog unit it matches has an open listing.
    const slug = await catalogWithUnits(w, `Khu Có Mã ${n}`, ["LK05-01"]);
    const code = { subdivisionKey: slug };
    expect((await d.add("TL", { code: "LK05-01", project: code })).status).toBe(201);
    const busy = await offered(w, "LK05-01");
    const open1 = await d.change(
      "LA",
      busy.listingId,
      1,
      record({ project: { newSubdivisionName: `Khu Có Mã ${n}` } }),
    );
    expect(open1.body).toMatchObject({ why: { rule: "unit-open" } });
    expect(await projectNames(w), "a project no unit is in was left behind").toEqual(names);
  });

  it("the project seen is gone since: a conflict, and asking for it makes nothing (row NQ-B)", async () => {
    const w = await open("doi_da_mat");
    const d = doors(w);
    const n = nonce();
    const seen = await companyProject(w, w.A, `Khu A ${n}`);
    const theirs = await companyProject(w, w.A, `Khu B ${n}`);
    const mine = await companyProject(w, w.A, `Khu C ${n}`);
    const { id, listingId } = await offered(w, `G1-${n}`, theirs);
    await w.db.owner.query(
      "update company_pending_subdivisions set retired_at = now() where id = $1",
      [seen],
    );
    const count = async () =>
      (await w.db.owner.query("select id from company_pending_subdivisions")).rowCount;
    const before = await count();
    const late = await d.change(
      "LA",
      listingId,
      1,
      record({
        project: { pendingSubdivisionId: mine },
        projectRead: { pendingSubdivisionId: seen },
      }),
    );
    expect(late.status).toBe(409);
    // The same step asked with a name nobody has any more, as an undo may keep one.
    const run = runAs(w, "LA", w.A);
    for (const read of [{ newSubdivisionName: `Khu A ${n}` }, { newSubdivisionName: `Khu Z ${n}` }])
      expect(
        await run((c) =>
          changeUnitProject(
            c,
            { pendingUnitId: id, code: `G1-${n}`, unitKey: null },
            { pendingSubdivisionId: mine },
            undefined,
            read,
          ),
        ),
      ).toEqual({ conflict: true });
    expect(await count(), "a project was made by asking whether it still stands").toBe(before);
    expect(await oneLink(w, id)).toBe(theirs);
  });

  it("the history keeps one line per change, that the project changed, and never a name", async () => {
    const w = await open("doi_lich_su");
    const d = doors(w);
    const n = nonce();
    const { listingId } = await offered(w, `H1-${n}`);
    const project = { newSubdivisionName: `Khu Kín ${n}` };
    expect((await d.change("LA", listingId, 1, record({ project }))).status).toBe(200);
    // The same project again changes nothing worth a line.
    expect((await d.change("LA", listingId, 2, record({ project }))).status).toBe(200);
    const { rows } = await w.db.owner.query(
      "select kind, change from listing_events where listing_id = $1",
      [listingId],
    );
    expect(rows).toEqual([{ kind: "DetailsChanged", change: { project: { changed: true } } }]);
  });

  it("a catalog project that has the code matches the unit; refuses when that catalog unit has an open listing", async () => {
    const w = await open("doi_khop");
    const d = doors(w);
    const n = nonce();
    const slug = await catalogWithUnits(w, `Khu Có Mã ${n}`, ["LK05-01", "LK05-02"]);
    const project = { subdivisionKey: slug };
    // LK05-01 is taken: a listing of the company stands on the catalog unit itself.
    expect((await d.add("TL", { code: "LK05-01", project })).status).toBe(201);
    const busy = await offered(w, "LK05-01");
    const refused = await d.change("LA", busy.listingId, 1, record({ listPrice: 7e9, project }));
    expect(refused).toEqual({
      status: 400,
      body: { error: "invalid", why: { rule: "unit-open", unitNumber: "LK05-01" } },
    });
    expect(await projectLinks(w, busy.id)).toEqual({
      subdivision_key: null,
      pending_subdivision_id: null,
      unit_key: null,
    });
    expect(await listingRow(w, busy.listingId)).toEqual({ version: 1, price: "9000000000" });
    // LK05-02 is free: the unit is the catalog's from now on, and the answer says so.
    const free = await offered(w, "LK05-02");
    const saved = await d.change("LA", free.listingId, 1, record({ listPrice: 7e9, project }));
    expect(saved).toMatchObject({ status: 200, body: { matched: true } });
    expect((await projectLinks(w, free.id)).unit_key).not.toBeNull();
    expect(projectOf(await read(w), free.listingId)).toEqual({
      name: `Khu Có Mã ${n}`,
      waiting: undefined,
    });
    // A second unit matched to the same catalog unit counts as its open listing too.
    const twin = await offered(w, "lk05-02");
    const again = await d.change("LA", twin.listingId, 1, record({ project }));
    expect(again.body, "two open listings on one catalog unit").toMatchObject({
      why: { rule: "unit-open" },
    });
  });

  it("only a person who may change the listing and assign the project does both", async () => {
    const w = await open("doi_quyen");
    const d = doors(w);
    const n = nonce();
    const { id, listingId } = await offered(w, `P1-${n}`);
    const project = { newSubdivisionName: `Khu Cấm ${n}` };
    const ready = { subdivisionKey: await catalogProject(w, `Khu Sẵn ${n}`) };
    for (const [who, role] of [
      ["BA", "BuyerAgent"],
      ["CA", "CompanyAdmin"],
    ] as const)
      for (const to of [project, ready, null]) {
        const change = record({ listPrice: 7_000_000_000, project: to });
        const r = await d.change(who, listingId, 1, change);
        expect(r.status, `${role} changed the project: ${r.status}`).toBe(403);
      }
    expect(await listingRow(w, listingId)).toEqual({ version: 1, price: "9000000000" });
    expect(await oneLink(w, id)).toBeNull();
    expect(await madeBy(w, w.A, project.newSubdivisionName)).toEqual([]);
    // Without a project in the body nothing changes for who may edit a listing (row VP10-4).
    expect((await d.change("BA", listingId, 1, record({ listPrice: 7_000_000_000 }))).status).toBe(
      200,
    );
    expect((await d.change("TL", listingId, 2, record({ project }))).status).toBe(200);
  });

  it("a unit of the catalog, a matched one and a sold listing keep their project", async () => {
    const w = await open("doi_khoa");
    const d = doors(w);
    const n = nonce();
    const slug = await catalogWithUnits(w, `Khu Khoá ${n}`, ["LK06-01", "LK06-02"]);
    const project = { newSubdivisionName: `Khu Lọt ${n}` };
    const onCatalog = String(
      (await d.add("LA", { code: "LK06-01", project: { subdivisionKey: slug } })).body["id"],
    );
    const matched = await offered(w, "LK06-02");
    await giveCatalog(w, matched.id, slug);
    await matchPendingUnits(runAs(w, "LA", w.A), { ids: [matched.id] });
    const before = await projectLinks(w, matched.id);
    expect(before.unit_key).not.toBeNull();
    for (const id of [onCatalog, matched.listingId])
      for (const to of [project, null])
        expect(await d.change("LA", id, 1, record({ project: to }))).toEqual({
          status: 400,
          body: { error: "invalid", why: { rule: "project-locked" } },
        });
    expect(await projectLinks(w, matched.id)).toEqual(before);
    const gone = await pendingUnit(w, w.A, `K-${n}`);
    const withdrawn = await listingOn(w, gone, { status: "Withdrawn" });
    expect((await d.change("LA", withdrawn, 1, record({ project }))).body).toEqual({
      error: "invalid",
      why: { rule: "locked" },
    });
    expect(await madeBy(w, w.A, project.newSubdivisionName)).toEqual([]);
  });

  it("a unit matched while the record was being saved keeps the catalog's project, and nothing is saved", async () => {
    const w = await open("doi_vua_khop");
    const d = doors(w);
    const n = nonce();
    const o = w.db.owner;
    const slug = await catalogWithUnits(w, `Khu Vừa Khớp ${n}`, ["LK07-01"]);
    const { id, listingId } = await offered(w, "LK07-01");
    const name = `Khu Trễ ${n}`;
    await d.ready("LA");
    await o.query("begin");
    await o.query(
      `update company_pending_units set subdivision_key = $1, matched_at = now(),
              unit_key = (select unit_key from catalog_units where subdivision_key = $1) where id = $2`,
      [slug, id],
    );
    const saving = d.change(
      "LA",
      listingId,
      1,
      record({ listPrice: 7_000_000_000, project: { newSubdivisionName: name } }),
    );
    // The save stands at the unit's row before the match is there to see.
    await vi.waitFor(
      async () => {
        const { rows } = await o.query<{ n: number }>(
          `select count(*)::int as n from pg_stat_get_activity(null) a
            where a.datid = (select oid from pg_database where datname = current_database())
              and cardinality(pg_blocking_pids(a.pid)) > 0`,
        );
        expect(rows[0]!.n).toBeGreaterThan(0);
      },
      { timeout: 20_000, interval: 50 },
    );
    await o.query("commit");
    expect((await saving).body).toEqual({ error: "invalid", why: { rule: "project-locked" } });
    expect((await projectLinks(w, id)).subdivision_key).toBe(slug);
    expect(await listingRow(w, listingId)).toEqual({ version: 1, price: "9000000000" });
    expect(await madeBy(w, w.A, name), "a project left over").toEqual([]);
  });

  it("a wrong price, an old version or a project nobody has writes nothing at all", async () => {
    const w = await open("doi_hong");
    const d = doors(w);
    const n = nonce();
    const { id, listingId } = await offered(w, `E1-${n}`);
    const name = `Khu Mồ Côi ${n}`;
    const ofB = await companyProject(w, w.B, `Khu B ${n}`);
    for (const slug of [`sinh-a-${n}`, `sinh-b-${n}`]) await catalogProject(w, `Sinh ${n}`, slug);
    const listPrice = 7_000_000_000;
    const refused = async (version: number, change: Record<string, unknown>) =>
      d.change("LA", listingId, version, record(change));
    expect(await refused(1, { listPrice: 4, project: { newSubdivisionName: name } })).toMatchObject(
      { status: 400, body: { why: { rule: "record", part: "listPrice" } } },
    );
    expect((await refused(9, { listPrice, project: { newSubdivisionName: name } })).status).toBe(
      409,
    );
    expect(
      (await madeBy(w, w.A, name)).length,
      "project written while the listing was refused",
    ).toBe(0);
    const strange = await refused(1, {
      listPrice,
      project: { pendingSubdivisionId: randomUUID() },
    });
    expect(strange).toEqual({
      status: 400,
      body: { error: "invalid", why: { rule: "project", problem: "project-unknown" } },
    });
    expect(await refused(1, { listPrice, project: { pendingSubdivisionId: ofB } })).toEqual(
      strange,
    );
    const twins = await refused(1, { listPrice, project: { newSubdivisionName: `sinh ${n}` } });
    expect(twins).toMatchObject({
      status: 400,
      body: { why: { rule: "project", problem: "project-ambiguous" } },
    });
    expect((twins.body["why"] as { options: unknown[] }).options).toHaveLength(2);
    expect((await refused(1, {})).status).toBe(400);
    expect(
      (await refused(1, { project: { subdivisionKey: "x", newSubdivisionName: "y" } })).status,
    ).toBe(400);
    expect(await listingRow(w, listingId)).toEqual({ version: 1, price: "9000000000" });
    expect(await oneLink(w, id)).toBeNull();
    // The same person, listing and price with a project of their own company are saved.
    const ofA = await companyProject(w, w.A, `Khu A ${n}`);
    const saved = await refused(1, { listPrice, project: { pendingSubdivisionId: ofA } });
    expect(saved.status, JSON.stringify(saved.body)).toBe(200);
    expect((await listingRow(w, listingId)).price).toBe("7000000000");
  });

  it("two people giving one unit two new projects at once: one is saved, the other told, no project left over, 20 rounds", async () => {
    const w = await open("doi_cung_luc");
    const d = doors(w);
    await Promise.all([d.ready("LA"), d.ready("TL")]);
    for (let round = 0; round < 20; round++) {
      const n = nonce();
      const { id, listingId } = await offered(w, `C-${n}`);
      const typed = [`Khu Một ${n}`, `Khu Hai ${n}`];
      const answers = await Promise.all(
        (["LA", "TL"] as const).map((who, i) =>
          d.change(who, listingId, 1, record({ project: { newSubdivisionName: typed[i] } })),
        ),
      );
      expect(answers.map((a) => a.status).sort()).toEqual([200, 409]);
      const won = answers.findIndex((a) => a.status === 200);
      const [kept] = await madeBy(w, w.A, typed[won]!);
      expect(await oneLink(w, id)).toBe(kept!.id);
      expect(await madeBy(w, w.A, typed[1 - won]!), "a project left over").toEqual([]);
    }
  });
});
