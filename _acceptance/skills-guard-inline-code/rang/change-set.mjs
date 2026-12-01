// AC-6 (E7): the pull request changes only what this round declares.
//   - The guard test is modified; besides it only this dossier, its design doc, its plan and new wiki log entries change.
//   - Nothing under UNTOUCHED (governance/, .github/, .claude/, tools/, mk/, the signed dossier autonomy-change-skill,
//     AGENTS.md, CLAUDE.md, PRODUCT-INVARIANTS.md, the manifest, Makefile, package.json, the acceptance config) changes.
//   - HEAD merges into origin/main without a conflict, and every non-merge commit passes tools/commit_msg.py of the base.
// The base is fixed (--base, default BASE); when main moved on and was merged into the branch, the pull request's own
// changes count from the newer meeting point. Always read from git: two-way.mjs breaks it with a real commit.
// Usage: node change-set.mjs [--root <dir>] [--base <sha>]

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { BASE, DESIGN_DOC, DOSSIER, GUARD, PLAN_DOC, UNTOUCHED, WIKI_LOG_DIR } from "./matrix.mjs";
import { flag, git, root, run, show, verdict } from "./lib.mjs";

const dir = root();
const fixed = flag("--base", BASE);
function prBase() {
  const mb = run("git", ["-C", dir, "merge-base", "HEAD", "origin/main"]).out.trim();
  if (!mb || mb === fixed) return fixed;
  const newer = run("git", ["-C", dir, "merge-base", "--is-ancestor", fixed, mb]).code === 0;
  const inMain = run("git", ["-C", dir, "merge-base", "--is-ancestor", "HEAD", "origin/main"]).code === 0;
  return newer && !inMain ? mb : fixed;
}
const base = prBase();
const problems = [];
const lines = (s) => s.split("\n").filter(Boolean);

try {
  const status = lines(git(dir, "diff", "--name-status", "--no-renames", `${base}..HEAD`));
  const seen = new Map(status.map((l) => [l.split("\t")[1], l.split("\t")[0]]));

  if (seen.get(GUARD) !== "M") problems.push(`${GUARD} is not modified (status ${seen.get(GUARD) ?? "unchanged"})`);
  for (const [f, kind] of seen) {
    if (f === GUARD) continue;
    if (UNTOUCHED.some((p) => (p.endsWith("/") ? f.startsWith(p) : f === p))) {
      problems.push(`the pull request changes ${f}, which this round leaves as the base has it`);
      continue;
    }
    const ok = f.startsWith(DOSSIER) || f === DESIGN_DOC || f === PLAN_DOC || (f.startsWith(WIKI_LOG_DIR) && kind === "A");
    if (!ok) problems.push(`the pull request changes ${f} (${kind}), outside the round`);
  }

  const mt = run("git", ["-C", dir, "merge-tree", "--write-tree", "--quiet", "origin/main", "HEAD"]);
  if (mt.code !== 0) problems.push("HEAD does not merge into origin/main without a conflict");

  const messages = lines(git(dir, "rev-list", "--no-merges", `${base}..HEAD`)).map((sha) => git(dir, "log", "-1", "--format=%B", sha));
  if (messages.length === 0) problems.push(`no commit between ${base.slice(0, 8)} and HEAD`);
  const rule = show(dir, base, "tools/commit_msg.py");
  if (rule === null) throw new Error("the base has no tools/commit_msg.py");
  const tmp = mkdtempSync(join(tmpdir(), "sgi-cs-"));
  try {
    writeFileSync(join(tmp, "commit_msg.py"), rule);
    messages.forEach((m, i) => {
      writeFileSync(join(tmp, `MSG-${i}`), m);
      const r = run("python3", ["-I", join(tmp, "commit_msg.py"), join(tmp, `MSG-${i}`)]);
      if (r.code !== 0) problems.push(`the commit "${m.split("\n")[0]}" does not pass the base's rule`);
    });
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
} catch (err) {
  problems.push(err.message);
}

verdict(
  "change-set",
  problems,
  `from ${fixed.slice(0, 8)} the pull request changes ${GUARD} and otherwise only this dossier, its design doc, its plan and new wiki log entries; nothing of governance/, .github/, .claude/, tools/, mk/, the signed dossier autonomy-change-skill, AGENTS.md, CLAUDE.md, PRODUCT-INVARIANTS.md, the manifest, Makefile, package.json or the acceptance config; it merges into origin/main without a conflict; every commit passes the base's rule${base === fixed ? "" : ` (main merged in: the pull request's own changes counted from ${base.slice(0, 8)})`}`,
);
