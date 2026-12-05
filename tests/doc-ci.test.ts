// The CI reader of ve-sinh-bai-do-va-luat-cham (rang/doc-ci.mjs): the pure readers it uses to decide which run of the
// signed-in browser job stands for a commit, and which list of non-inputs keys that job.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

// @ts-expect-error -- a plain .mjs tool of an acceptance record, no type declarations
import * as docCi from "../_acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs";

const { notInputsOf, parseReuse, parseSameMain } = docCi as {
  notInputsOf: (ciYml: string) => string | null;
  parseReuse: (log: string) => { run: string; commit: string } | null;
  parseSameMain: (log: string) => { commit: string } | null;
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
