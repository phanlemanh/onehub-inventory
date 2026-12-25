// The cases of row DT-11 where a catalog file of ours comes after VNRE's list (AC-1), called by
// danh-muc-du-an-vnre.db.test.ts: a file that repeats a name of VNRE is left out alone, and only then the rule of row
// DT-9 looks at the rest — a unit of another project refuses the whole load.
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { loadCatalogDir, UnitOfAnotherProject } from "../../db/scripts/nap-danh-muc";
import type { FakeProject, FakeVnre } from "../fixtures/vnre/server";
import { tempDir } from "../support/temp-dir";
import type { World } from "./bang-quyen-world";

const ROOT = join(import.meta.dirname, "..", "..");
const SONG = "[MAU] Sông Xanh";

interface Scene {
  w: World;
  v: FakeVnre;
}
interface Doors {
  scene(projects: readonly FakeProject[]): Promise<Scene>;
  load(s: Scene): Promise<{ code: number; out: string }>;
}

/** A file of one project whose units stand in no row; each code ends in its number. */
const fileOf = (slug: string, name: string, ...codes: string[]) => ({
  project: { slug, name },
  rows: [],
  units: codes.map((code) => ({ code, number: code.split("-").pop()!, type: "Attached" })),
});
type CatalogFile = ReturnType<typeof fileOf>;

function folder(files: Record<string, CatalogFile>): string {
  const dir = tempDir("danh-muc-vnre-");
  for (const [name, json] of Object.entries(files))
    writeFileSync(join(dir, name), JSON.stringify(json));
  return dir;
}

/** The real command, as `make nap-danh-muc` runs it. */
function command(w: World, dir: string): { code: number | null; out: string } {
  const { url: ownerUrl } = w.db;
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    MIGRATE_DATABASE_URL: ownerUrl,
    DATABASE_URL: w.db.appUrl,
  };
  delete env["DB"];
  const tsx = join(ROOT, "node_modules", ".bin", "tsx");
  const script = join(ROOT, "db", "scripts", "nap-danh-muc.ts");
  const args = ["--tsconfig", join(ROOT, "tsconfig.json"), "--conditions=react-server"];
  const r = spawnSync(tsx, [...args, script, dir], { cwd: ROOT, env, encoding: "utf8" });
  return { code: r.status, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

/** Every project with its units' keys, the sample's own left out, and who names it. */
async function catalog(w: World) {
  const { rows } = await w.db.owner.query<{
    slug: string;
    name: string;
    upis: string[];
    by: string[];
  }>(
    `select n.slug, n.name,
            array(select u.upi from catalog_units u where u.subdivision_key = n.slug order by u.upi) as upis,
            array(select s.source from catalog_project_sources s where s.subdivision_key = n.slug order by 1) as by
       from catalog_nodes n
      where n.node_type = 'project' and n.slug in (select subdivision_key from catalog_project_sources)
      order by n.slug`,
  );
  return rows;
}
const upi = (natural: string) => `urn:onehub:upi:${natural}`;

export function fileCases({ scene, load }: Doors) {
  describe("AC-1 · load twice, then a file of ours", () => {
    const VNRE = { slug: "vnre-7", name: SONG, upis: [], by: ["vnre"] };
    const open = async () => {
      const s = await scene([{ projectId: 7, subdivisionName: SONG }]);
      expect((await load(s)).code).toBe(0);
      expect(await catalog(s.w)).toEqual([VNRE]);
      return s;
    };
    const GOOD = fileOf("mau-doi", "[MAU] Đồi", "D-01");
    const DOI = { slug: "mau-doi", name: "[MAU] Đồi", upis: [upi("mau-doi-d-01")], by: ["kho"] };

    it("a file that repeats a name of VNRE is left out with the key to use, and the others load", async () => {
      const s = await open();
      const dir = folder({
        "a.json": fileOf("mau-song-xanh", "[MAU] SONG XANH", "S-01"),
        "b.json": GOOD,
      });
      const run = command(s.w, dir);
      expect(run.code, run.out).toBe(3);
      expect(run.out).toContain(
        "nap-danh-muc: bỏ a.json: dự án [MAU] SONG XANH đã có từ VNRE — dùng khoá vnre-7 trong tệp",
      );
      expect(run.out).toContain("nap-danh-muc: 1 tệp, thêm 1 căn");
      expect(await catalog(s.w), "2 catalog projects for one name").toEqual([DOI, VNRE]);

      // With the key it was told, the same file loads into VNRE's project, which is now also one of ours.
      const again = command(s.w, folder({ "a.json": fileOf("vnre-7", SONG, "S-01") }));
      expect(again.code, again.out).toBe(0);
      expect(await catalog(s.w)).toEqual([
        DOI,
        { ...VNRE, upis: [upi("vnre-7-s-01")], by: ["kho", "vnre"] },
      ]);
    });

    it("a project of ours that was there first still loads when VNRE has two of its name", async () => {
      const s = await scene([
        { projectId: 8, subdivisionName: SONG },
        { projectId: 9, subdivisionName: SONG },
      ]);
      const ours = { "a.json": fileOf("mau-song-xanh", SONG, "S-01") };
      await loadCatalogDir(s.w.db.owner, folder(ours));
      await load(s);
      expect(await loadCatalogDir(s.w.db.owner, folder(ours))).toEqual({ loaded: 0, kept: 0 });
      const late = folder({ "b.json": fileOf("mau-song-hai", SONG, "S-02") });
      expect(await loadCatalogDir(s.w.db.owner, late)).toEqual({
        loaded: 0,
        kept: 0,
        leftOut: [{ file: "b.json", name: SONG, use: ["vnre-8", "vnre-9"] }],
      });
    });

    // The two rules meet (ruling of the batch supervisor, 2026-12-22): the name first, then the units of what is left.
    // «mau» with the code «song-1-2» and «mau-song» with «1-2» give one UPI.
    const FIRST = fileOf("mau", "[MAU] Một", "song-1-2");
    const CLASH = (name: string) => fileOf("mau-song", name, "1-2");
    const MOT = { slug: "mau", name: "[MAU] Một", upis: [upi("mau-song-1-2")], by: ["kho"] };

    it("a file left out for its name does not refuse the load for a unit of another project in it", async () => {
      const s = await open();
      await loadCatalogDir(s.w.db.owner, folder({ "0.json": FIRST }));
      const run = command(s.w, folder({ "a.json": CLASH(SONG), "b.json": GOOD }));
      expect(run.code, run.out).toBe(3);
      expect(run.out).toContain("nap-danh-muc: bỏ a.json: ");
      expect(await catalog(s.w)).toEqual([MOT, DOI, VNRE]);
    });

    it("a file of a name of its own with a unit of another project refuses the whole load", async () => {
      const s = await open();
      await loadCatalogDir(s.w.db.owner, folder({ "0.json": FIRST }));
      const files = {
        "a.json": fileOf("mau-song-xanh", SONG, "S-01"),
        "b.json": GOOD,
        "c.json": CLASH("[MAU] Tên Riêng"),
      };
      await expect(loadCatalogDir(s.w.db.owner, folder(files))).rejects.toBeInstanceOf(
        UnitOfAnotherProject,
      );
      expect(await catalog(s.w), "a refused load left something").toEqual([MOT, VNRE]);
      expect(command(s.w, folder(files)).code).toBe(1);
    });
  });
}
