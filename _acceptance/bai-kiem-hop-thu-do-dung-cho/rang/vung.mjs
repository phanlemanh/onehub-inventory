#!/usr/bin/env node
// AC-4: this row changes tests only, and takes no check away. Reads the difference between the merge-base with origin/main and the
// working tree: which files it touches, and which lines that check something left them.
//   node vung.mjs          the row as it stands
//   node vung.mjs --thu    the red side: each kind of thing it must catch, on made-up differences
import { spawnSync } from "node:child_process";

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
  process.exit(missed.length + clean.length === 0 ? 0 : 1);
}

function git(...args) {
  const r = spawnSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(r.stderr);
  return r.stdout;
}
const base = git("merge-base", "origin/main", "HEAD").trim();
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
