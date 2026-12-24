#!/usr/bin/env node
// E14 of row DT-11: what was there before still works. Four looks, the cheap ones first:
//   1. src/modules/listings reads no project table itself: names come through the doors of catalog and company-config;
//   2. the answer of Settings carries no list of the catalog's projects;
//   3. an old test file this row changed is named in the table «Bài cũ đổi» of the contract;
//   4. the old suites of bai-cu.json are green, none with fewer cases than it had at the commit this row left.
// Run from the repository root. Usage: node bai-cu.mjs [--thu | --quet [--goc <ref>]]
//   --thu   shows, on made-up input, that each look names what is wrong
//   --quet  looks 1 to 3 only; --goc compares with that commit instead of BASE
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const LISTINGS = "src/modules/listings";
const PROJECT_TABLE = /\b(?:from|join|update|into)\s+(?:only\s+)?(catalog_nodes|company_pending_subdivisions)\b/i;
// The old tests are compared with this fixed commit: main d39afba9c with rows NT-I (#418), ZL-1 (#399), NT-H, NT-J and DT-6
// merged, which this branch is built on. A trial merge on our machines, so it moves to main once those rows are there.
// It moves only in a commit that merges a newer base.
const BASE = "81435d3cdbb49aa3d9f6dc857b8d7620eddcad53";
const TEST_FILE = /^tests\/|\.(?:test|spec)\.tsx?$/;

/** The first place a listings source reads a project table itself, or null. `sources` is path → text. */
export function readsProjectTable(sources) {
  for (const [path, text] of Object.entries(sources)) {
    const found = PROJECT_TABLE.exec(text);
    if (found) return `listings reads a project table: ${path} reads ${found[1]}`;
  }
  return null;
}

/** Whether the answer of Settings names the catalog's projects again; `text` is the file of its type. */
export function settingsCarriesProjects(text) {
  const body = /export interface CompanyLayer \{([\s\S]*?)\n\}/.exec(text)?.[1];
  if (body === undefined) return "the type of the answer of Settings was not found";
  return /^\s*projects\??:/m.test(body) ? "the answer of Settings carries a list of projects" : null;
}

/** The files named in the first column of the table «Bài cũ đổi». */
export function allowedOldTests(contract) {
  const table = contract.split("### Bài cũ đổi")[1]?.split(/\n#{2,3} /)[0] ?? "";
  return table
    .split("\n")
    .filter((line) => line.startsWith("|"))
    .slice(2)
    .flatMap((line) => line.split("|")[1].split(","))
    .map((name) => name.trim())
    .filter(Boolean);
}

/** The first old test changed or removed that the table does not name, or null. */
export function outsideTheList(changed, allowed) {
  const outside = changed.filter((f) => TEST_FILE.test(f) && !allowed.includes(f));
  return outside.length ? `old test changed outside the list: ${outside.join(", ")}` : null;
}

/** What is wrong with the run of the old suites, or null. `ran` is path → { passed, failed }, null without a report. */
export function suitesWrong(pinned, ran, run) {
  for (const [file, least] of Object.entries(ran ? pinned : {})) {
    const got = ran[file] ?? { passed: 0, failed: 0 };
    if (got.failed > 0) return `old suite ${file} has ${got.failed} red cases`;
    if (got.passed < least) return `old suite ${file} ran ${got.passed} cases, it had ${least}`;
  }
  if (run.error || run.signal || !ran || run.status !== 0)
    return `old suites not trusted: ${run.error?.message ?? run.signal ?? (ran ? `vitest exited ${run.status}` : "no report")}`;
  return null;
}

/** Counts per file of a vitest JSON report; null when it is missing or cannot be read. */
export function countsOf(text, root) {
  try {
    return Object.fromEntries(
      JSON.parse(text).testResults.map((t) => {
        const count = (status) => t.assertionResults.filter((a) => a.status === status).length;
        // A file that fails to load reports no case: it counts as red.
        const failed = count("failed") || (t.status === "failed" ? 1 : 0);
        return [relative(root, t.name), { passed: count("passed"), failed }];
      }),
    );
  } catch {
    return null;
  }
}

function selfCheck() {
  const table = "### Bài cũ đổi\n\n| Tệp | Gì |\n| --- | --- |\n| tests/a.test.ts, tests/b.json | x |\n\n## Khác\n| tests/c.test.ts | x |\n";
  const ok = { status: 0, signal: null };
  const green = { "a.test.ts": { passed: 3, failed: 0 } };
  const report = (assertionResults, status = "passed") =>
    JSON.stringify({ testResults: [{ name: "/r/a.test.ts", status, assertionResults }] });
  const layer = (line) => `export interface CompanyLayer {\n${line}\n}`;
  const cases = [
    ["door", readsProjectTable({ "x.ts": "readCatalogProjectNames(c, [k])" }), null],
    ["select", readsProjectTable({ "x.ts": "select name\n from catalog_nodes n" }), "listings reads a project table: x.ts reads catalog_nodes"],
    ["join", readsProjectTable({ "x.ts": "left join company_pending_subdivisions s" }), "listings reads a project table: x.ts reads company_pending_subdivisions"],
    ["settings", settingsCarriesProjects(layer("  pendingProjects: P[];")), null],
    ["settings-list", settingsCarriesProjects(layer("  projects: P[];")), "the answer of Settings carries a list of projects"],
    ["settings-gone", settingsCarriesProjects("type X = 1"), "the type of the answer of Settings was not found"],
    ["named", outsideTheList(["tests/a.test.ts", "tests/b.json", "src/x.ts"], allowedOldTests(table)), null],
    ["not-named", outsideTheList(["tests/c.test.ts"], allowedOldTests(table)), "old test changed outside the list: tests/c.test.ts"],
    ["beside-the-code", outsideTheList(["src/m/x.test.tsx"], []), "old test changed outside the list: src/m/x.test.tsx"],
    ["green", suitesWrong({ "a.test.ts": 3 }, green, ok), null],
    ["more", suitesWrong({ "a.test.ts": 2 }, green, ok), null],
    ["fewer", suitesWrong({ "a.test.ts": 4 }, green, ok), "old suite a.test.ts ran 3 cases, it had 4"],
    ["not-run", suitesWrong({ "b.test.ts": 1 }, green, ok), "old suite b.test.ts ran 0 cases, it had 1"],
    ["red", suitesWrong({ "a.test.ts": 1 }, countsOf(report([{ status: "failed" }]), "/r"), { status: 1 }), "old suite a.test.ts has 1 red cases"],
    ["not-loaded", suitesWrong({ "a.test.ts": 1 }, countsOf(report([], "failed"), "/r"), { status: 1 }), "old suite a.test.ts has 1 red cases"],
    ["exit-1", suitesWrong({ "a.test.ts": 3 }, green, { status: 1, signal: null }), "old suites not trusted: vitest exited 1"],
    ["stopped", suitesWrong({ "a.test.ts": 3 }, countsOf('{"testRes', "/r"), { status: null, signal: "SIGTERM" }), "old suites not trusted: SIGTERM"],
    ["no-report", suitesWrong({ "a.test.ts": 3 }, null, ok), "old suites not trusted: no report"],
  ];
  for (const [name, got, want] of cases)
    if (got !== want) throw new Error(`bai-cu --thu: ${name} said ${got}, expected ${want}`);
  console.log(`bai-cu --thu: ${cases.length} made-up cases named as they should be`);
}

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();

function look(base) {
  const sources = Object.fromEntries(
    readdirSync(LISTINGS, { recursive: true })
      .map((f) => join(LISTINGS, String(f)))
      .filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f))
      .map((f) => [f, readFileSync(f, "utf8")]),
  );
  if (Object.keys(sources).length < 20) return `only ${Object.keys(sources).length} sources of listings were read`;
  const allowed = allowedOldTests(readFileSync(join(HERE, "../contract.md"), "utf8"));
  if (allowed.length === 0) return "the table «Bài cũ đổi» was not read";
  // Against the working tree, so an edit not committed yet counts too.
  const changed = git("diff", "--name-only", "--no-renames", "--diff-filter=MD", base).split("\n").filter(Boolean);
  console.log(`${Object.keys(sources).length} sources of listings, ${changed.length} old files changed since ${base.slice(0, 9)}, ${allowed.length} old tests named`);
  return (
    readsProjectTable(sources) ??
    settingsCarriesProjects(readFileSync("src/modules/company-config/layer-types.ts", "utf8")) ??
    outsideTheList(changed, allowed)
  );
}

function runSuites(pinned, config) {
  const root = git("rev-parse", "--show-toplevel");
  const dir = mkdtempSync(join(tmpdir(), "bai-cu-"));
  try {
    const out = join(dir, "out.json");
    const run = spawnSync(
      "npx",
      ["vitest", "run", ...config, "--coverage.enabled=false", ...Object.keys(pinned), "--reporter=default", "--reporter=json", `--outputFile.json=${out}`],
      { stdio: "inherit" },
    );
    return suitesWrong(pinned, existsSync(out) ? countsOf(readFileSync(out, "utf8"), root) : null, run);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function main(args) {
  if (args[0] === "--thu") return selfCheck();
  selfCheck();
  const goc = args.indexOf("--goc");
  const wrong = look(goc < 0 ? BASE : git("rev-parse", args[goc + 1]));
  if (wrong) throw new Error(wrong);
  if (args[0] === "--quet") return;
  const pinned = JSON.parse(readFileSync(join(HERE, "bai-cu.json"), "utf8"));
  for (const [kind, config] of [["unit", []], ["db", ["-c", "vitest.db.config.ts"]]]) {
    const red = runSuites(pinned[kind], config);
    if (red) throw new Error(red);
    const counts = Object.values(pinned[kind]);
    console.log(`old suites (${kind}): ${counts.length} files, at least ${counts.reduce((a, b) => a + b, 0)} cases, all green`);
  }
}

try {
  main(process.argv.slice(2));
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
