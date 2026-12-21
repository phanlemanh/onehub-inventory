#!/usr/bin/env node
// E10 of row DT-8: the old suites of rows 3h, 12, NT-G, DT-4 and DT-7, and of the shared files this row touched, still
// run and pass with the number of cases written in bai-cu.json. Run from the repository root.
// Usage: node bai-cu.mjs unit|db [--thu]   (--thu checks, on made-up counts, that a lost case and a red one are named)
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const PINNED = JSON.parse(
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), "bai-cu.json"), "utf8"),
);

/** What the first old suite that is red, short of cases or not run says, in the words E10 pins; null when all are right. */
export function oldSuiteWrong(pinned, ran) {
  for (const [file, want] of Object.entries(pinned)) {
    const got = ran[file] ?? { passed: 0, failed: 0 };
    if (got.failed > 0) return `old suite ${file} has ${got.failed} red cases`;
    if (got.passed !== want) return `old suite ${file} ran ${got.passed} cases, pinned ${want}`;
  }
  return null;
}

function selfCheck() {
  const pinned = { "a.test.ts": 3 };
  const cases = [
    [{ "a.test.ts": { passed: 3, failed: 0 } }, null],
    [{ "a.test.ts": { passed: 2, failed: 0 } }, "old suite a.test.ts ran 2 cases, pinned 3"],
    [{ "a.test.ts": { passed: 3, failed: 1 } }, "old suite a.test.ts has 1 red cases"],
    [{}, "old suite a.test.ts ran 0 cases, pinned 3"],
  ];
  for (const [ran, want] of cases) {
    const got = oldSuiteWrong(pinned, ran);
    if (got !== want) throw new Error(`bai-cu --thu: said ${got}, expected ${want}`);
  }
  console.log(`bai-cu --thu: ${cases.length} made-up runs named as they should be`);
}

function main([kind, flag]) {
  const pinned = PINNED[kind];
  if (!pinned) throw new Error(`usage: node bai-cu.mjs ${Object.keys(PINNED).join("|")} [--thu]`);
  if (flag === "--thu") return selfCheck();
  const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
  const dir = mkdtempSync(join(tmpdir(), "bai-cu-"));
  try {
    const out = join(dir, "out.json");
    const config = kind === "db" ? ["-c", "vitest.db.config.ts"] : ["--coverage.enabled=false"];
    spawnSync(
      "npx",
      ["vitest", "run", ...config, ...Object.keys(pinned), "--reporter=json", `--outputFile=${out}`],
      { stdio: "inherit" },
    );
    const ran = {};
    for (const t of JSON.parse(readFileSync(out, "utf8")).testResults) {
      const count = (status) => t.assertionResults.filter((a) => a.status === status).length;
      // A file that fails to load reports no case: it counts as red.
      const failed = count("failed") + (t.status === "failed" && count("failed") === 0 ? 1 : 0);
      ran[relative(root, t.name)] = { passed: count("passed"), failed };
    }
    if (process.env.BAI_CU_IN) console.log(JSON.stringify(ran, null, 2));
    const wrong = oldSuiteWrong(pinned, ran);
    if (wrong) {
      console.error(wrong);
      process.exitCode = 1;
      return;
    }
    const total = Object.values(pinned).reduce((a, b) => a + b, 0);
    console.log(`old suites (${kind}): ${Object.keys(pinned).length} files, ${total} cases, all green`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

main(process.argv.slice(2));
