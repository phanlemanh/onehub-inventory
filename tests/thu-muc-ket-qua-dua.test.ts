// 12-08: two Playwright runs started at once in one checkout both clean the results root. One run deleted an old run
// folder after the other had listed it and before the other read its time, and the second run stopped with ENOENT
// before any case ran (E4 of IA-3, S4 round, 23:06Z). These cases replay that order: the listing still names the
// folder, the folder is gone when its time is read.
import { mkdirSync, readdirSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it, vi } from "vitest";

import { donKetQuaCu, GIU_GIO, GIU_LUOT, GOC_KET_QUA } from "./e2e/thu-muc-ket-qua";
import { tempDir } from "./support/temp-dir";

vi.mock("node:fs", async (importOriginal) => {
  const real = await importOriginal<typeof import("node:fs")>();
  return { ...real, readdirSync: vi.fn(real.readdirSync), statSync: vi.fn(real.statSync) };
});

const HOUR = 3_600_000;
const NOW = Date.UTC(2026, 11, 8, 23);

/** A run folder under the results root of `root`, last written `hoursAgo` before NOW. */
function run(root: string, name: string, hoursAgo: number): void {
  const dir = join(root, GOC_KET_QUA, name);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "trace.zip"), "");
  const t = new Date(NOW - hoursAgo * HOUR);
  utimesSync(dir, t, t);
}

/** The next listing of the results root is taken first; then the other run deletes `gone`. */
function otherRunDeletesAfterListing(root: string, gone: string[]): void {
  const listOnce = vi.mocked(readdirSync).getMockImplementation() as typeof readdirSync;
  vi.mocked(readdirSync).mockImplementationOnce(((path: string, options: object) => {
    const listed = (listOnce as (p: string, o: object) => unknown)(path, options);
    for (const name of gone)
      rmSync(join(root, GOC_KET_QUA, name), { recursive: true, force: true });
    return listed;
  }) as typeof readdirSync);
}

describe("thu-muc-ket-qua · a run folder deleted by another run while this one cleans", () => {
  it("a folder gone between the listing and the reading of its time is skipped, not an error", () => {
    const root = tempDir("ket-qua-dua-");
    for (let i = 0; i < GIU_LUOT + 3; i += 1) run(root, `luot-e2e-${i}`, GIU_GIO + 1 + i);
    otherRunDeletesAfterListing(root, ["luot-e2e-22", "luot-e2e-5"]);

    expect(donKetQuaCu(root, NOW)).toEqual(["luot-e2e-21"]);
    expect(readdirSync(join(root, GOC_KET_QUA))).toHaveLength(GIU_LUOT);
  });

  it("every folder gone at once leaves nothing to delete", () => {
    const root = tempDir("ket-qua-dua-");
    const names = Array.from({ length: 3 }, (_, i) => `luot-e2e-db-${i}`);
    for (const name of names) run(root, name, GIU_GIO + 1);
    otherRunDeletesAfterListing(root, names);

    expect(donKetQuaCu(root, NOW)).toEqual([]);
  });

  it("an error other than a missing folder still stops the run", () => {
    const root = tempDir("ket-qua-dua-");
    run(root, "luot-e2e-0", GIU_GIO + 1);
    const denied = Object.assign(new Error("EACCES: permission denied"), { code: "EACCES" });
    vi.mocked(statSync).mockImplementationOnce(() => {
      throw denied;
    });

    expect(() => donKetQuaCu(root, NOW)).toThrow(denied);
  });
});
