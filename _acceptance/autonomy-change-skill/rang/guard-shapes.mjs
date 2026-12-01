// AC-3 (E3): the lasting check catches every write shape of the matrix written before it, and leaves read-only lines
// and untracked files alone. The check runs from outside on a throwaway git tree (GUARD_ROOT):
//   - tree A: one tracked skill per write shape, a tracked skill holding every read-only line, and an untracked copy of
//     a writing skill under .claude/worktrees/. The check must fail and name each shape's file:1, and nothing else.
//   - tree B: tree A without the write shapes (the positive control). The check must pass.
// Usage: node guard-shapes.mjs [--root <repo>]

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { GUARD, READ_LINES, WRITE_SHAPES } from "./matrix.mjs";
import { git, root, run, verdict } from "./lib.mjs";

const dir = root();
const problems = [];

const shapeFile = (i) => `.claude/skills/shape-${String(i + 1).padStart(2, "0")}/SKILL.md`;
const READS = ".claude/skills/reads/SKILL.md";
const UNTRACKED = ".claude/worktrees/old/.claude/skills/old/SKILL.md";

function tree(withShapes) {
  const at = join(mkdtempSync(join(tmpdir(), "acs-gs-")), "t");
  const put = (rel, text) => {
    mkdirSync(dirname(join(at, rel)), { recursive: true });
    writeFileSync(join(at, rel), text);
  };
  mkdirSync(at, { recursive: true });
  git(at, "init", "-q");
  if (withShapes) WRITE_SHAPES.forEach((s, i) => put(shapeFile(i), `${s.line}\n`));
  put(READS, READ_LINES.join("\n") + "\n");
  git(at, "add", "-A");
  put(UNTRACKED, `${WRITE_SHAPES[0].line}\n`);
  return { at, done: () => rmSync(dirname(at), { recursive: true, force: true }) };
}

function guardOn(at) {
  const r = run("npx", ["vitest", "run", GUARD, "--coverage.enabled=false"], { cwd: dir, env: { ...process.env, GUARD_ROOT: at, CI: "1" } });
  return { code: r.code, text: r.out + r.err };
}

const a = tree(true);
try {
  const r = guardOn(a.at);
  if (r.code === 0) problems.push("the check passes on a tree with every write shape");
  WRITE_SHAPES.forEach((s, i) => {
    const want = `${shapeFile(i)}:1: writes under governance/ (${s.name})`;
    if (!r.text.includes(want)) problems.push(`the check does not report "${want}"`);
  });
  if (r.text.includes(READS)) problems.push(`the check reports a read-only line of ${READS}`);
  if (r.text.includes("worktrees/old")) problems.push(`the check reports the untracked ${UNTRACKED}`);
} finally {
  a.done();
}

const b = tree(false);
try {
  const r = guardOn(b.at);
  if (r.code !== 0) problems.push(`the check fails on the read-only tree: ${r.text.trim().split("\n").slice(-6).join(" | ")}`);
} finally {
  b.done();
}

verdict(
  "guard-shapes",
  problems,
  `${GUARD} reports each of the ${WRITE_SHAPES.length} write shapes at its file:1 by name, leaves the ${READ_LINES.length} read-only lines and an untracked writing skill under .claude/worktrees/ alone, and passes on the tree without the write shapes`,
);
