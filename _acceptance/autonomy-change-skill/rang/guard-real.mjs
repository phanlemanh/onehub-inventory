// AC-4 (E4): the lasting check catches the real skill. A detached copy of HEAD gets the skill back from the base;
// the check of make test, pointed at that copy (GUARD_ROOT), must fail and name the line that stages governance/.
// The same check pointed at a clean copy of HEAD must pass (the positive control on the same tree).
// Usage: node guard-real.mjs [--root <repo>] [--base <sha>]

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { BASE, GUARD, SKILL, SKILL_LINE, SKILL_LINE_TEXT } from "./matrix.mjs";
import { flag, git, root, run, show, verdict, worktree } from "./lib.mjs";

const dir = root();
const base = flag("--base", BASE);
const problems = [];

const skill = show(dir, base, SKILL);
if (skill === null) problems.push(`the base ${base.slice(0, 8)} has no ${SKILL}`);
else if (!(skill.split("\n")[SKILL_LINE - 1] ?? "").includes(SKILL_LINE_TEXT)) {
  problems.push(`line ${SKILL_LINE} of ${SKILL} at the base is not "${SKILL_LINE_TEXT}"`);
}

function guardOn(at) {
  return run("npx", ["vitest", "run", GUARD, "--coverage.enabled=false"], { cwd: dir, env: { ...process.env, GUARD_ROOT: at, CI: "1" } });
}

if (problems.length === 0) {
  const wt = worktree(dir, "HEAD");
  try {
    const clean = guardOn(wt.dir);
    if (clean.code !== 0) problems.push(`the check fails on a clean copy of HEAD: ${(clean.out + clean.err).trim().split("\n").slice(-5).join(" | ")}`);
    mkdirSync(dirname(join(wt.dir, SKILL)), { recursive: true });
    writeFileSync(join(wt.dir, SKILL), skill);
    git(wt.dir, "add", "--", SKILL); // the check reads tracked files only
    const back = guardOn(wt.dir);
    const text = back.out + back.err;
    if (back.code === 0) problems.push(`the check passes on a copy of HEAD that has ${SKILL} back`);
    else if (!text.includes(`${SKILL}:${SKILL_LINE}`)) problems.push(`the check fails but does not name ${SKILL}:${SKILL_LINE}`);
  } finally {
    wt.remove();
  }
}

verdict(
  "guard-real",
  problems,
  `${GUARD} passes on a clean copy of HEAD and fails on the same copy with ${SKILL} back from the base, naming ${SKILL}:${SKILL_LINE} (${SKILL_LINE_TEXT})`,
);
