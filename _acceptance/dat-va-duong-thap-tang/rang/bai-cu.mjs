#!/usr/bin/env node
// E10 of row DT-8: the old suites of rows 3h, 12, NT-G, DT-4 and DT-7, and of the shared files this row touched, still
// run and pass with the number of cases written in bai-cu.json. Run from the repository root.
// Usage: node bai-cu.mjs unit|db [--thu]   (--thu checks, on made-up runs, that every way a run goes wrong is named)
//
// A run is trusted only when vitest itself ended well (row bai-cu-doc-ma-thoat-vitest, Ngoài-13 of 18d): vitest can
// exit 1 while every pinned case passed (an error outside the cases), be stopped, never start, or write no report.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const PINNED = JSON.parse(
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), "bai-cu.json"), "utf8"),
);
const NOT_TRUSTED = "old suites not trusted";

/** What the first old suite that is red, short of cases or not run says, in the words E10 pins; null when all are right. */
export function oldSuiteWrong(pinned, ran) {
  for (const [file, want] of Object.entries(pinned)) {
    const got = ran[file] ?? { passed: 0, failed: 0 };
    if (got.failed > 0) return `old suite ${file} has ${got.failed} red cases`;
    if (got.passed !== want) return `old suite ${file} ran ${got.passed} cases, pinned ${want}`;
  }
  return null;
}

/**
 * What is wrong with one run of vitest, or null. `ran` is the count read from its report, null when it wrote none, or
 * `{ unreadable: <why> }` when the report is there but cannot be read (cut off by a stop, or not vitest's shape);
 * `run` is what spawnSync returned ({ status, signal, error }). A red or short suite is named first: vitest exits 1 on
 * any red case, and the suite's name says more than the code. Without a readable report the suites are not read at all.
 */
export function oldSuitesVerdict(pinned, ran, run) {
  const unreadable = typeof ran?.unreadable === "string" ? ran.unreadable : null;
  if (ran && unreadable === null) {
    const wrong = oldSuiteWrong(pinned, ran);
    if (wrong) return wrong;
  }
  if (run.error) return `vitest did not start: ${run.error.message ?? run.error} — ${NOT_TRUSTED}`;
  if (run.signal) return `vitest stopped by ${run.signal} — ${NOT_TRUSTED}`;
  if (!ran) return `vitest wrote no report — ${NOT_TRUSTED}`;
  if (unreadable !== null) return `vitest wrote a report that cannot be read (${unreadable}) — ${NOT_TRUSTED}`;
  if (run.status !== 0) return `vitest exited ${run.status} — ${NOT_TRUSTED}`;
  return null;
}

/**
 * The counts of a vitest JSON report on disk: null when there is none, `{ unreadable }` when it cannot be read. The
 * report comes from outside this script, so reading and counting sit in ONE try: a report broken at any depth (cut
 * off, not JSON, no list, a file or a case of the wrong shape) is unreadable, never a bare SyntaxError or TypeError.
 */
export function readReport(text, root) {
  if (text === null) return null;
  try {
    const report = JSON.parse(text);
    if (!Array.isArray(report?.testResults)) return { unreadable: "no testResults list" };
    return countsOf(report, root);
  } catch (e) {
    return { unreadable: `cannot be counted: ${e.message}` };
  }
}

function selfCheck() {
  const pinned = { "a.test.ts": 3 };
  const ok = { status: 0, signal: null };
  const all = { "a.test.ts": { passed: 3, failed: 0 } };
  const cases = [
    ["green", all, ok, null],
    ["short", { "a.test.ts": { passed: 2, failed: 0 } }, ok, "old suite a.test.ts ran 2 cases, pinned 3"],
    ["red", { "a.test.ts": { passed: 3, failed: 1 } }, ok, "old suite a.test.ts has 1 red cases"],
    ["not-run", {}, ok, "old suite a.test.ts ran 0 cases, pinned 3"],
    ["exit-1-all-passed", all, { status: 1, signal: null }, `vitest exited 1 — ${NOT_TRUSTED}`],
    ["sigterm", all, { status: null, signal: "SIGTERM" }, `vitest stopped by SIGTERM — ${NOT_TRUSTED}`],
    ["sigterm-no-report", null, { status: null, signal: "SIGTERM" }, `vitest stopped by SIGTERM — ${NOT_TRUSTED}`],
    [
      "did-not-start",
      null,
      { status: null, signal: null, error: new Error("spawnSync npx ENOENT") },
      `vitest did not start: spawnSync npx ENOENT — ${NOT_TRUSTED}`,
    ],
    ["no-report", null, { status: 1, signal: null }, `vitest wrote no report — ${NOT_TRUSTED}`],
    [
      "sigterm-cut-report",
      { unreadable: "cannot be counted: Unexpected end of JSON input" },
      { status: null, signal: "SIGTERM" },
      `vitest stopped by SIGTERM — ${NOT_TRUSTED}`,
    ],
    [
      "unreadable-report",
      { unreadable: "no testResults list" },
      ok,
      `vitest wrote a report that cannot be read (no testResults list) — ${NOT_TRUSTED}`,
    ],
    [
      "red-with-exit-1",
      { "a.test.ts": { passed: 3, failed: 1 } },
      { status: 1, signal: null },
      "old suite a.test.ts has 1 red cases",
    ],
  ];
  const reads = [
    ["read-cut", readReport('{"testResults":[{"name":', "/r"), { unreadable: "cannot be counted: " }],
    ["read-no-list", readReport("{}", "/r"), { unreadable: "no testResults list" }],
    ["read-bad-file", readReport('{"testResults":[{}]}', "/r"), { unreadable: "cannot be counted: a test file without name" }],
    [
      "read-null-case",
      readReport('{"testResults":[{"name":"/r/a.test.ts","assertionResults":[null]}]}', "/r"),
      { unreadable: "cannot be counted: a case without status" },
    ],
    ["read-none", readReport(null, "/r"), null],
  ];
  for (const [name, got, want] of reads) {
    const ok_ = want === null ? got === null : typeof got?.unreadable === "string" && got.unreadable.startsWith(want.unreadable);
    if (!ok_) throw new Error(`bai-cu --thu: ${name} read ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`);
    console.log(`bai-cu --thu: ${name} ok`);
  }
  for (const [name, ran, run, want] of cases) {
    const got = oldSuitesVerdict(pinned, ran, run);
    if (got !== want) throw new Error(`bai-cu --thu: ${name} said ${got}, expected ${want}`);
    console.log(`bai-cu --thu: ${name} ok`);
  }
  console.log(`bai-cu --thu: ${cases.length} made-up runs named as they should be, ${reads.length} reports read`);
}

/** The pass and red counts per file of a vitest JSON report, by path from the repository root. */
function countsOf(report, root) {
  const ran = {};
  for (const t of report.testResults) {
    if (typeof t?.name !== "string" || !Array.isArray(t.assertionResults))
      throw new Error("a test file without name or assertionResults");
    if (!t.assertionResults.every((a) => typeof a?.status === "string")) throw new Error(`a case without status in ${t.name}`);
    const count = (status) => t.assertionResults.filter((a) => a.status === status).length;
    // A file that fails to load reports no case: it counts as red.
    const failed = count("failed") + (t.status === "failed" && count("failed") === 0 ? 1 : 0);
    ran[relative(root, t.name)] = { passed: count("passed"), failed };
  }
  return ran;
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
    const run = spawnSync(
      "npx",
      ["vitest", "run", ...config, ...Object.keys(pinned), "--reporter=json", `--outputFile=${out}`],
      { stdio: "inherit" },
    );
    const ran = readReport(existsSync(out) ? readFileSync(out, "utf8") : null, root);
    if (process.env.BAI_CU_IN) console.log(JSON.stringify(ran, null, 2));
    const wrong = oldSuitesVerdict(pinned, ran, run);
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
