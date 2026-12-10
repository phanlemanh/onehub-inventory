// The results folder of one Playwright run (VP11-2, round 7). Playwright empties its output folder when a run starts.
// Every run used test-results/ at the repository root, so a run started beside another one (a gate round launches its
// browser commands and make check at once in one checkout) deleted the other's traces while it was writing them:
// ENOENT at browserContext.close. Each run now writes into a folder of its own, named after its run, outside
// test-results/ — the folder any Playwright run with the default output empties (a unit test once did, from the
// repository root) — under node_modules/.cache, which git, the linters and the design gate do not read. A failed
// test's trace is still there once the run has ended; the reporter prints its path.
//
// What stays: the folders of the GIU_LUOT newest runs, and every folder written in the last GIU_GIO hours, whichever
// keeps more. Older run folders are deleted when a run of either configuration starts.
import { existsSync, readdirSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";

export const GOC_KET_QUA = join("node_modules", ".cache", "onehub-ket-qua");
export const GIU_LUOT = 20;
export const GIU_GIO = 24;

export type LoaiLuot = "e2e" | "e2e-db";

const TEN_LUOT = /^luot-(e2e|e2e-db)-./;

/** The output folder of one run of a configuration, relative to the repository root. */
export function thuMucKetQua(loai: LoaiLuot, run: string): string {
  return join(GOC_KET_QUA, `luot-${loai}-${run}`);
}

interface LuotCu {
  name: string;
  mtime: number;
}

/** The last write time of a run folder, or null when another run deleted it after this one listed the root. */
function luotCon(goc: string, name: string): LuotCu | null {
  try {
    return { name, mtime: statSync(join(goc, name)).mtimeMs };
  } catch (error: unknown) {
    if ((error as NodeJS.ErrnoException | null)?.code === "ENOENT") return null;
    throw error;
  }
}

/** Deletes the run folders the keeping rule lets go; returns their names, oldest first. */
export function donKetQuaCu(root = process.cwd(), now = Date.now()): string[] {
  const goc = join(root, GOC_KET_QUA);
  if (!existsSync(goc)) return [];
  // Two runs started at once both clean this root: a folder listed here may be gone before its time is read (12-08).
  const runs = readdirSync(goc, { withFileTypes: true })
    .filter((e) => e.isDirectory() && TEN_LUOT.test(e.name))
    .map((e) => luotCon(goc, e.name))
    .filter((r): r is LuotCu => r !== null)
    .sort((a, b) => b.mtime - a.mtime);
  const han = now - GIU_GIO * 3_600_000;
  const bo = runs.slice(GIU_LUOT).filter((r) => r.mtime < han);
  for (const r of bo) rmSync(join(goc, r.name), { recursive: true, force: true });
  return bo.map((r) => r.name).reverse();
}

/** globalSetup of playwright.config.ts; the database configuration calls donKetQuaCu from its own setup. */
export default function setup(): void {
  donKetQuaCu();
}
