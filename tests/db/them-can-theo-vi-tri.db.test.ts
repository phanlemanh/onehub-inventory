// Row DT-6 (them-can-theo-vi-tri) on this lane's Postgres: finding a unit by words of its place and step by step, through the
// real door, withCompany and the API role. Filters of rang/chay.sh are the describe names. Fixtures are written as the
// owner; the expected towers and units are written by hand, before the reads. Every red side has its pinned message.
import { randomBytes } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { mintKey } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import type { ProjectOption } from "@/modules/company-config";
import { settleUnitPlaces } from "@/modules/company-config/server";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { createAddListingHandlers } from "@/modules/listings/add-listing";
import { PLACE_COPY } from "@/modules/listings/ui/place-copy";
import {
  choosePlaceUnit,
  chooseUnit,
  EMPTY_DRAFT,
  openPlace,
} from "@/modules/listings/ui/record-parts/draft-rules";
import { requestOf } from "@/modules/listings/ui/record-parts/draft-submit";
import { codeAtPlace } from "@/modules/listings/unit-place";
import { unitsAtPlace } from "@/modules/listings/unit-place-read";
import { createUnitSearchHandlers } from "@/modules/listings/unit-search";
import type {
  FoundUnit,
  PlaceSearch,
  PlaceUnits,
  UnitSearch,
} from "@/modules/listings/unit-search-types";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const ORIGIN = "http://127.0.0.1:3491";
const URL_OF = `${ORIGIN}/api/v1/catalog/units`;
const req = (url: string, method: string, body?: unknown, cookie?: string): Request =>
  new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

// ---- the catalog of these tests ---------------------------------------------------------------------------------------

const STAR = { slug: "mau-pho-sao", name: "[MAU] Phố Sao" } as const;
const ISLE = { slug: "mau-dao-xanh", name: "[MAU] Đảo Xanh" } as const;
const CLOUD = { slug: "mau-vuon-may", name: "[MAU] Vườn Mây" } as const;
const MADE = "[MAU] Khu Sàn";
const OWN_CODE = "RIENG-05";
const numbers = (n: number) => Array.from({ length: n }, (_, i) => `010${i + 1}`);

/** Three projects: a tower of one name in two of them, low-rise rows, a tower of exactly 8 units and one of 9. */
const TOWERS: readonly {
  project: string;
  complex?: string;
  name: string;
  units: readonly string[];
  type: "Condominium" | "Townhouse";
}[] = [
  {
    project: STAR.slug,
    complex: "mau-the-ngoc",
    name: "S1.05",
    units: ["1260", "0701"],
    type: "Condominium",
  },
  {
    project: STAR.slug,
    complex: "mau-the-ngoc",
    name: "S1.06",
    units: ["1260"],
    type: "Condominium",
  },
  { project: ISLE.slug, name: "S1.05", units: ["0701"], type: "Condominium" },
  { project: ISLE.slug, name: "LK01", units: ["12", "05"], type: "Townhouse" },
  { project: CLOUD.slug, name: "M1", units: numbers(8), type: "Condominium" },
  { project: CLOUD.slug, name: "M2", units: numbers(9), type: "Condominium" },
];
const upiOf = (project: string, tower: string, number: string) => `${project}:${tower}:${number}`;

function catalog() {
  const key = (prefix: "bld" | "unt") => mintKey(prefix, Date.now(), [...randomBytes(16)]);
  const buildings = TOWERS.map((t) => ({ ...t, buildingKey: key("bld") }));
  return {
    subdivisions: [STAR, ISLE, CLOUD].map((p) => ({ slug: p.slug, name: p.name })),
    complexes: [{ slug: "mau-the-ngoc", name: "[MAU] The Ngọc", subdivisionSlug: STAR.slug }],
    buildings: buildings.map((b) => ({
      buildingKey: b.buildingKey,
      subdivisionKey: b.project,
      ...(b.complex ? { complexKey: b.complex } : {}),
      buildingName: b.name,
      upi: `${b.project}:${b.name}`,
    })),
    stacks: [],
    units: buildings.flatMap((b) =>
      b.units.map((number) => ({
        unitKey: key("unt"),
        upi: upiOf(b.project, b.name, number),
        subdivisionKey: b.project,
        ...(b.complex ? { complexKey: b.complex } : {}),
        buildingKey: b.buildingKey,
        buildingName: b.name,
        unitNumber: number,
        propertyType: "Residential" as const,
        propertySubType: b.type,
      })),
    ),
    aliases: [],
  };
}

interface Typed {
  building?: string;
  unit?: string;
  /** A catalog project, or one the company made. */
  catalog?: string;
  made?: string;
  unitKey?: string;
}

async function open(suffix: string) {
  const w = await world(`theo_vi_tri_${suffix}`);
  worlds.push(w);
  const o = w.db.owner;
  const one = async (sql: string, values: unknown[]) =>
    (await o.query<{ id: string }>(sql, values)).rows[0]!.id;
  const loaded = catalog();
  for (const s of catalogLoadStatements(loaded)) await o.query(s.text, s.values);
  const keyOf = (upi: string) => loaded.units.find((u) => u.upi === upi)!.unitKey;

  const waiting = (company: string, code: string, at: Typed = {}) =>
    one(
      `insert into company_pending_units
         (company_id, raw_code, building_text, unit_text, subdivision_key, pending_subdivision_id, unit_key, matched_at)
       values ($1, $2, $3, $4, $5, $6, $7, case when $7::text is not null then now() end) returning id::text`,
      [
        company,
        code,
        at.building ?? null,
        at.unit ?? null,
        at.catalog ?? null,
        at.made ?? null,
        at.unitKey ?? null,
      ],
    );
  const project = (company: string, name: string, key: string) =>
    one(
      "insert into company_pending_subdivisions (company_id, name, name_key) values ($1, $2, $3) returning id::text",
      [company, name, key],
    );
  /** An open listing of the company on a catalog unit or a waiting one, kept by `who` or by nobody. */
  const listed = async (
    company: string,
    on: { upi: string } | { pending: string },
    who: Person | null,
  ) => {
    const id = await one(
      `insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name)
       values (gen_random_uuid(), $1, 'Active', $2, $3) returning id::text`,
      [company, who && w.id[who], who && `[Tên] ${who}`],
    );
    await ("upi" in on
      ? o.query(
          "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
          [id, company, on.upi],
        )
      : o.query(
          "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, true)",
          [id, company, on.pending],
        ));
    return id;
  };

  const made = await project(w.A, MADE, "[mau] khu san");
  const standing = await waiting(w.A, "Căn góc", {
    building: "Toà S1.05",
    unit: "1502",
    catalog: STAR.slug,
  });
  const inMade = await waiting(w.A, "LK09-03", { made });
  // Matched to the catalog: its catalog unit stands for it, so no list ever has both.
  await waiting(w.A, "S1.06-1260", {
    catalog: STAR.slug,
    unitKey: keyOf(upiOf(STAR.slug, "S1.06", "1260")),
  });
  await o.query(
    "insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', $3)",
    [w.A, keyOf(upiOf(ISLE.slug, "LK01", "05")), OWN_CODE],
  );

  const sent = captureSender();
  const auth = createAuthHandlers(() => ({
    pool: w.pool,
    secret: "test-secret-theo-vi-tri",
    sender: sent.sender,
  }));
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const search = createUnitSearchHandlers({ door, withCompany });
  const adding = createAddListingHandlers({ door, withCompany });
  const cookies = new Map<string, string>();
  async function cookie(who: Person, company: string): Promise<string> {
    const key = `${who}:${company}`;
    const have = cookies.get(key);
    if (have) return have;
    const email = w.email[who];
    await auth.requestCode(req(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
    const code = [...sent.sent]
      .reverse()
      .find((m) => m.email === email)
      ?.text.match(/\b\d{6}\b/)?.[0];
    const res = await auth.verifyCode(
      req(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code }),
    );
    const c = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
    const json = (await res.json()) as { company: { id: string } | null };
    if (json.company?.id !== company)
      await auth.chooseCompany(
        req(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: company }, c),
      );
    cookies.set(key, c);
    return c;
  }
  const ask = async (
    question: Record<string, string>,
    who: Person | null = "LA",
    company = w.A,
  ): Promise<{ status: number; body: unknown }> => {
    const r = await search.search(
      req(
        `${URL_OF}?${new URLSearchParams(question)}`,
        "GET",
        undefined,
        who ? await cookie(who, company) : undefined,
      ),
    );
    return { status: r.status, body: await r.json() };
  };
  const found = async <T>(question: Record<string, string>, who: Person = "LA", company = w.A) => {
    const r = await ask(question, who, company);
    expect(r.status, JSON.stringify(question)).toBe(200);
    return r.body as T;
  };
  const add = async (body: unknown, who: Person | null, company = w.A) =>
    adding.add(
      req(`${ORIGIN}/api/v1/listings`, "POST", body, who ? await cookie(who, company) : undefined),
    );
  const count = async (sql: string, values: unknown[] = []) =>
    Number((await o.query<{ n: string }>(`select count(*) as n from ${sql}`, values)).rows[0]!.n);
  /** What an add may leave behind, counted straight from the tables. */
  const left = async () => ({
    listings: await count("listings where company_id = $1", [w.A]),
    waiting: await count("company_pending_units where company_id = $1", [w.A]),
    projects: await count("company_pending_subdivisions where company_id = $1", [w.A]),
  });
  /** The unit an added listing stands on: a catalog unit's UPI, or the waiting unit as it was written. */
  const unitOf = async (listing: string) => {
    const { rows } = await o.query<{ upi: string | null; row: unknown[] | null }>(
      `select (select upi from listing_units where listing_id = $1) as upi,
              (select jsonb_build_array(p.raw_code, p.subdivision_key, p.building_text, p.unit_text)
                 from listing_pending_units l join company_pending_units p on p.id = l.pending_unit_id
                where l.listing_id = $1) as row`,
      [listing],
    );
    return rows[0]!.upi ?? rows[0]!.row;
  };
  return {
    w,
    door,
    count,
    left,
    unitOf,
    cookie,
    waiting,
    project,
    listed,
    keyOf,
    ask,
    found,
    add,
    made,
    standing,
    inMade,
  };
}

/** A low-rise or rowless unit written straight into the catalog, with its original code. */
async function unitIn(
  e: Awaited<ReturnType<typeof open>>,
  project: string,
  code: string,
  at: { row?: string; number: string; type?: string; complex?: string },
): Promise<string> {
  const o = e.w.db.owner;
  const key = (prefix: "bld" | "unt") => mintKey(prefix, Date.now(), [...randomBytes(16)]);
  let building: string | null = null;
  if (at.row) {
    building = key("bld");
    await o.query(
      "insert into catalog_buildings (building_key, subdivision_key, building_name, upi) values ($1, $2, $3, $4)",
      [building, project, at.row, `${project}:${at.row}`],
    );
  }
  const unitKey = key("unt");
  const upi = `${project}:${code}`;
  await o.query(
    `insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number, complex_key,
                                property_type, property_sub_type)
     values ($1, $2, $3, $4, $5, $6, $8, 'Residential', $7)`,
    [
      unitKey,
      upi,
      project,
      building,
      at.row ?? null,
      at.number,
      at.type ?? "Townhouse",
      at.complex ?? null,
    ],
  );
  await o.query(
    "insert into catalog_aliases (object_key, kind, value, source) values ($1, 'ma_goc', $2, 'test')",
    [unitKey, `${project}/${code}`],
  );
  return upi;
}

/** The catalog's own code of a unit it already has. */
const codeOfUnit = (
  e: Awaited<ReturnType<typeof open>>,
  project: string,
  upi: string,
  code: string,
) =>
  e.w.db.owner.query(
    "insert into catalog_aliases (object_key, kind, value, source) values ($1, 'ma_goc', $2, 'test')",
    [e.keyOf(upi), `${project}/${code}`],
  );

/** One unit as the tables below write it: its project's name, and the code of its place. */
const said = (u: FoundUnit): string =>
  u.kind === "unit"
    ? `${u.subdivisionName} ${codeAtPlace(u)}`
    : `${u.project?.name} ${u.rawCode} (waits)`;
const nameOf = (p: ProjectOption) => p.name;

// ---- E1 --------------------------------------------------------------------------------------------------------------

interface Want {
  projects?: string[];
  buildings?: string[];
  units?: string[];
  more?: boolean;
}
const STAR_105 = [
  `${STAR.name} S1.05-0701`,
  `${STAR.name} S1.05-1260`,
  `${STAR.name} Căn góc (waits)`,
];
const STAR_106 = `${STAR.name} S1.06-1260`;
const STAR_ALL = [...STAR_105, STAR_106];
const M = (tower: string, n: number) =>
  numbers(n).map((number) => `${CLOUD.name} ${tower}-${number}`);

/** Twelve typed texts with what each finds, in order, written before the reads. */
const WORDS: readonly [what: string, typed: string, want: Want][] = [
  ["with its marks", "Phố Sao", { projects: [STAR.name], units: STAR_ALL }],
  ["without marks", "pho sao", { projects: [STAR.name], units: STAR_ALL }],
  [
    "the words turned round",
    "s1.05 sao",
    { projects: [STAR.name], buildings: [`${STAR.name} S1.05`], units: STAR_105 },
  ],
  [
    "a part of the name",
    "xan",
    {
      projects: [ISLE.name],
      units: [`${ISLE.name} LK01-05`, `${ISLE.name} LK01-12`, `${ISLE.name} S1.05-0701`],
    },
  ],
  [
    "the complex",
    "the ngoc",
    { buildings: [`${STAR.name} S1.05`, `${STAR.name} S1.06`], units: STAR_ALL },
  ],
  ["a number with its project", "sao 1260", { units: [`${STAR.name} S1.05-1260`, STAR_106] }],
  [
    "a project the company made",
    "khu san",
    { projects: [MADE], units: [`${MADE} LK09-03 (waits)`] },
  ],
  ["only a tower", "s1.06", { buildings: [`${STAR.name} S1.06`], units: [STAR_106] }],
  [
    "a tower two projects have",
    "s1.05",
    {
      buildings: [`${ISLE.name} S1.05`, `${STAR.name} S1.05`],
      units: [`${ISLE.name} S1.05-0701`, ...STAR_105],
    },
  ],
  ["nothing", "khong co gi", {}],
  ["exactly eight units", "m1", { buildings: [`${CLOUD.name} M1`], units: M("M1", 8) }],
  [
    "nine units",
    "m2",
    { buildings: [`${CLOUD.name} M2`], units: M("M2", 9).slice(0, 8), more: true },
  ],
];

describe("AC-1 · search by words", () => {
  const read = (r: PlaceSearch): Required<Want> => ({
    projects: r.projects.map(nameOf),
    buildings: r.buildings.map((b) => `${b.project.name} ${b.name}`),
    units: r.units.map(said),
    more: r.more,
  });
  const expectFound = (what: string, got: Required<Want>, want: Want) =>
    expect(got, `units found differ: ${what}`).toEqual({
      projects: [],
      buildings: [],
      units: [],
      more: false,
      ...want,
    });

  it("each of the twelve texts finds its own projects, towers and units, in order", async () => {
    const e = await open("chu");
    let ran = 0;
    for (const [what, typed, want] of WORDS) {
      expectFound(what, read(await e.found<PlaceSearch>({ text: typed })), want);
      ran += 1;
    }
    expect(ran).toBe(12);
    // The check can fail: any word enough, instead of every word, would bring the other project's tower too.
    const loose = read(await e.found<PlaceSearch>({ text: "s1.05" }));
    expect(() => expectFound("s1.05 sao", loose, WORDS[2]![2])).toThrow("units found differ");
  });

  it("a catalog unit in no row is found by its project or complex with its number or code", async () => {
    const e = await open("chu_khong_day");
    await unitIn(e, STAR.slug, "LK09-07", { number: "07", complex: "mau-the-ngoc" });
    await unitIn(e, ISLE.slug, "BT-12-05", { number: "05" });
    for (const [typed, want] of [
      ["sao lk09-07", `${STAR.name} 07`],
      ["the ngoc lk09", `${STAR.name} 07`],
      ["bt-12 xanh", `${ISLE.name} 05`],
      ["bt-12-05", `${ISLE.name} 05`],
    ] as const)
      expect(
        (await e.found<PlaceSearch>({ text: typed })).units.map(said),
        `units found differ: ${typed}`,
      ).toEqual([want]);
    expect((await e.found<PlaceSearch>({ text: "sao bt-12" })).units).toEqual([]);
    expect((await e.found<PlaceSearch>({ text: "xanh" })).projects.map(nameOf)).toEqual([
      ISLE.name,
    ]);
  });

  it("every unit found says its project, its tower and its kind", async () => {
    const e = await open("du_ba");
    const { units } = await e.found<PlaceSearch>({ text: "xan" });
    expect(
      units.map((u) => u.kind === "unit" && [u.subdivisionName, u.buildingName, u.propertySubType]),
    ).toEqual([
      [ISLE.name, "LK01", "Townhouse"],
      [ISLE.name, "LK01", "Townhouse"],
      [ISLE.name, "S1.05", "Condominium"],
    ]);
  });
});

// ---- E3 --------------------------------------------------------------------------------------------------------------

describe("AC-2 · a full code answers as before", () => {
  const inAll = (r: UnitSearch): string[] | undefined => r.lowRise?.map(said);
  const expectListed = (got: string[] | undefined, want: string[]) =>
    expect(got, "low-rise code says nothing").toEqual(want);
  const byCode = (e: Awaited<ReturnType<typeof open>>, code: string, who: Person = "LA") =>
    e.found<UnitSearch>({ code }, who);

  it("a code of an apartment, of the company, of a waiting unit, near one or unknown: as row 12 answers it", async () => {
    const e = await open("ma_cu");
    const o = e.w.db.owner;
    const flat = upiOf(STAR.slug, "S1.05", "1260");
    await o.query(
      "insert into catalog_aliases (object_key, kind, value, source) values ($1, 'ma_goc', $2, 'test')",
      [e.keyOf(flat), `${STAR.slug}/S1.05-1260`],
    );
    // The company calls an apartment by a code of low-rise form.
    await o.query(
      "insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', 'QG-07')",
      [e.w.A, e.keyOf(flat)],
    );
    const waits = await e.waiting(e.w.A, "ZZ-12.08", { catalog: STAR.slug });
    const units = (r: UnitSearch) =>
      r.units.map((u) => (u.kind === "unit" ? u.upi : `waits ${u.pendingId}`));
    const near = (r: UnitSearch) =>
      r.near.map((u) => [u.code, u.kind === "unit" ? u.upi : `waits ${u.pendingId}`]);
    /** Typed code, its units and its near codes: what row 12 answers, written before the reads. */
    const table: readonly [string, string[], string[][]][] = [
      ["S1.05-1260", [flat], []],
      [" s1.05-1260 ", [flat], []],
      ["QG-07", [flat], []],
      ["qg-07", [flat], []],
      ["ZZ-12.08", [`waits ${waits}`], []],
      ["ZZ-12.09", [], [["ZZ-12.08", `waits ${waits}`]]],
      ["Không có", [], []],
    ];
    let ran = 0;
    for (const [code, wantUnits, wantNear] of table) {
      const r = await byCode(e, code);
      expect([units(r), near(r)], `the answer of a full code differs: ${code}`).toEqual([
        wantUnits,
        wantNear,
      ]);
      expect(Object.hasOwn(r, "lowRise"), code).toBe(false);
      ran += 1;
    }
    // One code two apartments have: both, and none is left out.
    const twin = upiOf(ISLE.slug, "S1.05", "0701");
    await o.query(
      "insert into catalog_aliases (object_key, kind, value, source) values ($1, 'ma_goc', $2, 'test')",
      [e.keyOf(twin), `${ISLE.slug}/S1.05-1260`],
    );
    const both = await byCode(e, "S1.05-1260");
    expect(units(both).sort(), "a unit of the code is left out").toEqual([flat, twin].sort());
    expect(both.near).toEqual([]);
    ran += 1;
    // One that is on offer: the same unit, with its open listing and who keeps it.
    const kept = await e.listed(e.w.A, { upi: flat }, "TL");
    const open_ = await byCode(e, "QG-07");
    expect(open_.units).toMatchObject([{ upi: flat, openListingId: kept }]);
    expect(open_.keepers).toEqual({ [kept]: { name: "[Tên] TL", self: false } });
    ran += 1;
    expect(ran).toBe(9);
  });

  it("a low-rise code without its project lists its unit in every project, one too, with who keeps it", async () => {
    const e = await open("ma_thap_tang");
    const upi = await unitIn(e, STAR.slug, "LK01-12", { row: "LK01", number: "12" });
    const kept = await e.listed(e.w.A, { upi }, "TL");
    const both = [`${ISLE.name} LK01-12`, `${STAR.name} LK01-12`];
    for (const typed of ["LK01-12", "lk01 - 12", "LK01–12"]) {
      const r = await byCode(e, typed);
      expectListed(inAll(r), both);
      expect([r.units, r.near]).toEqual([[], []]);
      expect(r.keepers).toEqual({ [kept]: { name: "[Tên] TL", self: false } });
    }
    expectListed(inAll(await byCode(e, "LK01-05")), [`${ISLE.name} LK01-05`]);
    // The company's own code of that unit, in a form nobody reads as a low-rise code.
    expectListed(inAll(await byCode(e, OWN_CODE)), [`${ISLE.name} LK01-05`]);
    // Nobody has it: no list, and the search goes on by words.
    expect(Object.hasOwn(await byCode(e, "LK01-99"), "lowRise")).toBe(false);
    expect(() => expectListed(undefined, both)).toThrow("low-rise code says nothing");
  });

  it("a unit waiting in one project beside the catalog's of another: both; matched to the catalog: once; never B's", async () => {
    const e = await open("ma_cho");
    const w = e.w;
    await e.waiting(w.A, "LK01-12", { catalog: STAR.slug });
    await e.waiting(w.B, "LK01-05", { catalog: STAR.slug });
    expectListed(inAll(await byCode(e, "LK01-12")), [
      `${ISLE.name} LK01-12`,
      `${STAR.name} LK01-12 (waits)`,
    ]);
    expectListed(inAll(await byCode(e, "LK01-05")), [`${ISLE.name} LK01-05`]);
    // A waiting unit alone is listed, not chosen; one matched to the catalog stands as its catalog unit.
    expectListed(inAll(await byCode(e, "LK09-03")), [`${MADE} LK09-03 (waits)`]);
    await e.waiting(w.A, "LK01-05", {
      catalog: ISLE.slug,
      unitKey: e.keyOf(upiOf(ISLE.slug, "LK01", "05")),
    });
    expectListed(inAll(await byCode(e, "LK01-05")), [`${ISLE.name} LK01-05`]);
  });

  it("the code of a unit in no row needs its project too, also when an apartment has it (DT-9)", async () => {
    const e = await open("ma_khong_day");
    const alone = await unitIn(e, STAR.slug, "BT-12-05", { number: "05" });
    const twin = await unitIn(e, ISLE.slug, "BT-12-05", { number: "05" });
    const flat = await unitIn(e, CLOUD.slug, "BT-12-05", {
      row: "M7",
      number: "1205",
      type: "Condominium",
    });
    const r = await byCode(e, "bt-12-05");
    expect(
      r.lowRise?.map((u) => u.kind === "unit" && u.upi),
      "low-rise code says nothing",
    ).toEqual([twin, alone, flat]);
    expect(r.units).toEqual([]);
  });
});

// ---- E15 -------------------------------------------------------------------------------------------------------------

describe("AC-4 · the steps of a place", () => {
  const towers = (body: { buildings: string[] }) => body.buildings;
  const expectTowers = (got: string[], want: string[]) =>
    expect(got, "a tower of another project").toEqual(want);

  it("a project gives its own towers, with those only a waiting unit names", async () => {
    const e = await open("toa");
    const of = async (project: string) => towers(await e.found({ project }));
    expectTowers(await of(`catalog:${STAR.slug}`), ["S1.05", "S1.06"]);
    expectTowers(await of(`catalog:${ISLE.slug}`), ["LK01", "S1.05"]);
    expectTowers(await of(`company:${e.made}`), ["LK09"]);
    await e.waiting(e.w.A, "S9-0101", { catalog: STAR.slug });
    expectTowers(await of(`catalog:${STAR.slug}`), ["S1.05", "S1.06", "S9"]);
    expect(() => expectTowers(["LK01", "S1.05", "S1.06"], ["S1.05", "S1.06"])).toThrow(
      "a tower of another project",
    );
  });

  it("a company project whose name the catalog got later is the catalog's one project", async () => {
    const e = await open("trung_ten");
    const twin = await e.project(e.w.A, "[MAU] đảo  xanh", "[mau] dao xanh");
    await e.waiting(e.w.A, "LK77-01", { made: twin });
    expect(towers(await e.found({ project: `catalog:${ISLE.slug}` }))).toEqual([
      "LK01",
      "LK77",
      "S1.05",
    ]);
    const words = await e.found<PlaceSearch>({ text: "dao xanh" });
    expect(words.projects).toEqual([
      { source: "catalog", subdivisionKey: ISLE.slug, name: ISLE.name },
    ]);
  });

  it("a tower gives its units with who keeps the open ones; no tower gives the waiting units without one", async () => {
    const e = await open("can");
    const mine = await e.listed(e.w.A, { upi: upiOf(STAR.slug, "S1.05", "0701") }, "LA");
    const nobody = await e.listed(e.w.A, { upi: upiOf(STAR.slug, "S1.05", "1260") }, null);
    const lead = await e.listed(e.w.A, { pending: e.standing }, "TL");
    await e.waiting(e.w.A, "Lô góc", { catalog: STAR.slug });
    const units = (building: string, who: Person = "LA") =>
      e.found<PlaceUnits>({ project: `catalog:${STAR.slug}`, building }, who);
    const tower = await units("toà s1.05");
    expect(tower.units.map(said)).toEqual(STAR_105);
    expect(tower.units.map((u) => u.openListingId)).toEqual([mine, nobody, lead]);
    expect(tower.keepers).toEqual({
      [mine]: { name: "[Tên] LA", self: true },
      [lead]: { name: "[Tên] TL", self: false },
    });
    expect((await units("S1.05", "TL")).keepers).toEqual({
      [mine]: { name: "[Tên] LA", self: false },
      [lead]: { name: "[Tên] TL", self: true },
    });
    expect((await units("")).units.map(said)).toEqual([`${STAR.name} Lô góc (waits)`]);
    const own = await e.found<PlaceUnits>({ project: `company:${e.made}`, building: "LK09" });
    expect(own.units.map(said)).toEqual([`${MADE} LK09-03 (waits)`]);
  });

  it("a catalog unit in no row stands with those without a tower, and in the tower its code says", async () => {
    const e = await open("can_khong_day");
    const deep = await unitIn(e, STAR.slug, "LK09-07", { number: "07" });
    const listing = await e.listed(e.w.A, { upi: deep }, "TL");
    const units = async (building: string, slug: string = STAR.slug) => {
      const r = await e.found<PlaceUnits>({ project: `catalog:${slug}`, building });
      return r.units.map((u) => [u.kind === "unit" && u.upi, u.openListingId]);
    };
    expect(await units(""), "a unit in no row is not listed").toEqual([[deep, listing]]);
    expect(await units("lk09"), "a unit in no row is not listed").toEqual([[deep, listing]]);
    expect(await units("LK08")).toEqual([]);
    expect(await units("", ISLE.slug)).toEqual([]);
  });
});

// ---- the place looked up before a unit is made -------------------------------------------------------------------------

describe("AC-5 · the units at a place", () => {
  it("four spellings are one catalog unit; a waiting unit is found by its place, not its code; a matched one is one", async () => {
    const e = await open("tai_cho");
    const at = (building: string | null, unit: string, slug: string = STAR.slug) =>
      asPerson(e.w, "LA", e.w.A, (c) =>
        unitsAtPlace(c, { subdivisionKey: slug }, { building, unit }),
      );
    for (const [building, unit] of [
      ["s1.05", "701"],
      ["Toà S1.05", "0701"],
      [" S1.05 ", " 0701"],
      ["S1.05", "00701"],
    ] as const)
      expect(await at(building, unit), "a waiting twin of a catalog unit").toEqual([
        { upi: upiOf(STAR.slug, "S1.05", "0701") },
      ]);
    expect(await at("S1.05", "1502")).toEqual([{ pendingUnitId: e.standing }]);
    expect(await at("S1.06", "1260")).toEqual([{ upi: upiOf(STAR.slug, "S1.06", "1260") }]);
    expect(await at("S1.05", "9999")).toEqual([]);
    expect(await at(null, "0701")).toEqual([]);
    const second = await e.waiting(e.w.A, "Khác", {
      building: "S1.05",
      unit: "1502",
      catalog: STAR.slug,
    });
    expect((await at("S1.05", "1502")).map((u) => Object.values(u)[0]).sort()).toEqual(
      [e.standing, second].sort(),
    );
  });

  it("a catalog unit in no row is at its number, and in the tower its code says", async () => {
    const e = await open("tai_cho_khong_day");
    const at = (building: string | null, unit: string, slug: string = STAR.slug) =>
      asPerson(e.w, "LA", e.w.A, (c) =>
        unitsAtPlace(c, { subdivisionKey: slug }, { building, unit }),
      );
    const deep = await unitIn(e, STAR.slug, "LK09-07", { number: "07" });
    const cut = await unitIn(e, STAR.slug, "BT-12-05", { number: "05" });
    for (const [building, unit, upi] of [
      [null, "7", deep],
      ["LK09", "07", deep],
      [null, "LK09-07", deep],
      [null, "05", cut],
      ["BT", "12-05", cut],
      ["BT-12", "5", cut],
    ] as const)
      expect(await at(building, unit), `a unit in no row is not seen: ${building} ${unit}`).toEqual(
        [{ upi }],
      );
    expect(await at("LK08", "07")).toEqual([]);
    expect(await at(null, "07", ISLE.slug)).toEqual([]);
  });
});

// ---- E6 --------------------------------------------------------------------------------------------------------------

const inStar = { subdivisionKey: STAR.slug };
/** A place typed by hand in the draft, as the draft sends it. */
const typedAt = (code: string, buildingText: string | null, unitText: string, project: object) => ({
  unit: { code, ...(buildingText ? { buildingText } : {}), unitText, project },
});

describe("AC-5 · a unit made from its place", () => {
  type World5 = Awaited<ReturnType<typeof open>>;
  const S0701 = upiOf(STAR.slug, "S1.05", "0701");
  /** The listing went on the catalog unit of the place typed, and no waiting unit was made for it. */
  const expectOneUnit = (unit: unknown, made: number, want: unknown) =>
    expect({ unit, made }, "a waiting twin of a catalog unit").toEqual({ unit: want, made: 0 });
  const added = async (e: World5, body: unknown) => {
    const r = await e.add(body, "LA");
    const answer = (await r.json()) as { id: string };
    expect(r.status, JSON.stringify(answer)).toBe(201);
    return e.unitOf(answer.id);
  };
  const refused = async (e: World5, body: unknown) => {
    const before = await e.left();
    const r = await e.add(body, "LA");
    expect(await e.left(), "a refused add left something behind").toEqual(before);
    return { status: r.status, body: (await r.json()) as Record<string, unknown> };
  };

  it("sixteen typed places, each on its own unit or refused", async () => {
    const e = await open("cua_them");
    let ran = 0;
    // 1-3: a code that reads as the place, one that does not, and a place without a tower.
    for (const [code, tower, number] of [
      ["S1.05-1808", "S1.05", "1808"],
      ["Căn view hồ", "S1.05", "1909"],
      ["2001", null, "2001"],
    ] as const) {
      const before = await e.left();
      expect(await added(e, typedAt(code, tower, number, inStar))).toEqual([
        code,
        STAR.slug,
        tower,
        number,
      ]);
      expect(await e.left()).toEqual({
        ...before,
        listings: before.listings + 1,
        waiting: before.waiting + 1,
      });
      ran += 1;
    }
    // 4-7: four spellings of one place the catalog has.
    for (const [code, tower, number] of [
      ["s1.05-0701", "s1.05", "0701"],
      ["Goc 1", "Toà S1.05", "0701"],
      ["Goc 2", " S1.05 ", " 0701 "],
      ["Goc 3", "S1.05", "701"],
    ] as const) {
      const before = await e.left();
      const unit = await added(e, typedAt(code, tower, number, inStar));
      expectOneUnit(unit, (await e.left()).waiting - before.waiting, S0701);
      // The place is free again for the next spelling.
      await e.w.db.owner.query(
        `update listings set standard_status = 'Withdrawn', withdrawn_reason = 'unreachable'
          where company_id = $1 and standard_status <> 'Withdrawn'`,
        [e.w.A],
      );
      ran += 1;
    }
    // 8: the company's waiting unit stands there under another code.
    const before = await e.left();
    expect(await added(e, typedAt("S1.05-1502", "S1.05", "1502", inStar))).toEqual([
      "Căn góc",
      STAR.slug,
      "Toà S1.05",
      "1502",
    ]);
    expect((await e.left()).waiting).toBe(before.waiting);
    ran += 1;
    // 9: two units at one place are the person's to choose.
    await e.waiting(e.w.A, "Trùng chỗ", { building: "S1.06", unit: "01260", catalog: STAR.slug });
    expect(await refused(e, typedAt("S1.06-1260", "S1.06", "1260", inStar))).toMatchObject({
      status: 400,
      body: { why: "place-several" },
    });
    ran += 1;
    // 10: the code waits in another project, which the refusal names.
    expect(
      await refused(e, typedAt("LK09-03", "LK09", "03", { newSubdivisionName: "[MAU] Khu Mới" })),
    ).toMatchObject({
      status: 400,
      body: { why: "project-other", message: expect.stringContaining(MADE) as string },
    });
    expect(
      await e.count("company_pending_units where id = $1 and pending_subdivision_id = $2", [
        e.inMade,
        e.made,
      ]),
    ).toBe(1);
    ran += 1;
    // 11: a price nobody can read: no unit and no project of the add is left.
    expect(
      await refused(e, {
        ...typedAt("S7-0101", "S7", "0101", { newSubdivisionName: "[MAU] Khu Mới" }),
        listPrice: "mười đồng",
      }),
    ).toMatchObject({ status: 400, body: { why: "price" } });
    ran += 1;
    // 12-15: the code is a unit's of another project: an apartment's, a low-rise one's, one the company gave, and once
    // more an apartment's, for a project the company makes with the add. The place said is free, so a unit is made there.
    await codeOfUnit(e, STAR.slug, upiOf(STAR.slug, "S1.05", "1260"), "S1.05-1260");
    await codeOfUnit(e, STAR.slug, upiOf(STAR.slug, "S1.05", "0701"), "S1.05-0701");
    await unitIn(e, STAR.slug, "LK07-03", { row: "LK07", number: "03" });
    const inIsle = { subdivisionKey: ISLE.slug };
    const inCloud = { subdivisionKey: CLOUD.slug };
    // The company gave its own code to a unit of the second project.
    expect(await e.found({ code: OWN_CODE })).toMatchObject({
      lowRise: [{ upi: upiOf(ISLE.slug, "LK01", "05") }],
    });
    for (const [code, tower, number, project, slug] of [
      ["S1.05-1260", "S1.05", "1260", inIsle, ISLE.slug],
      ["LK07-03", "LK07", "03", inIsle, ISLE.slug],
      [OWN_CODE, "RIENG", "05", inCloud, CLOUD.slug],
      ["S1.05-0701", "S1.05", "0701", { newSubdivisionName: "[MAU] Khu Mới" }, null],
    ] as const) {
      const before = await e.left();
      const r = await e.add(typedAt(code, tower, number, project), "LA");
      const answer = (await r.json()) as { id: string };
      expect(
        { status: r.status, answer },
        "a code of another project refuses the place",
      ).toMatchObject({ status: 201 });
      expect(await e.unitOf(answer.id)).toEqual([code, slug, tower, number]);
      expect(await e.left()).toEqual({
        listings: before.listings + 1,
        waiting: before.waiting + 1,
        projects: before.projects + (slug === null ? 1 : 0),
      });
      ran += 1;
    }
    // 16: the code is a unit's that waits in another project, matched to its catalog: a company has one waiting unit for a
    // code, so the refusal names that project (AC-5).
    expect(await refused(e, typedAt("S1.06-1260", "S1.06", "1260", inCloud))).toMatchObject({
      status: 400,
      body: { why: "project-other", message: expect.stringContaining(STAR.name) as string },
    });
    ran += 1;
    expect(ran).toBe(16);
    // The check can fail: without the look-up, a spelling of a catalog place makes a waiting unit beside it.
    expect(() => expectOneUnit(["Goc 1", STAR.slug, "Toà S1.05", "0701"], 1, S0701)).toThrow(
      "a waiting twin of a catalog unit",
    );
  });

  it("the code alone, with no project said, still refuses a code the catalog has", async () => {
    const e = await open("ma_tran");
    await codeOfUnit(e, STAR.slug, upiOf(STAR.slug, "S1.05", "1260"), "S1.05-1260");
    expect(await refused(e, { unit: { code: "S1.05-1260" } })).toMatchObject({
      status: 400,
      body: { why: "unit-in-catalog" },
    });
    expect(await added(e, { unit: { code: "S1.05-1261" } })).toEqual([
      "S1.05-1261",
      null,
      null,
      null,
    ]);
  });

  it("one code made in two projects at once, a unit's of a third: one is made, the other hears where it waits", async () => {
    const e = await open("cung_ma_hai_du_an");
    await codeOfUnit(e, STAR.slug, upiOf(STAR.slug, "S1.05", "1260"), "S1.05-1260");
    await Promise.all([e.cookie("LA", e.w.A), e.cookie("X", e.w.A)]);
    const before = await e.left();
    const answers = await Promise.all(
      (
        [
          ["LA", ISLE.slug],
          ["X", CLOUD.slug],
        ] as const
      ).map(async ([who, slug]) => {
        const r = await e.add(
          typedAt("S1.05-1260", "S1.05", "1260", { subdivisionKey: slug }),
          who,
        );
        return { status: r.status, body: (await r.json()) as Record<string, unknown> };
      }),
    );
    const [lost] = answers.filter((a) => a.status !== 201);
    expect(
      answers.map((a) => a.status).sort(),
      "a code of another project refuses the place",
    ).toEqual([201, 400]);
    expect(lost!.body).toMatchObject({ why: "project-other" });
    const after = await e.left();
    expect([after.listings - before.listings, after.waiting - before.waiting]).toEqual([1, 1]);
  });

  it("a place without a tower typed twice is one unit; a unit matched to the catalog is its catalog unit", async () => {
    const e = await open("khong_toa");
    expect(await added(e, typedAt("Lô 07", null, "07", inStar))).toEqual([
      "Lô 07",
      STAR.slug,
      null,
      "07",
    ]);
    const n = await e.left();
    expect(await refused(e, typedAt("7", null, "7", inStar))).toMatchObject({ status: 409 });
    expect(await e.left()).toEqual(n);
    // S1.06-1260 waits in the company and is matched: one place, not two to choose from.
    expect(await added(e, typedAt("S1.06-1260", "S1.06", "1260", inStar))).toBe(
      upiOf(STAR.slug, "S1.06", "1260"),
    );
  });

  it("a code that already names a unit somewhere else is refused, not put on that unit", async () => {
    const e = await open("ma_cho_khac");
    expect(await refused(e, typedAt("Căn góc", "S1.05", "1111", inStar))).toMatchObject({
      status: 400,
      body: { why: "taken" },
    });
  });

  // The table of every way to add a unit (review round 1): the place is looked up at the door, however it was said.
  it("a place said only by the code is looked up like one said in the fields", async () => {
    const e = await open("chi_ma");
    const byCodeAlone = (code: string) => ({ unit: { code, project: inStar } });
    const before = await e.left();
    expectOneUnit(
      await added(e, byCodeAlone("S1.05-701")),
      (await e.left()).waiting - before.waiting,
      S0701,
    );
    expect(await added(e, byCodeAlone("S1.05-1502")), "a second unit at one place").toEqual([
      "Căn góc",
      STAR.slug,
      "Toà S1.05",
      "1502",
    ]);
    expect((await e.left()).waiting).toBe(before.waiting);
    // Both are on offer now: neither takes a second listing.
    for (const code of ["S1.05-701", "S1.05-1502"])
      expect(await refused(e, byCodeAlone(code))).toMatchObject({ status: 409 });
  });

  it("a catalog unit in no row is the unit of its place, and never gets a waiting twin", async () => {
    const e = await open("them_khong_day");
    const deep = await unitIn(e, STAR.slug, "LK09-07", { number: "07" });
    const cut = await unitIn(e, STAR.slug, "BT-12-05", { number: "05" });
    const before = await e.left();
    for (const [code, tower, number, upi] of [
      ["Góc vườn", "LK09", "7", deep],
      ["05", null, "05", cut],
    ] as const)
      expectOneUnit(
        await added(e, typedAt(code, tower, number, inStar)),
        (await e.left()).waiting - before.waiting,
        upi,
      );
    // On offer now, by every way to say the place.
    for (const body of [
      typedAt("7", null, "7", inStar),
      typedAt("Lô khác", "LK09", "07", inStar),
      typedAt("BT-12-05", "BT", "12-05", inStar),
      { unit: { code: "LK09-07", project: inStar } },
    ])
      expect(await refused(e, body), "a second open listing").toMatchObject({ status: 409 });
  });

  it("a waiting unit beside a catalog unit in no row: two at one place, the person chooses", async () => {
    const e = await open("hai_can_mot_cho");
    await unitIn(e, STAR.slug, "LK09-07", { number: "07" });
    await e.waiting(e.w.A, "Vườn", { building: "LK09", unit: "7", catalog: STAR.slug });
    expect(await refused(e, typedAt("LK09-07", "LK09", "07", inStar))).toMatchObject({
      status: 400,
      body: { why: "place-several" },
    });
  });

  it("a whole code typed as the number is the same unit the second time", async () => {
    const e = await open("ma_tron");
    const body = typedAt("BT-07", null, "BT-07", inStar);
    await added(e, body);
    expect(await refused(e, body), "its own code is said to be another unit's").toMatchObject({
      status: 409,
    });
  });

  it("a code of a unit that stands somewhere else is refused, whoever gave the code", async () => {
    const e = await open("ma_cho_khac_2");
    // Three owners of a code: a waiting unit whose code says its place, the company, and the catalog.
    await e.waiting(e.w.A, "S1.06-0202", { catalog: STAR.slug });
    const flat = upiOf(STAR.slug, "S1.06", "1260");
    await e.w.db.owner.query(
      "insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', 'S1.05-0999')",
      [e.w.A, e.keyOf(flat)],
    );
    await e.w.db.owner.query(
      "insert into catalog_aliases (object_key, kind, value, source) values ($1, 'ma_goc', $2, 'test')",
      [e.keyOf(flat), `${STAR.slug}/S1.05-0888`],
    );
    let ran = 0;
    for (const body of [
      typedAt("S1.06-0202", "S1.05", "0303", inStar),
      typedAt("S1.05-0999", "S1.05", "0999", inStar),
      typedAt("S1.05-0888", "S1.05", "0887", inStar),
      { unit: { code: "S1.05-0999", project: inStar } },
      // Without a project the code alone finds the waiting unit: not when another place was said.
      { unit: { code: "Căn góc", buildingText: "S1.05", unitText: "1111" } },
    ]) {
      expect(await refused(e, body), "the listing went to a unit somewhere else").toMatchObject({
        status: 400,
        body: { why: "taken" },
      });
      ran += 1;
    }
    expect(ran).toBe(5);
    // A code that says no place is only a code: the company's own name for a unit still finds it.
    await e.w.db.owner.query(
      "insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', 'View hồ')",
      [e.w.A, e.keyOf(flat)],
    );
    expect(await added(e, { unit: { code: "View hồ", project: inStar } })).toBe(flat);
  });

  it("a waiting unit chosen for a place another unit has is refused, and the refusal names that unit", async () => {
    const e = await open("cho_co_du_an");
    const pick = (pendingUnitId: string) => ({ unit: { pendingUnitId, project: inStar } });
    const deep = await unitIn(e, STAR.slug, "LK09-07", { number: "07" });
    let ran = 0;
    for (const [code, building, unit, stands] of [
      ["Goc A", "S1.05", "0701", "S1.05-0701"],
      ["Goc B", "S1.05", "1502", "Căn góc"],
      ["Goc C", "LK09", "7", "LK09-07"],
    ] as const) {
      const chosen = await e.waiting(e.w.A, code, { building, unit });
      const answer = await refused(e, pick(chosen));
      expect(answer, "the listing went to a unit nobody chose").toMatchObject({
        status: 400,
        body: { why: "place-standing", message: PLACE_COPY.standsThere(stands) },
      });
      // The unit chosen is as it was: still without a project.
      const kept = "company_pending_units where id = $1 and subdivision_key is null";
      expect(await e.count(kept, [chosen])).toBe(1);
      ran += 1;
    }
    expect(ran).toBe(3);
    expect(await e.count("listing_units where upi = $1", [deep])).toBe(0);
    // Two stand there: the person chooses one.
    await e.waiting(e.w.A, "Goc D", { building: "S1.06", unit: "1260", catalog: STAR.slug });
    const third = await e.waiting(e.w.A, "Goc E", { building: "S1.06", unit: "1260" });
    expect(await refused(e, pick(third))).toMatchObject({
      status: 400,
      body: { why: "place-several" },
    });
    // Nobody stands there: it takes the project and stays itself.
    const free = await e.waiting(e.w.A, "Goc F", { building: "S1.06", unit: "3030" });
    expect(await added(e, pick(free))).toEqual(["Goc F", STAR.slug, "S1.06", "3030"]);
  });

  // Row NT-D: an import may say a unit's project and phân khu, and who said it is kept (migration 066). What a person says
  // on the way to a unit is theirs, so undoing the import leaves it.
  it("a project only a file said is the person's once they add a unit by its place there", async () => {
    const e = await open("loi_cua_nguoi");
    const says = async () =>
      (
        await e.w.db.owner.query<{ project_source: string | null }>(
          "select project_source from company_pending_units where id = $1",
          [e.standing],
        )
      ).rows[0]!.project_source;
    await e.w.db.owner.query(
      "update company_pending_units set project_source = 'File' where id = $1",
      [e.standing],
    );
    await added(e, typedAt("S1.05-1502", "S1.05", "1502", inStar));
    expect(await says(), "an undo of the import would take the project a person chose").toBe(
      "Typed",
    );
  });

  it("the same when the unit was matched since: the listing goes on its catalog unit, the project stays a person's", async () => {
    const e = await open("loi_can_da_khop");
    // A nickname, so nothing but the place leads to it; S1.05-1260 is on offer, so an add there is refused.
    const matched = async (code: string, number: string, project: string = STAR.slug) => {
      const upi = upiOf(STAR.slug, "S1.05", number);
      const id = await e.waiting(e.w.A, code, { catalog: project, unitKey: e.keyOf(upi) });
      await e.w.db.owner.query(
        "update company_pending_units set project_source = 'File' where id = $1",
        [id],
      );
      return { upi, id };
    };
    const free = await matched("Căn giữa", "0701");
    const busy = await matched("Căn đầu", "1260");
    // Written straight in, since nothing makes it today: a match across two projects is not what the person says below.
    const moved = await matched("Căn dời", "0701", ISLE.slug);
    await e.listed(e.w.A, { upi: busy.upi }, "TL");
    expect(await added(e, typedAt("S1.05-0701", "S1.05", "0701", inStar))).toBe(free.upi);
    expect(await refused(e, typedAt("S1.05-1260", "S1.05", "1260", inStar))).toMatchObject({
      status: 409,
    });
    const { rows } = await e.w.db.owner.query<{ raw_code: string; project_source: string }>(
      "select raw_code, project_source from company_pending_units where id = any($1::uuid[]) order by raw_code desc",
      [[free.id, busy.id, moved.id]],
    );
    expect(
      Object.fromEntries(rows.map((r) => [r.raw_code, r.project_source])),
      "an undo of the import would take the project of a matched unit",
    ).toEqual({ "Căn giữa": "Typed", "Căn đầu": "File", "Căn dời": "File" });
  });

  // The bodies the screens send: the draft (typed, code alone, picked step by step), a waiting unit picked before the
  // catalog matched it, and the grid's row, which sends a picked unit with no project. A catalog unit takes no project
  // (row DT-5): what the person said is their listing on it. An undo then leaves its waiting unit as if no import had run.
  it("each way to add a unit that is matched since, then the undo of the import: what a person said stays, the file's phân khu goes", async () => {
    const e = await open("moi_than_gui");
    const inCloud = { subdivisionKey: CLOUD.slug };
    const project: ProjectOption = {
      source: "catalog",
      subdivisionKey: CLOUD.slug,
      name: CLOUD.name,
    };
    const steps = await e.found<PlaceUnits>({ project: `catalog:${CLOUD.slug}`, building: "M2" });
    const drafted = (n: string) => {
      const unit = steps.units.find((u) => u.kind === "unit" && u.unitNumber === n)!;
      const draft = choosePlaceUnit(openPlace(EMPTY_DRAFT, { project }), unit);
      const request = requestOf(draft, { code: draft.code });
      return request.ok ? request.body : null;
    };
    const kept = { project: CLOUD.slug, by: "Typed", complex: null, matched: true };
    const never = { project: null, by: null, complex: null, matched: false };
    const ways: [string, string, (id: string) => unknown, unknown][] = [
      ["its place", "0101", () => typedAt("M2-0101", "M2", "0101", inCloud), kept],
      ["its code", "0102", () => ({ unit: { code: "M2-0102", project: inCloud } }), kept],
      [
        "picked while waiting",
        "0103",
        (id) => ({ unit: { pendingUnitId: id, project: inCloud } }),
        kept,
      ],
      ["picked step by step", "0104", () => drafted("0104"), never],
      [
        "picked in the grid",
        "0105",
        () => ({ unit: { upi: upiOf(CLOUD.slug, "M2", "0105") } }),
        never,
      ],
    ];
    let ran = 0;
    for (const [way, n, body, want] of ways) {
      const upi = upiOf(CLOUD.slug, "M2", n);
      const id = await e.waiting(e.w.A, `M2-${n}`, { catalog: CLOUD.slug, unitKey: e.keyOf(upi) });
      await e.w.db.owner.query(
        `update company_pending_units set project_source = 'File', complex_name = 'Khu Thử', complex_source = 'File'
          where id = $1`,
        [id],
      );
      expect(await added(e, body(id)), way).toBe(upi);
      await withCompany(e.w.pool, { userId: e.w.id.TL, companyId: e.w.A }, (c) =>
        settleUnitPlaces(c, [{ unit: id, keys: [CLOUD.slug], had: "Khu Thử", place: null }]),
      );
      const { rows } = await e.w.db.owner.query(
        `select subdivision_key as project, project_source as by, complex_name as complex, unit_key is not null as matched
           from company_pending_units where id = $1`,
        [id],
      );
      expect(rows[0], `${way}: the undo left the waiting unit otherwise`).toEqual(want);
      // Whatever the undo left, the person's listing is the unit's one open listing: a unit still matched is on offer, one
      // that waits again without its project is told which unit stands at its place.
      expect(
        await refused(e, { unit: { pendingUnitId: id, project: inCloud } }),
        `${way}: a second open listing after the undo`,
      ).toMatchObject(
        want === kept
          ? { status: 409, body: { error: "conflict" } }
          : { status: 400, body: { error: "invalid", why: "place-standing" } },
      );
      ran += 1;
    }
    expect(ran).toBe(5);
    expect(drafted("0104")).toMatchObject({ unit: { upi: upiOf(CLOUD.slug, "M2", "0104") } });
  });

  it("a unit waiting under that very code without a project is the catalog's unit: matched, and its open listing counts", async () => {
    const e = await open("cho_cung_ma");
    const LK = upiOf(ISLE.slug, "LK01", "12");
    const inIsle = { subdivisionKey: ISLE.slug };
    const free = await e.waiting(e.w.A, "LK01-12", {});
    // The catalog has no code for the second one, only the tower and the number: its place alone says it is the same.
    const byCode = await e.waiting(e.w.A, "LK01-05", {});
    const byPlace = await e.waiting(e.w.A, "S1.05-1260", {});
    const row = async (id: string) =>
      (
        await e.w.db.owner.query<{ row: unknown[] }>(
          "select jsonb_build_array(subdivision_key, project_source, unit_key) as row from company_pending_units where id = $1",
          [id],
        )
      ).rows[0]!.row;
    expect(await added(e, typedAt("LK01-12", "LK01", "12", inIsle))).toBe(LK);
    expect(await row(free), "the waiting unit is left beside its catalog unit").toEqual([
      ISLE.slug,
      "Typed",
      e.keyOf(LK),
    ]);
    let ran = 0;
    for (const [id, code, building, unit, project] of [
      [byCode, "LK01-05", "LK01", "05", inIsle],
      [byPlace, "S1.05-1260", "S1.05", "1260", inStar],
    ] as const) {
      const listing = await e.listed(e.w.A, { pending: id }, "TL");
      for (const body of [typedAt(code, building, unit, project), { unit: { code, project } }]) {
        const r = await e.add(body, "LA");
        expect(
          { status: r.status, body: await r.json() },
          `a second open listing of one unit: ${code}`,
        ).toMatchObject({ status: 409, body: { error: "conflict", listingId: listing } });
        ran += 1;
      }
      expect(await row(id), "a refused add changed the waiting unit").toEqual([null, null, null]);
    }
    expect(ran).toBe(4);
    // A nickname is no code of the catalog's unit: the place decides, and that unit goes on waiting.
    const nick = await e.waiting(e.w.A, "Căn góc trong", {});
    expect(await added(e, typedAt("Căn góc trong", "S1.06", "1260", inStar))).toBe(
      upiOf(STAR.slug, "S1.06", "1260"),
    );
    expect(await row(nick)).toEqual([null, null, null]);
  });

  it("a project only a file said is the person's once they chose it on the way to the unit, not when a code found it", async () => {
    let ran = 0;
    for (const [suffix, way, source] of [
      ["ba_o_chon_can", "step by step", "Typed"],
      ["ma_chon_can", "by its code", "File"],
    ] as const) {
      const e = await open(suffix);
      await e.w.db.owner.query(
        "update company_pending_units set project_source = 'File' where id = $1",
        [e.standing],
      );
      const steps = await e.found<PlaceUnits>({
        project: `catalog:${STAR.slug}`,
        building: "S1.05",
      });
      const unit = steps.units.find((u) => u.kind === "pending" && u.pendingId === e.standing)!;
      const project: ProjectOption = {
        source: "catalog",
        subdivisionKey: STAR.slug,
        name: STAR.name,
      };
      // The body the draft itself builds, so the case is red when the screen drops what the person said.
      const draft =
        source === "Typed"
          ? choosePlaceUnit(openPlace(EMPTY_DRAFT, { project }), unit)
          : chooseUnit(EMPTY_DRAFT, unit, "Căn góc");
      const request = requestOf(draft, { code: draft.code });
      expect(request.ok, way).toBe(true);
      await added(e, request.ok ? request.body : null);
      const { rows } = await e.w.db.owner.query<{ project_source: string | null }>(
        "select project_source from company_pending_units where id = $1",
        [e.standing],
      );
      expect(
        rows[0]!.project_source,
        `${way}: an undo of the import would take the project a person chose, or keep one nobody did`,
      ).toBe(source);
      ran += 1;
    }
    expect(ran).toBe(2);
  });

  it("a waiting unit is found by the phân khu a file gave it, and one beside it is not", async () => {
    const e = await open("phan_khu_tep");
    const give = (id: string, complex: string) =>
      e.w.db.owner.query(
        "update company_pending_units set complex_name = $2, complex_source = 'File' where id = $1",
        [id, complex],
      );
    const units = async (text: string) => (await e.found<PlaceSearch>({ text })).units.map(said);
    await give(e.standing, "[MAU] Khu Tệp");
    expect(await units("khu tep"), "a phân khu of the company finds nothing").toEqual([
      `${STAR.name} Căn góc (waits)`,
    ]);
    // A tower the catalog does not have, and no tower at all: two units each, of two phân khu or one without any.
    const [a, , c] = [
      await e.waiting(e.w.A, "S9-0101", { catalog: STAR.slug }),
      await e.waiting(e.w.A, "S9-0102", { catalog: STAR.slug }),
      await e.waiting(e.w.A, "Lô góc", { catalog: STAR.slug }),
      await e.waiting(e.w.A, "Lô giữa", { catalog: STAR.slug }),
    ];
    await give(a, "[MAU] Khu Bến");
    await give(c, "[MAU] Khu Bến");
    expect(
      (await units("khu ben")).sort(),
      "a unit is found by the phân khu of the one beside it",
    ).toEqual([`${STAR.name} Lô góc (waits)`, `${STAR.name} S9-0101 (waits)`].sort());
  });

  it("two people making one place at once, each with a code of their own, make one unit and one listing, 20 rounds", async () => {
    const e = await open("cung_luc");
    await Promise.all([e.cookie("LA", e.w.A), e.cookie("X", e.w.A)]);
    for (let round = 0; round < 20; round++) {
      const before = await e.left();
      const number = `3${String(round).padStart(3, "0")}`;
      const name = { newSubdivisionName: `[MAU] Khu Đua ${round % 2 ? "Lẻ" : round}` };
      const both = await Promise.all([
        e.add(typedAt(`D-${number}`, "D1", number, name), "LA"),
        e.add(typedAt(`Đua ${number}`, "toà D1", number, name), "X"),
      ]);
      expect(both.map((r) => r.status).sort(), `round ${round}`).toEqual([201, 409]);
      const after = await e.left();
      expect(
        { listings: after.listings - before.listings, waiting: after.waiting - before.waiting },
        "one place, two units",
      ).toEqual({ listings: 1, waiting: 1 });
    }
  });
});

// ---- E16 -------------------------------------------------------------------------------------------------------------

describe("AC-7 · an open unit is refused", () => {
  it("whoever keeps it, or nobody, the refusal says so and no listing is written; a free unit is taken", async () => {
    const e = await open("dang_mo");
    const at = (tower: string, number: string) => ({ upi: upiOf(CLOUD.slug, tower, number) });
    const lead = await e.listed(e.w.A, at("M1", "0101"), "TL");
    const mine = await e.listed(e.w.A, at("M1", "0102"), "LA");
    const nobody = await e.listed(e.w.A, at("M1", "0103"), null);
    const byPlace = await e.listed(e.w.A, { pending: e.standing }, "TL");
    // Two waiting units at one place: one of the project, free, and one with no project yet that is on offer.
    await e.waiting(e.w.A, "S1.05-1777", { building: "S1.05", unit: "1777", catalog: STAR.slug });
    const offered = await e.waiting(e.w.A, "MAU-X", { building: "S1.05", unit: "1777" });
    const beside = await e.listed(e.w.A, { pending: offered }, "TL");
    const CASES = [
      ["somebody else's", { unit: at("M1", "0101") }, lead, { name: "[Tên] TL", self: false }],
      ["the person's own", { unit: at("M1", "0102") }, mine, { name: "[Tên] LA", self: true }],
      ["nobody's", { unit: at("M1", "0103") }, nobody, null],
      [
        "a place typed by hand",
        typedAt("S1.05-1502", "S1.05", "1502", inStar),
        byPlace,
        { name: "[Tên] TL", self: false },
      ],
      [
        "one with no project yet, where another waiting unit stands",
        typedAt("MAU-X", "S1.05", "1777", inStar),
        beside,
        { name: "[Tên] TL", self: false },
      ],
    ] as const;
    const before = await e.left();
    const expectNoSecond = (status: number, left: unknown) =>
      expect({ status, left }, "a second open listing").toEqual({ status: 409, left: before });
    let ran = 0;
    for (const [what, body, listingId, keeper] of CASES) {
      const r = await e.add(body, "LA");
      expectNoSecond(r.status, await e.left());
      const said = (await r.json()) as Record<string, unknown>;
      expect(said, what).toMatchObject({ error: "conflict", listingId });
      expect(said["keeper"] ?? null, what).toEqual(keeper);
      ran += 1;
    }
    expect(() => expectNoSecond(201, { ...before, listings: before.listings + 1 })).toThrow(
      "a second open listing",
    );
    expect((await e.add({ unit: at("M1", "0104") }, "LA")).status).toBe(201);
    ran += 1;
    expect(ran).toBe(6);
  });

  it("who stands there by the unit with the typed code, its project and its listing: never a second one", async () => {
    const e = await open("bang_hai_can");
    type Standing = "nobody" | "a catalog unit" | "a waiting unit";
    /** Where the waiting unit with the typed code says it is; «itself» is the unit that stands there. */
    type Carrier = "no" | "itself" | "here" | "away" | "silent";
    type Of = "none" | "this" | "another";
    interface Case {
      standing: Standing;
      standingOpen: boolean;
      carrier: Carrier;
      of: Of;
      carrierOpen: boolean;
      carrierFirst: boolean;
    }
    const YES_NO = [false, true];
    const cases: Case[] = [];
    for (const standing of ["nobody", "a catalog unit", "a waiting unit"] as const)
      for (const standingOpen of standing === "nobody" ? [false] : YES_NO) {
        const base = { standing, standingOpen, carrierOpen: false, carrierFirst: false };
        cases.push({ ...base, carrier: "no", of: "none" });
        // One unit under two names never has two open listings: the database refuses the second.
        if (standing !== "nobody") cases.push({ ...base, carrier: "itself", of: "this" });
        if (standing === "a catalog unit" && !standingOpen)
          cases.push({ ...base, carrier: "itself", of: "this", carrierOpen: true });
        for (const carrier of ["here", "away", "silent"] as const)
          for (const of of ["none", "this", "another"] as const)
            for (const carrierOpen of YES_NO)
              for (const carrierFirst of standing === "a waiting unit" ? YES_NO : [false])
                cases.push({ ...base, carrier, of, carrierOpen, carrierFirst });
      }
    /**
     * Written from the rules, not from the door. The unit with the typed code is the unit meant while neither its project
     * nor its place says otherwise (AC-5): on offer, it refuses the add whoever stands there (AC-7), as the unit standing
     * there does. Two units of the project at one place are the person's to choose between.
     */
    const wanted = (c: Case): string => {
      const meant =
        c.carrier === "itself" || (["here", "silent"].includes(c.carrier) && c.of !== "another");
      if (c.standing === "nobody") {
        if (c.carrier === "no") return "201 a new unit";
        if (c.of === "another") return "400 project-other";
        if (!meant) return "400 taken";
        return c.carrierOpen ? "409 the unit of the code" : "201 the unit of the code";
      }
      if (c.carrier === "here" && c.of === "this") return "400 place-several";
      if (meant && c.carrierOpen) return "409 the unit of the code";
      return c.standingOpen ? "409 the unit there" : "201 the unit there";
    };
    const letters = (n: number) =>
      [...String(n)].map((d) => String.fromCharCode(97 + Number(d))).join("");
    const got: Record<string, string> = {};
    const want: Record<string, string> = {};
    let number = 0;
    for (const c of cases) {
      number += 1;
      const tower = `Q${number}`;
      const code = `Căn quen ${letters(number)}`;
      const name = JSON.stringify(c);
      let there: { upi: string } | { pending: string } | null = null;
      let carrier: string | null = null;
      const makeCarrier = async () => {
        if (c.carrier === "no" || c.carrier === "itself") return;
        const at = { here: [tower, "01"], away: [tower, "02"], silent: [] }[c.carrier];
        carrier = await e.waiting(e.w.A, code, {
          ...(at[0] ? { building: at[0], unit: at[1]! } : {}),
          ...(c.of === "none" ? {} : { catalog: c.of === "this" ? STAR.slug : ISLE.slug }),
        });
      };
      if (c.carrierFirst) await makeCarrier();
      if (c.standing === "a catalog unit") {
        const upi = await unitIn(e, STAR.slug, `${tower}-01`, { row: tower, number: "01" });
        there = { upi };
        if (c.carrier === "itself") {
          const { rows } = await e.w.db.owner.query<{ unit_key: string }>(
            "select unit_key from catalog_units where upi = $1",
            [upi],
          );
          carrier = await e.waiting(e.w.A, code, {
            catalog: STAR.slug,
            unitKey: rows[0]!.unit_key,
          });
        }
      } else if (c.standing === "a waiting unit") {
        const id = await e.waiting(e.w.A, c.carrier === "itself" ? code : `${tower}-01`, {
          building: tower,
          unit: "01",
          catalog: STAR.slug,
        });
        there = { pending: id };
      }
      if (!c.carrierFirst) await makeCarrier();
      const openThere = c.standingOpen ? await e.listed(e.w.A, there!, "TL") : null;
      const openCarrier = c.carrierOpen ? await e.listed(e.w.A, { pending: carrier! }, "TL") : null;
      const before = await e.left();
      const r = await e.add(typedAt(code, tower, "01", inStar), "LA");
      const body = (await r.json()) as Record<string, unknown>;
      const after = await e.left();
      const wrote = after.listings - before.listings;
      expect([name, wrote], "the answer does not say what was written").toEqual([
        name,
        r.status === 201 ? 1 : 0,
      ]);
      const on = async () => {
        const { rows } = await e.w.db.owner.query<{ upi: string | null; pending: string | null }>(
          `select (select upi from listing_units where listing_id = $1) as upi,
                  (select pending_unit_id::text from listing_pending_units where listing_id = $1) as pending`,
          [body["id"]],
        );
        const { upi, pending } = rows[0]!;
        if (there && ("upi" in there ? there.upi === upi : there.pending === pending))
          return "the unit there";
        return pending !== null && pending === carrier ? "the unit of the code" : "a new unit";
      };
      const said =
        r.status === 201
          ? await on()
          : r.status === 409
            ? body["listingId"] === openCarrier
              ? "the unit of the code"
              : body["listingId"] === openThere
                ? "the unit there"
                : "no listing of these"
            : String(body["why"]);
      got[name] = `${r.status} ${said}`;
      want[name] = wanted(c);
      // A refusal leaves the unit of the code as it was: it takes no project by the way.
      if (carrier && r.status !== 201) {
        const kept = await e.count(
          "company_pending_units where id = $1::uuid and subdivision_key is not distinct from $2",
          [carrier, { none: null, this: STAR.slug, another: ISLE.slug }[c.of]],
        );
        expect([name, kept], "a refused add changed a unit").toEqual([name, 1]);
      }
    }
    const written = cases.filter((c) => {
      const [is, should] = [got[JSON.stringify(c)]!, want[JSON.stringify(c)]!];
      return is.startsWith("201") && should.startsWith("409");
    });
    expect(written, "a second open listing").toEqual([]);
    expect(got).toEqual(want);
    expect(Object.keys(got)).toHaveLength(136);
  }, 240_000);
});

// ---- E9 --------------------------------------------------------------------------------------------------------------

describe("AC-9 · who may search, and what never comes", () => {
  it("four roles by two doors: all four find, two add", async () => {
    const e = await open("vai");
    let ran = 0;
    for (const [who, added] of [
      ["LA", 201],
      ["TL", 201],
      ["BA", 403],
      ["CA", 403],
    ] as const) {
      expect((await e.ask({ text: "m1" }, who)).status, `${who} searches`).toBe(200);
      const unit = { upi: upiOf(CLOUD.slug, "M2", `010${ran / 2 + 1}`) };
      // A team lead adds for a list agent it chooses.
      const body = { unit, ...(who === "TL" ? { listAgentUserId: e.w.id.LA } : {}) };
      expect((await e.add(body, who)).status, `${who} adds`).toBe(added);
      ran += 2;
    }
    expect(ran).toBe(8);
  });

  it("company A finds its four own things in every form of the question; company B never does", async () => {
    const e = await open("hai_san");
    const listing = await e.listed(e.w.A, { upi: upiOf(STAR.slug, "S1.05", "0701") }, "LA");
    // «LK09» is a tower no catalog has: only A's waiting unit names it.
    const mine = [
      ...[e.standing, e.inMade, e.made, MADE, OWN_CODE, listing],
      ...["[Tên] LA", "Căn góc", "LK09"],
    ];
    const QUESTIONS: readonly [Record<string, string>, seen: string[]][] = [
      [{ code: "LK09-03" }, [e.inMade, MADE]],
      // The unit itself is the shared catalog's: that B gets none for A's code is the check under the table.
      [{ code: OWN_CODE }, [upiOf(ISLE.slug, "LK01", "05")]],
      [{ text: "khu san" }, [e.made, e.inMade]],
      [{ text: "s1.05" }, [e.standing, listing, "[Tên] LA"]],
      [{ project: `company:${e.made}` }, ["LK09"]],
      [{ project: `company:${e.made}`, building: "LK09" }, [e.inMade]],
      [{ project: `catalog:${STAR.slug}`, building: "S1.05" }, [e.standing, listing, "[Tên] LA"]],
    ];
    /** The answer without what the question itself said. */
    const answered = (body: unknown): string => {
      const { code: _code, text: _text, ...rest } = body as Record<string, unknown>;
      return JSON.stringify(rest);
    };
    const expectUnseen = (body: unknown, question: string) => {
      const seen = mine.filter((thing) => answered(body).includes(thing));
      expect(seen, `another company is seen: ${question}`).toEqual([]);
    };
    const expectNoUnit = (r: UnitSearch) =>
      expect(
        [...r.units, ...r.near, ...(r.lowRise ?? [])],
        "another company's code answers",
      ).toEqual([]);
    let caught = 0;
    for (const [question, things] of QUESTIONS) {
      const a = await e.found(question);
      for (const thing of things) expect(answered(a), JSON.stringify(question)).toContain(thing);
      const b = await e.found(question, "Y", e.w.B);
      expectUnseen(b, JSON.stringify(question));
      // By a code of A's own nothing answers B, not even the shared unit A calls so.
      if (question["code"]) {
        expectNoUnit(b as UnitSearch);
        expect(() => expectNoUnit(a as UnitSearch)).toThrow("another company's code answers");
      }
      // The check can fail, for every question: A's own answer, handed to B, is caught by one of the two.
      expect(() => {
        expectUnseen(a, "a leak");
        if (question["code"]) expectNoUnit(a as UnitSearch);
      }, JSON.stringify(question)).toThrow(/another company('s code answers| is seen)/);
      caught += 1;
    }
    expect(caught).toBe(7);
    // The shared catalog is still there for B.
    expect((await e.found<PlaceSearch>({ text: "s1.06" }, "Y", e.w.B)).units).toHaveLength(1);
  });

  it("no session, an empty text, one too long, two questions at once and no project are refused; an unknown project is empty", async () => {
    const e = await open("tu_choi");
    expect((await e.ask({ text: "sao" }, null)).status).toBe(401);
    // The add door says no as clearly, and leaves nothing behind.
    const before = await e.left();
    const free = { unit: { upi: upiOf(CLOUD.slug, "M1", "0101") } };
    expect((await e.add(free, null)).status).toBe(401);
    for (const [body, why] of [
      [typedAt("S9-0101", "S9", "0101", { subdivisionKey: "khong-co" }), "project-unknown"],
      [
        typedAt("S9-0101", "S9", "0101", { pendingSubdivisionId: crypto.randomUUID() }),
        "project-unknown",
      ],
      [{ unit: { code: " " } }, undefined],
      [{ unit: { code: "x".repeat(81) } }, undefined],
    ] as const) {
      const r = await e.add(body, "LA");
      expect(r.status, JSON.stringify(body)).toBe(400);
      expect(((await r.json()) as { why?: string }).why, JSON.stringify(body)).toBe(why);
    }
    expect(await e.left()).toEqual(before);
    for (const question of [
      {},
      { text: " " },
      { text: "x".repeat(81) },
      { code: "S1.05-0701", text: "sao" },
      { building: "S1.05" },
      { project: "nonsense" },
      { project: "company:not-an-id" },
      { project: `catalog:${STAR.slug}`, text: "sao" },
    ] as Record<string, string>[])
      expect((await e.ask(question)).status, JSON.stringify(question)).toBe(400);
    expect(await e.found({ project: "catalog:khong-co" })).toEqual({ buildings: [] });
    expect(await e.found({ project: `company:${crypto.randomUUID()}`, building: "S1.05" })).toEqual(
      { units: [], keepers: {} },
    );
  });

  it("an answer has its written keys and no other: no phone, no floor price", async () => {
    const e = await open("khoa");
    await e.listed(e.w.A, { upi: upiOf(STAR.slug, "S1.05", "0701") }, "LA");
    const keys = (o: object) => Object.keys(o).sort();
    const words = await e.found<PlaceSearch>({ text: "s1.05 sao" });
    expect(keys(words)).toEqual(["buildings", "keepers", "more", "projects", "text", "units"]);
    const steps = await e.found<PlaceUnits>({ project: `catalog:${STAR.slug}`, building: "S1.05" });
    expect(keys(steps)).toEqual(["keepers", "units"]);
    expect(keys(await e.found({ project: `catalog:${STAR.slug}` }))).toEqual(["buildings"]);
    // By a code: one unit, one that needs its project, and a near one. The code itself may be said of a near unit.
    const byCode = await Promise.all(
      ["Căn góc", "LK01-05", "Căn gócx"].map((code) => e.found<UnitSearch>({ code })),
    );
    for (const r of byCode)
      expect(
        keys(r).filter((k) => !["code", "keepers", "lowRise", "near", "units"].includes(k)),
        "a field nobody wrote down",
      ).toEqual([]);
    const coded = byCode.flatMap((r) => [...r.units, ...(r.lowRise ?? [])]);
    expect(byCode.map((r) => [r.units.length, r.lowRise?.length ?? 0, r.near.length])).toEqual([
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ]);
    const near = byCode.flatMap((r) => r.near);
    expect(Object.values(words.keepers).map(keys)).toEqual([["name", "self"]]);
    const UNIT = [
      "buildingName",
      "complexName",
      "kind",
      "openListingId",
      "propertySubType",
      "propertyType",
      "subdivisionName",
      "unitKey",
      "unitNumber",
      "upi",
    ];
    const WAITS = ["buildingText", "kind", "pendingId", "project", "rawCode", "unitText"];
    for (const u of [...words.units, ...steps.units, ...coded, ...near]) {
      const known = [...(u.kind === "unit" ? UNIT : [...WAITS, "propertySubType"]), "code"];
      expect(
        keys(u).filter((k) => !known.includes(k)),
        "a field nobody wrote down",
      ).toEqual([]);
    }
  });
});
