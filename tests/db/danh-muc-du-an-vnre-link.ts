// The cases of row DT-11 about joining a company's own project to the catalog and taking that back. They are registered
// by danh-muc-du-an-vnre.db.test.ts, the file every measure of the row runs, and live here to keep that file short.
import { describe, expect, it } from "vitest";

import { linkProject, unlinkProject } from "@/modules/company-config/project-link";
import { projectNameKey } from "@/modules/company-config/project-names";
import { readPendingProjects } from "@/modules/company-config/projects";
import { lookupManyInCompany, matchPendingUnits } from "@/modules/company-config/store";
import { withCompany } from "@/modules/identity/with-company";

import { ROLE_OF, type Person } from "./bang-quyen-world";
import { doors, type World } from "./danh-muc-du-an-vnre-world";

const SONG = "[MAU] Sông Xanh";
const HO = "[MAU] Hồ Tây";
/** The company's own name, which no catalog project has. */
const OWN = "[MAU] Khu Đất Mẫu";

export const catalogProject = (w: World, slug: string, name: string) =>
  w.db.owner.query("insert into catalog_nodes (slug, node_type, name) values ($1, 'project', $2)", [
    slug,
    name,
  ]);

/** Catalog units of one project, one for each code, each found by its original code. */
export async function catalogUnits(
  w: World,
  slug: string,
  codes: readonly string[],
): Promise<void> {
  const { rows } = await w.db.owner.query<{ n: number }>(
    "select count(*)::int as n from catalog_buildings",
  );
  const building = `bld_${String(rows[0]!.n + 1).padStart(26, "0")}`;
  await w.db.owner.query(
    "insert into catalog_buildings (building_key, subdivision_key, building_name, upi) values ($1, $2, 'MAU', $3)",
    [building, slug, `MAU-${building}`],
  );
  for (const [i, code] of codes.entries()) {
    const unit = `unt_${building.slice(-13)}${String(i + 1).padStart(13, "0")}`;
    await w.db.owner.query(
      `insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number,
                                  property_type, property_sub_type)
       values ($1, $2, $3, $4, 'MAU', $5, 'Residential', $6)`,
      [
        unit,
        `UPI-${slug}-${code}`,
        slug,
        building,
        code,
        code.startsWith("LK") ? "Townhouse" : "Condominium",
      ],
    );
    await w.db.owner.query(
      "insert into catalog_aliases (object_key, kind, value, source) values ($1, 'ma_goc', $2, 'mau')",
      [unit, `${slug}/${code}`],
    );
  }
}

/** A project the company made, as the project field writes it. */
export async function companyProject(w: World, company: string, name: string): Promise<string> {
  const { rows } = await w.db.owner.query<{ id: string }>(
    "insert into company_pending_subdivisions (company_id, name, name_key) values ($1, $2, $3) returning id::text",
    [company, name, projectNameKey(name)],
  );
  return rows[0]!.id;
}

/** `count` waiting units of a project the company made, with the codes `<prefix>-0001` and on. */
const waitingUnits = (w: World, company: string, project: string, prefix: string, count: number) =>
  w.db.owner.query(
    `insert into company_pending_units (company_id, raw_code, pending_subdivision_id)
     select $1, $3 || '-' || lpad(i::text, 4, '0'), $2 from generate_series(1, $4::int) i`,
    [company, project, prefix, count],
  );

export const as =
  (w: World, who: Person, company: string) =>
  <T>(fn: Parameters<typeof withCompany<T>>[2]) =>
    withCompany(w.pool, { userId: w.id[who], companyId: company }, fn);
export const link = (w: World, id: string, slug: string, who: Person = "LA", company = w.A) =>
  linkProject(as(w, who, company), id, slug);
export const unlink = (w: World, id: string, who: Person = "LA", company = w.A) =>
  unlinkProject(as(w, who, company), id);

interface Unit {
  code: string;
  slug: string | null;
  own: string | null;
  via: string | null;
  matched: boolean;
}
export async function units(w: World, company: string, codes?: readonly string[]): Promise<Unit[]> {
  const { rows } = await w.db.owner.query<Unit>(
    `select raw_code as code, subdivision_key as slug, pending_subdivision_id::text as own,
            via_pending_subdivision_id::text as via, unit_key is not null as matched
       from company_pending_units
      where company_id = $1 and ($2::text[] is null or raw_code = any ($2)) order by raw_code`,
    [company, codes ?? null],
  );
  return rows;
}
const hash = async (w: World, sql: string, args: unknown[] = []): Promise<string> =>
  (
    await w.db.owner.query<{ h: string }>(
      `select md5(coalesce(string_agg(r::text, chr(10) order by r::text), '')) as h from (${sql}) r`,
      args,
    )
  ).rows[0]!.h;
const unitsHash = (w: World, company: string) =>
  hash(w, "select * from company_pending_units where company_id = $1", [company]);
/** Price, status and keeper of every listing. */
const listingsHash = (w: World) =>
  hash(w, "select id, list_price, standard_status, list_agent_user_id from listings");
/** Every catalog unit with more than one open listing of a company, on the unit itself or on a matched waiting unit. */
export const offeredTwice = async (w: World): Promise<string[]> =>
  (
    await w.db.owner.query<{ upi: string }>(
      `select upi from (
         select company_id, upi from listing_units where open
         union all
         select l.company_id, c.upi from listing_pending_units l
           join company_pending_units p on p.id = l.pending_unit_id
           join catalog_units c on c.unit_key = p.unit_key where l.open) o
        group by company_id, upi having count(*) > 1`,
    )
  ).rows.map((r) => r.upi);

// ---- presses that meet: each is also run with its lock taken out (danh-muc-du-an-vnre-pha.ts) -----------------------

/** Two people link one project to two catalog projects. */
export async function twoLinks(w: World): Promise<void> {
  await catalogProject(w, "mau-song", SONG);
  await catalogProject(w, "mau-ho", HO);
  const names: Record<string, string> = { "mau-song": SONG, "mau-ho": HO };
  for (let round = 1; round <= 20; round += 1) {
    const own = await companyProject(w, w.A, `${OWN} ${round}`);
    await waitingUnits(w, w.A, own, `V${round}`, 3);
    const both = await Promise.all([link(w, own, "mau-song"), link(w, own, "mau-ho", "CA")]);
    const won = both.filter((r) => "moved" in r);
    expect(won, "one project linked twice").toHaveLength(1);
    const of = await units(
      w,
      w.A,
      [1, 2, 3].map((i) => `V${round}-000${i}`),
    );
    const slug = of[0]!.slug!;
    expect(of.map((u) => u.slug)).toEqual([slug, slug, slug]);
    expect(both.find((r) => "problem" in r)).toEqual({ problem: "linked", to: names[slug] });
  }
}

/** A colleague adds a unit by the old name while the project is linked. */
export async function addedByOldName(w: World): Promise<void> {
  await catalogProject(w, "mau-song", SONG);
  const colleague = doors(w, "TL", w.A);
  await colleague.search("");
  for (let round = 1; round <= 20; round += 1) {
    const name = `${OWN} ${round}`;
    const own = await companyProject(w, w.A, name);
    await waitingUnits(w, w.A, own, `L${round}`, 2);
    const [linked, added] = await Promise.all([
      link(w, own, "mau-song"),
      colleague.add({ code: `MOI-${round}`, project: { newSubdivisionName: name } }),
    ]);
    expect(linked).toHaveProperty("moved");
    expect(added.status, JSON.stringify(added.body)).toBe(201);
    expect(await units(w, w.A, [`MOI-${round}`]), "a unit was left in a linked project").toEqual([
      { code: `MOI-${round}`, slug: "mau-song", own: null, via: own, matched: false },
    ]);
  }
}

export function linkCases(open: () => Promise<World>): void {
  describe("AC-5 · link once", () => {
    it("moves the 2,000 live units of the project and no other, and matches the ones the catalog has", async () => {
      const w = await open();
      await catalogProject(w, "mau-song", SONG);
      await catalogUnits(w, "mau-song", ["M-0001", "M-0002", "M-0004"]);
      const own = await companyProject(w, w.A, OWN);
      const other = await companyProject(w, w.A, "[MAU] Khu Khác");
      await waitingUnits(w, w.A, own, "M", 1_999);
      // A second spelling of M-0004: both reach one catalog unit.
      await waitingUnits(w, w.A, own, "m", 4);
      await w.db.owner.query(
        "delete from company_pending_units where raw_code in ('m-0001', 'm-0002', 'm-0003')",
      );
      await waitingUnits(w, w.A, own, "NGUNG", 3);
      await w.db.owner.query(
        "update company_pending_units set retired_at = now() where raw_code like 'NGUNG-%'",
      );
      await waitingUnits(w, w.A, other, "KHAC", 5);
      // M-0002 of the catalog is on offer already, by another listing.
      const a = doors(w, "LA", w.A);
      await w.db.owner.query(
        "update company_pending_units set retired_at = now() where raw_code = 'M-0002'",
      );
      const offered = await a.add({ code: "M-0002", project: { subdivisionKey: "mau-song" } });
      expect(offered.status, JSON.stringify(offered.body)).toBe(201);
      await w.db.owner.query(
        "update company_pending_units set retired_at = null where raw_code = 'M-0002'",
      );
      const rest = (all: Unit[]) => all.filter((u) => /^(NGUNG|KHAC)-/.test(u.code));
      const before = rest(await units(w, w.A));
      expect(before).toHaveLength(8);

      expect(await link(w, own, "mau-song")).toEqual({ moved: 2_000, matched: 2, heldBack: 2 });

      const after = await units(w, w.A);
      expect(rest(after)).toEqual(before);
      const moved = after.filter((u) => u.slug === "mau-song");
      expect(moved).toHaveLength(2_000);
      expect(moved.every((u) => u.via === own && u.own === null)).toBe(true);
      const matched = moved.filter((u) => u.matched).map((u) => u.code);
      expect(matched).toContain("M-0001");
      expect(matched, "two open listings on one unit").not.toContain("M-0002");
      expect(matched.filter((c) => c.toUpperCase() === "M-0004")).toHaveLength(1);
      expect(await offeredTwice(w), "two open listings on one unit").toEqual([]);
    });

    it("holds back a unit whose catalog unit is on offer, at «assign» as well", async () => {
      const w = await open();
      await catalogProject(w, "mau-song", SONG);
      // A low-rise code: the one form whose waiting unit an import looks up and matches again.
      const a = doors(w, "LA", w.A);
      const own = { newSubdivisionName: OWN };
      expect((await a.add({ code: "LK05-01", project: own })).status).toBe(201);
      await catalogUnits(w, "mau-song", ["LK05-01"]);
      const [waiting] = (
        await w.db.owner.query<{ id: string }>("select id::text from company_pending_units")
      ).rows;
      await w.db.owner.query("update company_pending_units set raw_code = 'TAM'");
      const direct = await a.add({ code: "LK05-01", project: { subdivisionKey: "mau-song" } });
      expect(direct.status, JSON.stringify(direct.body)).toBe(201);
      await w.db.owner.query("update company_pending_units set raw_code = 'LK05-01'");

      const r = await a.assign({ ids: [waiting!.id], subdivisionKey: "mau-song" });
      expect(r.status, JSON.stringify(r.body)).toBe(200);
      expect(await offeredTwice(w), "two open listings on one unit").toEqual([]);
      const still = [{ slug: "mau-song", via: null, matched: false }];
      expect(await units(w, w.A)).toMatchObject(still);
      // The button and an import that brings the code again leave it waiting too.
      await as(w, "LA", w.A)((c) => matchPendingUnits((fn) => fn(c)));
      await as(w, "LA", w.A)((c) => lookupManyInCompany((fn) => fn(c), ["LK05-01"]));
      expect(await offeredTwice(w), "two open listings on one unit").toEqual([]);
      expect(await units(w, w.A)).toMatchObject(still);
    });

    it("changes nothing when it breaks after the units moved", async () => {
      const w = await open();
      await catalogProject(w, "mau-song", SONG);
      await catalogUnits(w, "mau-song", ["M-0001"]);
      const own = await companyProject(w, w.A, OWN);
      await waitingUnits(w, w.A, own, "M", 30);
      const before = await unitsHash(w, w.A);
      await w.db.owner.query(`
        create function app.mau_hong() returns trigger language plpgsql as $f$
          begin raise exception 'mau-hong'; end $f$;
        create trigger mau_hong before update on company_pending_units
          for each row when (new.unit_key is not null) execute function app.mau_hong()`);
      await expect(link(w, own, "mau-song")).rejects.toThrow("mau-hong");
      expect(await unitsHash(w, w.A)).toBe(before);
      const { rows } = await w.db.owner.query(
        "select 1 from company_pending_subdivisions where subdivision_key is not null",
      );
      expect(rows).toHaveLength(0);
    });

    it("gives one link when two people link one project at once, and tells the second where", async () =>
      twoLinks(await open()));

    it("a unit a colleague adds by the old name at that moment ends in the catalog project", async () =>
      addedByOldName(await open()));

    it("moves nothing until a person links, and only to a project of the catalog", async () => {
      const w = await open();
      const own = await companyProject(w, w.A, SONG);
      await waitingUnits(w, w.A, own, "M", 3);
      const listed = { id: own, name: SONG, units: 3, sameNameInCatalog: false };
      expect(await as(w, "LA", w.A)(readPendingProjects)).toEqual([listed]);
      const before = await unitsHash(w, w.A);
      await catalogProject(w, "mau-song", SONG);
      await w.db.owner.query(
        "insert into catalog_nodes (slug, node_type, name, subdivision_slug) values ('mau-phan-khu', 'complex', '[MAU] Phân khu', 'mau-song')",
      );
      await doors(w, "LA", w.A).search(SONG);
      expect(await unitsHash(w, w.A), "units moved without a person").toBe(before);
      for (const key of ["mau-phan-khu", "mau-khong-co"])
        expect(await link(w, own, key)).toEqual({ problem: "project-unknown" });
      const nobody = "00000000-0000-4000-8000-000000000000";
      expect(await link(w, nobody, "mau-song")).toEqual({ problem: "not-found" });
      expect(await unitsHash(w, w.A), "units moved without a person").toBe(before);
      expect(await as(w, "LA", w.A)(readPendingProjects)).toEqual([
        { ...listed, sameNameInCatalog: true },
      ]);
    });
  });

  describe("AC-6 · the company's own name", () => {
    it("leads to the linked project in every spelling, also when the catalog has another of that name", async () => {
      const w = await open();
      await catalogProject(w, "mau-song", SONG);
      const own = await companyProject(w, w.A, OWN);
      await waitingUnits(w, w.A, own, "M", 1);
      expect(await link(w, own, "mau-song")).toMatchObject({ moved: 1 });
      const a = doors(w, "LA", w.A);
      const row = {
        source: "company",
        pendingSubdivisionId: own,
        name: OWN,
        linkedTo: { subdivisionKey: "mau-song", name: SONG },
      };
      const spellings = [OWN, "[mau] khu dat mau", "[MAU] KHU ĐẤT MẪU", "  [MAU]  Khu Đất  mẫu "];
      const add = async (who: ReturnType<typeof doors>, code: string, project: unknown) => {
        const r = await who.add({ code, project });
        expect(r.status, JSON.stringify(r.body)).toBe(201);
      };
      for (const [i, name] of spellings.entries()) {
        expect((await a.search(name)).exact, name).toEqual([row]);
        await add(a, `T-${i}`, { newSubdivisionName: name });
      }

      // The catalog gets another project of exactly this name: the search shows both, the name still means the link.
      await catalogProject(w, "mau-trung", OWN);
      const both = await a.search(OWN);
      expect(both.exact).toEqual([
        { source: "catalog", subdivisionKey: "mau-trung", name: OWN },
        row,
      ]);
      await add(a, "T-4", { newSubdivisionName: OWN });
      await add(a, "T-5", { pendingSubdivisionId: own });
      const came = await units(w, w.A, ["T-0", "T-1", "T-2", "T-3", "T-4", "T-5"]);
      expect(
        came.map((u) => u.slug),
        "the own name went to another project",
      ).toEqual(came.map(() => "mau-song"));
      expect(came.map((u) => u.via)).toEqual(came.map(() => own));
      // The key itself is a person choosing that project: no mark.
      await add(a, "T-6", { subdivisionKey: "mau-song" });
      expect(await units(w, w.A, ["T-6"])).toMatchObject([{ slug: "mau-song", via: null }]);
      const { rows } = await w.db.owner.query("select 1 from company_pending_subdivisions");
      expect(rows, "a second project of the company for one name").toHaveLength(1);

      const b = doors(w, "Y", w.B);
      expect((await b.search(OWN)).exact, "another company name was read").toEqual([both.exact[0]]);
      await add(b, "T-0", { newSubdivisionName: OWN });
      expect(await units(w, w.B), "another company name was read").toMatchObject([
        { slug: "mau-trung", via: null },
      ]);
    });

    it("shows one row when the company's name is the linked project's name", async () => {
      const w = await open();
      await catalogProject(w, "mau-song", SONG);
      const own = await companyProject(w, w.A, SONG);
      await link(w, own, "mau-song");
      expect((await doors(w, "LA", w.A).search(SONG)).found).toEqual([
        { source: "catalog", subdivisionKey: "mau-song", name: SONG },
      ]);
    });

    it("leads back to the company's project once the link is taken back, however many the catalog has", async () => {
      const w = await open();
      await catalogProject(w, "mau-dich", HO);
      const a = doors(w, "LA", w.A);
      const own = await companyProject(w, w.A, OWN);
      await link(w, own, "mau-dich");
      expect(await unlink(w, own)).toEqual({ returned: 0, stayed: 0 });
      for (const same of [0, 1, 2]) {
        if (same) await catalogProject(w, `mau-trung-${same}`, OWN);
        const { exact } = await a.search(OWN);
        expect(exact).toHaveLength(same + 1);
        expect(exact).toContainEqual({ source: "company", pendingSubdivisionId: own, name: OWN });
        for (const [i, project] of [
          { newSubdivisionName: OWN },
          { pendingSubdivisionId: own },
        ].entries()) {
          const code = `G-${same}${i}`;
          const r = await a.add({ code, project });
          expect(r.status, JSON.stringify(r.body)).toBe(201);
          expect(await units(w, w.A, [code]), "a new unit went back to the wrong project").toEqual([
            { code, slug: null, own, via: null, matched: false },
          ]);
        }
      }
      // A waiting unit of the company's project is not in the catalog's of the same name: nobody joined the two again.
      await waitingUnits(w, w.A, own, "R", 1);
      const other = await a.add({ code: "R-0001", project: { subdivisionKey: "mau-trung-1" } });
      expect(other.status, "a project taken back counted as the catalog's of its name").not.toBe(
        201,
      );
      expect(JSON.stringify(other.body)).toContain(OWN);
    });

    it("a project never linked gives way to the catalog's of the same name, as before", async () => {
      const w = await open();
      const own = await companyProject(w, w.A, SONG);
      await waitingUnits(w, w.A, own, "M", 1);
      await catalogProject(w, "mau-song", SONG);
      expect((await doors(w, "LA", w.A).search(SONG)).found).toEqual([
        { source: "catalog", subdivisionKey: "mau-song", name: SONG },
      ]);
    });
  });

  describe("AC-7 · take a link back", () => {
    it("returns what came through the link and nothing else, and no listing changes", async () => {
      const w = await open();
      await catalogProject(w, "mau-song", SONG);
      await catalogProject(w, "mau-ho", HO);
      const a = doors(w, "LA", w.A);
      const add = async (code: string, project: unknown) => {
        const r = await a.add({ code, project });
        expect(r.status, JSON.stringify(r.body)).toBe(201);
      };
      const byName = { newSubdivisionName: OWN };
      for (const code of ["CHO", "KHOP", "CHUYEN", "DOI"]) await add(code, byName);
      // The catalog gets its units later, as it does in life: a code it has already is refused outside its project.
      await catalogUnits(w, "mau-song", ["KHOP", "CHUYEN", "THANG"]);
      const own = (
        await w.db.owner.query<{ id: string }>("select id::text from company_pending_subdivisions")
      ).rows[0]!.id;
      expect(await unlink(w, own)).toEqual({ problem: "not-linked" });

      expect(await link(w, own, "mau-song")).toEqual({ moved: 4, matched: 2, heldBack: 0 });
      await add("SAU", byName);
      await add("THANG", byName);
      await add("RIENG", { subdivisionKey: "mau-song" });
      const idOf = async (code: string) =>
        (
          await w.db.owner.query<{ id: string }>(
            "select id::text from company_pending_units where raw_code = $1",
            [code],
          )
        ).rows[0]!.id;
      const r = await a.assign({ ids: [await idOf("DOI")], subdivisionKey: "mau-ho" });
      expect(r.status).toBe(200);
      await w.db.owner.query(
        `with m as (update listing_pending_units set open = false, moved_at = now()
                     where pending_unit_id = $1 returning listing_id, company_id)
         insert into listing_units (listing_id, company_id, upi, open)
         select listing_id, company_id, 'UPI-mau-song-CHUYEN', true from m`,
        [await idOf("CHUYEN")],
      );
      const stay = ["CHUYEN", "DOI", "RIENG"];
      const [listings, stayed, direct] = [
        await listingsHash(w),
        await units(w, w.A, stay),
        await hash(w, "select * from listing_units"),
      ];
      expect(await units(w, w.A, ["THANG"]), "the catalog unit itself was meant").toEqual([]);

      const counts = await unlink(w, own);

      const back = await units(w, w.A, ["CHO", "KHOP", "SAU"]);
      expect(
        back.every((u) => !u.matched),
        "a unit stayed matched after the link was taken back",
      ).toBe(true);
      expect(back.map((u) => [u.code, u.slug, u.own, u.via])).toEqual(
        ["CHO", "KHOP", "SAU"].map((code) => [code, null, own, null]),
      );
      expect(await units(w, w.A, stay), "a unit that never came through the link moved").toEqual(
        stayed,
      );
      expect(counts).toEqual({ returned: 3, stayed: 1 });
      expect(await hash(w, "select * from listing_units")).toBe(direct);
      expect(await listingsHash(w)).toBe(listings);

      expect(await unlink(w, own)).toEqual({ problem: "not-linked" });
      expect(await link(w, own, "mau-ho")).toMatchObject({ moved: 3 });
      expect(await unlink(w, own)).toEqual({ returned: 3, stayed: 0 });
    });
  });

  describe("AC-8 · roles and two companies", () => {
    it("three roles link and take back, a BuyerAgent only reads, over HTTP and in the database", async () => {
      const w = await open();
      await catalogProject(w, "mau-song", SONG);
      const may: Record<string, number> = { LA: 200, TL: 200, CA: 200, BA: 403 };
      for (const who of ["LA", "TL", "CA", "BA"] as const) {
        const own = await companyProject(w, w.A, `${OWN} ${who}`);
        await waitingUnits(w, w.A, own, who, 2);
        const before = await unitsHash(w, w.A);
        const door = doors(w, who, w.A);
        const linked = await door.link(own, "mau-song");
        expect(linked.status, `${ROLE_OF[who]} linked a project: ${linked.status}`).toBe(may[who]);
        if (who !== "BA") {
          expect(linked.body).toEqual({ moved: 2, matched: 0, heldBack: 0 });
          const again = await door.link(own, "mau-song");
          expect([again.status, again.body]).toEqual([409, { error: "linked", to: SONG }]);
        } else {
          // The database refuses by itself too, and what a BuyerAgent may read stays readable.
          expect(await link(w, own, "mau-song", "BA")).toEqual({ problem: "not-found" });
          expect(await as(w, "BA", w.A)(readPendingProjects)).toContainEqual({
            id: own,
            name: `${OWN} BA`,
            units: 2,
            sameNameInCatalog: false,
          });
        }
        const back = await door.unlink(own);
        expect(back.status, `${ROLE_OF[who]} took a link back: ${back.status}`).toBe(may[who]);
        if (who === "BA") expect(await unitsHash(w, w.A)).toBe(before);
      }
    });

    it("the doors refuse what is not a project or not a choice", async () => {
      const w = await open();
      const own = await companyProject(w, w.A, OWN);
      const a = doors(w, "LA", w.A);
      const answers = [
        await a.link("khong-phai-ma", "mau-song"),
        await a.link(own, ""),
        await a.link(own, 7),
        await a.link(own, "mau-khong-co"),
        await a.unlink("khong-phai-ma"),
        await a.unlink(own),
      ];
      expect(answers.map((r) => [r.status, r.body["error"]])).toEqual([
        [404, "not-found"],
        [400, "bad-request"],
        [400, "bad-request"],
        [422, "project-unknown"],
        [404, "not-found"],
        [409, "not-linked"],
      ]);
    });

    it("company B neither links nor takes back a project of A, and sees nothing of A's link", async () => {
      const w = await open();
      await catalogProject(w, "mau-song", SONG);
      const own = await companyProject(w, w.A, OWN);
      await waitingUnits(w, w.A, own, "M", 3);
      const ofB = await companyProject(w, w.B, OWN);
      await waitingUnits(w, w.B, ofB, "M", 3);
      const b = doors(w, "Y", w.B);
      const seen = async () => [await unitsHash(w, w.B), await b.search("[MAU]")];
      const [before, untouched] = [await seen(), await unitsHash(w, w.A)];
      const wrong = "company B changed a project of company A";
      expect(await link(w, own, "mau-song", "Y", w.B), wrong).toEqual({ problem: "not-found" });
      expect(await unitsHash(w, w.A), wrong).toBe(untouched);
      expect(await link(w, own, "mau-song")).toMatchObject({ moved: 3 });
      expect(await unlink(w, own, "Y", w.B), wrong).toEqual({ problem: "not-found" });
      expect(
        (await units(w, w.A)).map((u) => u.slug),
        wrong,
      ).toEqual([1, 2, 3].map(() => "mau-song"));
      expect(await seen()).toEqual(before);
    });
  });
}
