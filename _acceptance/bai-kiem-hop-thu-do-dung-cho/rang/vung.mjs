#!/usr/bin/env node
// AC-4: this row changes tests only, and takes no check away. Reads the difference between the merge-base with origin/main and the
// working tree: which files it touches, and which lines that check something left them.
//   node vung.mjs          the row as it stands
//   node vung.mjs --thu    the red side: each kind of thing it must catch, on made-up differences and in a made-up repository
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RECORD = "_acceptance/bai-kiem-hop-thu-do-dung-cho/";
const TESTS = [
  "tests/e2e-db/goi-y-tra-loi-dut.ts",
  "tests/e2e-db/goi-y-tra-loi-hom-nay.ts",
  "tests/e2e-db/goi-y-tra-loi-may.ts",
  "tests/e2e-db/goi-y-tra-loi-san.ts",
  "tests/e2e-db/hom-nay-quyen.spec.ts",
];
/** Written by the repository for every row: its line of the log. */
const LOG = /^wiki\/log\/[^/]+\.md$/;
/**
 * Written anew: the same limit, asked twice, from the press and from when the person was about to press; and the same question about
 * the owner, asked of the whole visit and not of its page.
 */
const REWRITTEN = [
  "expect(ms - off, `thread waits for the model: ${way}`).toBeLessThan(SAME_MS);",
  'expect(await reveal(page, unit), "the owner on one screen only").toBe(isShown);',
];
const LOOSER = /\btest\.(skip|fixme|slow|fail)\b|\bretries\b|\.only\(|waitForTimeout\(|\bsleep\(|setTimeout\(/;
/** What a test holds the page to: a question asked of it, a wait that has an end, a limit. */
const CHECKS = /\bexpect\(|\bsays\(|\buntil\(|\.to[A-Z]\w*\(|\bconst [A-Z_]+_MS\b/;
const isNote = (line) => /^(\/\/|\/\*|\*)/.test(line);

function faults(files, removed, added) {
  const said = [];
  for (const file of files)
    if (!file.startsWith(RECORD) && !TESTS.includes(file) && !LOG.test(file)) said.push(`outside the row: ${file}`);
  // A check that only moved, or stands on fewer lines, is still there.
  const kept = added.filter((line) => !isNote(line)).join(" ").replace(/\s+/g, "");
  for (const line of removed)
    if (!isNote(line) && CHECKS.test(line) && !REWRITTEN.includes(line) && !kept.includes(line.replace(/\s+/g, "")))
      said.push(`a check is gone: ${line}`);
  for (const line of added) if (LOOSER.test(line)) said.push(`a looser test: ${line}`);
  return said;
}

/**
 * This very file, run in a repository made for it: main, the row under this one (two commits, its branch ends with the second), and this
 * row on top. Each scene names a start in dung-tren.json, and has to be told the one thing that is wrong with it.
 */
function starts() {
  const root = mkdtempSync(join(tmpdir(), "vung-"));
  const quiet = ["-c", "core.hooksPath=/dev/null", "-c", "commit.gpgsign=false", "-c", "user.name=x", "-c", "user.email=x@example.test"];
  const inRoot = (...args) => {
    const r = spawnSync("git", [...quiet, ...args], { cwd: root, encoding: "utf8" });
    if (r.status !== 0) throw new Error(r.stderr);
    return r.stdout.trim();
  };
  const put = (file, text) => {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  };
  const commit = (file, text) => {
    put(file, text);
    inRoot("add", "-A");
    inRoot("commit", "-q", "-m", file);
    return inRoot("rev-parse", "HEAD");
  };
  const measure = `${RECORD}rang/vung.mjs`;
  try {
    inRoot("init", "-q");
    const main = commit("src/main.ts", "1");
    const early = commit("src/under.ts", "1");
    const under = commit("src/under.ts", "2");
    const later = commit("src/later.ts", "1");
    inRoot("checkout", "-q", "-b", "aside", main);
    const aside = commit("src/aside.ts", "1");
    inRoot("checkout", "-q", "-b", "row", under);
    put(measure, readFileSync(fileURLToPath(import.meta.url), "utf8"));
    const own = commit(TESTS[0], "expect(a).toBe(1);");
    const clean = `against ${under.slice(0, 9)}: 0 faults`;
    const scenes = [
      { what: "nothing named: the row under it counts as its own", want: "outside the row: src/under.ts" },
      { what: "the last commit of the row under it", named: under, want: clean },
      { what: "a commit of its own", named: own, want: `${own} is not what under ends with` },
      { what: "an earlier commit of the row under it", named: early, want: `${early} is not what under ends with` },
      { what: "a commit it does not stand on", named: aside, tip: aside, want: `this row does not stand on ${aside}` },
      { what: "a change under src/ on top of the start", named: under, src: "2", want: "outside the row: src/main.ts" },
      { what: "main holds the start and has gone on, the branch is deleted", named: under, tip: null, origin: later, want: clean },
    ];
    const missed = scenes.flatMap(({ what, named, tip = under, origin = main, src = "1", want }) => {
      inRoot("update-ref", "refs/remotes/origin/main", origin);
      inRoot("update-ref", ...(tip ? ["refs/remotes/origin/under", tip] : ["-d", "refs/remotes/origin/under"]));
      put("src/main.ts", src);
      const file = join(root, RECORD, "rang/dung-tren.json");
      if (named) writeFileSync(file, JSON.stringify({ branch: "under", sha: named }));
      else rmSync(file, { force: true });
      const { status, stdout, stderr } = spawnSync(process.execPath, [join(root, measure)], { cwd: root, encoding: "utf8" });
      const isAsItMust = (status === 0) === (want === clean) && `${stdout}${stderr}`.includes(want);
      return isAsItMust ? [] : [`${what}: ${status}, ${stdout}${stderr}`];
    });
    return { all: scenes.length, missed };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

if (process.argv[2] === "--thu") {
  const cases = [
    ["outside the row: src/x.ts", ["src/x.ts"], [], []],
    ["outside the row: _acceptance/tra-loi-thanh-ket-qua-goi/evals.yaml", ["_acceptance/tra-loi-thanh-ket-qua-goi/evals.yaml"], [], []],
    ["a check is gone: expect(a).toBe(1);", [TESTS[0]], ["expect(a).toBe(1);"], ["expect(a).toBe(2);"]],
    ["a check is gone: .toHaveCount(0);", [TESTS[0]], [".toHaveCount(0);"], []],
    ["a looser test: test.skip(true);", [TESTS[0]], [], ["test.skip(true);"]],
    ["a check is gone: expect(a).toBe(1);", [TESTS[0]], ["expect(a).toBe(1);"], ["// expect(a).toBe(1);"]],
    ["a check is gone: const SAME_MS = 200;", [TESTS[0]], ["const SAME_MS = 200;"], ["const SAME_MS = 2_000;"]],
    ["a check is gone: await until(", [TESTS[0]], ["await until("], []],
    ["a looser test: test.fail();", [TESTS[0]], [], ["test.fail();"]],
    ["a looser test: await sleep(5_000);", [TESTS[0]], [], ["await sleep(5_000);"]],
    ["a looser test: await page.waitForTimeout(500);", [TESTS[0]], [], ["await page.waitForTimeout(500);"]],
  ];
  const missed = cases.filter(([want, ...given]) => !faults(...given).includes(want));
  const clean = faults([TESTS[1], `${RECORD}evals.yaml`, "wiki/log/x.md"], ["expect(a).toBe(1);"], ["  expect(a)", ".toBe(1);"]);
  for (const [want] of missed) console.error(`not caught: ${want}`);
  for (const one of clean) console.error(`caught where nothing is wrong: ${one}`);
  console.log(`${cases.length - missed.length}/${cases.length} caught`);
  const from = starts();
  for (const one of from.missed) console.error(`a start judged wrong: ${one}`);
  console.log(`${from.all - from.missed.length}/${from.all} starts judged right`);
  process.exit(missed.length + clean.length + from.missed.length === 0 ? 0 : 1);
}

function git(...args) {
  const r = spawnSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(r.stderr);
  return r.stdout;
}
const isIn = (older, newer) => spawnSync("git", ["merge-base", "--is-ancestor", older, newer]).status === 0;
/**
 * Graded before the row under it is in main (batch rule 52), this row starts at that row's last commit. dung-tren.json names it, and it
 * counts only as long as main does not hold it, HEAD stands on it, and it is what that row's own branch ends with on GitHub: so no
 * commit of this row can hide under it. Once main holds it, the start is the one of main again, by the same command on the same commit.
 */
function start() {
  const file = new URL("./dung-tren.json", import.meta.url);
  const main = git("merge-base", "origin/main", "HEAD").trim();
  if (!existsSync(file)) return main;
  const { branch, sha } = JSON.parse(readFileSync(file, "utf8"));
  if (isIn(sha, "origin/main")) return main;
  if (!isIn(sha, "HEAD")) throw new Error(`this row does not stand on ${sha}`);
  if (git("rev-parse", `refs/remotes/origin/${branch}`).trim() !== sha) throw new Error(`${sha} is not what ${branch} ends with`);
  console.log(`before ${branch} is in main: against its last commit`);
  return sha;
}
const base = start();
const files = [
  ...git("diff", "--name-only", "-z", base).split("\0"),
  ...git("ls-files", "-z", "-o", "--exclude-standard").split("\0"),
].filter(Boolean);
const lines = git("diff", "-U0", base, "--", "tests").split("\n");
const of = (sign) => lines.filter((line) => line.startsWith(sign) && !line.startsWith(sign.repeat(3))).map((line) => line.slice(1).trim());
const said = faults(files, of("-"), of("+"));
for (const line of said) console.error(line);
console.log(`${files.length} files against ${base.slice(0, 9)}: ${said.length} faults`);
process.exit(said.length === 0 ? 0 : 1);
