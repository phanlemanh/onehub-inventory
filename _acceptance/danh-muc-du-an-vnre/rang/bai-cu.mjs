#!/usr/bin/env node
// E14 of row DT-11: what was there before still works. Two looks, the cheap one first:
//   1. an old test file this row changed is named in the table «Bài cũ đổi» of the contract;
//   2. the old suites of bai-cu.json are green, none with fewer cases than it had at the commit this row left.
// Run from the repository root. Usage: node bai-cu.mjs [--thu | --quet [--goc <ref>]]
//   --thu   shows, on made-up input, that both looks name what is wrong
//   --quet  the first look only; --goc compares with that commit instead of the one this branch left main at
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const TEST_FILE = /^tests\/|\.(?:test|spec)\.tsx?$/;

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
  const cases = [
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
  const allowed = allowedOldTests(readFileSync(join(HERE, "../contract.md"), "utf8"));
  if (allowed.length === 0) return "the table «Bài cũ đổi» was not read";
  // Against the working tree, so an edit not committed yet counts too.
  const changed = git("diff", "--name-only", "--no-renames", "--diff-filter=MD", base).split("\n").filter(Boolean);
  console.log(`${changed.length} old files changed since ${base.slice(0, 9)}, ${allowed.length} old tests named`);
  return outsideTheList(changed, allowed);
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
  const wrong = look(goc < 0 ? git("merge-base", "HEAD", "origin/main") : git("rev-parse", args[goc + 1]));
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
