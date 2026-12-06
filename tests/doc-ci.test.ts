// The CI reader of ve-sinh-bai-do-va-luat-cham (rang/doc-ci.mjs): the pure readers it uses to decide which run of the
// signed-in browser job stands for a commit, and which list of non-inputs keys that job.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

// @ts-expect-error -- a plain .mjs tool of an acceptance record, no type declarations
import * as docCi from "../_acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs";

type Part = { name: string; conclusion: string | null; id: number; log?: string };
const { notInputsOf, parseReuse, parseSameMain, partsOf, phanVerdict, verdict, PHAN_CO_PHIEN } =
  docCi as {
    notInputsOf: (ciYml: string) => string | null;
    parseReuse: (log: string) => { run: string; commit: string } | null;
    parseSameMain: (log: string) => { commit: string } | null;
    partsOf: (jobs: { name: string; conclusion: string | null; databaseId: number }[]) => Part[];
    phanVerdict: (
      parts: Part[],
      files?: string[],
    ) => { errs: string[]; dat: Record<string, number> };
    verdict: (d: object) => { errs: string[]; line?: string };
    PHAN_CO_PHIEN: string[];
  };

describe("doc-ci: which run stands for the commit", () => {
  it("reads the «same inputs as main» line that e2e-db prints on a pull request", () => {
    const log =
      "e2e-db\tSame inputs as main\t2026-12-05T01:02:03Z e2e-db not run: no input changed from main 0f4f62c3abcdef; see the e2e-db run of main for that commit.";
    expect(parseSameMain(log)).toEqual({ commit: "0f4f62c3abcdef" });
    expect(parseReuse(log)).toBeNull();
  });

  it("keeps reading the reuse of an earlier green run, and does not take it for the main path", () => {
    const log =
      "e2e-db not run again: same inputs as run https://github.com/o/r/actions/runs/46215607704 at commit d14549be.";
    expect(parseReuse(log)).toEqual({ run: "46215607704", commit: "d14549be" });
    expect(parseSameMain(log)).toBeNull();
  });

  it("finds neither line in a log of a real run", () => {
    expect(parseSameMain("ci-db: co-phien đạt (mã 0)")).toBeNull();
    expect(parseReuse("ci-db: co-phien đạt (mã 0)")).toBeNull();
  });
});

describe("doc-ci: the list of what is not an input of e2e-db", () => {
  it("reads E2E_DB_NOT_INPUTS, a folded block, the way the shell receives it", () => {
    const yml = [
      "env:",
      '  HEAVY_NOT_INPUTS: "docs/** wiki/**"',
      "  E2E_DB_NOT_INPUTS: >-",
      "    wiki/** *.md",
      "    .github/** governance/**",
      "",
      "jobs:",
    ].join("\n");
    expect(notInputsOf(yml)).toBe("wiki/** *.md .github/** governance/**");
  });

  it("falls back to HEAVY_NOT_INPUTS at a commit older than the e2e-db list", () => {
    expect(notInputsOf('env:\n  HEAVY_NOT_INPUTS: "docs/** wiki/**"\njobs:\n')).toBe(
      "docs/** wiki/**",
    );
  });

  it("finds no list when ci.yml has neither", () => {
    expect(notInputsOf("env:\n  OTHER: x\n")).toBeNull();
  });

  it("reads the list the e2e-db job of this repository's ci.yml keys on", () => {
    const yml = readFileSync(".github/workflows/ci.yml", "utf8");
    const list = notInputsOf(yml);
    expect(list).toContain("_acceptance/**");
    expect(list).toContain(".github/**");
    expect(list).not.toMatch(/\n/);
  });
});

// Row 1w (_acceptance/bo-thu-dang-nhap-duoi-tran): e2e-db is split; the signed-in lines live in eight part jobs.
describe("doc-ci: a split e2e-db run (1w)", () => {
  const SHA = "a".repeat(40);
  const partLog = (name: string, extra = "") =>
    [
      `${name}\trun\tci-db: ── co-phien`,
      `${name}\trun\t  ✓  1 [360] › tests/e2e-db/hang.spec.ts:10:3 › one (1.0s)`,
      `${name}\trun\t  ✓  2 [co-phien-360] › tests/e2e-db/hang.spec.ts:20:3 › two (1.0s)`,
      `${name}\trun\t  12 passed (40.0s)`,
      extra,
      `${name}\trun\tci-db: co-phien đạt (mã 0, 41 giây)`,
    ].join("\n");
  const greenParts = (): Part[] =>
    PHAN_CO_PHIEN.map((name, i) => ({
      name,
      conclusion: "success",
      id: 100 + i,
      log: partLog(name),
    }));
  const run = (parts: Part[]) => ({
    sha: SHA,
    runSha: SHA,
    run: { databaseId: 9 },
    job: { conclusion: "success" },
    log: "e2e-db: every part is green",
    parts,
  });

  it("finds the eight signed-in part jobs among the jobs of a run, and nothing else", () => {
    const jobs = [
      { name: "e2e-db-khoa", conclusion: "success", databaseId: 1 },
      { name: "e2e-db-phan (khong-phien)", conclusion: "success", databaseId: 2 },
      { name: "e2e-db-phan (cach-ly-bai-db)", conclusion: "success", databaseId: 3 },
      ...PHAN_CO_PHIEN.map((n, i) => ({
        name: `e2e-db-phan (${n})`,
        conclusion: "success",
        databaseId: 10 + i,
      })),
      { name: "e2e-db", conclusion: "success", databaseId: 4 },
    ];
    expect(partsOf(jobs).map((p) => p.name)).toEqual(PHAN_CO_PHIEN);
    expect(PHAN_CO_PHIEN).toHaveLength(8);
  });

  it("eight green parts are green, and the passed tests per file add up over the parts", () => {
    const pv = phanVerdict(greenParts(), ["hang.spec.ts"]);
    expect(pv.errs).toEqual([]);
    expect(pv.dat).toEqual({ "hang.spec.ts": 16 });
    const v = verdict(run(greenParts()));
    expect(v.errs).toEqual([]);
    expect(v.line).toContain("co-phien đạt (8 phần), 0 chập chờn");
  });

  it("one red part makes the run red, by its name", () => {
    const parts = greenParts();
    parts[2]!.conclusion = "failure";
    expect(verdict(run(parts)).errs).toEqual(["doc-ci: phần co-phien-414-1 không xanh (failure)"]);
  });

  it("seven parts are red: the missing one is named", () => {
    expect(verdict(run(greenParts().slice(0, 7))).errs).toEqual([
      "doc-ci: thiếu phần co-phien-1440-2",
    ]);
  });

  it("a part with a flaky test is red", () => {
    const parts = greenParts();
    parts[5]!.log = partLog(parts[5]!.name, `${parts[5]!.name}\trun\t  1 flaky`);
    expect(verdict(run(parts)).errs).toEqual(["doc-ci: bộ có đăng nhập có 1 ca chập chờn"]);
  });

  it("a part whose log lacks the green line of the signed-in step is red", () => {
    const parts = greenParts();
    parts[0]!.log = parts[0]!.log!.replace("co-phien đạt", "co-phien HỎNG");
    expect(verdict(run(parts)).errs).toEqual([
      "doc-ci: nhật ký phần co-phien-360-1 không có «ci-db: co-phien đạt»",
    ]);
  });

  it("an old single-job run is read as before", () => {
    const old = { ...run([]), log: partLog("e2e-db") };
    const v = verdict(old);
    expect(v.errs).toEqual([]);
    expect(v.line).toContain("co-phien đạt, 0 chập chờn");
    expect(v.line).not.toContain("phần");
    expect(verdict({ ...old, log: partLog("e2e-db", "e2e-db\trun\t  2 flaky") }).errs).toEqual([
      "doc-ci: bộ có đăng nhập có 2 ca chập chờn",
    ]);
  });
});
