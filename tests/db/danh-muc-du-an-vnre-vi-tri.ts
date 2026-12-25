// The cases of row DT-11 about finding a unit by its place (row DT-6, unit-place-read.ts): the search by place follows the
// same two rules as the add door. Which catalog projects a company may choose (AC-3), and where a project the company made
// leads, also after its link was taken back (AC-7). Registered by danh-muc-du-an-vnre.db.test.ts, under the names its
// measures ask for.
import { describe, expect, it } from "vitest";

import { placesOf, rowsOf } from "@/app/(app)/inventory-view";
import type { GridRow } from "@/components/candidate/data-region";
import type { ProjectOption } from "@/modules/company-config";
import { readInventory } from "@/modules/listings/inventory-read";
import { geoTree, type GeoNode } from "@/modules/listings/ui";
import {
  buildingsOfProject,
  searchPlaces,
  unitsAtPlace,
  unitsOfBuilding,
  type ProjectRef,
} from "@/modules/listings/unit-place-read";

import {
  as,
  catalogProject,
  catalogUnits,
  companyProject,
  link,
  unlink,
} from "./danh-muc-du-an-vnre-link";
import { doors, type World } from "./danh-muc-du-an-vnre-world";

const NAME = "[MAU] Sông Xanh";
const SLUG = "mau-song-xanh";
const AT = { building: "T9", unit: "0901" };

const keyOf = (o: ProjectOption): string =>
  o.source === "catalog" ? o.subdivisionKey : o.pendingSubdivisionId;

/** What company A finds by the words of the unit, and which of the projects have it when they are opened. */
async function placed(w: World, refs: Record<string, ProjectRef>) {
  return as(
    w,
    "LA",
    w.A,
  )(async (c) => {
    const found = await searchPlaces(c, "song xanh t9 0901", w.id.LA);
    const towers = await searchPlaces(c, "song xanh t9", w.id.LA);
    const has: Record<string, [towers: string[], units: number]> = {};
    for (const [name, ref] of Object.entries(refs))
      has[name] = [
        (await buildingsOfProject(c, ref)).buildings,
        (await unitsAtPlace(c, ref, AT)).length,
      ];
    return { units: found.units.length, tower: towers.buildings.map((b) => keyOf(b.project)), has };
  });
}

/** A company's own project of the catalog's name, with one waiting unit that says its tower and number. */
async function ownWithUnit(w: World): Promise<string> {
  const own = await companyProject(w, w.A, NAME);
  await w.db.owner.query(
    `insert into company_pending_units (company_id, raw_code, building_text, unit_text, pending_subdivision_id)
     values ($1, 'T9-0901', $2, $3, $4)`,
    [w.A, AT.building, AT.unit, own],
  );
  return own;
}

export function placeCases(open: () => Promise<World>): void {
  describe("AC-7 · take a link back", () => {
    it("finds the unit by its place in the project it is in: the catalog's by name or link, its own once taken back", async () => {
      const w = await open();
      await catalogProject(w, SLUG, NAME);
      const own = await ownWithUnit(w);
      const refs = { catalog: { subdivisionKey: SLUG }, own: { pendingSubdivisionId: own } };
      const inCatalog = { units: 1, tower: [SLUG] };

      const before = await placed(w, refs);
      expect(before, "a project of the catalog's name is the catalog's").toMatchObject(inCatalog);
      expect(before.has["catalog"]).toEqual([["T9"], 1]);

      expect(await link(w, own, SLUG)).toMatchObject({ moved: 1 });
      const joined = await placed(w, refs);
      expect(joined, "a joined project is the catalog's").toMatchObject(inCatalog);
      expect(joined.has["catalog"]).toEqual([["T9"], 1]);

      expect(await unlink(w, own)).toEqual({ returned: 1, stayed: 0 });
      const back = await placed(w, refs);
      const why = "a project whose link was taken back was read as the catalog's again";
      expect(back, why).toMatchObject({ units: 1, tower: [own] });
      expect(back.has, why).toEqual({ catalog: [[], 0], own: [["T9"], 1] });
    });

    it("the tree keeps a row under its complex: never linked, linked, taken back, and beside a project of another name", async () => {
      const w = await open();
      await catalogProject(w, SLUG, NAME);
      await catalogUnits(w, SLUG, ["T9-0101"]);
      const COMPLEX = "[MAU] Khu Phía Đông";
      await w.db.owner.query(
        "insert into catalog_nodes (slug, node_type, name, subdivision_slug) values ('mau-phia-dong', 'complex', $1, $2)",
        [COMPLEX, SLUG],
      );
      // The building first: its name goes on to its units, whose complex has to be the building's.
      await w.db.owner.query(
        "update catalog_buildings set complex_key = 'mau-phia-dong', building_name = 'T9'",
      );
      await w.db.owner.query("update catalog_units set complex_key = 'mau-phia-dong'");
      const own = await companyProject(w, w.A, NAME);
      const a = doors(w, "LA", w.A);
      const add = async (code: string, project: unknown) => {
        const r = await a.add({ code, project });
        expect(r.status, JSON.stringify(r.body)).toBe(201);
      };
      await add("T9-0101", { subdivisionKey: SLUG });
      await add("T9-0901", { newSubdivisionName: NAME });
      // As a unit stands that was added while the catalog had no project of this name yet.
      await w.db.owner.query(
        `update company_pending_units set building_text = 'T9', subdivision_key = null, pending_subdivision_id = $1`,
        [own],
      );
      // A project of another name with a building of the same name: a place of its own, whatever happens to the first.
      const OTHER = "[MAU] Khu Hoa Nắng";
      await add("T9-0902", { newSubdivisionName: OTHER });
      await w.db.owner.query(
        "update company_pending_units set building_text = 'T9' where raw_code = 'T9-0902'",
      );
      const read = async () => {
        const data = await as(w, "LA", w.A)((c) => readInventory(c, w.id.LA));
        const flat = (nodes: readonly GeoNode[]): [string, string, number][] =>
          nodes.flatMap((n) => [[n.kind, n.name, n.count], ...flat(n.children)]);
        return flat(geoTree(rowsOf(data) as GridRow[], placesOf(data)));
      };
      const together = [
        ["project", NAME, 2],
        ["complex", COMPLEX, 2],
        ["building", "T9", 2],
      ];
      const beside = [
        ["project", OTHER, 1],
        ["building", "T9", 1],
      ];
      const why = "a waiting unit took the catalog's row off its complex";
      const same = async (step: string) => {
        const tree = await read();
        expect(tree, `${why}: ${step}`).toHaveLength(together.length + beside.length);
        expect(tree, `${why}: ${step}`).toEqual(expect.arrayContaining([...together, ...beside]));
      };
      await same("never linked");
      expect(await link(w, own, SLUG)).toMatchObject({ moved: 1 });
      await same("linked");
      expect(await unlink(w, own)).toMatchObject({ returned: 1 });
      await same("taken back");
    });

    it("two catalog projects of one name: the company's own of that name stays its own", async () => {
      const w = await open();
      await catalogProject(w, SLUG, NAME);
      await catalogProject(w, `${SLUG}-2`, NAME);
      const own = await ownWithUnit(w);
      const read = await placed(w, {
        first: { subdivisionKey: SLUG },
        second: { subdivisionKey: `${SLUG}-2` },
        own: { pendingSubdivisionId: own },
      });
      const why = "one of two catalog projects of a name was taken for the company's own";
      expect(read, why).toMatchObject({ units: 1, tower: [own] });
      expect(read.has, why).toEqual({ first: [[], 0], second: [[], 0], own: [["T9"], 1] });
    });
  });

  describe("AC-6 · the company's own name", () => {
    it("opens the towers and units of the catalog project it is joined to, and its own again once taken back", async () => {
      const w = await open();
      await catalogProject(w, SLUG, NAME);
      await catalogUnits(w, SLUG, ["0101", "0102"]);
      const own = await companyProject(w, w.A, "[MAU] Tên Riêng");
      const opened = () =>
        as(
          w,
          "LA",
          w.A,
        )(async (c) => {
          const ref = { pendingSubdivisionId: own };
          const { buildings } = await buildingsOfProject(c, ref);
          return { buildings, units: (await unitsOfBuilding(c, ref, "MAU", w.id.LA)).units.length };
        });
      expect(await opened()).toEqual({ buildings: [], units: 0 });
      await link(w, own, SLUG);
      expect(await opened(), "the own name of a joined project opened no tower").toEqual({
        buildings: ["MAU"],
        units: 2,
      });
      await unlink(w, own);
      expect(await opened()).toEqual({ buildings: [], units: 0 });
    });
  });

  describe("AC-3 · a project leaves the list", () => {
    it("a search by place offers it only to a company with a unit in it", async () => {
      const w = await open();
      await catalogProject(w, "vnre-7", NAME);
      const from = (missing: string) =>
        w.db.owner.query(
          `insert into catalog_project_sources (source, source_id, subdivision_key, name, missing_at)
           values ('vnre', '7', 'vnre-7', '${NAME}', ${missing})
           on conflict (source, source_id) do update set missing_at = excluded.missing_at`,
        );
      const offered = (who: "LA" | "Y", company: string) =>
        as(
          w,
          who,
          company,
        )(async (c) => (await searchPlaces(c, "song xanh", w.id[who])).projects.map(keyOf));
      await w.db.owner.query(
        "insert into company_pending_units (company_id, raw_code, subdivision_key) values ($1, 'B-01', 'vnre-7')",
        [w.B],
      );
      await from("null");
      expect(await offered("LA", w.A), "positive control").toEqual(["vnre-7"]);
      await from("now()");
      expect(await offered("LA", w.A), "a project VNRE dropped is still offered").toEqual([]);
      expect(await offered("Y", w.B), "a company lost the project its units are in").toEqual([
        "vnre-7",
      ]);
    });

    it("no unit goes missing and none of another company shows: joined, taken back, and with the project off the list", async () => {
      const w = await open();
      await catalogProject(w, "vnre-7", NAME);
      await w.db.owner.query(
        `insert into catalog_project_sources (source, source_id, subdivision_key, name)
         values ('vnre', '7', 'vnre-7', '${NAME}')`,
      );
      const own = await ownWithUnit(w);
      const theirs = await companyProject(w, w.B, NAME);
      // A: its own project (above), the catalog's, and none. B has one of each at the very same place.
      await w.db.owner.query(
        `insert into company_pending_units
           (company_id, raw_code, building_text, unit_text, pending_subdivision_id, subdivision_key)
         values ($1, 'A-DM', 'T9', '0902', null, 'vnre-7'), ($1, 'A-KHONG', 'T9', '0903', null, null),
                ($2, 'B-SAN', 'T9', '0901', $3, null), ($2, 'B-DM', 'T9', '0902', null, 'vnre-7'),
                ($2, 'B-KHONG', 'T9', '0903', null, null)`,
        [w.A, w.B, theirs],
      );
      const seen = (who: "LA" | "Y", company: string) =>
        as(
          w,
          who,
          company,
        )(async (c) =>
          (await searchPlaces(c, "t9", w.id[who])).units
            .map((u) => (u.kind === "pending" ? u.rawCode : u.upi))
            .sort(),
        );
      const steps: [string, () => Promise<unknown>][] = [
        ["at the start", async () => undefined],
        ["joined", () => link(w, own, "vnre-7")],
        ["taken back", () => unlink(w, own)],
        [
          "off the list",
          () => w.db.owner.query("update catalog_project_sources set missing_at = now()"),
        ],
      ];
      for (const [step, press] of steps) {
        await press();
        const why = `the units a company finds changed: ${step}`;
        expect(await seen("LA", w.A), why).toEqual(["A-DM", "A-KHONG", "T9-0901"]);
        expect(await seen("Y", w.B), why).toEqual(["B-DM", "B-KHONG", "B-SAN"]);
      }
    });
  });
}
