#!/usr/bin/env node
// E11 (AC-10) of ghi-cuoc-goi-moi-trang-thai: every line the row changed in the four old tests of row 14a has a row in
// doi-bai-cu.tsv (file, cell, reason), and no file lost a cell. A line's cell is the top-level block it sits in: the
// describe(...) title, or the name of a top-level declaration (with the comment right above it), or "imports". A file's cells are its it()/test() calls
// plus its table rows (a line that is only a quoted word or only a bracketed tuple). Compared with the merge base of the
// branch and origin/main. Usage: node bai-cu.mjs [--root <repo>] [--base <ref>]
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const FILES = [
  "tests/ghi-cuoc-goi-mo-hinh.test.ts",
  "tests/ghi-cuoc-goi-man.test.tsx",
  "tests/db/ghi-cuoc-goi.db.test.ts",
  "tests/db/can-cu-tra-gia.db.test.ts",
  // Two more old tests pinned the call button to Active (rows 14, DT-1); held to the same rule, a measure only tighter.
  "tests/hom-nay-khe-day.test.tsx",
  "tests/ghi-cuoc-goi-hien-ngay.test.tsx",
  // The browser test of row DT-1 pinned «no call button before the move»; the keeper now has it in every status.
  "tests/e2e-db/ghi-cuoc-goi-hien-ngay.spec.ts",
];
const TSV = "_acceptance/ghi-cuoc-goi-moi-trang-thai/doi-bai-cu.tsv";

const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i < 0 ? undefined : process.argv[i + 1];
};
const root = arg("--root") ?? process.cwd();
const git = (...a) => execFileSync("git", ["-C", root, ...a], { encoding: "utf8" });
const base = arg("--base") ?? git("merge-base", "origin/main", "HEAD").trim();

// A Playwright spec's blocks too: test.describe(...) and test.describe.serial(...) name their block like describe(...).
const HEAD_LINE =
  /^(?:(?:test\.)?describe(?:\.serial|\.parallel)?(?:\.each\([^)]*\))?\(\s*(["'`])(.+?)\1|(?:export\s+)?(?:async\s+)?(?:const|let|type|interface|function)\s+([A-Za-z_$][\w$]*))/;
// A top-level loop that declares tests (`for (const c of …) { test(`… ${c}`, …) }`) is named by its first test's title.
const LOOP_LINE = /^for\s*\(/;
const LOOP_TEST = /^\s+test(?:\.\w+)*\(\s*(["'`])(.+?)\1/;

const TOP_COMMENT = /^(?:\/\/|\/\*|\s\*)/;

/** The name a line starts a top-level block with, or null. */
function headOf(lines, i) {
  const m = HEAD_LINE.exec(lines[i]);
  if (m) return m[2] ?? m[3];
  if (!LOOP_LINE.test(lines[i])) return null;
  for (let j = i + 1; j < lines.length && !/^\}/.test(lines[j]); j++) {
    const t = LOOP_TEST.exec(lines[j]);
    if (t) return t[2];
  }
  return null;
}

/** The cell each line of a file sits in, by line number from 1; a top-level comment belongs to what follows it. */
function owners(text) {
  const lines = text.split("\n");
  const out = [""];
  let current = "imports";
  for (let i = 0; i < lines.length; i++) {
    current = headOf(lines, i) ?? current;
    out.push(current);
  }
  for (let i = lines.length - 1, next = null; i >= 0; i--) {
    const head = headOf(lines, i);
    if (head !== null) next = head;
    else if (TOP_COMMENT.test(lines[i]) && next) out[i + 1] = next;
    else next = null;
  }
  return out;
}

/** it()/test() calls plus table rows. */
function cells(text) {
  const calls = text.match(/\b(?:it|test)(?:\.each\([^)]*\))?\s*\(/g)?.length ?? 0;
  const rows = text
    .split("\n")
    .filter((l) => /^\s*(?:(["'`])[^"'`]*\1|\[[^\]]*\]),?\s*$/.test(l)).length;
  return calls + rows;
}

const tsv = readFileSync(join(root, TSV), "utf8")
  .split("\n")
  .slice(1)
  .filter((l) => l.trim())
  .map((l) => l.split("\t"));
const bad = tsv.filter((r) => r.length !== 3 || r.some((c) => !c.trim()));
if (bad.length) {
  console.error(`bai-cu: ${TSV} has a row without file, cell and reason: ${bad[0].join(" | ")}`);
  process.exit(1);
}
const listed = new Set(tsv.map(([f, o]) => `${f}\t${o}`));

let failed = false;
for (const file of FILES) {
  const now = existsSync(join(root, file)) ? readFileSync(join(root, file), "utf8") : "";
  let before = "";
  try {
    before = git("show", `${base}:${file}`);
  } catch {
    // a file the base does not have: nothing to compare
  }
  if (cells(now) < cells(before)) {
    console.error(`bai-cu: cell count dropped in ${file} (${cells(before)} → ${cells(now)})`);
    failed = true;
  }
  const oldOwner = owners(before);
  const newOwner = owners(now);
  const diff = git("diff", "-U0", base, "--", file);
  const need = new Set();
  let oldLine = 0;
  let newLine = 0;
  let inHunk = false;
  for (const line of diff.split("\n")) {
    const hunk = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line);
    if (hunk) {
      oldLine = Number(hunk[1]);
      newLine = Number(hunk[2]);
      inHunk = true;
      continue;
    }
    if (!inHunk) continue;
    if (line.startsWith("-")) need.add(oldOwner[oldLine++]);
    else if (line.startsWith("+")) need.add(newOwner[newLine++]);
  }
  for (const cell of need)
    if (!listed.has(`${file}\t${cell}`)) {
      console.error(`bai-cu: no row in ${TSV} for ${file} · ${cell}`);
      failed = true;
    }
  console.log(`bai-cu: ${file} · ${cells(before)} → ${cells(now)} cells · changed: ${[...need].join(", ") || "none"}`);
}
process.exit(failed ? 1 : 0);
