// AC-2 (E2): the skill is gone from HEAD, the manifest still hashes it, and apply.py of the tag files it under
// "removed", so the next upgrade does not lay it again. Nothing outside records still names it.
// Usage: node skill-gone.mjs [--root <repo>] [--base <sha>]

import { BASE, MANIFEST, NAME_ALLOWED, NAME_EXEMPT, NAME_EXTS, NAME_RE, SKILL, SKILL_DIR, SKILL_NAME } from "./matrix.mjs";
import { applyDry, flag, git, root, run, show, verdict, worktree } from "./lib.mjs";

const dir = root();
const base = flag("--base", BASE);
const problems = [];

const tree = git(dir, "ls-tree", "-r", "--name-only", "HEAD").split("\n").filter(Boolean);
const left = tree.filter((f) => f.startsWith(SKILL_DIR));
if (left.length > 0) problems.push(`HEAD still has ${left.join(", ")}`);

const manifest = show(dir, "HEAD", MANIFEST);
if (manifest === null) problems.push(`HEAD has no ${MANIFEST}`);
else {
  if (manifest !== show(dir, base, MANIFEST)) problems.push(`${MANIFEST} differs from the base ${base.slice(0, 8)}`);
  if (!(SKILL in JSON.parse(manifest).files)) problems.push(`${MANIFEST} no longer hashes ${SKILL}: apply.py would lay it again`);
}

const wt = worktree(dir, "HEAD");
try {
  const { report } = applyDry(wt.dir);
  const where = Object.entries(report)
    .filter(([, v]) => Array.isArray(v) && v.includes(SKILL))
    .map(([k]) => k);
  if (!where.includes("removed")) problems.push(`apply.py --dry-run does not file ${SKILL} under removed (it is in: ${where.join(", ") || "nothing"})`);
  const back = where.filter((k) => ["created", "updated", "merged", "marked", "conflict"].includes(k));
  if (back.length > 0) problems.push(`apply.py --dry-run would bring ${SKILL} back (${back.join(", ")})`);
} finally {
  wt.remove();
}

const grep = run("git", ["-C", dir, "grep", "-l", "-F", SKILL_NAME, "HEAD", "--", "."]);
if (grep.code !== 0 && grep.code !== 1) problems.push(`git grep failed: ${grep.err.trim()}`);
const named = grep.out
  .split("\n")
  .filter(Boolean)
  .map((l) => l.replace(/^HEAD:/, ""))
  .filter((f) => NAME_EXTS.some((e) => f.endsWith(e)) && !NAME_ALLOWED.some((p) => f.startsWith(p)) && !NAME_EXEMPT.includes(f))
  .filter((f) => NAME_RE.test(show(dir, "HEAD", f) ?? ""));
if (named.length > 0) problems.push(`still names ${SKILL_NAME}: ${named.join(", ")}`);

verdict(
  "skill-gone",
  problems,
  `${SKILL_DIR} is not in HEAD; ${MANIFEST} is the base's byte for byte and still hashes ${SKILL}; apply.py of the tag files it under removed and would not lay it again; no live file besides ${MANIFEST} names ${SKILL_NAME}`,
);
