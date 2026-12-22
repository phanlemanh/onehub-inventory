// VP11-2, round 7: each Playwright run writes into a results folder named after its run, outside test-results/, so two
// runs started at once in one checkout never empty each other's folder, nor does a run with Playwright's default output;
// old run folders go by a bounded keeping rule.
import { mkdirSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { join, normalize } from "node:path";

import { afterAll, describe, expect, it, vi } from "vitest";

import { donKetQuaCu, GIU_GIO, GIU_LUOT, GOC_KET_QUA, thuMucKetQua } from "./e2e/thu-muc-ket-qua";
import { tempDir } from "./support/temp-dir";

const ROOT = join(__dirname, "..");
const RUN = `vitest-ket-qua-${process.pid}`;
// Loading a configuration claims a port unless one is given. This file reads other keys, so it gives both ports for the
// whole file and holds none while tests/cong-chay.test.ts runs beside it.
process.env["E2E_PORT"] = "3500";
process.env["E2E_DB_PORT"] = "4000";

const CONFIGS = [
  { file: "playwright.config.ts", runEnv: "E2E_RUN" },
  { file: "playwright.db.config.ts", runEnv: "E2E_DB_RUN" },
] as const;

afterAll(() => {
  rmSync(join(ROOT, "node_modules", ".cache", "onehub-e2e", RUN), { recursive: true, force: true });
  rmSync(join(ROOT, "node_modules", ".cache", "onehub-e2e-db", RUN), {
    recursive: true,
    force: true,
  });
});

/** The output folder a configuration file gives for this run, loaded for real. */
async function outputDirOf(file: string, runEnv: string): Promise<unknown> {
  const saved = { ...process.env };
  const cwd = process.cwd();
  try {
    process.env[runEnv] = RUN;
    process.chdir(ROOT);
    vi.resetModules();
    const mod = (await import(join(ROOT, file))) as { default: { outputDir?: unknown } };
    return mod.default.outputDir;
  } finally {
    process.chdir(cwd);
    process.env = saved;
  }
}

/** The problems of one configuration's output folder: below the results root, and named after the run. */
function problems(file: string, outputDir: unknown, run: string): string[] {
  if (typeof outputDir !== "string") return [`ket-qua: ${file} khong khai outputDir`];
  const dir = normalize(outputDir);
  const out: string[] = [];
  if (!dir.startsWith(`${GOC_KET_QUA}/`)) out.push(`ket-qua: ${file} ghi ngoai ${GOC_KET_QUA}/`);
  if (!dir.includes(run)) out.push(`ket-qua: ${file} khong mang ma luot`);
  return out;
}

describe("thu-muc-ket-qua · both configurations", () => {
  for (const c of CONFIGS) {
    it(`${c.file}: the output folder is below the results root, outside test-results/, and carries the run id`, async () => {
      expect(problems(c.file, await outputDirOf(c.file, c.runEnv), RUN)).toEqual([]);
    }, 30_000);
  }

  it("the two configurations never share an output folder for the same run id", async () => {
    const [a, b] = await Promise.all(CONFIGS.map((c) => outputDirOf(c.file, c.runEnv)));
    expect(a).not.toBe(b);
  }, 30_000);

  it("break: a configuration without outputDir, on test-results/, or on a fixed folder, is caught", () => {
    expect(problems("x.ts", undefined, RUN)).toEqual(["ket-qua: x.ts khong khai outputDir"]);
    expect(problems("x.ts", `test-results/luot-e2e-${RUN}`, RUN)).toEqual([
      `ket-qua: x.ts ghi ngoai ${GOC_KET_QUA}/`,
    ]);
    expect(problems("x.ts", join(GOC_KET_QUA, "luot-e2e"), RUN)).toEqual([
      "ket-qua: x.ts khong mang ma luot",
    ]);
  });
});

describe("thu-muc-ket-qua · keeping rule", () => {
  const HOUR = 3_600_000;
  const NOW = Date.UTC(2026, 11, 6, 12);

  /** A run folder of test-results/ under `root`, last written `hoursAgo` before NOW. */
  function run(root: string, name: string, hoursAgo: number): void {
    const dir = join(root, GOC_KET_QUA, name);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "trace.zip"), "");
    const t = new Date(NOW - hoursAgo * HOUR);
    utimesSync(dir, t, t);
  }

  it("names the folder luot-<kind>-<run> under the results root, which is not test-results/", () => {
    expect(thuMucKetQua("e2e", "42")).toBe(join(GOC_KET_QUA, "luot-e2e-42"));
    expect(thuMucKetQua("e2e-db", "42")).toBe(join(GOC_KET_QUA, "luot-e2e-db-42"));
    expect(GOC_KET_QUA.split("/")).not.toContain("test-results");
  });

  it(`keeps the ${GIU_LUOT} newest old runs and deletes the older ones, oldest first in the answer`, () => {
    const root = tempDir("ket-qua-");
    for (let i = 0; i < GIU_LUOT + 3; i += 1) run(root, `luot-e2e-${i}`, GIU_GIO + 1 + i);
    expect(donKetQuaCu(root, NOW)).toEqual(["luot-e2e-22", "luot-e2e-21", "luot-e2e-20"]);
    expect(donKetQuaCu(root, NOW)).toEqual([]);
  });

  it(`keeps every run written in the last ${GIU_GIO} hours, however many`, () => {
    const root = tempDir("ket-qua-");
    for (let i = 0; i < GIU_LUOT + 5; i += 1) run(root, `luot-e2e-db-${i}`, 1);
    expect(donKetQuaCu(root, NOW)).toEqual([]);
  });

  it("leaves other entries of the results root alone, and a missing root is no error", () => {
    const root = tempDir("ket-qua-");
    expect(donKetQuaCu(root, NOW)).toEqual([]);
    for (let i = 0; i < GIU_LUOT + 2; i += 1) run(root, `chuan-hoa-mo-can-AC-1-${i}`, 500);
    expect(donKetQuaCu(root, NOW)).toEqual([]);
  });
});
