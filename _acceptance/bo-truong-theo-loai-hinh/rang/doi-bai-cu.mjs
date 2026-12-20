#!/usr/bin/env node
// E12 of row DT-7: no old test loses a line, except the lines the contract's Notes name in an old → new table. An old
// test is a test file that exists at the base (the merge base with the main branch, or --base); a line it lost is a
// line of a hunk's old side in `git diff -U0 <base> HEAD`. Run from the repository root.
// Usage: node doi-bai-cu.mjs [--base <rev>] [--thu]
//   --thu  runs the check on a made-up diff that loses a line outside the table, and fails unless it is named.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const CONTRACT = "_acceptance/bo-truong-theo-loai-hinh/contract.md";
const OLD_TEST = /^(tests\/.*|src\/.*\.test)\.(ts|tsx|mjs)$|^tests\/.*\.spec\.ts$/;

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 << 20 });

/** The old lines each file may lose, from the rows `| \`file\` … | 102–110, 130–138 | … |` of the contract's Notes. */
export function allowedLines(contract) {
  const allowed = new Map();
  for (const line of contract.split("\n")) {
    const row = line.match(/^\s*\|\s*`([^`]+)`[^|]*\|\s*([^|]+?)\s*\|/);
    if (!row) continue;
    const [, file, cell] = row;
    const set = allowed.get(file) ?? new Set();
    for (const part of cell.split(",")) {
      const range = part.trim().match(/^(\d+)(?:\s*[–-]\s*(\d+))?$/);
      if (!range) continue;
      const from = Number(range[1]);
      const to = Number(range[2] ?? range[1]);
      for (let n = from; n <= to; n++) set.add(n);
    }
    allowed.set(file, set);
  }
  return allowed;
}

/** The old line numbers a zero-context diff of one file takes away. */
export function lostLines(diff) {
  const lost = [];
  for (const hunk of diff.matchAll(/^@@ -(\d+)(?:,(\d+))? \+\d+(?:,\d+)? @@/gm)) {
    const start = Number(hunk[1]);
    const count = hunk[2] === undefined ? 1 : Number(hunk[2]);
    for (let n = start; n < start + count; n++) lost.push(n);
  }
  return lost;
}

/** The first old line lost outside the table, as E12 names it; null when every lost line is in the table. */
export function oldLineWrong(file, diff, allowed) {
  const may = allowed.get(file) ?? new Set();
  const outside = lostLines(diff).find((n) => !may.has(n));
  return outside === undefined
    ? null
    : `an old test line changed outside the table: ${file}:${outside}`;
}

function main(argv) {
  const at = argv.indexOf("--base");
  const base = at >= 0 ? argv[at + 1] : git("merge-base", "HEAD", "origin/main").trim();
  const allowed = allowedLines(readFileSync(CONTRACT, "utf8"));
  if (argv.includes("--thu")) {
    const made = "@@ -5 +4,0 @@\n-  expect(x).toBe(1);\n";
    const said = oldLineWrong("tests/x.test.ts", made, allowed);
    if (said !== "an old test line changed outside the table: tests/x.test.ts:5") {
      console.error(`doi-bai-cu: the check missed a line lost outside the table (${said})`);
      return 1;
    }
    console.log("doi-bai-cu: a lost line outside the table is named");
    return 0;
  }
  const atBase = new Set(git("ls-tree", "-r", "--name-only", base).split("\n"));
  const changed = git("diff", "--name-only", "--diff-filter=MD", base, "HEAD")
    .split("\n")
    .filter((f) => OLD_TEST.test(f) && atBase.has(f));
  for (const file of changed) {
    const said = oldLineWrong(file, git("diff", "-U0", base, "HEAD", "--", file), allowed);
    if (said) {
      console.error(said);
      return 1;
    }
  }
  console.log(`doi-bai-cu: ${changed.length} old test files changed, no line lost outside the table`);
  return 0;
}

process.exitCode = main(process.argv.slice(2));
